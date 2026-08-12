import re


def extract_verilog_code(response_text: str) -> str:
    """
    Pull the Verilog source out of a Gemini response, tolerating the
    model wrapping it in a ```verilog / ``` code fence (as instructed)
    or occasionally replying with bare code.
    """

    match = re.search(
        r"```(?:verilog|v)?\s*\n(.*?)```",
        response_text,
        re.DOTALL,
    )

    if match:
        return match.group(1).strip()

    return response_text.strip()
