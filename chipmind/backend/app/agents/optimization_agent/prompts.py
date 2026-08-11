from __future__ import annotations

import json


def optimization_prompt(analyses: dict[str, object]) -> str:
    schema = '{"action":"OPTIMIZE","strategy":"string","priority":"string","parameters":{},"reason":"string"}'
    return "Return JSON only matching this schema: " + schema + ". Choose a safe EDA optimization plan; do not execute tools.\n" + json.dumps(analyses)
