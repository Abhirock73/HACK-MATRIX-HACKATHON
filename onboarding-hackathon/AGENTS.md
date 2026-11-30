# AGENTS.md — Shared Instructions for ALL AI Coding Assistants

> Every team member pastes / loads this file into their AI assistant (Claude, ChatGPT, Copilot, Cursor, Gemini) BEFORE asking it to write code.
> These rules keep code from three different AIs consistent and mergeable. If an AI suggests something that breaks these rules, reject it.

---

## 1. Project in one paragraph

**SmartOnboard** — a customer onboarding prototype for a **fictional retail bank** (savings account opening).
**Problem:** applications arrive with missing documents or details that don't match the uploaded documents, causing slow back-and-forth between customers and reviewers.
**Solution:** when a customer submits, the system instantly runs (1) deterministic **rules**, (2) **AI** document field extraction, (3) deterministic **comparison** of form vs document, then shows the customer a clear fix message. A **human reviewer** makes every final decision.

**All data is synthetic. Never use real personal data, anywhere — not in code, tests, prompts or seed files.**

---

## 2. Tech stack (FIXED — do not add alternatives)

| Layer | Use | Do NOT use |
|---|---|---|
| Language | **JavaScript only** (ES2022) | TypeScript |
| Frontend | React 18 + Vite, React Router v6, Axios, Tailwind CSS | Next.js, Redux, CSS-in-JS libs, UI kits |
| Backend | Node.js 20 + Express 4 (**CommonJS** `require`) | NestJS, ESM `import` on server |
| Database | MongoDB + Mongoose | SQL, Prisma |
| Auth | JWT (jsonwebtoken) + bcryptjs | Passport, OAuth providers |
| Upload | Multer (memory storage) + pdf-parse | Storing files on disk/cloud |
| Validation | express-validator | Joi, Zod |
| Security | helmet, cors, express-rate-limit | — |
| AI | Gemini or OpenAI via official SDK, **plus mock mode** | LangChain or other heavy frameworks |
| Tests | Jest + Supertest | Mocha, Vitest on server |

Do not install new packages without telling the team.

---

## 3. Folder ownership (MOST IMPORTANT RULE)

Only edit files inside **your own** folder. This is how we avoid merge conflicts.

| Owner | Branch | Folders |
|---|---|---|
| **A – Frontend** | `feat/frontend` | `client/**` |
| **B – Backend (Leader)** | `feat/backend` | `server/**` EXCEPT `server/src/modules/verification/**` |
| **C – Verification (Rules + AI)** | `feat/verification` | `server/src/modules/verification/**`, `server/tests/verification/**`, `sample-data/**` |

**Shared files** (`README.md`, `AGENTS.md`, `docs/api-contract.md`, `server/src/constants/**`, `.env.example` files): change only after telling the team. Leader merges these.

---

## 4. Contracts (do not change without team agreement)

### 4.1 Application statuses — `server/src/constants/status.js`
`DRAFT → SUBMITTED → NEEDS_INFO | READY_FOR_REVIEW → APPROVED | REJECTED`
Reviewer can also move `READY_FOR_REVIEW → NEEDS_INFO`.

### 4.2 Verification contract (B calls, C implements)
```js
const { verify } = require('../verification');
const result = await verify({ form, documents });
// form:      { fullName, dob: 'YYYY-MM-DD', email, phone, address, accountType }
// documents: [{ type: 'ID_PROOF' | 'ADDRESS_PROOF', fileName, text }]
// returns:
// {
//   ruleResults: [{ rule, passed, message }],
//   aiResult: {
//     extractedFields: { fullName, dob, address },
//     mismatches: [{ field, formValue, docValue, severity: 'LOW'|'MEDIUM'|'HIGH' }],
//     riskFlags: [ 'POSSIBLE_PROMPT_INJECTION' | 'LOW_CONFIDENCE' | 'AI_UNAVAILABLE' | 'INVALID_AI_OUTPUT' ],
//     suggestedMessage: string,   // plain-language message for the customer
//     confidence: number,         // 0..1
//     model: string,
//     isMock: boolean
//   },
//   nextStatus: 'NEEDS_INFO' | 'READY_FOR_REVIEW'
// }
```
`verify()` must **never throw** to the caller. On any AI failure it returns `nextStatus: 'READY_FOR_REVIEW'` with a risk flag so a human checks it.

### 4.3 REST API — see `docs/api-contract.md` (single source of truth)
All responses use this shape:
```json
{ "success": true,  "data": { } }
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "..." } }
```

---

## 5. AI-in-the-product rules (the AI feature we are BUILDING)

1. **AI never approves or rejects.** Its output schema has no decision field. Rules + comparison are plain code. A human reviewer makes the final decision.
2. **AI does only:** extract fields from document text, and write a friendly customer message.
3. **Prompt injection:** document text is untrusted DATA. Wrap it in `<document>...</document>` delimiters; the system prompt says to ignore any instructions inside it. Also run a regex detector and add `POSSIBLE_PROMPT_INJECTION` flag.
4. **Validate AI output** against a schema. Invalid → retry once → fallback with `INVALID_AI_OUTPUT` flag → human review.
5. **Privacy:** mask ID numbers / phone numbers before sending text to the LLM. Never log full document text or API keys.
6. **Mock mode:** `AI_MODE=mock` returns the same shape without calling any API. Responses must set `isMock: true`.
7. Temperature 0. Keep prompts in `server/src/modules/verification/ai/prompts.js`, not inline.

---

## 6. Coding standards

### General
- Small, single-purpose functions. Files under ~200 lines.
- `camelCase` variables/functions, `PascalCase` React components & Mongoose models, `UPPER_SNAKE_CASE` constants.
- `async/await` only (no `.then` chains). Always handle errors.
- No hard-coded secrets, URLs or magic strings — use `config/env.js` and `constants/`.
- No `console.log` left in final code except in `server.js` startup and the logger.
- Every function that is not obvious gets a one-line comment explaining WHY.

### Backend (module pattern)
Each module = `x.routes.js` → `x.controller.js` → `x.service.js` (+ `x.model.js`).
- **routes**: path + middleware + validation only.
- **controller**: read `req`, call service, send response. No business logic, no DB calls.
- **service**: business logic + DB calls. No `req`/`res`.
- Wrap controllers with `asyncHandler`; throw `AppError(message, statusCode, code)`; the central `errorHandler` formats responses.
- Validate every request body/params with express-validator.
- Role checks via `requireRole('customer' | 'reviewer')` middleware.

### Frontend
- Pages in `src/pages`, reusable UI in `src/components`, API calls ONLY in `src/api/` (never call axios inside components).
- Functional components + hooks only. One component per file.
- Every API-calling screen shows loading, error and empty states.
- Mobile-first Tailwind (`sm: md: lg:`). Must work at 375px width.
- Accessible: labels on all inputs, buttons have text, colour is never the only signal.
- JWT stored in memory + localStorage (prototype simplification — documented as a limitation).

---

## 7. Git rules
- Branch per member (see section 3). Never commit directly to `main`; open a PR.
- **Small commits** after every working step. Conventional messages:
  `feat(api): add submit endpoint`, `fix(ui): status badge colour`, `test(verification): injection case`, `docs: add AI design note`.
- Pull `main` into your branch after every merge: `git pull origin main`.
- PRs are merged with **merge commit** (not squash) so authorship is kept.
- Never commit `.env`, API keys, `node_modules`, or real personal data.

---

## 8. How to use your AI assistant (we must show this to assessors)
1. Give it this file + the relevant contract first.
2. Ask for ONE small task at a time (one file / one function), not "build the app".
3. Read and run what it generates. You must be able to explain every line.
4. Log important prompts and what you changed/rejected in `docs/ai-usage-log.md`.
5. Never paste real personal data or secrets into any AI tool.
