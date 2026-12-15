# Security boundaries

Live routes verify Supabase users on the server; client UI state is never an authorisation decision. RLS binds jobs, schemas and profiles to `auth.uid()`. Users cannot update plan, credit or billing columns. The public demo parses static fixtures only. No user HTML is rendered as HTML.

Network requests accept HTTPS/443 only, reject credentials and local/internal hostnames, resolve all DNS answers and require public unicast addresses. The selected address is pinned in the HTTPS socket lookup with the original hostname preserved for TLS. Redirects are refused, including robots redirects. Requests have a 10-second deadline, bounded response body, no cookies, no scripts and an honest User-Agent. Target paths associated with accounts and detected access walls are blocked; heuristics cannot identify every access restriction.

Every live call first reserves a global per-host slot and per-user daily capacity in Postgres. robots.txt is fetched before the page; 404 is treated as no declared directives, while errors and non-plain-text responses fail closed. Matching groups and allow/disallow specificity are evaluated; crawl-delay is honoured, with requests over 10 seconds rejected. A second reservation precedes the page after the required wait. This budget is shared across server instances. Two reservations normally mean at most 25 complete extractions per user/day. Failed attempts can consume reservations.

`public.reserve_extraction` is an intentionally narrow SECURITY DEFINER RPC to mediate global host limits in a private schema. It checks identity, pins an empty search_path, validates inputs and limits daily requests; PUBLIC and anon cannot execute it. Supabase's advisor reports the authenticated definer as a WARN, and private RLS tables with no direct policies as INFO. These are documented intentional boundaries, **not a zero-warning advisor result**. Keep the function narrow; do not generalise it into arbitrary SQL or update operations.

Headers: CSP, HSTS, frame denial, nosniff, referrer policy, restricted browser permissions. The Next.js bootstrap currently requires inline scripts/styles, so CSP includes unsafe-inline; there is no unsafe-eval. A nonce-based CSP is a future hardening step if the application introduces untrusted rich content or inline script features. No third-party analytics are installed.

PII redaction covers common email, formatted phone and SSN patterns recursively. It is enabled by default and applied before optional model processing and again before output. It is not exhaustive and is not anonymisation. CSV formula-like cells are prefixed with an apostrophe. Requests are capped at 16 KB even without a Content-Length header.

No model credentials, Google client secrets, service-role keys or .env files belong in Git. The Supabase publishable key is public by design; RLS is the protection. Report a vulnerability via the operator address on `/bot-info`; do not publicly disclose secrets or extracted personal information.

The lockfile overrides transitive `css-what` to **8.1.0**, which patches the selector parsing/serialization advisories updated on 10 December 2026 (including GHSA-2xp8-p559-r942 and GHSA-4x64-245j-54h4). Compatibility was verified with the parser tests, production build and browser demo. Keep this override until Cheerio's dependency ranges include the patched parser. Node 24 is the verified runtime, including synchronous ESM interoperability used by the older selector consumer.


## Username access and private history

Supabase Auth verifies passwords and issues sessions. The account service maps each lowercase username to a non-deliverable address under accounts.coscina.invalid. This cannot assert ownership of a real email. The server authenticates to the Edge Function via an independent random secret. Supabase service credentials stay in function runtime. Recovery requires a random 128-bit UUID (122 random bits) whose digest is replaced conditionally on use. The service limits registration and recovery per hour using a keyed digest of Vercel's client IP. The platform should be monitored for abuse.

Workspace accounts and limit counters intentionally have no client policies. Only the service role can use them. Run snapshots have owner-only RLS, a byte limit and a serialized per-owner storage limit. No result is saved unless requested. A stored snapshot is user data, not a trusted compliance record. Changing a password does not immediately invalidate already issued access JWTs. No email or password is logged by the application.
