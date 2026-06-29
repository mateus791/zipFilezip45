# UNIVELPAY

Carteira digital brasileira com suporte a PIX. Monorepo pnpm com Node.js 24, TypeScript, React + Vite + Tailwind + shadcn, Express 5, PostgreSQL + Drizzle ORM, JWT auth via cookies.

## Estrutura

```
artifacts/
  api-server/    — Express 5 API (porta 8080)
  univelpay/     — Frontend React+Vite (porta 5000, proxy /api → 8080)
lib/
  db/            — Schema Drizzle ORM + pool PostgreSQL
  api-client-react/ — React hooks gerados para a API
  api-zod/       — Schemas de validação Zod
scripts/         — Scripts utilitários
```

## Como iniciar

```bash
bash start.sh
```

Isso inicia o API server na porta 8080 e o frontend na porta 5000.

## Usuário admin padrão

- Email: `admin@univelpay.com`
- Senha: `admin123`

## Banco de dados

- Schema push: `pnpm --filter @workspace/db run push`
- Variável de ambiente necessária: `DATABASE_URL`

## Funcionalidades implementadas

### KYC (Verificação de Identidade)
- Usuários podem se cadastrar/logar livremente
- PIX bloqueado até KYC aprovado (403 KYC_REQUIRED)
- Página `/kyc` — upload de frente, verso e selfie (base64, max 4MB)
- Dashboard mostra banner de KYC com status
- Páginas PIX/transfer e PIX/charge mostram aviso de KYC bloqueado
- Admin: `/admin/kyc` — aprovar/reprovar com motivo
- Auto-desbloqueio após aprovação admin

### Integrações PIX
- Admin: `/admin/pix-integrations` — CRUD de provedores/liquidantes PIX
- Suporte a: PagPay, Celcoin, Banco BS2, Genial e outros
- Configuração: baseUrl, clientId, clientSecret, webhookSecret, ambiente (sandbox/produção)
- Apenas um provedor ativo por vez (auto-desativa os demais)

## User preferences

- Sem alterações de domínio ou nova estrutura de projeto
- Idioma da interface: Português Brasileiro
