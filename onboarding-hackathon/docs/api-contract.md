# API Contract (single source of truth)

Base URL: `http://localhost:5000/api`
Auth: `Authorization: Bearer <jwt>` on all routes except `/health` and `/auth/*`.

Response envelope:
```json
{ "success": true,  "data": {} }
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Human readable" } }
```
Error codes: `VALIDATION_ERROR` (400), `UNAUTHORIZED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `INVALID_STATE` (409), `RATE_LIMITED` (429), `SERVER_ERROR` (500)

---

## Auth
### POST `/auth/register` (customer only)
Body: `{ "name": "Riya Sharma", "email": "riya@example.test", "password": "Passw0rd!" }`
→ `201 { user: { id, name, email, role }, token }`

### POST `/auth/login`
Body: `{ "email", "password" }` → `200 { user, token }`

---

## Customer
### POST `/applications`
Body:
```json
{ "fullName": "Riya Sharma", "dob": "2002-05-12", "email": "riya@example.test",
  "phone": "9000000001", "address": "12 Lake Road, Pune", "accountType": "SAVINGS" }
```
→ `201 { application }` (status `DRAFT`)

### GET `/applications/me`
→ `200 { applications: [application] }`

### PATCH `/applications/:id`
Allowed only in `DRAFT` or `NEEDS_INFO`. Body: any form fields. → `200 { application }`

### POST `/applications/:id/documents`
`multipart/form-data`: `file` (.txt or .pdf, max 2 MB), `type` (`ID_PROOF` | `ADDRESS_PROOF`)
Replaces an existing document of the same type. → `200 { application }`

### POST `/applications/:id/submit`
Allowed only in `DRAFT` or `NEEDS_INFO`. Runs `verify()` → sets status to `NEEDS_INFO` or `READY_FOR_REVIEW`.
→ `200 { application }` (includes `ruleResults`, `aiResult`)

---

## Reviewer
### GET `/reviewer/applications?status=READY_FOR_REVIEW`
→ `200 { applications: [ { id, form.fullName, status, aiResult.riskFlags, mismatchCount, updatedAt } ] }`

### GET `/reviewer/applications/:id`
→ `200 { application }` (full, incl. document text)

### POST `/reviewer/applications/:id/decision`
Allowed only in `READY_FOR_REVIEW`.
Body: `{ "decision": "APPROVE" | "REJECT" | "REQUEST_INFO", "note": "string (required for REJECT / REQUEST_INFO)" }`
→ `200 { application }`

---

## Misc
### GET `/health` → `200 { status: "ok", aiMode: "mock" | "live" }`

---

## Application object
```json
{
  "id": "…",
  "customerId": "…",
  "status": "DRAFT | SUBMITTED | NEEDS_INFO | READY_FOR_REVIEW | APPROVED | REJECTED",
  "form": { "fullName", "dob", "email", "phone", "address", "accountType" },
  "documents": [{ "type": "ID_PROOF", "fileName": "id.txt", "uploadedAt": "…" }],
  "ruleResults": [{ "rule": "AGE_18_PLUS", "passed": true, "message": "…" }],
  "aiResult": {
    "extractedFields": { "fullName", "dob", "address" },
    "mismatches": [{ "field": "dob", "formValue": "2002-05-12", "docValue": "2003-05-12", "severity": "HIGH" }],
    "riskFlags": [],
    "suggestedMessage": "Please check your date of birth…",
    "confidence": 0.92, "model": "gemini-…", "isMock": false
  },
  "reviewerDecision": { "decision", "note", "reviewerId", "decidedAt" },
  "history": [{ "status", "by", "at", "note" }],
  "createdAt": "…", "updatedAt": "…"
}
```
Note: `documents[].text` is returned only on the reviewer detail endpoint.
