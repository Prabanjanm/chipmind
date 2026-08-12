from app.parsers.liberty_parser import (
    parse_liberty_cell_areas,
    calculate_total_cell_area,
)


LIBERTY = (
    r"tech\nangate45"
    r"\NangateOpenCellLibrary_typical.lib"
)


cell_areas = parse_liberty_cell_areas(LIBERTY)

print("Number of cells:", len(cell_areas))

for name in [
    "AND2_X1",
    "AND3_X1",
    "AOI21_X1",
    "INV_X1",
    "NAND2_X1",
    "XOR2_X1",
]:
    print(name, "=", cell_areas.get(name))


cell_counts = {
    "AND2_X1": 3,
    "AND3_X1": 2,
    "AOI21_X1": 6,
    "AOI22_X1": 1,
    "INV_X1": 10,
    "NAND2_X1": 18,
    "NAND3_X1": 9,
    "NOR2_X1": 9,
    "OAI211_X1": 8,
    "OAI21_X1": 11,
    "OAI221_X1": 3,
    "OR2_X1": 5,
    "OR3_X1": 6,
    "XNOR2_X1": 2,
    "XOR2_X1": 6,
}


total = calculate_total_cell_area(
    cell_counts,
    cell_areas,
)

print("TOTAL CELL AREA:", total)