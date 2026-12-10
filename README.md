# Coscina

A Next.js workbench for extracting structured data from public HTML: JSON, CSV and Markdown, with an instant local-fixture demo.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Demo extraction needs no keys. Live extraction requires Supabase configuration, applied SQL migrations, `CONTACT_EMAIL`, and `LIVE_EXTRACTION_ENABLED=true`. Model-assisted natural-language extraction additionally requires `OPENAI_API_KEY`; otherwise live extraction uses JSON-LD, semantic HTML and optional selectors. Never put provider keys into `NEXT_PUBLIC_*` variables.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
# In another terminal after the build:
npm start
npm run test:e2e
npm run audit:licenses
```

See [HANDOFF.md](HANDOFF.md) for deployed services, OAuth setup and known limits; [BRAND.md](BRAND.md), [RESEARCH.md](RESEARCH.md) and [SECURITY.md](SECURITY.md) for supporting decisions. Node 24 is the verified deployment runtime.
