from __future__ import annotations

import json
from typing import Any, Protocol

from app.core.config import get_settings
from app.schemas.optimization import OptimizationDecision


class GeminiTransport(Protocol):
    def generate(self, prompt: str) -> str: ...


class GeminiClientError(RuntimeError):
    pass


class GeminiClient:
    """JSON-only Gemini boundary. It deliberately has no tool or shell access."""

    def __init__(self, api_key: str | None = None, transport: GeminiTransport | None = None) -> None:
        settings = get_settings()
        self.api_key = api_key if api_key is not None else settings.gemini_api_key
        self.model = settings.gemini_model
        self.transport = transport

    def generate_json(self, prompt: str) -> dict[str, Any]:
        if not self.api_key and self.transport is None:
            raise GeminiClientError("Gemini API key is not configured")
        try:
            raw = self.transport.generate(prompt) if self.transport else self._generate_with_sdk(prompt)
            value = json.loads(raw)
            if not isinstance(value, dict):
                raise ValueError("Gemini response must be a JSON object")
            return value
        except json.JSONDecodeError as exc:
            raise GeminiClientError("Gemini returned invalid JSON") from exc
        except GeminiClientError:
            raise
        except Exception as exc:
            raise GeminiClientError("Gemini request failed") from exc

    def generate_optimization_plan(self, prompt: str) -> dict[str, Any]:
        """Generate and validate the only LLM payload accepted by OptimizationAgent."""
        plan = self.generate_json(prompt)
        try:
            self._validate_optimization_plan(plan)
            return plan
        except (ValueError, Exception) as exc:
            if isinstance(exc, GeminiClientError):
                raise
            raise GeminiClientError("Gemini optimization plan has an invalid structure") from exc

    @staticmethod
    def _validate_optimization_plan(plan: dict[str, Any]) -> None:
        OptimizationDecision.model_validate(plan)

    def _generate_with_sdk(self, prompt: str) -> str:
        self._enable_system_trust_store()
        try:
            from google import genai
        except ImportError as exc:
            raise RuntimeError("Install google-genai to use a real Gemini API key") from exc
        client = genai.Client(api_key=self.api_key)
        response = client.models.generate_content(
            model=self.model,
            contents=prompt,
            config={"response_mime_type": "application/json"},
        )
        if not response.text:
            raise RuntimeError("Gemini returned an empty response")
        return response.text

    @staticmethod
    def _enable_system_trust_store() -> None:
        """Use Windows trusted roots, including an organization-installed proxy CA."""
        try:
            import truststore
            truststore.inject_into_ssl()
        except ImportError as exc:
            raise GeminiClientError("truststore is required for secure system certificate validation") from exc
