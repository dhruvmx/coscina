# Coscina release · 15 December 2026

## Links and ownership

- Live: **https://coscina.vercel.app** (also https://coscina-lallupandey1997-9877s-projects.vercel.app).
- Private GitHub: **https://github.com/dhruvmx/coscina**.
- Production storage is the private Vercel Blob store coscina-private-workspace.
- Figma: https://www.figma.com/design/JgQCzzcYQToFxANlpDkdb8 — editable exploration and final light/dark wordmarks. One Figma AI generation used credits.
- Google Cloud: https://console.cloud.google.com/auth/overview/create?project=aerial-rarity-517207-s9 — dedicated **Coscina** project created, no billing account or paid APIs attached.


## Workspace

The public landing page contains an editable fixture. Sign in at /sign-in to use /dashboard. Use sample URL selects the public /catalog page. Confirm permission and run it to exercise the entire network path. A recipe stores the setup. Save to history opts into retaining server results, capped at 50 entries and 500 KB per entry. Reopen and remove either type from the library. Download CSV from Table, or choose JSON, Markdown or CSV explicitly.

## Sign-in

Create an account with an email or username and a password. Email is an unverified login identifier. Sign-in and recovery send no messages. Save the recovery code shown once at registration. Password changes and resets revoke prior sessions and replace the code. Sign out removes the current session. Existing provider accounts must register separately. No previous credentials are imported.

Connect a private Vercel Blob store to supply BLOB_READ_WRITE_TOKEN. Use a separate store for local development. Keep the token server-only. The running application no longer calls Supabase. The old migrations and function are retained solely as historical files.

## Model extraction

The public demo is a real parser over explicitly bundled HTML fixtures. Live structured extraction is implemented and enabled, subject to sign-in, quotas and safeguards. It uses JSON-LD, semantic HTML, page metadata and optional CSS selectors. **Arbitrary natural-language extraction requires a model key**; deterministic mode follows the schema and does not pretend to understand arbitrary prompts.

To activate model extraction, add `OPENAI_API_KEY` to Vercel's encrypted Production environment and redeploy. `OPENAI_MODEL` defaults to `gpt-4.1-mini`. The account must have access and any required credits; a no-cost model allowance is not promised. No paid AI API account or subscription was created. The model adapter is implemented and schema-validated but has not been exercised against a paid provider.


Suggest fields recognises common English labels using local rules. Review fields before extracting. HTML tables and repeated cards are supported. No JavaScript rendering or PDF processing.

## Release checks

Run npm run typecheck, npm run lint, npm test and npm run build. Start with npm start and run npm run test:e2e in another terminal. Desktop and phone checks cover the sample, output formats, keyboard, responsive layout, navigation and protected routes. A separate release exercise used temporary accounts against private storage for registration, login, saving, reopening, deleting, recovery and signing out. The local production build read 20 books from books.toscrape.com. See SECURITY.md for the network boundary and quotas.

## Operating limits

Terms, Privacy and Bot/Opt-Out pages are **production-structured drafts requiring qualified legal counsel before commercial launch**. Finalise operator legal identity/address, applicable jurisdiction, processor/transfer agreements, retention, request handling, any statutory representative or grievance contact and copyright-notice process. Software cannot establish that an extraction is lawful. The user attestation supplements, rather than replaces, the operator's obligations.

The service processes single HTML pages; it does not render JavaScript or fetch PDFs. Redirects are refused. robots.txt failures stop extraction. Crawl delays over 10 seconds are refused. The private store permits 50 reservations per user per 24-hour window, normally two per successful extraction. PII detection and access-wall detection are heuristic, not comprehensive. The current CSP permits inline bootstrap scripts/styles required by the current rendering approach; a nonce-based policy is a further hardening opportunity.

Secrets remain out of Git. `.env.local` contains local configuration; `.env.example` documents all required names. Vercel has a private Blob token, approved public contact, blocklist and activation flag. Maintain `BLOCKED_DOMAINS` for verified opt-outs; it covers subdomains. Add an operator job to purge private rate-limit buckets older than 30 days and review free-tier limits/abuse monitoring before wider promotion.


## Phase 2

The queue, API key and billing contracts are future integration points. The current release executes synchronously and provides a private single-user workspace. No paid billing or background scheduling is active.
