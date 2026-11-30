# AI Design Note  _(owner: C)_

## Model / service
TODO (e.g. Gemini model name, temperature 0, JSON output) · Mock mode: `AI_MODE=mock`

## What AI does / does not do
| AI does | AI does NOT |
|---|---|
| Extract fields from document text | Approve or reject |
| Write a plain-language fix message | Apply eligibility rules |
| | See unmasked ID / phone numbers |

## Data & context sent
TODO (masked document text, field list, no customer IDs)

## Prompts
See `server/src/modules/verification/ai/prompts.js` — summary: TODO

## Guardrails
- Prompt injection: delimiters + system instruction + regex detector
- Output validation: schema check, retry once, fallback to human review
- Privacy: masking before sending; synthetic data only; no logging of document text
- Explainability: every mismatch shows form value vs document value
- Bias: AI does not see or use protected attributes; decision rules are deterministic

## Human review
Every application ends with a reviewer decision. AI failures and risk flags are highlighted to the reviewer.

## Evaluation results
See `03-testing.md`

## Known failure modes
TODO
