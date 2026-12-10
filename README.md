# Coscina

A Next.js workbench for extracting structured data from public HTML: JSON, CSV and Markdown, with an instant local-fixture demo.

The interface uses a monochrome glass system, a layered sieve instrument and an expandable Dynamic Island tied to real extraction state. GSAP and Lenis share one motion clock; ambient pause and reduced motion are supported. See [DESIGN.md](DESIGN.md) for the design and verification record.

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

To release, push the reviewed commit to the private repository's `main` branch, then deploy that commit from the existing **Coscina** Vercel project to Production with Node 24. Keep the project’s encrypted environment settings in Vercel; `.env.example` lists the required names. Verify the resulting deployment is READY and rerun browser checks with `TEST_BASE_URL=https://coscina.vercel.app`.
