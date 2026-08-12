import asyncio
import logging

from google import genai
from google.genai import errors

logger = logging.getLogger("chipmind.gemini")

# Retry only transient "model overloaded" 503s - a limited, bounded
# number of times (never forever) with exponential backoff.
_MAX_RETRIES = 3
_INITIAL_BACKOFF_SECONDS = 2


class GeminiUnavailableError(Exception):
    """
    Raised when Gemini keeps returning 503 UNAVAILABLE after all retries
    are exhausted. Carries only a safe, user-facing message - never the
    underlying API error object (which could otherwise be logged or
    serialized somewhere and is not guaranteed not to reference request
    details).
    """


def _is_retryable_unavailable(exc: errors.ServerError) -> bool:
    return exc.code == 503 or (exc.status or "").upper() == "UNAVAILABLE"


class GeminiClient:

    def __init__(self, api_key: str, model: str):
        self._client = genai.Client(api_key=api_key)
        self.model = model

    async def generate(self, prompt: str) -> str:

        logger.info("[GEMINI] Request started")

        for attempt in range(_MAX_RETRIES + 1):

            try:
                response = await asyncio.to_thread(
                    self._client.models.generate_content,
                    model=self.model,
                    contents=prompt,
                )

                return response.text or ""

            except errors.ServerError as exc:

                if not _is_retryable_unavailable(exc):
                    # Not the transient overload case this handles -
                    # surface it as-is, unchanged behavior.
                    raise

                # Log only the structured status code/status string -
                # never the raw exception, its `.details`, or the
                # request/response objects, which could carry
                # information we don't want in logs (never the API key
                # either way - it is never part of this error, but we
                # keep the logged surface minimal regardless).
                logger.warning(
                    "[GEMINI] %s %s",
                    exc.code,
                    exc.status or "UNAVAILABLE",
                )

                if attempt >= _MAX_RETRIES:
                    break

                delay = _INITIAL_BACKOFF_SECONDS * (2**attempt)

                logger.warning(
                    "[GEMINI] Retry %d/%d in %d seconds",
                    attempt + 1,
                    _MAX_RETRIES,
                    delay,
                )

                await asyncio.sleep(delay)

        logger.error(
            "[GEMINI] All %d retries exhausted; giving up",
            _MAX_RETRIES,
        )

        # `from None` deliberately drops the original exception chain -
        # the underlying ServerError object is never re-raised or
        # otherwise exposed past this point.
        raise GeminiUnavailableError(
            "Gemini service temporarily unavailable. Please try again later."
        ) from None
