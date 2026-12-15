# Coscina

A Next.js workbench for extracting structured data from public HTML: JSON, CSV and Markdown, with an instant local-fixture demo.

Create a username and password at /sign-in, store the one-time recovery code, and open the workspace. Choose Use sample URL, confirm access and run a live extraction. Recipes save configurations. Enable Save to history to keep the returned rows. See [DESIGN.md](DESIGN.md) for the visual system.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Demo extraction needs no keys. Live extraction requires Supabase configuration, applied SQL migrations, the workspace-account Edge Function and matching ACCOUNT_SERVICE_KEY (see HANDOFF.md), `CONTACT_EMAIL`, and `LIVE_EXTRACTION_ENABLED=true`. Model-assisted natural-language extraction additionally requires `OPENAI_API_KEY`; otherwise live extraction uses JSON-LD, semantic HTML and optional selectors. Never put provider keys into `NEXT_PUBLIC_*` variables.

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

See [HANDOFF.md](HANDOFF.md) for deployed services, account setup and known limits; [BRAND.md](BRAND.md), [RESEARCH.md](RESEARCH.md) and [SECURITY.md](SECURITY.md) for supporting decisions. Node 24 is the verified deployment runtime.

To release, push the reviewed commit to the private repository's `main` branch, then deploy that commit from the existing **Coscina** Vercel project to Production with Node 24. Keep the project’s encrypted environment settings in Vercel; `.env.example` lists the required names. Verify the resulting deployment is READY and rerun browser checks with `TEST_BASE_URL=https://coscina.vercel.app`.
