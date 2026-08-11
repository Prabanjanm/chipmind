import re


def parse_yosys_stats(
    output: str,
) -> dict:

    result = {
        "cells": 0,
        "wires": 0,
        "wire_bits": 0,
        "memory_bits": 0,
    }

    patterns = {
        "cells": r"Number of cells:\s+(\d+)",
        "wires": r"Number of wires:\s+(\d+)",
        "wire_bits": r"Number of wire bits:\s+(\d+)",
        "memory_bits": r"Number of memory bits:\s+(\d+)",
    }

    for key, pattern in patterns.items():

        match = re.search(
            pattern,
            output,
        )

        if match:
            result[key] = int(
                match.group(1)
            )

    return result