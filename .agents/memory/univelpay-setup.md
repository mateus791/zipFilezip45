---
name: UNIVELPAY project setup
description: Durable lessons for running and extending the UNIVELPAY monorepo on Replit
---

# UNIVELPAY Replit Setup

**Why:** Several non-obvious issues had to be solved to get the project running; future sessions need these.

## Startup

- Uses `bash start.sh` at project root — starts API on port 8080, then frontend on port 5000
- Frontend proxies `/api` to `http://localhost:8080` via Vite server proxy config
- Workflow name: "Start application", port 5000, webview output

## Database

- PostgreSQL via Replit managed DB; `DATABASE_URL` set automatically after `createDatabase()`
- Schema push: `pnpm --filter @workspace/db run push`
- New tables added: `kyc_documents`, `pix_providers`; `users` now has `kyc_status` + `kyc_rejection_reason`

## Known file bugs (already fixed)

- `lib/api-client-react/src/custom-fetch.ts` line ~209: `readonly url:` had no type — fixed to `readonly url: string;`
- Same file line ~363: `const response= await fetch (input,) });` was broken syntax — fixed to proper fetch call
- These were pre-existing bugs in the extracted zip

## Vite optimizeDeps

- Must exclude `@workspace/api-client-react`, `@workspace/api-zod`, `@workspace/db` from `optimizeDeps` — these are workspace TypeScript packages that esbuild cannot pre-bundle without TypeScript support

## KYC flow

- KYC status values: `not_submitted`, `pending`, `approved`, `rejected`
- PIX routes (charge, transfer, keys POST) return 403 `KYC_REQUIRED` if `kycStatus !== "approved"`
- Admin routes: `PUT /api/admin/kyc/:userId/approve` and `/reject`
- Docs stored as base64 strings in DB (max ~4MB per field)
- Only one PIX provider active at a time (activating one auto-deactivates others)

**How to apply:** When adding new financial operations, always call `checkKyc(userId)` and return 403 with `error: "KYC_REQUIRED"` if not approved. Frontend pages should check `/api/kyc/status` and show banners accordingly.
