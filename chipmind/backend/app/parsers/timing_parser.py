import json
from pathlib import Path
from statistics import mean


def parse_yosys_netlist(
    netlist_json: str,
    cell_ports: dict[str, dict[str, str]],
    top_module: str | None = None,
) -> dict:
    """
    Load a Yosys `write_json` netlist and normalize it into a simple,
    bit-level graph:

        {
            "cells": {cell_name: {"type": str, "inputs": [bit,...], "outputs": [bit,...]}},
            "input_bits": {bit: "port_name[index]"},
            "output_bits": {bit: "port_name[index]"},
        }

    `bit` values are the integer bit ids Yosys assigns to each signal;
    constant bits ("0", "1", "x", "z") are dropped since they carry no
    timing arcs.

    This Yosys build's `write_json` output does not include a
    `port_directions` entry per cell (only raw `connections` keyed by
    pin name), so pin directions are looked up from `cell_ports`
    (extracted from the Liberty file) by cell type instead.
    """

    data = json.loads(
        Path(netlist_json).read_text(encoding="utf-8")
    )

    modules = data.get("modules", {})

    if not modules:
        raise ValueError("Netlist JSON contains no modules")

    if top_module and top_module in modules:
        module = modules[top_module]
    else:
        module = next(iter(modules.values()))

    cells = {}

    for cell_name, cell in module.get("cells", {}).items():

        cell_type = cell.get("type", "")
        connections = cell.get("connections", {})
        directions = cell.get("port_directions") or cell_ports.get(cell_type, {})

        inputs = []
        outputs = []

        for port, bits in connections.items():

            direction = directions.get(port)

            int_bits = [
                bit for bit in bits if isinstance(bit, int)
            ]

            if direction == "input":
                inputs.extend(int_bits)
            elif direction == "output":
                outputs.extend(int_bits)

        cells[cell_name] = {
            "type": cell_type,
            "inputs": inputs,
            "outputs": outputs,
        }

    input_bits = {}
    output_bits = {}

    for port_name, port in module.get("ports", {}).items():

        bits = port.get("bits", [])

        for index, bit in enumerate(bits):

            if not isinstance(bit, int):
                continue

            label = f"{port_name}[{index}]"

            if port.get("direction") == "input":
                input_bits[bit] = label
            elif port.get("direction") == "output":
                output_bits[bit] = label

    return {
        "cells": cells,
        "input_bits": input_bits,
        "output_bits": output_bits,
    }


def compute_critical_path(
    netlist: dict,
    cell_delays: dict[str, float],
) -> dict:
    """
    Estimate the worst-case combinational delay through a netlist using
    longest-path-in-DAG, with per-cell-type delays pulled from Liberty.

    This is a rough static-timing estimate (no wire load, no real input
    slew/output load corners) - not a substitute for a full STA tool.
    """

    cells = netlist["cells"]
    input_bits = netlist["input_bits"]
    output_bits = netlist["output_bits"]

    fallback_delay = mean(cell_delays.values()) if cell_delays else 0.0

    bit_driver: dict[int, str] = {}

    for cell_name, cell in cells.items():
        for bit in cell["outputs"]:
            bit_driver[bit] = cell_name

    memo: dict[int, tuple[float, list[dict], str | None]] = {}
    visiting: set[int] = set()

    def arrival(bit: int) -> tuple[float, list[dict], str | None]:

        if bit in memo:
            return memo[bit]

        if bit in input_bits:
            result = (0.0, [], input_bits[bit])
            memo[bit] = result
            return result

        driver = bit_driver.get(bit)

        if driver is None or bit in visiting:
            # Unconnected bit, constant, or a feedback loop we won't chase.
            result = (0.0, [], None)
            memo[bit] = result
            return result

        visiting.add(bit)

        cell = cells[driver]
        cell_delay = cell_delays.get(cell["type"], fallback_delay)

        best_delay = 0.0
        best_path: list[dict] = []
        best_start: str | None = None

        for in_bit in cell["inputs"]:
            delay, path, start = arrival(in_bit)

            if delay >= best_delay:
                best_delay = delay
                best_path = path
                best_start = start

        visiting.discard(bit)

        total_delay = best_delay + cell_delay
        total_path = best_path + [
            {"cell": driver, "type": cell["type"]}
        ]

        result = (total_delay, total_path, best_start)
        memo[bit] = result
        return result

    worst_delay = 0.0
    critical_path: list[dict] = []
    startpoint = None
    endpoint = None

    for bit, label in output_bits.items():
        delay, path, start = arrival(bit)

        if delay >= worst_delay:
            worst_delay = delay
            critical_path = path
            startpoint = start
            endpoint = label

    return {
        "worst_delay": round(worst_delay, 6),
        "logic_depth": len(critical_path),
        "critical_path": critical_path,
        "startpoint": startpoint,
        "endpoint": endpoint,
    }
