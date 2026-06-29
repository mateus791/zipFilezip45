# UNIVELPAY

Carteira digital brasileira com suporte a PIX — login, saldo, transferências, cobranças, extrato e gerenciamento de chaves PIX.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/univelpay run dev` — run the frontend (port 23747)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — session secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + shadcn/ui
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Auth: express-session + connect-pg-simple + bcryptjs
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/db/src/schema/` — DB tables: users, transactions, pix_charges, pix_keys
- `artifacts/api-server/src/routes/` — Express route handlers (auth, account, pix, transactions, profile)
- `artifacts/univelpay/src/` — React frontend

## Architecture decisions

- Sessions stored in PostgreSQL via connect-pg-simple (table: user_sessions, auto-created)
- Balance stored as numeric(12,2) in the users table, updated on each transfer
- PIX transfers are internal: if recipient PIX key exists in the system, balance is moved between accounts
- PIX charges generate a mock PIX code; in production this would integrate with the BCB API
- bcryptjs used (pure JS) instead of native bcrypt to avoid native build requirements in Replit

## Product

- Login / Cadastro com email e senha
- Dashboard com saldo, totais de entrada/saída e transações recentes
- Gerar cobrança PIX (com código copiável)
- Enviar PIX (por chave PIX — transferência interna entre usuários)
- Extrato paginado com filtro por tipo (crédito/débito)
- Gerenciar chaves PIX (CPF, email, telefone, aleatória)
- Perfil: editar nome e telefone

## Demo accounts

- **demo@univelpay.com** / `demo123` — saldo R$ 1.470,00, 5 transações
- **maria@example.com** / `senha123` — saldo R$ 750,00

## Gotchas

- After schema changes: run `pnpm run typecheck:libs` before `pnpm --filter @workspace/api-server run typecheck`
- After OpenAPI spec changes: run codegen before using updated types
- SESSION_SECRET is set as a Replit secret; ensure it's present in production

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
