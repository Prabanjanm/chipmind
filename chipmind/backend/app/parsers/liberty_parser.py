import re
from pathlib import Path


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