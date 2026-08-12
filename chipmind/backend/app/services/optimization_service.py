from datetime import datetime, timezone
from pathlib import Path

from app.agents.rtl_agent import RTLAgent
from app.services.analysis_service import AnalysisService
from app.services.design_service import design_service
from app.storage import memory_store, run_store
from app.utils.files import write_file
from app.utils.ids import generate_id


_METRIC_KEY_BY_BOTTLENECK = {
    "area": "area_um2",
    "timing": "delay_ns",
    "power": "total_power_mw",
}


class OptimizationService:
    """
    Runs exactly one AI-generated RTL optimization candidate through the
    full Phase 1-7 pipeline and decides whether to accept it over the
    baseline.

        baseline RTL -> Gemini candidate -> Verilator -> Yosys/ABC
        -> area + timing + power -> PPA comparison -> accept/reject

    This does not loop or retry - one candidate per call, as scoped for
    Phase 8. Every attempt (accepted or rejected) is appended to
    `memory_store` (storage/memory/optimization_memory.json) for later
    history/inspection.

    Caveat: acceptance is based on validation (Verilator), synthesis
    success, and the PPA metrics compared below - there is no formal
    equivalence check (e.g. `eqy`) confirming the candidate is
    functionally identical to the baseline. Gemini is instructed to
    preserve behavior, but that instruction is not independently
    verified here.
    """

    def __init__(
        self,
        analysis_service: AnalysisService,
        rtl_agent: RTLAgent,
        min_improvement_pct: float,
    ):
        self.analysis_service = analysis_service
        self.rtl_agent = rtl_agent
        self.min_improvement_pct = min_improvement_pct

    async def optimize_design(
        self,
        design: dict,
        top_module: str,
        rtl_content: bytes,
    ) -> dict:

        design_id = design["id"]
        project_id = design["project_id"]
        filename = design["filename"]

        # -----------------------------------------
        # 1. Baseline: run the existing RTL through
        #    the full analysis pipeline
        # -----------------------------------------

        baseline_run = await run_store.create_run(
            project_id=project_id,
            design_id=design_id,
        )

        baseline_rtl_path = (
            Path(baseline_run["path"]) / "input" / filename
        )

        await write_file(baseline_rtl_path, rtl_content)

        baseline_result = await self.analysis_service.analyze(
            rtl_file=str(baseline_rtl_path),
            top_module=top_module,
            work_dir=baseline_run["path"],
        )

        baseline_ppa = baseline_result.get("ppa", {})

        if (
            baseline_result["status"] != "completed"
            or baseline_ppa.get("status") != "passed"
        ):
            return await self._record(
                design=design,
                top_module=top_module,
                bottleneck=None,
                baseline_rtl=rtl_content,
                candidate_rtl=None,
                baseline_result=baseline_result,
                candidate_result=None,
                decision="rejected",
                reason="Baseline RTL failed validation/synthesis/PPA; cannot optimize an invalid baseline",
                new_design=None,
            )

        bottleneck = baseline_ppa["bottleneck"]

        # -----------------------------------------
        # 2. Ask Gemini for one optimized candidate
        # -----------------------------------------

        candidate_rtl_text = await self.rtl_agent.generate_candidate(
            rtl_code=rtl_content.decode("utf-8", errors="ignore"),
            top_module=top_module,
            bottleneck=bottleneck,
            ppa_summary=baseline_ppa["summary"],
            targets=baseline_ppa["targets"],
        )

        if candidate_rtl_text and not candidate_rtl_text.endswith("\n"):
            # Verilator (-Wall, unchanged from Phase 1) treats a missing
            # trailing newline as fatal; normalize so a cosmetic quirk
            # in Gemini's output formatting doesn't sink a candidate.
            candidate_rtl_text += "\n"

        candidate_rtl = candidate_rtl_text.encode("utf-8")

        if not candidate_rtl_text.strip():
            return await self._record(
                design=design,
                top_module=top_module,
                bottleneck=bottleneck,
                baseline_rtl=rtl_content,
                candidate_rtl=candidate_rtl,
                baseline_result=baseline_result,
                candidate_result=None,
                decision="rejected",
                reason="Gemini returned an empty RTL candidate",
                new_design=None,
            )

        # -----------------------------------------
        # 3. Run the candidate through the same
        #    pipeline, in its own isolated run dir
        # -----------------------------------------

        candidate_run = await run_store.create_run(
            project_id=project_id,
            design_id=design_id,
        )

        candidate_rtl_path = (
            Path(candidate_run["path"]) / "input" / filename
        )

        await write_file(candidate_rtl_path, candidate_rtl)

        candidate_result = await self.analysis_service.analyze(
            rtl_file=str(candidate_rtl_path),
            top_module=top_module,
            work_dir=candidate_run["path"],
        )

        # -----------------------------------------
        # 4. Decide accept/reject
        # -----------------------------------------

        decision, reason = self._decide(
            bottleneck=bottleneck,
            baseline_ppa=baseline_ppa,
            candidate_result=candidate_result,
        )

        new_design = None

        if decision == "accepted":
            new_design = await design_service.save_optimized_version(
                project_id=project_id,
                filename=filename,
                content=candidate_rtl,
            )

        return await self._record(
            design=design,
            top_module=top_module,
            bottleneck=bottleneck,
            baseline_rtl=rtl_content,
            candidate_rtl=candidate_rtl,
            baseline_result=baseline_result,
            candidate_result=candidate_result,
            decision=decision,
            reason=reason,
            new_design=new_design,
        )

    def _decide(
        self,
        bottleneck: str,
        baseline_ppa: dict,
        candidate_result: dict,
    ) -> tuple[str, str]:

        if candidate_result["status"] != "completed":
            failed_stage = candidate_result.get("stage", "unknown")
            return (
                "rejected",
                f"Candidate is invalid: failed at the {failed_stage} stage",
            )

        candidate_ppa = candidate_result.get("ppa", {})

        if candidate_ppa.get("status") != "passed":
            return (
                "rejected",
                f"Candidate PPA analysis failed: {candidate_ppa.get('error', 'unknown error')}",
            )

        metric_key = _METRIC_KEY_BY_BOTTLENECK[bottleneck]

        baseline_value = baseline_ppa["summary"][metric_key]
        candidate_value = candidate_ppa["summary"][metric_key]

        if baseline_value:
            improvement_pct = (
                (baseline_value - candidate_value) / baseline_value * 100
            )
        else:
            improvement_pct = 0.0

        if improvement_pct < self.min_improvement_pct:
            return (
                "rejected",
                f"Candidate did not improve {bottleneck} enough "
                f"({improvement_pct:.2f}% < required {self.min_improvement_pct}%)",
            )

        candidate_utilization = candidate_ppa["utilization"]

        for objective, ratio in candidate_utilization.items():

            if objective == bottleneck:
                continue

            if ratio > 1.0:
                return (
                    "rejected",
                    f"Candidate improved {bottleneck} but pushed {objective} "
                    f"over its target budget (utilization {ratio:.2f})",
                )

        return (
            "accepted",
            f"Candidate improved {bottleneck} by {improvement_pct:.2f}% "
            f"({baseline_value} -> {candidate_value}) while keeping "
            f"timing and power within their target budgets",
        )

    async def _record(
        self,
        design: dict,
        top_module: str,
        bottleneck: str | None,
        baseline_rtl: bytes,
        candidate_rtl: bytes | None,
        baseline_result: dict,
        candidate_result: dict | None,
        decision: str,
        reason: str,
        new_design: dict | None,
    ) -> dict:

        record = {
            "id": generate_id("opt"),
            "design_id": design["id"],
            "project_id": design["project_id"],
            "top_module": top_module,
            "bottleneck_targeted": bottleneck,
            "baseline_rtl": baseline_rtl.decode("utf-8", errors="ignore"),
            "candidate_rtl": (
                candidate_rtl.decode("utf-8", errors="ignore")
                if candidate_rtl
                else None
            ),
            "baseline_metrics": baseline_result.get("ppa"),
            "candidate_metrics": (
                candidate_result.get("ppa") if candidate_result else None
            ),
            "candidate_validation": (
                candidate_result.get("validation") if candidate_result else None
            ),
            "decision": decision,
            "reason": reason,
            "new_design_id": new_design["id"] if new_design else None,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

        await memory_store.append(record)

        return record
