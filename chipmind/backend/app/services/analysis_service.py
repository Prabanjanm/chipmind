from pathlib import Path

from app.tools.verilator import VerilatorTool
from app.tools.yosys import YosysTool
from app.tools.timing import TimingTool
from app.tools.power import PowerTool
from app.services.ppa_service import PPAService

from app.parsers.yosys_parser import (
    parse_yosys_statistics,
)

from app.parsers.liberty_parser import (
    parse_liberty_cell_areas,
    calculate_total_cell_area,
)


class AnalysisService:

    def __init__(
        self,
        oss_cad_suite: str,
        liberty_file: str,
        switching_activity: float = 0.1,
        clock_frequency_mhz: float = 100.0,
        target_area_um2: float = 200.0,
        target_delay_ns: float = 5.0,
        target_power_mw: float = 10.0,
    ):
        self.verilator = VerilatorTool(
            oss_cad_suite
        )

        self.yosys = YosysTool(
            oss_cad_suite
        )

        self.timing = TimingTool(
            liberty_file
        )

        self.power = PowerTool(
            liberty_file,
            switching_activity,
            clock_frequency_mhz,
        )

        self.ppa = PPAService(
            target_area_um2,
            target_delay_ns,
            target_power_mw,
        )

        self.liberty_file = liberty_file

    async def analyze(
        self,
        rtl_file: str,
        top_module: str,
        work_dir: str | None = None,
    ):

        # ---------------------------------
        # 1. Verilator RTL validation
        # ---------------------------------

        verilator_result = await self.verilator.lint(
            rtl_file=rtl_file,
            cwd=work_dir,
        )

        validation = {
            "status": (
                "passed"
                if verilator_result.success
                else "failed"
            ),
            "return_code": (
                verilator_result.return_code
            ),
            "stdout": (
                verilator_result.stdout
            ),
            "stderr": (
                verilator_result.stderr
            ),
        }

        # Don't synthesize invalid RTL

        if not verilator_result.success:
            return {
                "status": "failed",
                "stage": "verilator",
                "validation": validation,
            }

        # ---------------------------------
        # 2. Yosys synthesis
        # ---------------------------------

        netlist_json = (
            str(Path(work_dir) / "yosys" / "netlist.json")
            if work_dir
            else None
        )

        yosys_result = await self.yosys.synthesize(
            rtl_file=rtl_file,
            top_module=top_module,
            cwd=work_dir,
            netlist_json=netlist_json,
        )

        # ---------------------------------
        # 3. Parse Yosys statistics
        # ---------------------------------

        metrics = parse_yosys_statistics(
            yosys_result.stdout
        )

        # ---------------------------------
        # 4. Calculate cell area
        # ---------------------------------

        area = {}

        if yosys_result.success:

            cell_areas = parse_liberty_cell_areas(
                self.liberty_file
            )

            total_cell_area = (
                calculate_total_cell_area(
                    metrics["cell_types"],
                    cell_areas,
                )
            )

            area = {
                "total_cell_area": total_cell_area,
            }

        # ---------------------------------
        # 5. Build synthesis result
        # ---------------------------------

        synthesis = {
            "status": (
                "passed"
                if yosys_result.success
                else "failed"
            ),
            "return_code": (
                yosys_result.return_code
            ),
            "metrics": metrics,
            "area": area,
            "stdout": yosys_result.stdout,
            "stderr": yosys_result.stderr,
        }

        # ---------------------------------
        # 6. Handle synthesis failure
        # ---------------------------------

        if not yosys_result.success:
            return {
                "status": "failed",
                "stage": "yosys",
                "validation": validation,
                "synthesis": synthesis,
            }

        # ---------------------------------
        # 7. Timing analysis (Liberty-based estimate)
        # ---------------------------------

        timing = (
            self.timing.analyze(
                netlist_json=netlist_json,
                top_module=top_module,
            )
            if netlist_json
            else {
                "status": "failed",
                "error": "No work_dir provided; netlist was not written",
            }
        )

        # ---------------------------------
        # 8. Power analysis (Liberty-based estimate)
        # ---------------------------------

        power = self.power.analyze(
            cell_types=metrics["cell_types"],
        )

        # ---------------------------------
        # 9. Unified PPA + bottleneck identification
        # ---------------------------------

        ppa = self.ppa.summarize(
            synthesis=synthesis,
            timing=timing,
            power=power,
        )

        # ---------------------------------
        # 10. Completed
        # ---------------------------------

        return {
            "status": "completed",
            "validation": validation,
            "synthesis": synthesis,
            "timing": timing,
            "power": power,
            "ppa": ppa,
        }