import re


_DONE_PATTERN = re.compile(
    r"DONE \((PASS|FAIL)(?:,\s*rc=(-?\d+))?\)"
)


def parse_eqy_result(
    stdout: str,
    stderr: str,
    return_code: int,
) -> dict:
    """
    Parse eqy's textual summary into a structured equivalence verdict.

    eqy ends its run with a line such as:
        EQY <time> [<job>] Successfully proved designs equivalent
        EQY <time> [<job>] DONE (PASS, rc=0)
    or, on failure:
        EQY <time> [<job>] Warning: Failed to prove equivalence for N/M partitions:
        EQY <time> [<job>] Failed to prove equivalence of partition <name>
        EQY <time> [<job>] DONE (FAIL, rc=2)

    Anything other than a clean PASS is treated as not equivalent (or, if
    eqy never reached a DONE line at all, as an error running the tool).
    """

    combined = f"{stdout}\n{stderr}"

    done_match = _DONE_PATTERN.search(combined)

    if return_code == 0 and done_match and done_match.group(1) == "PASS":
        return {
            "status": "equivalent",
            "reason": (
                "eqy proved the candidate RTL functionally equivalent "
                "to the baseline RTL"
            ),
        }

    failure_lines = [
        line.strip()
        for line in combined.splitlines()
        if "Failed to prove equivalence" in line
    ]

    if done_match and done_match.group(1) == "FAIL":
        reason = (
            "; ".join(failure_lines)
            if failure_lines
            else "eqy failed to prove equivalence between baseline and candidate"
        )

        return {
            "status": "not_equivalent",
            "reason": reason,
        }

    return {
        "status": "error",
        "reason": (
            "eqy did not complete a formal equivalence run "
            f"(return code {return_code}); see raw eqy output for details"
        ),
    }
