import re


def parse_area_metrics(stdout: str) -> dict:
    """
    Extract basic area-related structural metrics from Yosys stat output.
    """

    metrics = {
        "wires": 0,
        "wire_bits": 0,
        "public_wires": 0,
        "public_wire_bits": 0,
        "ports": 0,
        "port_bits": 0,
        "cells": 0,
    }

    patterns = {
        "wires": r"\s+(\d+)\s+wires",
        "wire_bits": r"\s+(\d+)\s+wire bits",
        "public_wires": r"\s+(\d+)\s+public wires",
        "public_wire_bits": r"\s+(\d+)\s+public wire bits",
        "ports": r"\s+(\d+)\s+ports",
        "port_bits": r"\s+(\d+)\s+port bits",
        "cells": r"\s+(\d+)\s+cells",
    }

    for name, pattern in patterns.items():

        match = re.search(
            pattern,
            stdout,
            re.IGNORECASE,
        )

        if match:
            metrics[name] = int(match.group(1))

    return metrics