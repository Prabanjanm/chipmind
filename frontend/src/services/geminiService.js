const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_API_URL = 'https://api.openai.com/v1/responses'; // OpenAI Gemini Responses API endpoint

function buildGeminiPrompt(userPrompt) {
  return `You are CHIPMIND RTL Copilot. Generate synthesizable Verilog or SystemVerilog based on the user description below. Do not include a testbench unless explicitly requested. Produce a complete module with clearly defined inputs and outputs that is suitable for Yosys synthesis. Also provide a very short explanation of the generated hardware at the end.

User Request:
${userPrompt}

Requirements:
- Synthesizable Verilog/SystemVerilog only
- Complete top-level module
- Explicit input and output declarations
- No simulation-only testbench code
- Yosys-friendly RTL style
- Short explanation appended after the module

Output Format:
- First the module code
- Then a short explanation in comments or plain text
`;
}

function extractGeneratedText(responseJson) {
  if (!responseJson) return null;

  if (typeof responseJson.output_text === 'string' && responseJson.output_text.trim().length) {
    return responseJson.output_text.trim();
  }

  if (Array.isArray(responseJson.output)) {
    return responseJson.output
      .map((item) => {
        if (!item) return '';
        if (typeof item === 'string') return item;
        if (Array.isArray(item.content)) {
          return item.content.map((piece) => piece?.text || '').join('');
        }
        return item.text || '';
      })
      .join('\n')
      .trim();
  }

  if (typeof responseJson.text === 'string') {
    return responseJson.text.trim();
  }

  return null;
}

export async function generateRTL(prompt) {
  if (!prompt || !prompt.trim()) {
    throw new Error('Please describe the hardware you want to build.');
  }

  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API key is missing. Set VITE_GEMINI_API_KEY in your .env file.');
  }

  const body = {
    model: 'gemini-1.5',
    input: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: buildGeminiPrompt(prompt)
          }
        ]
      }
    ],
    max_output_tokens: 1200
  };

  const response = await fetch(GEMINI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${GEMINI_API_KEY}`
    },
    body: JSON.stringify(body)
  });

  let json;
  try {
    json = await response.json();
  } catch (error) {
    throw new Error('Invalid response from Gemini API.');
  }

  if (!response.ok) {
    const rawMessage = json?.error?.message || json?.error || 'Gemini API request failed.';
    const hint = /invalid api key|incorrect api key|unauthorized/i.test(rawMessage)
      ? ' Please verify VITE_GEMINI_API_KEY is a valid OpenAI API key and restart the frontend.'
      : '';
    throw new Error(rawMessage + hint);
  }

  const generatedText = extractGeneratedText(json);
  if (!generatedText) {
    throw new Error('Unable to generate valid RTL. Please refine your hardware description.');
  }

  return generatedText;
}
