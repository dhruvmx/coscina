# Coscina — handoff

Built 9 December 2026; final verification completed 10 December. This is a working, deployed first release, with the remaining external integrations and review limits called out below. It is not a claim of case-proof legal compliance or Google-scale operational maturity.

## Links and ownership

- Live: **https://coscina.vercel.app** (also https://coscina-lallupandey1997-9877s-projects.vercel.app).
- Private GitHub: **https://github.com/dhruvmx/coscina**.
- Supabase project: https://supabase.com/dashboard/project/irmdooodbgtlvuwbypir — new free project in Mumbai, both SQL migrations applied.
- Figma: https://www.figma.com/design/JgQCzzcYQToFxANlpDkdb8 — editable exploration and final light/dark wordmarks. One Figma AI generation used credits.
- Google Cloud: https://console.cloud.google.com/auth/overview/create?project=aerial-rarity-517207-s9 — dedicated **Coscina** project created, no billing account or paid APIs attached.

## Brand and product

Coscina is a coined name inspired by the ancient sieve. Preliminary searches found no obvious competing extraction product; surnames and an unrelated coffee business remain in results. No legal trademark clearance or custom-domain availability is claimed. See BRAND.md for runner-ups, evidence and tokens.

Forest green `#175B45`, warm neutral `#F6F7F4`, dark output `#1A2320`; Manrope / Inter / IBM Plex Mono, self-hosted. `public/brand/` contains outlined Figma SVG wordmarks, standalone marks, font licences and the social PNG; favicon is `public/favicon.svg`.

Working features: four templates; URL/prompt configuration; visual and JSON schema editor; JSON/CSV/Markdown previews; copying/downloads; metadata and explicit compliance status; keyboard shortcuts; loading/error states; saved recipes in the authenticated dashboard; generated cURL/TypeScript/Python calls; legal and documentation routes.

## Authentication status and exact remaining steps

Supabase email/password, signup confirmation and magic-link code are connected. Server session validation, refresh cookies, protected dashboard, sign-out and error routes are implemented. The Supabase production Site URL and long-form production callback are configured.

Google OAuth code is complete, but the provider is **not yet enabled**. The dedicated Cloud project exists; its app-name draft is Coscina. On 10 December, the user explicitly chose to leave Google consent setup for handoff. Google only offers the signed-in account's support address on its consent form; the operator must select the address they authorise there. The website's approved legal/opt-out contact remains `lallupandey1997@gmail.com`.

Once the support contact is authorised (roughly two minutes if no further Google verification is required):

1. In the linked Google Cloud consent setup, select the authorised support address, choose External audience, supply a developer contact, review Google's terms and finish. Keep requested scopes to identity/email/profile. No billing is needed for OAuth. If using Testing audience, add intended test users; public release requires publishing the OAuth app and any verification Google requires.
2. Create an OAuth client: **Web application**, name **Coscina Web**. JavaScript origins: `https://coscina.vercel.app` and `https://coscina-lallupandey1997-9877s-projects.vercel.app`. Authorised redirect URI: **`https://irmdooodbgtlvuwbypir.supabase.co/auth/v1/callback`**.
3. Paste the client ID and secret only into Supabase → Authentication → Sign In / Providers → Google, then enable it. The Google secret belongs in Supabase provider configuration, not Git, browser code or a NEXT_PUBLIC variable. If keeping a local backup, `.env.local` is ignored.
4. Supabase → URL Configuration: both production callbacks plus `http://localhost:3000/auth/callback` and `http://127.0.0.1:3000/auth/callback` are already saved and verified. Configure email templates for PKCE callbacks if customising them; `/auth/confirm` also supports email token hashes.
5. Complete one real Google sign-in and sign-out, then verify a saved recipe persists after reload. Supabase's built-in email delivery has free-tier restrictions; custom SMTP and its delivery limits should be assessed before inviting a broad audience.

No real account signup or Google consent was fabricated during testing. Authenticated user-owned save and Google end-to-end sign-in remain externally unverified until a real session is available.

## Model extraction

The public demo is a real parser over explicitly bundled HTML fixtures. Live structured extraction is implemented and enabled, subject to sign-in, quotas and safeguards. It uses JSON-LD, semantic HTML, page metadata and optional CSS selectors. **Arbitrary natural-language extraction requires a model key**; deterministic mode follows the schema and does not pretend to understand arbitrary prompts.

To activate model extraction, add `OPENAI_API_KEY` to Vercel's encrypted Production environment and redeploy. `OPENAI_MODEL` defaults to `gpt-4.1-mini`. The account must have access and any required credits; a no-cost model allowance is not promised. No paid AI API account or subscription was created. The model adapter is implemented and schema-validated but has not been exercised against a paid provider.

## Verification

- Strict TypeScript, ESLint with `--max-warnings 0`, and production build pass.
- **47 unit/integration tests pass**: parser, robots specificity/encoding, PII, walls, reserved IPs, request size, quotas and refusal before target fetch.
- **6 Playwright tests pass** across desktop/mobile: attestation, demo, formats, download, snippets, keyboard shortcuts, templates, schema, protected routes, legal navigation and overflow at 320/390/768/820/1024/1440px. Evidence is in `evidence/`.
- Final axe WCAG A/AA/2.1 AA checks found **zero automated violations** across six routes at both 1440px and 390px (12 page checks). This is automated evidence, not a full accessibility certification. The tested demo flow had zero browser console errors or page errors.
- Production root HTTP 200; CSP, HSTS, frame denial, nosniff, referrer and permission headers verified. Deployment reported READY; Vercel runtime-error query returned no errors in its checked window.
- Vulnerability audit: zero production npm vulnerabilities at verification time. A 10 December recheck detected new selector-parser advisories; the transitive parser is now pinned to patched `css-what@8.1.0`, with tests/build passing after the update.
- RLS enabled on all five app/private tables. SQL checks confirm anon cannot read jobs, users cannot read global limit tables, and users cannot change their plan column.
- Supabase advisor: one intentional authenticated SECURITY DEFINER warning for the narrowly scoped global quota RPC; two informational private-table RLS notices. See SECURITY.md, including why these are intentional.
- Dependency licences: **506 lockfile entries, zero unknown licences, 27 LGPL/MPL flags** across optional Sharp/libvips platform packages and development tools (axe-core/lightningcss). Direct JS application dependencies are permissively licensed; fonts use SIL OFL. This is **not** an all-permissive transitive dependency claim. See LICENSE-AUDIT.json and review licence obligations before distributing binaries.
- The marketing-oriented design skill ended `GATE: OPEN 43 (rounds used up)`. Its full findings are preserved in `evidence/design-gate.md`; the requested application layout intentionally does not follow its full-screen marketing-section recipe. Accessibility findings were handled separately, with the final report in `evidence/accessibility.json`. No waivers were used.

## Operational and legal limits

Terms, Privacy and Bot/Opt-Out pages are **production-structured drafts requiring qualified legal counsel before commercial launch**. Finalise operator legal identity/address, applicable jurisdiction, processor/transfer agreements, retention, request handling, any statutory representative or grievance contact and copyright-notice process. Software cannot establish that an extraction is lawful. The user attestation supplements, rather than replaces, the operator's obligations.

The service processes single HTML pages; it does not render JavaScript or fetch PDFs. Redirects are refused. robots.txt failures stop extraction. Crawl delays over 10 seconds are refused. The global Postgres limiter permits 50 reservations/user/UTC day, normally two per successful extraction. PII detection and access-wall detection are heuristic, not comprehensive. The current CSP permits inline bootstrap scripts/styles required by the current rendering approach; a nonce-based policy is a further hardening opportunity.

Secrets remain out of Git. `.env.local` contains local configuration; `.env.example` documents all required names. Vercel has encrypted Supabase publishable settings, approved public contact, blocklist and activation flag. Maintain `BLOCKED_DOMAINS` for verified opt-outs; it covers subdomains. Add an operator job to purge private rate-limit buckets older than 30 days and review free-tier limits/abuse monitoring before wider promotion.

## Phase 2 hooks

`lib/scraper/types.ts`: service, queue and API-key contracts. `lib/billing/`: entitlements, billing-provider and usage-ledger interfaces. SQL includes tier/credit/billing references, job status/worker ID and saved schemas. Add workers/queue and persist job results through these boundaries; issue scoped hashed API keys, verify signed payment webhooks, and replace the current free quota policy with plan-aware entitlements. No billing actions or payment buttons are active.
