# SmartOnboard — AI-assisted Onboarding Application Checker

> HCLTech Hackathon — Customer Onboarding Challenge

## Team
| Name | Role | GitHub |
|---|---|---|
| _Member A_ | Frontend & UX | @_username_ |
| _Member B_ | Backend, Data & Security (Leader) | @_username_ |
| _Member C_ | Verification Engine (Rules + AI) | @_username_ |

## Selected problem
Customers opening a savings account at a (fictional) retail bank often submit applications with **missing documents** or **details that don't match their documents** (name, date of birth, address). Reviewers discover this late, contact the customer, and wait — causing days of avoidable delay for both sides.

Details: [`docs/01-problem-framing.md`](docs/01-problem-framing.md)

## Parked candidate problems
1. Customers abandon long / confusing application forms — _parked: TODO reason + next steps_
2. Customers don't know their application status or next step — _parked: TODO reason + next steps_

## Solution summary
On submission, SmartOnboard instantly runs deterministic **rules** (age, required documents), uses **AI** to extract fields from the uploaded document, **compares** them with the form in plain code, and shows the customer a clear fix message. A **human reviewer** sees AI findings side by side and makes every final decision.

## Technology stack
React + Vite + Tailwind · Node.js + Express · MongoDB (Mongoose) · JWT · Gemini/OpenAI (with mock mode) · Jest + Supertest

## Setup
```bash
# 1. Backend
cd server
cp .env.example .env        # fill in values
npm install
npm run seed                # creates demo reviewer + customers
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd client
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```
Demo logins: _TODO after seed script_

## Implemented vs simulated
| Component | Status |
|---|---|
| UI, API, rules engine, comparison | Implemented |
| Database | Implemented (MongoDB) |
| AI extraction & messaging | Implemented (real LLM) — mock mode available (`AI_MODE=mock`) |
| Identity / login | Simulated (simple JWT, seeded accounts) |
| Documents | Simulated (synthetic `.txt` / text-based PDF, no OCR) |
| Bank core systems, notifications | Not implemented |

## Assumptions
See `docs/01-problem-framing.md` (labelled Given / Researched / Assumption / Hypothesis).

## Known limitations
_TODO (Stage 4)_

## Testing
```bash
cd server && npm test           # API + rules tests
cd server && npm run eval:ai    # AI evaluation cases
```
Results: [`docs/03-testing.md`](docs/03-testing.md)

## AI usage
- In the product: [`docs/ai-design.md`](docs/ai-design.md)
- In building it: [`AGENTS.md`](AGENTS.md), [`docs/ai-usage-log.md`](docs/ai-usage-log.md)
