# applications module (owner: B)
Files to create: `application.model.js`, `applications.routes.js`, `applications.controller.js`, `applications.service.js`, `upload.js` (multer + pdf-parse)
The submit service calls `verify()` from `../verification` and saves `ruleResults`, `aiResult`, `status = nextStatus`, plus a `history` entry.
Endpoints: see `docs/api-contract.md` → Customer
