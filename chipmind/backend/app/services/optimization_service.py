import logging
from datetime import datetime, timezone
from pathlib import Path

from app.agents.rtl_agent import RTLAgent
from app.llm.gemini import GeminiUnavailableError
from app.services.analysis_service import AnalysisService
from app.services.design_service import design_service
from app.services.equivalence_service import EquivalenceService
from app.storage import memory_store, run_store
from app.utils.files import write_file
from app.utils.ids import generate_id

from app.core.pipeline_logging import (
    StageLogger,
    banner,
    context,
)

logger = logging.getLogger("chipmind.optimization")


_METRIC_KEY_BY_BOTTLENECK = {
    "area": "area_um2",
    "timing": "delay_ns",
    "power": "total_power_mw",
}

_CANDIDATE_STAGE_COUNT = 3


class OptimizationService:
    """
    Runs the baseline RTL through the full Phase 1-7 analysis pipeline
    once, then repeatedly asks Gemini for an optimized candidate - each
    candidate independently proven equivalent via eqy (Phase 9) and
    scored on PPA (Phase 8) - accepting the first candidate that passes
    both, or giving up after `max_iterations` rejected attempts.

        baseline RTL -> [ Gemini candidate -> formal equivalence (eqy)
        -> [if equivalent] Verilator -> Yosys/ABC -> area + timing +
        power -> PPA comparison -> accept/reject ] x up to max_iterations

    Every attempt (accepted or rejected, at any iteration) is appended
    to `memory_store` (storage/memory/optimization_memory.json) for
    later history/inspection - so a single API call can produce several
    history entries, one per iteration actually attempted.

    A candidate must pass a formal equivalence check (eqy, from the OSS
    CAD Suite) against the baseline RTL before it is even synthesized -
    Gemini is instructed to preserve behavior, but that instruction is
    independently verified here rather than trusted. Synthesis/PPA
    analysis, and therefore acceptance, only run once equivalence has
    been proven; a candidate that fails equivalence is rejected and the
    loop moves on to the next iteration (baseline design is never
    overwritten by a rejected candidate).

    If Gemini itself is unavailable (GeminiUnavailableError, raised only
    after its own internal retry/backoff is exhausted), the whole loop
    aborts immediately rather than consuming an iteration - there is no
    point burning through 10 iterations against a Gemini outage.
    """

    def __init__(
        self,
        analysis_service: AnalysisService,
        rtl_agent: RTLAgent,
        equivalence_service: EquivalenceService,
        min_improvement_pct: float,
        max_iterations: int = 10,
    ):
        self.analysis_service = analysis_service
        self.rtl_agent = rtl_agent
        self.equivalence_service = equivalence_service
        self.min_improvement_pct = min_improvement_pct
        self.max_iterations = max_iterations

    async def optimize_design(
        self,
        design: dict,
        top_module: str,
        rtl_content: bytes,
    ) -> dict:

        design_id = design["id"]
        project_id = design["project_id"]
        filename = design["filename"]

        overall = StageLogger(1)

        banner("CHIPMIND AI OPTIMIZATION STARTED")
        context(
            **{
                "Design ID": design_id,
                "Project ID": project_id,
                "RTL File": filename,
                "Top Module": top_module,
                "Max Iterations": self.max_iterations,
            }
        )

        # -----------------------------------------
        # 1. Baseline: run the existing RTL through
        #    the full analysis pipeline (once - it
        #    doesn't change between iterations)
        # -----------------------------------------

        baseline_stage = StageLogger(1)
        baseline_stage.start("Baseline Analysis")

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
            design_id=design_id,
            project_id=project_id,
            phase="BASELINE",
        )

        baseline_ppa = baseline_result.get("ppa", {})

        if (
            baseline_result["status"] != "completed"
            or baseline_ppa.get("status") != "passed"
        ):
            baseline_stage.failed("Baseline RTL failed validation/synthesis/PPA")
            logger.info("[OPTIMIZATION] REJECTED")
            banner(
                f"CHIPMIND AI OPTIMIZATION COMPLETED - REJECTED ({overall.total_elapsed():.3f}s)"
            )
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
                equivalence_result=None,
                iteration=0,
            )

        baseline_stage.passed(Bottleneck=baseline_ppa["bottleneck"].upper())

        bottleneck = baseline_ppa["bottleneck"]

        # -----------------------------------------
        # 2. Repeatedly generate + evaluate a
        #    candidate until one is accepted, or
        #    max_iterations rejected attempts have
        #    been made
        # -----------------------------------------

        last_result: dict | None = None

        for iteration in range(1, self.max_iterations + 1):

            logger.info(
                "[OPTIMIZATION] Iteration %d/%d - generating candidate",
                iteration,
                self.max_iterations,
            )

            result = await self._attempt_candidate(
                design=design,
                top_module=top_module,
                rtl_content=rtl_content,
                baseline_rtl_path=baseline_rtl_path,
                baseline_result=baseline_result,
                baseline_ppa=baseline_ppa,
                bottleneck=bottleneck,
                iteration=iteration,
            )

            last_result = result

            if result["decision"] == "accepted":
                logger.info(
                    "[OPTIMIZATION] ACCEPTED on iteration %d/%d",
                    iteration,
                    self.max_iterations,
                )
                banner(
                    f"CHIPMIND AI OPTIMIZATION COMPLETED - ACCEPTED "
                    f"(iteration {iteration}/{self.max_iterations}, "
                    f"{overall.total_elapsed():.3f}s)"
                )
                return result

            logger.info(
                "[OPTIMIZATION] Iteration %d/%d REJECTED: %s",
                iteration,
                self.max_iterations,
                result["reason"],
            )

            if iteration < self.max_iterations:
                logger.info(
                    "[OPTIMIZATION] Generating a new candidate RTL "
                    "(attempt %d/%d)",
                    iteration + 1,
                    self.max_iterations,
                )

        logger.info(
            "[OPTIMIZATION] Max iterations (%d) reached without an "
            "accepted candidate",
            self.max_iterations,
        )
        banner(
            f"CHIPMIND AI OPTIMIZATION COMPLETED - REJECTED "
            f"(all {self.max_iterations} iterations, "
            f"{overall.total_elapsed():.3f}s)"
        )

        return last_result

    async def _attempt_candidate(
        self,
        design: dict,
        top_module: str,
        rtl_content: bytes,
        baseline_rtl_path: Path,
        baseline_result: dict,
        baseline_ppa: dict,
        bottleneck: str,
        iteration: int,
    ) -> dict:
        """
        One Gemini candidate -> eqy -> synthesis/PPA -> accept/reject
        attempt. Raises GeminiUnavailableError unchanged (uncaught) so
        the caller's loop aborts entirely rather than treating a Gemini
        outage as "just another rejection" to retry past.
        """

        project_id = design["project_id"]
        design_id = design["id"]
        filename = design["filename"]

        stage = StageLogger(_CANDIDATE_STAGE_COUNT)

        # -----------------------------------------
        # Ask Gemini for one optimized candidate
        # -----------------------------------------

        stage.start("Gemini RTL Optimization")

        try:
            candidate_rtl_text = await self.rtl_agent.generate_candidate(
                rtl_code=rtl_content.decode("utf-8", errors="ignore"),
                top_module=top_module,
                bottleneck=bottleneck,
                ppa_summary=baseline_ppa["summary"],
                targets=baseline_ppa["targets"],
            )
        except GeminiUnavailableError as exc:
            # No candidate was generated at all - EQY/synthesis/PPA must
            # never run without one, and this must never be recorded as
            # an accepted (or even a normal rejected) optimization
            # outcome. Log and re-raise unchanged; the caller's loop
            # does not catch this, and the API route translates it into
            # a clean HTTP error response.
            stage.failed(str(exc))
            logger.error(
                "[Gemini] FAILED (iteration %d): %s", iteration, exc
            )
            banner(
                f"CHIPMIND AI OPTIMIZATION FAILED - GEMINI UNAVAILABLE "
                f"(iteration {iteration}, {stage.total_elapsed():.3f}s)"
            )
            raise

        if candidate_rtl_text and not candidate_rtl_text.endswith("\n"):
            # Verilator (-Wall, unchanged from Phase 1) treats a missing
            # trailing newline as fatal; normalize so a cosmetic quirk
            # in Gemini's output formatting doesn't sink a candidate.
            candidate_rtl_text += "\n"

        candidate_rtl = candidate_rtl_text.encode("utf-8")

        if not candidate_rtl_text.strip():
            stage.failed("Gemini returned an empty RTL candidate")
            logger.error(
                "[Gemini] FAILED (iteration %d): empty RTL candidate returned",
                iteration,
            )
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
                equivalence_result=None,
                iteration=iteration,
            )

        stage.passed(**{"Candidate RTL": f"{len(candidate_rtl)} bytes generated"})
        logger.info(
            "[Gemini] Candidate generated (iteration %d, %d bytes)",
            iteration,
            len(candidate_rtl),
        )

        # -----------------------------------------
        # Write the candidate to its own isolated
        # run dir
        # -----------------------------------------

        candidate_run = await run_store.create_run(
            project_id=project_id,
            design_id=design_id,
        )

        candidate_rtl_path = (
            Path(candidate_run["path"]) / "input" / filename
        )

        await write_file(candidate_rtl_path, candidate_rtl)

        # -----------------------------------------
        # Formal equivalence check (eqy): the
        # candidate must be proven functionally
        # equivalent to the baseline before it is
        # synthesized or scored on PPA at all
        # -----------------------------------------

        stage.start("EQY Formal Equivalence")

        equivalence_result = await self.equivalence_service.check(
            baseline_rtl_path=str(baseline_rtl_path),
            candidate_rtl_path=str(candidate_rtl_path),
            top_module=top_module,
            work_dir=candidate_run["path"],
        )

        if equivalence_result["status"] != "equivalent":
            stage.failed(equivalence_result["reason"])
            return await self._record(
                design=design,
                top_module=top_module,
                bottleneck=bottleneck,
                baseline_rtl=rtl_content,
                candidate_rtl=candidate_rtl,
                baseline_result=baseline_result,
                candidate_result=None,
                decision="rejected",
                reason=(
                    "Formal equivalence check failed: "
                    f"{equivalence_result['reason']}"
                ),
                new_design=None,
                equivalence_result=equivalence_result,
                iteration=iteration,
            )

        stage.passed(Status="EQUIVALENT")

        # -----------------------------------------
        # Equivalence proven - run the candidate
        # through synthesis + area/timing/power
        # -----------------------------------------

        stage.start("Candidate Analysis & PPA Decision")

        candidate_result = await self.analysis_service.analyze(
            rtl_file=str(candidate_rtl_path),
            top_module=top_module,
            work_dir=candidate_run["path"],
            design_id=design_id,
            project_id=project_id,
            phase="CANDIDATE",
        )

        decision, reason = self._decide(
            bottleneck=bottleneck,
            baseline_ppa=baseline_ppa,
            candidate_result=candidate_result,
        )

        candidate_ppa = candidate_result.get("ppa") or {}
        candidate_summary = candidate_ppa.get("summary")

        if candidate_summary:
            metric_key = _METRIC_KEY_BY_BOTTLENECK[bottleneck]
            comparison = (
                f"{bottleneck.upper()} baseline={baseline_ppa['summary'][metric_key]} "
                f"candidate={candidate_summary[metric_key]}"
            )
            logger_context = {"PPA Comparison": comparison}
            logger.info(
                "[PPA] Comparison (iteration %d): %s", iteration, comparison
            )
        else:
            logger_context = {}

        if decision == "accepted":
            stage.passed(**logger_context, Decision="ACCEPTED")
        else:
            stage.failed(reason, **logger_context, Decision="REJECTED")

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
            equivalence_result=equivalence_result,
            iteration=iteration,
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
        equivalence_result: dict | None,
        iteration: int = 0,
    ) -> dict:

        candidate_design_id = (
            new_design["id"] if new_design else None
        )

        record = {
            "id": generate_id("opt"),
            "design_id": design["id"],
            "project_id": design["project_id"],
            "top_module": top_module,
            "iteration": iteration,
            "max_iterations": self.max_iterations,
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
            "equivalence_check": (
                {
                    "status": equivalence_result["status"],
                    "reason": equivalence_result["reason"],
                    "baseline_design_id": design["id"],
                    "candidate_design_id": candidate_design_id,
                    "decision": decision,
                }
                if equivalence_result
                else None
            ),
            "decision": decision,
            "reason": reason,
            "new_design_id": candidate_design_id,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

        await memory_store.append(record)

        return record
