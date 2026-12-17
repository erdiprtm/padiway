# Padiway Pro API

Cloudflare Worker with D1 and Workers AI. See `src/index.ts` for the endpoints.

## Local test (no AI calls, nothing leaves your machine)

```bash
npx wrangler d1 execute padiway --local -c wrangler.test.jsonc --file=schema.sql
npx wrangler dev -c wrangler.test.jsonc --port 8799 --var MOCK_AI:1 --var ADMIN_SECRET:localtest
```

Create a key:

```bash
curl -X POST localhost:8799/admin/licenses -H 'authorization: Bearer localtest' -d '{"sites":["example.com"]}'
```

## Deploy

```bash
npx wrangler d1 create padiway          # put the id in wrangler.jsonc
npx wrangler d1 execute padiway --remote --file=schema.sql
npx wrangler secret put ADMIN_SECRET
npx wrangler deploy
```

Limits: `AI_DAILY_LIMIT` AI requests per key per day. Results are cached, so the same image or page is not sent to the model twice.
