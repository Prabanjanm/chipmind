import re

_LINE_COMMENT = re.compile(r"//.*")
_BLOCK_COMMENT = re.compile(r"/\*.*?\*/", re.DOTALL)
_MODULE_DECL = re.compile(r"\bmodule\s+([A-Za-z_][A-Za-z0-9_$]*)")
_INSTANTIATION = re.compile(
    r"\b([A-Za-z_][A-Za-z0-9_$]*)\s+"
    r"(?:#\s*\([^;]*?\)\s*)?"
    r"[A-Za-z_][A-Za-z0-9_$]*\s*\("
)

# Verilog/SystemVerilog keywords that can precede an identifier+paren in
# ways that look like an instantiation but aren't one.
_KEYWORDS = {
    "if", "else", "for", "while", "case", "casex", "casez", "function",
    "task", "begin", "end", "module", "initial", "always", "always_comb",
    "always_ff", "always_latch", "assign", "wire", "reg", "logic",
    "input", "output", "inout", "parameter", "localparam", "generate",
    "genvar", "return", "repeat",
}


def strip_comments(rtl_text: str) -> str:
    text = _BLOCK_COMMENT.sub(" ", rtl_text)
    text = _LINE_COMMENT.sub(" ", text)
    return text


def detect_top_module(rtl_text: str) -> dict:
    """
    Finds every module declared in the file and suggests which one is
    the real top module - the one never instantiated by any other
    module in the same file. This is the same principle Yosys's own
    `hierarchy -auto-top` uses; it is a heuristic (a multi-file design
    split across uploads, or a file that only contains leaf modules,
    can defeat it), not a full elaboration - callers should treat
    `suggested_top` as a confident default to prefill, not a guarantee.

    Returns:
      {"modules": [str, ...], "suggested_top": str | None}
    """

    text = strip_comments(rtl_text)

    modules = list(dict.fromkeys(_MODULE_DECL.findall(text)))

    if not modules:
        return {"modules": [], "suggested_top": None}

    if len(modules) == 1:
        return {"modules": modules, "suggested_top": modules[0]}

    module_set = set(modules)
    instantiated: set[str] = set()

    # Scan each module body separately so a module can't "instantiate
    # itself" just by matching its own declaration line.
    for match in re.finditer(
        r"\bmodule\s+[A-Za-z_][A-Za-z0-9_$]*.*?\bendmodule\b",
        text,
        re.DOTALL,
    ):
        body = match.group(0)

        for inst_match in _INSTANTIATION.finditer(body):
            candidate_type = inst_match.group(1)

            if candidate_type in module_set and candidate_type not in _KEYWORDS:
                instantiated.add(candidate_type)

    never_instantiated = [m for m in modules if m not in instantiated]

    suggested_top = (
        never_instantiated[0] if len(never_instantiated) == 1 else None
    )

    return {"modules": modules, "suggested_top": suggested_top}
