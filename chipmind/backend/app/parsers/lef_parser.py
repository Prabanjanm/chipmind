import re

_MACRO_BLOCK = re.compile(
    r"MACRO\s+(\S+)\s+(.*?)\nEND\s+\1",
    re.DOTALL,
)

_SIZE = re.compile(
    r"SIZE\s+([\d.]+)\s+BY\s+([\d.]+)\s*;",
)


def parse_lef_macro_sizes(lef_path: str) -> dict[str, tuple[float, float]]:
    """
    Extracts each MACRO's SIZE (width, height, in microns - the unit
    LEF itself uses) from a cell LEF file. This is the only place a
    standard cell's physical footprint is defined; DEF COMPONENTS only
    reference the macro name, not its dimensions.

    Returns {macro_name: (width_um, height_um)}. Unrecognized/malformed
    macros are skipped rather than guessed at.
    """

    text = _read(lef_path)

    sizes: dict[str, tuple[float, float]] = {}

    for match in _MACRO_BLOCK.finditer(text):
        name = match.group(1)
        body = match.group(2)

        size_match = _SIZE.search(body)

        if not size_match:
            continue

        sizes[name] = (float(size_match.group(1)), float(size_match.group(2)))

    return sizes


def _read(path: str) -> str:
    with open(path, "r", encoding="utf-8", errors="ignore") as f:
        return f.read()
