import re


def parse_yosys_statistics(stdout: str) -> dict:
    """
    Parse the final Yosys statistics section.

    Example:

        3   AND2_X1
        2   AND3_X1
        10  INV_X1
        ...
        99  cells
    """

    if not stdout:
        return {
            "wires": 0,
            "wire_bits": 0,
            "public_wires": 0,
            "public_wire_bits": 0,
            "ports": 0,
            "port_bits": 0,
            "cells": 0,
            "cell_types": {},
        }

    # -----------------------------------------
    # Take the FINAL "=== module ===" section
    # -----------------------------------------

    sections = re.split(
        r"===\s+[^=]+\s+===",
        stdout,
    )

    if not sections:
        section = stdout
    else:
        section = sections[-1]

    # -----------------------------------------
    # Basic statistics
    # -----------------------------------------

    def get_int(pattern: str) -> int:
        match = re.search(
            pattern,
            section,
            re.MULTILINE,
        )

        if match:
            return int(match.group(1))

        return 0

    wires = get_int(
        r"^\s*(\d+)\s+wires\s*$"
    )

    wire_bits = get_int(
        r"^\s*(\d+)\s+wire bits\s*$"
    )

    public_wires = get_int(
        r"^\s*(\d+)\s+public wires\s*$"
    )

    public_wire_bits = get_int(
        r"^\s*(\d+)\s+public wire bits\s*$"
    )

    ports = get_int(
        r"^\s*(\d+)\s+ports\s*$"
    )

    port_bits = get_int(
        r"^\s*(\d+)\s+port bits\s*$"
    )

    cells = get_int(
        r"^\s*(\d+)\s+cells\s*$"
    )

    # -----------------------------------------
    # Technology-mapped cell types
    # -----------------------------------------

    cell_types = {}

    cell_section = re.search(
        r"^\s*\d+\s+cells\s*$"
        r"(.*?)(?:\n\s*\n|\nEnd of script)",
        section,
        re.MULTILINE | re.DOTALL,
    )

    if cell_section:

        for line in cell_section.group(1).splitlines():

            match = re.match(
                r"^\s*(\d+)\s+(\S+)\s*$",
                line,
            )

            if not match:
                continue

            count = int(match.group(1))
            cell_name = match.group(2)

            # Ignore summary/statistics words
            if cell_name in {
                "wires",
                "wire",
                "bits",
                "ports",
                "cells",
            }:
                continue

            cell_types[cell_name] = count

    return {
        "wires": wires,
        "wire_bits": wire_bits,
        "public_wires": public_wires,
        "public_wire_bits": public_wire_bits,
        "ports": ports,
        "port_bits": port_bits,
        "cells": cells,
        "cell_types": cell_types,
    }