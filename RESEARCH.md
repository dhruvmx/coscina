# Architecture evidence

Consensus was used to search web extraction architectures, then fetch the full bibliographic record/abstract of the chosen systematic review. Landeta-López et al., **LLMs applied to web scraping and web crawling: a systematic review**, Computing 108, 78 (2026), describes HTML complexity, model cost, token limits and legal risks across 91 reviewed studies. This is abstract-level evidence, not a full-text review. [1] [Consensus record](https://consensus.app/papers/landetal%C3%B3pez-garc%C3%ADa-llms-applied-to-web-scraping-and-web-crawling-a/w:22f01b70-869f-4952-9cfb-9e9ac8a88fde/).

Implementation decision: preserve a deterministic JSON-LD/semantic-HTML parser, offer an optional model adapter, prune untrusted page content, validate every model record against the requested types, return null for missing deterministic fields, and show the engine used. A source page is not an instruction authority. Prompt injection can still affect model accuracy; the model has no tools, credentials or network actions.

Market review of [Firecrawl's extraction documentation](https://github.com/firecrawl/firecrawl-docs/blob/main/features/extract.mdx) and [Apify's comparison](https://blog.apify.com/firecrawl-vs-apify/) shows schema extraction and multi-format export are established capabilities. Coscina's proposed position is a smaller, explicit, single-page workbench that makes access-policy decisions visible. This is a positioning hypothesis, not a claim of unique capability or a comprehensive market study.

## Primary standards and security references

- [RFC 9309](https://www.rfc-editor.org/rfc/rfc9309.html): robots exclusion parsing and access rules. Coscina conservatively refuses policy errors and redirects, even where the RFC permits broader behaviour. Crawl-delay is a separately supported extension.
- [CNIL on declarative controls](https://linc.cnil.fr/en/article-23-preventing-web-data-extraction-using-declarative-methods): publisher preferences matter and robots is only one control.
- [OWASP SSRF](https://owasp.org/www-community/attacks/Server_Side_Request_Forgery): enforce protocol, address and destination boundaries.
- [Supabase server-side clients](https://supabase.com/docs/guides/auth/server-side/creating-a-client?queryGroups=framework&framework=nextjs): separate browser/server clients and refreshed cookie sessions.

Public access and robots permission do not establish copyright permission or a privacy legal basis. Legal pages are production-structured drafts for qualified counsel, not a claim that software can be case-proof.
