from app.llm.gemini import GeminiClient
from app.llm.prompts import build_rtl_optimization_prompt
from app.llm.response_parser import extract_verilog_code


class RTLAgent:
    """
    Generates a single AI-optimized RTL candidate targeting the current
    PPA bottleneck. Does not iterate or loop - one candidate per call.
    """

    def __init__(self, gemini_client: GeminiClient):
        self.gemini = gemini_client

    async def generate_candidate(
        self,
        rtl_code: str,
        top_module: str,
        bottleneck: str,
        ppa_summary: dict,
        targets: dict,
    ) -> str:

        prompt = build_rtl_optimization_prompt(
            rtl_code=rtl_code,
            top_module=top_module,
            bottleneck=bottleneck,
            ppa_summary=ppa_summary,
            targets=targets,
        )

        response_text = await self.gemini.generate(prompt)

        return extract_verilog_code(response_text)
