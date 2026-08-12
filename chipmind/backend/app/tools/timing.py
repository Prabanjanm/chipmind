from pathlib import Path

from app.parsers.liberty_parser import (
    parse_liberty_cell_delays,
    parse_liberty_cell_ports,
)
from app.parsers.timing_parser import (
    compute_critical_path,
    parse_yosys_netlist,
)


class TimingTool:
    """
    Liberty-based static timing estimate.

    There is no bundled STA/PnR engine (OpenSTA/OpenROAD) in the current
    OSS CAD Suite build, so timing is estimated from the Yosys-mapped
    netlist using worst-case per-cell delays pulled from the same
    Nangate45 Liberty file already used for area.
    """

    def __init__(self, liberty_file: str):
        self.liberty_file = liberty_file

    def analyze(
        self,
        netlist_json: str,
        top_module: str | None = None,
    ) -> dict:

        if not Path(netlist_json).exists():
            return {
                "status": "failed",
                "error": f"Netlist JSON not found: {netlist_json}",
            }

        try:
            cell_delays = parse_liberty_cell_delays(self.liberty_file)
            cell_ports = parse_liberty_cell_ports(self.liberty_file)
            netlist = parse_yosys_netlist(netlist_json, cell_ports, top_module)
            result = compute_critical_path(netlist, cell_delays)

        except Exception as exc:
            return {
                "status": "failed",
                "error": str(exc),
            }

        return {
            "status": "passed",
            **result,
        }
