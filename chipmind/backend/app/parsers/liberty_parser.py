import re
from pathlib import Path
from statistics import mean


def parse_liberty_cell_areas(liberty_file: str) -> dict[str, float]:
    """
    Extract cell area values from a Liberty .lib file.

    Returns:
        {
            "AND2_X1": 1.064,
            "INV_X1": 0.532,
            ...
        }
    """

    text = Path(liberty_file).read_text(
        encoding="utf-8",
        errors="ignore",
    )

    cell_areas = {}

    pattern = re.compile(
        r'cell\s*\(\s*([^)]+)\s*\)\s*\{(.*?)\}',
        re.DOTALL,
    )

    for match in pattern.finditer(text):
        cell_name = match.group(1).strip()
        cell_body = match.group(2)

        area_match = re.search(
            r'\barea\s*:\s*([0-9.eE+-]+)\s*;',
            cell_body,
        )

        if area_match:
            cell_areas[cell_name] = float(
                area_match.group(1)
            )

    return cell_areas

def calculate_total_cell_area(
    cell_counts: dict[str, int],
    cell_areas: dict[str, float],
) -> float:
    """
    Calculate total mapped standard-cell area.
    """

    total_area = 0.0

    for cell_name, count in cell_counts.items():
        area = cell_areas.get(cell_name)

        if area is None:
            continue

        total_area += count * area

    return total_area


def _iter_cell_blocks(text: str):
    """
    Yield (cell_name, cell_body) for each top-level `cell ( NAME ) { ... }`
    block, using brace counting instead of regex.

    Liberty cells nest many braces (pg_pin, pin, timing, cell_rise, ...),
    so a non-greedy regex like the one used for area extraction only
    captures up to the first closing brace, not the whole cell. Timing
    data (cell_rise / cell_fall) lives much deeper in the block, so a
    full, correctly-matched cell body is required here.
    """

    for match in re.finditer(r'cell\s*\(\s*([^)]+)\s*\)\s*\{', text):
        name = match.group(1).strip()

        depth = 1
        pos = match.end()

        while depth > 0 and pos < len(text):
            char = text[pos]

            if char == "{":
                depth += 1
            elif char == "}":
                depth -= 1

            pos += 1

        yield name, text[match.end():pos - 1]


_VALUES_PATTERN = re.compile(
    r'[-+]?\d+\.?\d*(?:[eE][-+]?\d+)?'
)


def _max_abs_value(block: str) -> float | None:
    """
    Extract the largest magnitude number out of a `values (...)` table.
    """

    values_match = re.search(
        r'values\s*\((.*?)\)\s*;',
        block,
        re.DOTALL,
    )

    if not values_match:
        return None

    numbers = [
        abs(float(number))
        for number in _VALUES_PATTERN.findall(
            values_match.group(1)
        )
    ]

    if not numbers:
        return None

    return max(numbers)


def parse_liberty_cell_ports(liberty_file: str) -> dict[str, dict[str, str]]:
    """
    Extract each cell type's pin directions from a Liberty .lib file.

    Needed because Yosys's `write_json` netlist (at least on this build)
    does not emit `port_directions` for cells - only raw `connections`
    keyed by pin name. The Liberty file is the only place that says
    whether e.g. INV_X1's "A" is an input and "ZN" is an output.

    Returns:
        {
            "INV_X1": {"A": "input", "ZN": "output"},
            ...
        }
    """

    text = Path(liberty_file).read_text(
        encoding="utf-8",
        errors="ignore",
    )

    cell_ports: dict[str, dict[str, str]] = {}

    for cell_name, cell_body in _iter_cell_blocks(text):

        ports = {}

        for pin_match in re.finditer(
            r'pin\s*\(\s*([^)]+?)\s*\)\s*\{(.*?)\n\s*\}',
            cell_body,
            re.DOTALL,
        ):
            pin_name = pin_match.group(1).strip()
            pin_body = pin_match.group(2)

            direction_match = re.search(
                r'\bdirection\s*:\s*(\w+)\s*;',
                pin_body,
            )

            if direction_match:
                ports[pin_name] = direction_match.group(1)

        if ports:
            cell_ports[cell_name] = ports

    return cell_ports


def parse_liberty_cell_leakage(liberty_file: str) -> dict[str, float]:
    """
    Extract each cell type's static (leakage) power from a Liberty .lib
    file, in the library's leakage_power_unit (Nangate45 uses nW).

    Returns:
        {
            "INV_X1": 25.066064,
            ...
        }
    """

    text = Path(liberty_file).read_text(
        encoding="utf-8",
        errors="ignore",
    )

    cell_leakage: dict[str, float] = {}

    for cell_name, cell_body in _iter_cell_blocks(text):

        leakage_match = re.search(
            r'\bcell_leakage_power\s*:\s*([0-9.eE+-]+)\s*;',
            cell_body,
        )

        if leakage_match:
            cell_leakage[cell_name] = float(
                leakage_match.group(1)
            )

    return cell_leakage


def parse_liberty_cell_switching_energy(liberty_file: str) -> dict[str, float]:
    """
    Extract each cell type's average per-toggle switching (internal)
    energy from its `internal_power() { rise_power(...) / fall_power(...) }`
    tables, in the implied power_unit * time_unit product (Nangate45:
    nW * ns = pJ per switching event).

    This is averaged across every pin/arc and every table entry, which
    is a coarse stand-in for real activity-weighted switching power -
    there's no per-pin load/slew context here, just a representative
    per-cell figure.

    Returns:
        {
            "INV_X1": 3.21,
            ...
        }
    """

    text = Path(liberty_file).read_text(
        encoding="utf-8",
        errors="ignore",
    )

    cell_energy: dict[str, float] = {}

    for cell_name, cell_body in _iter_cell_blocks(text):

        values = []

        for power_match in re.finditer(
            r'(?:rise|fall)_power\s*\([^)]*\)\s*\{(.*?)\}',
            cell_body,
            re.DOTALL,
        ):
            values_match = re.search(
                r'values\s*\((.*?)\)\s*;',
                power_match.group(1),
                re.DOTALL,
            )

            if not values_match:
                continue

            values.extend(
                float(number)
                for number in _VALUES_PATTERN.findall(
                    values_match.group(1)
                )
            )

        if values:
            cell_energy[cell_name] = mean(values)

    return cell_energy


def parse_liberty_cell_delays(liberty_file: str) -> dict[str, float]:
    """
    Extract a worst-case propagation delay (in the library's time_unit,
    typically ns) per cell type from a Liberty .lib file.

    For each timing arc (`timing() { cell_rise(...) / cell_fall(...) }`)
    the largest magnitude value in its NLDM lookup table is taken as the
    arc's worst-case delay. The cell's delay is the max across all of its
    arcs. This is a rough static-timing estimate, not a full STA result.

    Returns:
        {
            "INV_X1": 0.152970,
            "AND2_X1": ...,
            ...
        }
    """

    text = Path(liberty_file).read_text(
        encoding="utf-8",
        errors="ignore",
    )

    cell_delays: dict[str, float] = {}

    for cell_name, cell_body in _iter_cell_blocks(text):

        arc_delays = []

        for arc_match in re.finditer(
            r'cell_(?:rise|fall)\s*\([^)]*\)\s*\{(.*?)\}',
            cell_body,
            re.DOTALL,
        ):
            delay = _max_abs_value(arc_match.group(1))

            if delay is not None:
                arc_delays.append(delay)

        if arc_delays:
            cell_delays[cell_name] = max(arc_delays)

    return cell_delays