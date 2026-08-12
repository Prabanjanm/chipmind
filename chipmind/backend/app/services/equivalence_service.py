import logging
from pathlib import Path

from app.parsers.eqy_parser import parse_eqy_result
from app.tools.eqy import EqyTool

logger = logging.getLogger("chipmind.eqy")

_JOB_NAME = "equivalence"


class EquivalenceService:
    """
    Formal RTL equivalence checking (Phase 9), via eqy from the OSS CAD
    Suite. Proves - or disproves - that a Gemini-generated candidate is
    functionally equivalent to the baseline RTL it was derived from,
    independent of the simulation-based Verilator lint used elsewhere
    in the pipeline.
    """

    def __init__(self, oss_cad_suite: str):
        self.eqy = EqyTool(oss_cad_suite)

    async def check(
        self,
        baseline_rtl_path: str,
        candidate_rtl_path: str,
        top_module: str,
        work_dir: str,
    ) -> dict:

        equivalence_dir = Path(work_dir) / "eqy"

        logger.info("[EQY] Formal equivalence running")

        try:
            result = await self.eqy.check_equivalence(
                gold_file=baseline_rtl_path,
                gate_file=candidate_rtl_path,
                top_module=top_module,
                cwd=str(equivalence_dir),
                job_name=_JOB_NAME,
            )

        except FileNotFoundError as exc:
            logger.error("[EQY] FAILED (setup error): %s", exc)
            return {
                "status": "error",
                "reason": str(exc),
                "return_code": None,
            }

        # -----------------------------------------
        # Read eqy's own per-partition status files
        # directly, rather than trusting its
        # human-readable stdout summary - see
        # EqyTool.read_partition_verdicts for why.
        # -----------------------------------------

        job_dir = equivalence_dir / _JOB_NAME
        verdicts = self.eqy.read_partition_verdicts(job_dir)

        if verdicts is not None:

            failed = {
                partition: outcome
                for partition, outcome in verdicts.items()
                if outcome != "PASS"
            }

            if not failed:
                logger.info(
                    "[EQY] PASSED (%d/%d partitions proved equivalent, "
                    "verified directly from sby status files)",
                    len(verdicts),
                    len(verdicts),
                )
                return {
                    "status": "equivalent",
                    "reason": (
                        "eqy proved the candidate RTL functionally "
                        f"equivalent to the baseline RTL "
                        f"({len(verdicts)}/{len(verdicts)} partitions PASS)"
                    ),
                    "return_code": result.return_code,
                }

            reason = (
                "eqy failed to prove equivalence for partition(s): "
                + ", ".join(
                    f"{partition} ({outcome})"
                    for partition, outcome in failed.items()
                )
            )
            logger.error("[EQY] FAILED: %s", reason)
            return {
                "status": "not_equivalent",
                "reason": reason,
                "return_code": result.return_code,
            }

        # summary_targets.list never appeared - eqy did not get far
        # enough to attempt any partition (real setup/tool error, e.g.
        # a missing dependency). Fall back to parsing its own output.

        verdict = parse_eqy_result(
            stdout=result.stdout,
            stderr=result.stderr,
            return_code=result.return_code,
        )

        if verdict["status"] == "equivalent":
            logger.info("[EQY] PASSED")
        else:
            logger.error("[EQY] FAILED: %s", verdict["reason"])

        return {
            **verdict,
            "return_code": result.return_code,
        }
