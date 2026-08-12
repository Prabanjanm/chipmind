import re

_UNITS = re.compile(r"UNITS\s+DISTANCE\s+MICRONS\s+(\d+)\s*;")
_DESIGN = re.compile(r"DESIGN\s+(\S+)\s*;")
_DIEAREA = re.compile(r"DIEAREA\s+((?:\(\s*-?\d+\s+-?\d+\s*\)\s*)+)\s*;")
_POINT = re.compile(r"\(\s*(-?\d+)\s+(-?\d+)\s*\)")

_ROW = re.compile(
    r"ROW\s+\S+\s+\S+\s+(-?\d+)\s+(-?\d+)\s+\S+\s+"
    r"DO\s+(\d+)\s+BY\s+(\d+)\s+STEP\s+(-?\d+)\s+(-?\d+)\s*;"
)

_COMPONENTS_BLOCK = re.compile(
    r"COMPONENTS\s+\d+\s*;(.*?)END\s+COMPONENTS",
    re.DOTALL,
)
_COMPONENT_STMT = re.compile(
    r"-\s+(\S+)\s+(\S+)\s*(.*?);",
    re.DOTALL,
)
_PLACED = re.compile(
    r"(?:PLACED|FIXED)\s+\(\s*(-?\d+)\s+(-?\d+)\s*\)\s+(\S+)"
)

_NETS_BLOCK = re.compile(
    r"\bNETS\s+\d+\s*;(.*?)END\s+NETS",
    re.DOTALL,
)
_NET_STMT = re.compile(
    r"-\s+(\S+)\s*(.*?);",
    re.DOTALL,
)
_NET_CONNECTION = re.compile(
    r"\(\s*(\S+)\s+(\S+)\s*\)"
)


def parse_def(
    def_text: str,
    macro_sizes: dict[str, tuple[float, float]] | None = None,
) -> dict:
    """
    Parses a real DEF file (as written by OpenROAD's `write_def`) into
    a structured dict. Every value here is derived directly from the
    DEF text - nothing is invented for fields DEF doesn't carry (e.g.
    per-instance delay/power, which DEF has no concept of).

    Returns:
      {
        "design_name": str | None,
        "units_microns": int,   # DB units per micron, for unit conversion
        "die": {"width_um": float, "height_um": float,
                "x0_um": float, "y0_um": float},
        "core": {"width_um": float, "height_um": float,
                 "x0_um": float, "y0_um": float} | None,
        "components": [
            {"id": str, "type": str, "x_um": float, "y_um": float,
             "orientation": str, "fixed": bool,
             "width_um": float | None, "height_um": float | None},
            ...
        ],
        "nets": [
            {"name": str, "connections": [{"instance": str, "pin": str}, ...],
             "routed": bool},
            ...
        ],
      }
    """

    macro_sizes = macro_sizes or {}

    units_match = _UNITS.search(def_text)
    units_microns = int(units_match.group(1)) if units_match else 1000

    def to_um(v: int) -> float:
        return v / units_microns

    design_match = _DESIGN.search(def_text)
    design_name = design_match.group(1) if design_match else None

    die = _parse_die(def_text, to_um)
    core = _parse_core(def_text, to_um)
    components = _parse_components(def_text, to_um, macro_sizes)
    nets = _parse_nets(def_text)

    return {
        "design_name": design_name,
        "units_microns": units_microns,
        "die": die,
        "core": core,
        "components": components,
        "nets": nets,
    }


def _parse_die(def_text: str, to_um) -> dict | None:

    match = _DIEAREA.search(def_text)

    if not match:
        return None

    points = [
        (int(x), int(y)) for x, y in _POINT.findall(match.group(1))
    ]

    if not points:
        return None

    xs = [p[0] for p in points]
    ys = [p[1] for p in points]

    x0, x1 = min(xs), max(xs)
    y0, y1 = min(ys), max(ys)

    return {
        "x0_um": to_um(x0),
        "y0_um": to_um(y0),
        "width_um": to_um(x1 - x0),
        "height_um": to_um(y1 - y0),
    }


def _parse_core(def_text: str, to_um) -> dict | None:
    """
    DEF has no explicit "core" keyword - the core boundary is the
    union of all placement ROWs, which is the real, standard way
    OpenROAD/DEF readers derive it.
    """

    rows = _ROW.findall(def_text)

    if not rows:
        return None

    x0 = min(int(r[0]) for r in rows)
    y0 = min(int(r[1]) for r in rows)
    x1 = max(int(r[0]) + int(r[2]) * int(r[4]) for r in rows)
    y1 = max(int(r[1]) + int(r[3]) * int(r[5]) for r in rows)

    return {
        "x0_um": to_um(x0),
        "y0_um": to_um(y0),
        "width_um": to_um(x1 - x0),
        "height_um": to_um(y1 - y0),
    }


def _parse_components(
    def_text: str,
    to_um,
    macro_sizes: dict[str, tuple[float, float]],
) -> list[dict]:

    block_match = _COMPONENTS_BLOCK.search(def_text)

    if not block_match:
        return []

    components = []

    for stmt in _COMPONENT_STMT.finditer(block_match.group(1)):

        inst_id, cell_type, rest = stmt.groups()

        placed = _PLACED.search(rest)

        if not placed:
            # Unplaced component (no PLACED/FIXED yet) - still real,
            # just report it without coordinates rather than at (0,0).
            components.append(
                {
                    "id": inst_id,
                    "type": cell_type,
                    "x_um": None,
                    "y_um": None,
                    "orientation": None,
                    "fixed": "FIXED" in rest,
                    "width_um": macro_sizes.get(cell_type, (None, None))[0],
                    "height_um": macro_sizes.get(cell_type, (None, None))[1],
                }
            )
            continue

        x, y, orient = placed.groups()
        width, height = macro_sizes.get(cell_type, (None, None))

        components.append(
            {
                "id": inst_id,
                "type": cell_type,
                "x_um": to_um(int(x)),
                "y_um": to_um(int(y)),
                "orientation": orient,
                "fixed": "FIXED" in rest,
                "width_um": width,
                "height_um": height,
            }
        )

    return components


def _parse_nets(def_text: str) -> list[dict]:

    block_match = _NETS_BLOCK.search(def_text)

    if not block_match:
        return []

    nets = []

    for stmt in _NET_STMT.finditer(block_match.group(1)):

        name, rest = stmt.groups()

        # Connection pairs `( instance pin )` only ever appear before
        # the first `+` (ROUTED/NEW/etc. routing-geometry clauses come
        # after it, and also contain `( x y )` coordinate pairs that
        # must not be mistaken for connections).
        connections_part = rest.split("+", 1)[0]

        connections = [
            {"instance": inst, "pin": pin}
            for inst, pin in _NET_CONNECTION.findall(connections_part)
        ]

        routed = "ROUTED" in rest or "NEW" in rest

        nets.append(
            {
                "name": name,
                "connections": connections,
                "routed": routed,
            }
        )

    return nets
