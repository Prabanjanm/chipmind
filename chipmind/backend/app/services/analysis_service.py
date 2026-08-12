import logging
import traceback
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

from app.core.pipeline_logging import (
    StageLogger,
    banner,
)

_ANALYSIS_STAGE_COUNT = 7

logger = logging.getLogger("chipmind.analysis")


def _log_exception(step: str, exc: Exception, **info) -> None:
    """
    Surface the real exception for a pipeline step instead of letting it
    disappear into a generic "analysis failed" - exact type, message,
    full traceback, plus whatever paths/commands are relevant to that
    step. Never swallows: callers re-raise after calling this.
    """
    logger.error("[%s] EXCEPTION: %s: %s", step, type(exc).__name__, exc)
    for key, value in info.items():
        if value is None:
            continue
        logger.error("    %s: %s", key, value)
    logger.error("    Traceback:\n%s", traceback.format_exc())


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
        design_id: str | None = None,
        project_id: str | None = None,
        phase: str | None = None,
    ):

        # StageLogger is kept only for its elapsed-time bookkeeping here -
        # per-stage START/SUCCESS/FAILED lines below use the exact tags
        # requested for debugging, not StageLogger's own "[i/7] Name -
        # VERB" format (that format is still used as-is in
        # optimization_service.py, unchanged).
        stage = StageLogger(_ANALYSIS_STAGE_COUNT)

        banner(
            f"CHIPMIND ANALYSIS STARTED{f' - {phase}' if phase else ''}"
        )

        logger.info("[ANALYSIS] START")
        logger.info("[ANALYSIS] Design ID: %s", design_id)
        logger.info("[ANALYSIS] RTL path: %s", rtl_file)
        logger.info("[ANALYSIS] Top module: %s", top_module)

        # ---------------------------------
        # 1. Verilator RTL validation
        # ---------------------------------

        logger.info("[1] Verilator START")

        try:
            verilator_result = await self.verilator.lint(
                rtl_file=rtl_file,
                cwd=work_dir,
            )
        except Exception as exc:
            _log_exception(
                "1] Verilator",
                exc,
                **{"RTL path": rtl_file, "Work dir": work_dir},
            )
            banner(f"CHIPMIND ANALYSIS FAILED ({stage.total_elapsed():.3f}s)")
            raise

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
            logger.error("[1] Verilator FAILED")
            logger.error("    Command: %s", verilator_result.command)
            logger.error("    Return code: %s", verilator_result.return_code)
            logger.error("    RTL path: %s", rtl_file)
            if verilator_result.stderr.strip():
                logger.error("    stderr:\n%s", verilator_result.stderr.strip())
            if verilator_result.stdout.strip():
                logger.error("    stdout:\n%s", verilator_result.stdout.strip())
            banner(f"CHIPMIND ANALYSIS FAILED ({stage.total_elapsed():.3f}s)")
            return {
                "status": "failed",
                "stage": "verilator",
                "validation": validation,
            }

        logger.info("[1] Verilator SUCCESS")

        # ---------------------------------
        # 2. Yosys synthesis
        # ---------------------------------

        logger.info("[2] Yosys START")

        netlist_json = (
            str(Path(work_dir) / "yosys" / "netlist.json")
            if work_dir
            else None
        )

        try:
            yosys_result = await self.yosys.synthesize(
                rtl_file=rtl_file,
                top_module=top_module,
                cwd=work_dir,
                netlist_json=netlist_json,
            )
        except Exception as exc:
            _log_exception(
                "2] Yosys",
                exc,
                **{
                    "RTL path": rtl_file,
                    "Top module": top_module,
                    "Netlist JSON": netlist_json,
                    "Work dir": work_dir,
                },
            )
            banner(f"CHIPMIND ANALYSIS FAILED ({stage.total_elapsed():.3f}s)")
            raise

        # ---------------------------------
        # 3. Parse Yosys statistics
        # ---------------------------------

        try:
            metrics = parse_yosys_statistics(
                yosys_result.stdout
            )
        except Exception as exc:
            _log_exception(
                "2] Yosys (parse statistics)",
                exc,
                **{"Yosys stdout length": len(yosys_result.stdout)},
            )
            banner(f"CHIPMIND ANALYSIS FAILED ({stage.total_elapsed():.3f}s)")
            raise

        # ---------------------------------
        # 4. Calculate cell area
        # ---------------------------------

        area = {}

        if yosys_result.success:

            try:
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
            except Exception as exc:
                _log_exception(
                    "4] Area",
                    exc,
                    **{"Liberty file": self.liberty_file},
                )
                banner(f"CHIPMIND ANALYSIS FAILED ({stage.total_elapsed():.3f}s)")
                raise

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
            logger.error("[2] Yosys FAILED")
            logger.error("    Command: %s", yosys_result.command)
            logger.error("    Return code: %s", yosys_result.return_code)
            logger.error("    RTL path: %s", rtl_file)
            logger.error("    Netlist JSON: %s", netlist_json)
            if yosys_result.stderr.strip():
                logger.error("    stderr:\n%s", yosys_result.stderr.strip())
            if yosys_result.stdout.strip():
                # Yosys stdout can be very long (full synthesis log) -
                # the failure detail is almost always near the end.
                logger.error(
                    "    stdout (tail):\n%s",
                    yosys_result.stdout.strip()[-2000:],
                )
            banner(f"CHIPMIND ANALYSIS FAILED ({stage.total_elapsed():.3f}s)")
            return {
                "status": "failed",
                "stage": "yosys",
                "validation": validation,
                "synthesis": synthesis,
            }

        logger.info("[2] Yosys SUCCESS")
        logger.info("    Cells: %s", metrics["cells"])

        # Technology mapping (techmap + ABC/Nangate45) runs as part of the
        # same Yosys invocation above - logged as its own stage since it
        # is a distinct conceptual step in the pipeline, not a separate
        # tool call.
        logger.info("[3] Technology Mapping START")
        logger.info("[3] Technology Mapping SUCCESS")
        logger.info("    Library: Nangate45")

        logger.info("[4] Area START")
        logger.info("[4] Area SUCCESS")
        logger.info("    Area: %.3f um^2", area["total_cell_area"])

        # ---------------------------------
        # 7. Timing analysis (Liberty-based estimate)
        # ---------------------------------

        logger.info("[5] Timing START")

        try:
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
        except Exception as exc:
            _log_exception(
                "5] Timing",
                exc,
                **{"Netlist JSON": netlist_json, "Top module": top_module},
            )
            banner(f"CHIPMIND ANALYSIS FAILED ({stage.total_elapsed():.3f}s)")
            raise

        if timing.get("status") == "passed":
            logger.info("[5] Timing SUCCESS")
            logger.info("    Delay: %.6f ns", timing["worst_delay"])
            logger.info("    Logic Depth: %s", timing["logic_depth"])
        else:
            logger.error("[5] Timing FAILED")
            logger.error("    Netlist JSON: %s", netlist_json)
            logger.error(
                "    Error: %s", timing.get("error", "Timing analysis failed")
            )

        # ---------------------------------
        # 8. Power analysis (Liberty-based estimate)
        # ---------------------------------

        logger.info("[6] Power START")

        try:
            power = self.power.analyze(
                cell_types=metrics["cell_types"],
            )
        except Exception as exc:
            _log_exception("6] Power", exc)
            banner(f"CHIPMIND ANALYSIS FAILED ({stage.total_elapsed():.3f}s)")
            raise

        if power.get("status") == "passed":
            logger.info("[6] Power SUCCESS")
            logger.info("    Power: %.6f mW", power["total_power_mw"])
        else:
            logger.error("[6] Power FAILED")
            logger.error(
                "    Error: %s", power.get("error", "Power analysis failed")
            )

        # ---------------------------------
        # 9. Unified PPA + bottleneck identification
        # ---------------------------------

        logger.info("[7] PPA START")

        try:
            ppa = self.ppa.summarize(
                synthesis=synthesis,
                timing=timing,
                power=power,
            )
        except Exception as exc:
            _log_exception("7] PPA", exc)
            banner(f"CHIPMIND ANALYSIS FAILED ({stage.total_elapsed():.3f}s)")
            raise

        if ppa.get("status") == "passed":
            logger.info("[7] PPA SUCCESS")
            logger.info("    Bottleneck: %s", ppa["bottleneck"].upper())
        else:
            logger.error("[7] PPA FAILED")
            logger.error("    Error: %s", ppa.get("error", "PPA analysis failed"))

        # ---------------------------------
        # 10. Completed
        # ---------------------------------

        banner(f"CHIPMIND ANALYSIS COMPLETED ({stage.total_elapsed():.3f}s)")

        return {
            "status": "completed",
            "validation": validation,
            "synthesis": synthesis,
            "timing": timing,
            "power": power,
            "ppa": ppa,
        }
