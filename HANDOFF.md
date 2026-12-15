# Coscina release · 15 December 2026

## Links and ownership

- Live: **https://coscina.vercel.app** (also https://coscina-lallupandey1997-9877s-projects.vercel.app).
- Private GitHub: **https://github.com/dhruvmx/coscina**.
- Supabase project: https://supabase.com/dashboard/project/irmdooodbgtlvuwbypir — new free project in Mumbai, workspace migrations applied.
- Figma: https://www.figma.com/design/JgQCzzcYQToFxANlpDkdb8 — editable exploration and final light/dark wordmarks. One Figma AI generation used credits.
- Google Cloud: https://console.cloud.google.com/auth/overview/create?project=aerial-rarity-517207-s9 — dedicated **Coscina** project created, no billing account or paid APIs attached.


## Workspace

The public landing page contains an editable fixture. Sign in at /sign-in to use /dashboard. Use sample URL selects the public /catalog page. Confirm permission and run it to exercise the entire network path. A recipe stores the setup. Save to history opts into retaining server results, capped at 50 entries and 500 KB per entry. Reopen and remove either type from the library. Download CSV from Table, or choose JSON, Markdown or CSV explicitly.

## Sign-in

New accounts use a username and password. Save the recovery code once. Password recovery replaces it. The application cannot recover a lost password without the code. For legacy real email accounts, choose Forgot password, Recover an email account, then follow the link in the same browser and open Password. Supabase's default delivery is restricted to project team recipients. No email delivery is required for username accounts. Google is absent from the sign-in page. The earlier Google branding check remained unresolved. Its provider settings were left alone.

Apply migrations in order, then deploy supabase/functions/workspace-account. Generate a random 32-byte hex ACCOUNT_SERVICE_KEY on the server and set its SHA-256 hex digest in the Edge Function's header comparison. Set the raw key in .env.local and encrypted production settings only. The function verifies that header before processing signup or recovery, so deploy with gateway JWT verification off for this function. On rotation update both sides. Never expose the service role to Next.js. Check the production Site URL and /auth/callback allowlist for any legacy email recovery.

## Model extraction

The public demo is a real parser over explicitly bundled HTML fixtures. Live structured extraction is implemented and enabled, subject to sign-in, quotas and safeguards. It uses JSON-LD, semantic HTML, page metadata and optional CSS selectors. **Arbitrary natural-language extraction requires a model key**; deterministic mode follows the schema and does not pretend to understand arbitrary prompts.

To activate model extraction, add `OPENAI_API_KEY` to Vercel's encrypted Production environment and redeploy. `OPENAI_MODEL` defaults to `gpt-4.1-mini`. The account must have access and any required credits; a no-cost model allowance is not promised. No paid AI API account or subscription was created. The model adapter is implemented and schema-validated but has not been exercised against a paid provider.


Suggest fields recognises common English labels using local rules. Review fields before extracting. HTML tables and repeated cards are supported. No JavaScript rendering or PDF processing.

## Release checks

Run npm run typecheck, npm run lint, npm test and npm run build. Start with npm start and run npm run test:e2e in another terminal. Desktop and phone checks cover the sample, output formats, keyboard, responsive layout, navigation and protected routes. A separate release exercise used temporary accounts against Supabase for registration, login, saving, reopening, deleting, recovery and signing out. The local production build read 20 books from books.toscrape.com. See SECURITY.md for the network boundary and quotas.

## Operating limits

Terms, Privacy and Bot/Opt-Out pages are **production-structured drafts requiring qualified legal counsel before commercial launch**. Finalise operator legal identity/address, applicable jurisdiction, processor/transfer agreements, retention, request handling, any statutory representative or grievance contact and copyright-notice process. Software cannot establish that an extraction is lawful. The user attestation supplements, rather than replaces, the operator's obligations.

The service processes single HTML pages; it does not render JavaScript or fetch PDFs. Redirects are refused. robots.txt failures stop extraction. Crawl delays over 10 seconds are refused. The global Postgres limiter permits 50 reservations/user/UTC day, normally two per successful extraction. PII detection and access-wall detection are heuristic, not comprehensive. The current CSP permits inline bootstrap scripts/styles required by the current rendering approach; a nonce-based policy is a further hardening opportunity.

Secrets remain out of Git. `.env.local` contains local configuration; `.env.example` documents all required names. Vercel has encrypted Supabase publishable settings, approved public contact, blocklist and activation flag. Maintain `BLOCKED_DOMAINS` for verified opt-outs; it covers subdomains. Add an operator job to purge private rate-limit buckets older than 30 days and review free-tier limits/abuse monitoring before wider promotion.


## Phase 2

The queue, API key and billing contracts are future integration points. The current release executes synchronously and provides a private single-user workspace. No paid billing or background scheduling is active.
