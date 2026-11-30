# 02 — Design

## 1. User journey  _(owner: A)_
Customer: Register → Fill form → Upload documents → Submit → Instant result (fix list or "sent for review") → Fix & resubmit → Final outcome
Reviewer: Login → Dashboard (filter by status) → Open application → See form vs document + AI flags → Approve / Reject / Request info

Diagram: `diagrams/user-journey.png`

## 2. Architecture  _(owner: B)_
Diagram: `diagrams/architecture.png`
- React client → Express REST API → MongoDB
- Verification engine inside the API: Rules (code) → AI extraction (LLM) → Compare (code) → AI message → status

## 3. Data model  _(owner: B)_
- **User**: name, email, passwordHash, role
- **Application**: see `api-contract.md`
- Decision: store extracted document text only, not raw files (privacy + simplicity)

## 4. API  _(owner: B)_
See [`api-contract.md`](api-contract.md)

## 5. AI design  _(owner: C)_
- **Role:** extract name / DOB / address from document text; write a plain-language fix message
- **AI decides:** nothing. **AI recommends:** flags + message. **Code decides:** rules, comparison, status. **Human decides:** approval.
- **Input:** masked document text + form fields (synthetic only)
- **Guardrails:** delimiters + injection detector, JSON schema validation, retry + fallback, PII masking, temperature 0, mock mode
- **Human-in-the-loop:** every application needs reviewer decision; AI failure → manual check flag

Diagram: `diagrams/ai-pipeline.png` — full detail in [`ai-design.md`](ai-design.md)

## 6. Security decisions  _(owner: B)_
JWT + role middleware · bcrypt passwords · input validation · file type/size limits · helmet · CORS allow-list · rate limiting · secrets only in `.env`

## 7. Key decisions & alternatives considered
| Decision | Alternative | Why we chose this |
|---|---|---|
| AI only extracts, code compares | Let LLM compare & decide | Deterministic, explainable, testable |
| Text documents, no OCR | OCR on images | Fits time box; OCR is a next step |
| TODO | | |

## 8. Test approach  _(owner: C + B)_
- Unit: rules engine, compare logic
- API: Jest + Supertest (auth, role access, submit, decision)
- AI eval: 8–10 synthetic cases incl. prompt injection, ambiguous, wrong document
- Manual: full journey on mobile + desktop
