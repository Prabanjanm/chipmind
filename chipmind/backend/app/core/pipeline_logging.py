import logging
import time
from typing import Any

logger = logging.getLogger("chipmind.pipeline")

_RULE = "=" * 50


def banner(title: str) -> None:
    """A visually distinct section header in the terminal log."""
    logger.info("\n%s\n%s\n%s", _RULE, title, _RULE)


def context(**fields: Any) -> None:
    """Log a block of run context (Design ID, Project ID, filename, ...)."""
    for key, value in fields.items():
        if value is None:
            continue
        logger.info("%s: %s", key, value)


class StageLogger:
    """
    Numbered "[i/total] Stage Name - STARTED/PASSED/FAILED" logging for
    one pipeline run, with per-stage and total elapsed timing.

    Purely observational: it never affects control flow, return values,
    or exceptions - callers still decide success/failure themselves and
    just report it here.
    """

    def __init__(self, total: int):
        self.total = total
        self.index = 0
        self._stage_name = ""
        self._stage_started_at = 0.0
        self._run_started_at = time.perf_counter()

    def start(self, name: str) -> None:
        self.index += 1
        self._stage_name = name
        self._stage_started_at = time.perf_counter()
        logger.info("[%d/%d] %s - STARTED", self.index, self.total, name)

    def passed(self, **details: Any) -> None:
        elapsed = time.perf_counter() - self._stage_started_at
        logger.info(
            "[%d/%d] %s - PASSED (%.3fs)",
            self.index,
            self.total,
            self._stage_name,
            elapsed,
        )
        for key, value in details.items():
            if value is None:
                continue
            logger.info("    %s: %s", key, value)

    def failed(self, error: Any = None, **details: Any) -> None:
        elapsed = time.perf_counter() - self._stage_started_at
        logger.info(
            "[%d/%d] %s - FAILED (%.3fs)",
            self.index,
            self.total,
            self._stage_name,
            elapsed,
        )
        if error is not None:
            logger.info("    Error: %s", error)
        for key, value in details.items():
            if value is None:
                continue
            logger.info("    %s: %s", key, value)

    def total_elapsed(self) -> float:
        return time.perf_counter() - self._run_started_at
