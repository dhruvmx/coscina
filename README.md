# Coscina

Coscina turns public web pages into structured data. Choose the fields you need, preview the rows, and export CSV, JSON or Markdown.

https://github.com/user-attachments/assets/54f72d78-f8f6-4162-901f-5a4420930df6

[Try the demo](https://coscina.vercel.app/#workbench) · [Open the workspace](https://coscina.vercel.app/dashboard) · [Read the docs](https://coscina.vercel.app/docs)

<details>
<summary>Video transcript · How does a price become data? (35 seconds)</summary>

An $89 desk light appears in a catalog alongside a $24 notebook and a $38 tray. Would you copy each price?

In Coscina, select **Use sample URL**. Ask for each product’s name and price, then select **Suggest fields**. Check that the two fields are correct and confirm you have permission to use the source. Select **Run extraction**.

Each product gets one row in the table. Download the CSV to compare prices. The desk light costs the most at $89.

</details>

## Get started

[Create an account](https://coscina.vercel.app/sign-in?create=1) with an email or username and a password. Save the one-time recovery code and open the workspace. Choose **Use sample URL**, confirm access and run a live extraction. Save a recipe to reuse the configuration. Enable **Save to history** to keep the returned rows.

## Run locally

The Next.js workbench includes a demo that uses bundled sample data. See [DESIGN.md](DESIGN.md) for the visual system.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Demo extraction needs no keys. Accounts and saved workspaces use a private Vercel Blob store with `BLOB_READ_WRITE_TOKEN`. Live extraction also requires `CONTACT_EMAIL`, and `LIVE_EXTRACTION_ENABLED=true`. Model-assisted natural-language extraction additionally requires `OPENAI_API_KEY`; otherwise live extraction uses JSON-LD, semantic HTML and optional selectors. Never put provider keys into `NEXT_PUBLIC_*` variables.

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
