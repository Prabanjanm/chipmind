import json
import logging
import time
from pathlib import Path

from app.parsers.def_parser import parse_def
from app.parsers.lef_parser import parse_lef_macro_sizes
from app.tools.openroad import MissingDependencyError, OpenROADTool
from app.tools.yosys_netlist import YosysNetlistTool

logger = logging.getLogger("chipmind.physical")

_RULE = "=" * 50


class PhysicalDesignError(Exception):
    """
    Raised when the physical design flow fails at any real stage
    (synthesis-for-placement, OpenROAD itself, or DEF not being
    produced). Carries the real underlying error text - never
    swallowed into a generic message.
    """


class PhysicalDesignService:
    """
    Phase 10: RTL -> Yosys/ABC (Nangate45) -> OpenROAD (floorplan,
    placement, routing) -> DEF -> parsed structured JSON for the 3D
    frontend.

    Does not touch the existing Phase 1-9 Verilator/Yosys/ABC/timing/
    power/PPA/Gemini/EQY services or tools - this is new, additive
    infrastructure that happens to reuse the same Nangate45 Liberty
    file and OSS CAD Suite Yosys binary via a separate wrapper
    (YosysNetlistTool), and stops with a clear error rather than
    fabricating layout data if OpenROAD or the Nangate45 LEF files are
    not available.
    """

    def __init__(
        self,
        oss_cad_suite: str,
        liberty_file: str,
        openroad_executable: str | None,
        tech_lef: str,
        cell_lef: str,
        utilization: float,
        aspect_ratio: float,
        core_margin_um: float,
    ):
        self.liberty_file = liberty_file
        self.yosys_netlist = YosysNetlistTool(oss_cad_suite)
        self.openroad = OpenROADTool(
            openroad_executable=openroad_executable,
            tech_lef=tech_lef,
            cell_lef=cell_lef,
            liberty_file=liberty_file,
        )
        self.utilization = utilization
        self.aspect_ratio = aspect_ratio
        self.core_margin_um = core_margin_um

    async def run(
        self,
        design_id: str,
        top_module: str,
        rtl_file: str,
        work_dir: str,
    ) -> dict:

        started_at = time.perf_counter()
        work = Path(work_dir)
        physical_dir = work / "physical"
        physical_dir.mkdir(parents=True, exist_ok=True)

        netlist_path = physical_dir / "netlist.v"
        tcl_path = physical_dir / "run.tcl"
        openroad_log_path = physical_dir / "openroad.log"
        def_path = physical_dir / "output.def"
        json_path = physical_dir / "physical.json"

        logger.info("\n%s\nCHIPMIND PHYSICAL DESIGN\n%s", _RULE, _RULE)
        logger.info("Design ID: %s", design_id)
        logger.info("Top Module: %s", top_module)
        logger.info("Netlist path: %s", netlist_path)
        logger.info("Liberty path: %s", self.liberty_file)
        logger.info("Tech LEF path: %s", self.openroad.tech_lef)
        logger.info("Cell LEF path: %s", self.openroad.cell_lef)
        logger.info("DEF path: %s", def_path)

        # -----------------------------------------
        # Dependency check - stop immediately and
        # honestly if anything required is missing
        # -----------------------------------------

        missing = self.openroad.check_dependencies()

        if missing:
            reason = (
                "Physical design cannot run - missing required "
                "dependencies: " + "; ".join(missing)
            )
            logger.error("[PHYSICAL DESIGN] FAILED: %s", reason)
            logger.info("\n%s\nPHYSICAL DESIGN FAILED\n%s", _RULE, _RULE)
            raise MissingDependencyError(reason)

        openroad_version = await self.openroad.get_version()
        logger.info("OpenROAD version: %s", openroad_version or "unknown")

        # -----------------------------------------
        # [1] RTL loaded / [2] Technology loaded -
        # synthesize a gate-level, Nangate45-mapped
        # netlist for OpenROAD to read
        # -----------------------------------------

        logger.info("[1] RTL loaded")

        try:
            netlist_result = await self.yosys_netlist.synthesize_netlist(
                rtl_file=rtl_file,
                top_module=top_module,
                liberty_file=self.liberty_file,
                netlist_output=str(netlist_path),
                cwd=str(physical_dir),
            )
        except FileNotFoundError as exc:
            logger.error("[PHYSICAL DESIGN] FAILED: %s", exc)
            raise PhysicalDesignError(str(exc)) from exc

        if not netlist_result.success or not netlist_path.exists():
            reason = (
                "Yosys failed to produce a gate-level netlist for "
                f"OpenROAD: {netlist_result.stderr.strip() or netlist_result.stdout.strip()}"
            )
            logger.error("[PHYSICAL DESIGN] FAILED: %s", reason)
            logger.info("\n%s\nPHYSICAL DESIGN FAILED\n%s", _RULE, _RULE)
            raise PhysicalDesignError(reason)

        logger.info("[2] Technology files loaded")

        # -----------------------------------------
        # [3]-[7]: OpenROAD floorplan, placement,
        # routing, DEF write
        # -----------------------------------------

        script = self.openroad.build_tcl_script(
            rtl_file=str(netlist_path),
            top_module=top_module,
            def_output=str(def_path),
            utilization=self.utilization,
            aspect_ratio=self.aspect_ratio,
            core_margin_um=self.core_margin_um,
        )

        tcl_path.write_text(script, encoding="utf-8")

        logger.info("[3] OpenROAD started")

        openroad_result = await self.openroad.run_script(
            script_path=str(tcl_path),
            cwd=str(physical_dir),
        )

        openroad_log_path.write_text(
            "STDOUT:\n"
            + openroad_result.stdout
            + "\n\nSTDERR:\n"
            + openroad_result.stderr,
            encoding="utf-8",
        )

        stages_reached = set(
            line.split()[-1]
            for line in openroad_result.stdout.splitlines()
            if line.startswith("CHIPMIND_STAGE ")
        )

        if "initialize_floorplan" in stages_reached:
            logger.info("[4] Floorplan created")

        placement_status = (
            "completed" if "detailed_placement" in stages_reached else "failed"
        )

        if placement_status == "completed":
            logger.info("[5] Placement completed")

        routing_status = (
            "completed"
            if "CHIPMIND_ROUTE_OK" in openroad_result.stdout
            else "failed"
            if "CHIPMIND_ROUTE_FAILED" in openroad_result.stdout
            else "not_attempted"
        )

        if routing_status == "completed":
            logger.info("[6] Routing completed")
        else:
            logger.warning(
                "[6] Routing %s - DEF will contain placement only",
                routing_status,
            )

        if not openroad_result.success and not def_path.exists():
            reason = (
                "OpenROAD did not complete "
                f"(return code {openroad_result.return_code}): "
                f"{openroad_result.stderr.strip() or openroad_result.stdout.strip()[-2000:]}"
            )
            logger.error("[PHYSICAL DESIGN] FAILED: %s", reason)
            logger.info("\n%s\nPHYSICAL DESIGN FAILED\n%s", _RULE, _RULE)
            raise PhysicalDesignError(reason)

        if not def_path.exists():
            reason = "OpenROAD ran but did not produce a DEF file"
            logger.error("[PHYSICAL DESIGN] FAILED: %s", reason)
            logger.info("\n%s\nPHYSICAL DESIGN FAILED\n%s", _RULE, _RULE)
            raise PhysicalDesignError(reason)

        logger.info("[7] DEF generated")

        # -----------------------------------------
        # [8] Parse DEF / [9] Build physical JSON
        # -----------------------------------------

        macro_sizes = parse_lef_macro_sizes(str(self.openroad.cell_lef))

        def_text = def_path.read_text(encoding="utf-8", errors="ignore")
        parsed = parse_def(def_text, macro_sizes)

        logger.info("[8] DEF parsed")

        layout = self._build_layout_json(parsed, top_module)

        json_path.write_text(
            json.dumps(layout, indent=2),
            encoding="utf-8",
        )

        logger.info("[9] Physical JSON generated")

        die_area = (
            parsed["die"]["width_um"] * parsed["die"]["height_um"]
            if parsed["die"]
            else 0.0
        )
        core_area = (
            parsed["core"]["width_um"] * parsed["core"]["height_um"]
            if parsed["core"]
            else 0.0
        )

        elapsed = time.perf_counter() - started_at

        logger.info("Cell count: %d", len(parsed["components"]))
        logger.info("Net count: %d", len(parsed["nets"]))
        logger.info("Die area: %.3f um^2", die_area)
        logger.info("Core area: %.3f um^2", core_area)
        logger.info("Placement status: %s", placement_status)
        logger.info("Routing status: %s", routing_status)
        logger.info(
            "\n%s\nPHYSICAL DESIGN COMPLETED (%.3fs)\n%s",
            _RULE,
            elapsed,
            _RULE,
        )

        return {
            "design_id": design_id,
            "top_module": top_module,
            "openroad_version": openroad_version,
            "liberty_path": self.liberty_file,
            "tech_lef_path": str(self.openroad.tech_lef),
            "cell_lef_path": str(self.openroad.cell_lef),
            "netlist_path": str(netlist_path),
            "def_path": str(def_path),
            "json_path": str(json_path),
            "cell_count": len(parsed["components"]),
            "net_count": len(parsed["nets"]),
            "die_width_um": parsed["die"]["width_um"] if parsed["die"] else None,
            "die_height_um": parsed["die"]["height_um"] if parsed["die"] else None,
            "core_width_um": parsed["core"]["width_um"] if parsed["core"] else None,
            "core_height_um": parsed["core"]["height_um"] if parsed["core"] else None,
            "die_area_um2": die_area,
            "core_area_um2": core_area,
            "placement_status": placement_status,
            "routing_status": routing_status,
            "status": "completed",
        }

    def _build_layout_json(self, parsed: dict, top_module: str) -> dict:
        """
        Converts the parsed DEF into the exact JSON contract the
        frontend's PhysicalLayout type expects. Only fields DEF/LEF
        actually carry are populated - per-instance delay/power are
        omitted entirely (not fabricated) since neither DEF nor a
        placement-only OpenROAD run computes them.
        """

        die = parsed["die"] or {"x0_um": 0.0, "y0_um": 0.0, "width_um": 0.0, "height_um": 0.0}
        ox, oy = die["x0_um"], die["y0_um"]

        cells = []

        for comp in parsed["components"]:

            if comp["x_um"] is None or comp["y_um"] is None:
                continue

            width = comp["width_um"] or 0.0
            height = comp["height_um"] or 0.0

            cells.append(
                {
                    "id": comp["id"],
                    "type": comp["type"],
                    "x": comp["x_um"] - ox,
                    "y": comp["y_um"] - oy,
                    "width": width,
                    "height": height,
                    "area": width * height,
                    "module": top_module,
                    "critical": False,
                    "ai_modified": False,
                    "orientation": comp["orientation"],
                    "fixed": comp["fixed"],
                }
            )

        nets = []

        for net in parsed["nets"]:

            if len(net["connections"]) < 1:
                continue

            source = net["connections"][0]["instance"]
            targets = [c["instance"] for c in net["connections"][1:]]

            nets.append(
                {
                    "id": net["name"],
                    "source": source,
                    "targets": targets,
                    "routed": net["routed"],
                }
            )

        modules = []

        if parsed["core"]:
            modules.append(
                {
                    "name": top_module,
                    "x": parsed["core"]["x0_um"] - ox,
                    "y": parsed["core"]["y0_um"] - oy,
                    "width": parsed["core"]["width_um"],
                    "height": parsed["core"]["height_um"],
                }
            )

        return {
            "die": {
                "width": die["width_um"],
                "height": die["height_um"],
            },
            "cells": cells,
            "nets": nets,
            "modules": modules,
        }
