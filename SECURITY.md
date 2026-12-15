# Security boundaries

Live routes check the session against private account storage and derive the workspace path from the server-side account ID. The public demo parses static fixtures only. No user HTML is rendered as HTML.

Network requests accept HTTPS/443 only, reject credentials and local/internal hostnames, resolve all DNS answers and require public unicast addresses. The selected address is pinned in the HTTPS socket lookup with the original hostname preserved for TLS. Redirects are refused, including robots redirects. Requests have a 10-second deadline, bounded response body, no cookies, no scripts and an honest User-Agent. Target paths associated with accounts and detected access walls are blocked; heuristics cannot identify every access restriction.

Every live call first reserves a global per-host slot and per-user daily capacity in private storage. robots.txt is fetched before the page; 404 is treated as no declared directives, while errors and non-plain-text responses fail closed. Matching groups and allow/disallow specificity are evaluated; crawl-delay is honoured, with requests over 10 seconds rejected. A second reservation precedes the page after the required wait. This budget is shared across server instances. Two reservations normally mean at most 25 complete extractions per user/day. Failed attempts can consume reservations.

Headers: CSP, HSTS, frame denial, nosniff, referrer policy, restricted browser permissions. The Next.js bootstrap currently requires inline scripts/styles, so CSP includes unsafe-inline; there is no unsafe-eval. A nonce-based CSP is a future hardening step if the application introduces untrusted rich content or inline script features. No third-party analytics are installed.

PII redaction covers common email, formatted phone and SSN patterns recursively. It is enabled by default and applied before optional model processing and again before output. It is not exhaustive and is not anonymisation. CSV formula-like cells are prefixed with an apostrophe. Requests are capped at 16 KB even without a Content-Length header.

No model credentials, Google client secrets, service-role keys or .env files belong in Git. Keep the Blob token on the server. Report a vulnerability via the operator address on `/bot-info`; do not publicly disclose secrets or extracted personal information.

The lockfile overrides transitive `css-what` to **8.1.0**, which patches the selector parsing/serialization advisories updated on 10 December 2026 (including GHSA-2xp8-p559-r942 and GHSA-4x64-245j-54h4). Compatibility was verified with the parser tests, production build and browser demo. Keep this override until Cheerio's dependency ranges include the patched parser. Node 24 is the verified runtime, including synchronous ESM interoperability used by the older selector consumer.


## Account access and private history

Email addresses and usernames serve only as login identifiers. Do not use them to assert email ownership or link old accounts. Password hashes use scrypt with individual salts. A random recovery code is displayed once and stored as a digest. Session secrets are random, server-revocable, hashed at rest and carried in HTTP-only same-site cookies for up to 14 days. Password changes require the current password or recovery code and invalidate existing sessions. The account route rate-limits attempts by keyed address digest.

Use private Blob access, uncached reads and conditional writes. There is no public file endpoint. Library entries are isolated by random owner ID. Saved outputs are opt-in and capped at 50 per account and 500 KB each. Monitor storage limits and failed writes. The legacy Supabase deployment is separate and unused.
