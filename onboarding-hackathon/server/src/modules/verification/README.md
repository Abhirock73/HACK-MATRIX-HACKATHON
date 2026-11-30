# verification module (owner: C)

Pipeline inside `verify()`:
1. `rules/rules.engine.js` — deterministic checks (AGE_18_PLUS, ID_PROOF_PRESENT, ADDRESS_PROOF_PRESENT)
2. `ai/injectionDetector.js` — regex for instruction-like text → `POSSIBLE_PROMPT_INJECTION`
3. `ai/mask.js` — mask ID / phone numbers before sending to LLM
4. `ai/prompts.js` — system + extraction + message prompts (document wrapped in `<document>` tags)
5. `ai/llmClient.js` — Gemini call (temperature 0, JSON) or `ai/mock.js` when `AI_MODE=mock`
6. `ai/outputSchema.js` — validate LLM JSON; retry once; fallback → `INVALID_AI_OUTPUT`
7. `compare/compare.js` — deterministic form vs extracted comparison → mismatches with severity
8. Decide `nextStatus`: any failed rule or MEDIUM/HIGH mismatch → NEEDS_INFO, else READY_FOR_REVIEW

Tests go in `server/tests/verification/`.
