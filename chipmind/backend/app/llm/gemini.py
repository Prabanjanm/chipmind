import asyncio

from google import genai


class GeminiClient:

    def __init__(self, api_key: str, model: str):
        self._client = genai.Client(api_key=api_key)
        self.model = model

    async def generate(self, prompt: str) -> str:

        response = await asyncio.to_thread(
            self._client.models.generate_content,
            model=self.model,
            contents=prompt,
        )

        return response.text or ""
