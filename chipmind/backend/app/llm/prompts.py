import json


def build_rtl_optimization_prompt(
    rtl_code: str,
    top_module: str,
    bottleneck: str,
    ppa_summary: dict,
    targets: dict,
) -> str:
    """
    Ask Gemini for a single optimized RTL candidate that targets the
    current PPA bottleneck, without changing the module's interface or
    behavior.
    """

    return f"""You are an expert RTL design engineer optimizing a Verilog module \
for ASIC synthesis (Nangate45 45nm standard-cell library).

Current top module: {top_module}

Current PPA (Power / Performance / Area) results for this design:
{json.dumps(ppa_summary, indent=2)}

Reference PPA budgets:
{json.dumps(targets, indent=2)}

The current bottleneck (the objective closest to or over its budget) is: {bottleneck.upper()}

Your task:
- Rewrite the RTL below to reduce {bottleneck} as much as reasonably possible.
- The module name, port names, port widths, port directions, and observable
  functional behavior (truth table / timing of outputs vs inputs) MUST remain
  identical - this will be synthesized and compared against the original, and
  any interface or behavioral change will cause the candidate to be rejected.
- Do not add a clock, reset, or any new ports.
- Prefer simplifying boolean logic, removing redundant computation, sharing
  common sub-expressions, or restructuring arithmetic/mux logic - whatever
  reduces {bottleneck} without hurting the other two objectives (keep them
  within their listed budgets above).
- Return ONLY the complete, compilable Verilog source for the module, wrapped
  in a single ```verilog code block. Do not include any explanation, markdown
  prose, or commentary outside the code block.

Current RTL:

```verilog
{rtl_code}
```
"""
