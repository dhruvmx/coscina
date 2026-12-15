import Link from "next/link";
import { notFound } from "next/navigation";
import { Brand } from "@/components/brand";
import { Footer } from "@/components/footer";
import { demoProduct } from "@/data/demo-product";
const documents = {
  terms: {
    title: "Terms of Service",
    label: "TERMS & ACCEPTABLE USE",
    lede: "Use public information with care. These terms govern your use of Coscina and the extraction workbench.",
    sections: [
      [
        "1. Agreement and eligibility",
        "By creating an account or using live extraction, you agree to these terms. You must be legally able to enter this agreement and act with authority for any organisation you represent. The service operator is the maintainer identified on our Bot & Opt-Out page. These production-structured terms are a launch draft; mandatory consumer rights always apply.",
      ],
      [
        "2. Your access rights and responsibilities",
        "You must have a lawful right to access each source and a lawful basis for collecting, retaining, sharing and using its content. Public availability does not grant a copyright licence or remove privacy, database, contractual or other rights. Check publisher terms and obtain permission when necessary. You remain responsible for the URLs, instructions, output and downstream uses you choose. Our checks do not certify legality.",
      ],
      [
        "3. Acceptable use policy",
        "Do not use Coscina for unlawful surveillance, harassment, discrimination, identity theft, spam, credential collection, unauthorised access, copyright infringement or circumvention of technical restrictions. Do not request private networks, metadata services, login-protected material, paywalled content, CAPTCHA-protected endpoints or excluded domains. Do not defeat robots directives, impersonate another crawler, evade rate limits or resell personal information without a valid legal basis. Do not upload secrets or special-category personal data.",
      ],
      [
        "4. Publisher rules and technical restrictions",
        "Live extraction applies robots.txt, crawl-delay, HTTPS, domain exclusions, DNS restrictions, rate limits and access-wall screening. Redirects are refused. These safeguards are conservative and may reject lawful requests; detection can also miss restrictions. Stop if you encounter an access restriction that our checks did not recognise. We may suspend access or remove recipes in response to abuse, security risks, rights claims or legal requirements.",
      ],
      [
        "5. Content, models and ownership",
        "You retain rights you hold in your inputs. Publisher rights in source material remain with their owners. We grant no licence to third-party content. You authorise processing only to deliver your request and operate the service. Where model extraction is enabled, selected page content and your instructions are sent to the disclosed model provider. Output may be incomplete or inaccurate; verify it before making decisions. No model is used in demo or structured HTML mode.",
      ],
      [
        "6. Accounts, plans and availability",
        "Keep account credentials secure and report misuse. Free access is subject to the quotas and technical limits described in the documentation. There are no paid subscriptions or billing in this release. Future paid services will require separate disclosed prices and consent. We may change or discontinue a feature, preserving rights required by law.",
      ],
      [
        "7. Warranties and liability",
        "To the extent permitted by applicable law, the service is provided as available without warranties of completeness, availability, legal suitability or fitness for a particular purpose. We do not exclude liabilities that cannot lawfully be excluded, including applicable statutory rights, fraud or deliberate misconduct. To the extent lawful, neither party is liable for indirect or consequential loss. Any allocation of liability is subject to applicable law and the parties’ actual conduct; these terms do not transfer obligations imposed on us by law.",
      ],
      [
        "8. Claims, termination and changes",
        "Report copyright, privacy, security and domain-exclusion requests using the contact details on Bot & Opt-Out. We assess substantiated complaints, may restrict extraction, preserve necessary evidence and notify affected users when appropriate. You may stop using the service and request account deletion at any time. Material changes will be dated and communicated before they apply where required. Applicable law and dispute venue must be finalised for the operator’s jurisdiction before commercial launch; mandatory protections in your jurisdiction remain available.",
      ],
    ],
  },
  privacy: {
    title: "Privacy Policy",
    label: "PRIVACY & DATA HANDLING",
    lede: "A small data footprint, with clear boundaries. This policy describes what the current workbench processes and why.",
    sections: [
      [
        "1. Who is responsible",
        "The service operator is the Coscina maintainer identified on Bot & Opt-Out. Contact the operator there for privacy questions, complaints or rights requests. This launch draft is structured with GDPR, California CCPA/CPRA and India DPDP obligations in mind. The operator must confirm applicable obligations, legal identity, address and jurisdiction before commercial launch.",
      ],
      [
        "2. Data we process",
        "Username accounts use a generated internal address and a hashed single-use recovery code. The account service uses a keyed hash of the network address to limit registration and recovery attempts. Counters expire after one hour and are removed on subsequent requests. Supabase Auth stores account email, identity identifiers, authentication events and hashed credentials for password accounts. Google sign-in, when enabled, shares the identity information authorised on its consent screen, typically email, name and profile image; we do not request Gmail or Drive access. Saved recipes contain the URL, extraction instructions, schema, template, redaction preference and account identifier. The operator can access records for support and abuse handling.",
      ],
      [
        "3. Extraction content and local state",
        "The demo uses bundled fixtures and makes no target-site requests. Live extraction processes the requested public page in memory. Results stay in the tab unless you export them or enable Save to history. History stores up to 50 runs per account, including settings, source URL, output and timing, until you delete them or remove the account. URLs and prompts can themselves contain personal information. Avoid putting credentials, sensitive records or personal information into them. Pattern redaction is optional, enabled by default and incomplete; it is not anonymisation or a guarantee that all identifiers will be removed.",
      ],
      [
        "4. Purposes and legal bases",
        "We use account and saved-recipe data to perform the requested service, maintain sessions and fulfil support requests. Security and abuse controls may rely on legitimate interests, subject to assessment and applicable law. Where consent is required, including for optional functions, it must be obtained and can be withdrawn. We do not sell personal data, use cross-site advertising trackers or share data for cross-context behavioural advertising. No nonessential analytics are installed in this release.",
      ],
      [
        "5. Providers and international transfers",
        "Supabase provides authentication and a Postgres database in the configured Mumbai region. Vercel provides hosting and infrastructure logs, which may include request IP addresses, user agents and paths under its platform retention settings. Google processes OAuth identity information only if you choose its sign-in option. When the operator configures OpenAI extraction, your prompt and selected source text are transmitted to OpenAI; provider retention and regional processing depend on the operator’s account settings and agreement. No provider is used to train a Coscina model in this release. The operator must establish processor agreements and applicable transfer safeguards before commercial launch.",
      ],
      [
        "6. Retention and security",
        "Saved recipes and account records remain until deleted or the account is removed. Request account deletion through the operator contact; verified requests are handled within applicable legal deadlines. Rate-limit buckets expire operationally and should be purged by the operator after 30 days. Necessary security or legal records may be retained for a justified, documented period. Supabase row-level security restricts account data to its owner. TLS, server-side access checks and restricted extraction help protect data, but no system is risk-free.",
      ],
      [
        "7. Your rights and choices",
        "Depending on your location, you may request access, correction, deletion, portability, restriction, objection or an explanation of processing, and appeal or complain to the relevant regulator. California residents may exercise applicable rights without discrimination. Indian users may exercise applicable access, correction, erasure, grievance and nomination rights. We verify identity proportionately. We respond within applicable deadlines and explain any legally permitted exception. We do not make legally significant automated decisions about you.",
      ],
      [
        "8. Cookies, children and updates",
        "Essential authentication cookies and browser storage maintain and refresh your session; signing out clears the active session. This release uses no optional advertising cookies. The service is intended for adults, not children. If we learn that child data was collected unlawfully, we will take appropriate deletion steps. This policy is dated 15 December 2026 and will be updated when processing materially changes.",
      ],
    ],
  },
  "bot-info": {
    title: "A more considerate visitor.",
    label: "BOT INFO, OPT-OUT & TAKEDOWNS",
    lede: "Coscina retrieves individual public pages for user-directed extraction. We do not bypass access restrictions or build a public archive.",
    sections: [
      [
        "How our requests identify themselves",
        "Our HTTP User-Agent is Coscina/1.0, followed by a link to this page. We use GET requests, accept public HTML, limit response size and do not execute page scripts or follow redirects. We retrieve robots.txt before the target page. robots.txt itself is the necessary initial policy request.",
      ],
      [
        "Publisher controls",
        "To prevent Coscina from extracting your pages, add the following group to your robots.txt. We honour the most specific applicable allow/disallow rule and crawl-delay. Failed policy checks stop extraction. A missing robots.txt (404) permits policy evaluation to continue; it does not establish legal permission. We also maintain an operator-managed domain-exclusion list.",
      ],
      [
        "Domain exclusion and privacy requests",
        "Contact the operator using the address below with your domain, the paths involved, the requested action and proof that you control the domain. Requests involving personal information should describe the data and your relationship to it without sending unnecessary identity documents. The operator reviews and applies verified exclusions using BLOCKED_DOMAINS, including subdomains.",
      ],
      [
        "Copyright and takedown notices",
        "Send a notice identifying the protected work, the specific URL or content at issue, your contact information, your authority to act, a good-faith statement that the use is unauthorised, a statement of accuracy under the applicable legal standard and your physical or electronic signature. We review notices and may disable access or remove a saved recipe. Counter-notices and restoration follow applicable law. This page does not claim a registered DMCA agent or guaranteed statutory safe harbour.",
      ],
      [
        "Operator contact and response",
        "The contact channel below is for domain exclusions, rights requests, security reports and copyright notices. Requests are assessed promptly and within applicable legal deadlines. Contact details do not grant permission to extract this site or other publishers’ content.",
      ],
    ],
  },
  docs: {
    title: "From page to structured data.",
    label: "DOCUMENTATION",
    lede: "One URL, an explicit schema, and a result you can inspect. Start with the local demo, then connect your own sources.",
    sections: [
      [
        "1. Run the demo",
        "Choose a template in the workbench, review the output fields, confirm the access attestation and select Run demo extraction. It parses bundled HTML with the same structured parser used for live pages. The source is fixed in demo mode. Product and job records are fictional fixtures; research metadata is attributed to its source.",
      ],
      [
        "2. Configure the schema",
        "Suggest fields recognises common names like price, title and URL in your description. Review the suggested fields before running. A CSS selector such as .price reads the first matching text in each item. Visual fields support string, number and boolean types. Use the JSON editor for an object schema with properties; each property may include x-selector for an optional CSS selector. Missing values are null rather than invented. The parser prioritises JSON-LD, then repeated semantic HTML containers, then page metadata. Structured mode follows the schema, not arbitrary natural-language instructions.",
      ],
      [
        "3. Extract a public page",
        "Create a username and password, save your one-time recovery code somewhere private and open the workspace. Choose Use sample URL to try our live catalog or enter the final public HTTPS address. Your account is limited to 50 usage reservations per UTC day and one request per domain at a time. robots and target requests each reserve capacity. Crawl-delay above 10 seconds, redirects, non-HTML pages, blocked domains and access challenges are refused. Pages requiring JavaScript rendering are not supported in this release.",
      ],
      [
        "4. Model-assisted extraction",
        "When OPENAI_API_KEY is configured by the operator, live extraction uses the natural-language prompt and validates model output against the selected schema. It prunes scripts and navigation and caps source context before sending it to the model. Model output is untrusted and needs review. Tokens are reported only when returned by the model provider; structured and demo modes show n/a. No paid model is provisioned automatically.",
      ],
      [
        "5. Export and integrate",
        "Switch between JSON, CSV and Markdown after a run, then copy or download. CSV cells with formula-like prefixes are escaped to reduce spreadsheet formula execution risk. The API playground generates cURL, TypeScript and Python requests from your configuration. POST /api/demo is public. POST /api/extract and POST /api/jobs require a Supabase cookie session. API-key authentication and billing are deliberately deferred to the service interfaces.",
      ],
      [
        "6. API request contract",
        "Required fields: url (HTTPS for live), prompt (5-1000 characters), fields (1-16 unique objects with name and type), attest (true), template (products, papers, jobs or docs), and redact (boolean, default true). The response includes data, markdown and metadata: source, mode, latencyMs, fields, records, tokens, compliance and timestamp. HTTP 400 means invalid input, 401 requires sign-in, 422 means a rejected source or extraction, 429 is a quota limit and 503 means the operator has not activated live extraction.",
      ],
      [
        "7. Saved recipes and account privacy",
        "Save recipe stores the URL, description, schema, template and redaction preference. Use Recipes to restore a configuration. Enable Save to history before running to keep a result (50 runs, 500 KB per run). Open History to review, export or delete it. A restored recipe requires a fresh access attestation. Sign out using the account control in the header. Contact the operator for data deletion or account support.",
      ],
    ],
  },
} as const;
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(documents).map((document) => ({ document }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ document: string }>;
}) {
  const { document } = await params;
  return {
    title:
      Object.hasOwn(documents,document)
        ? documents[document as keyof typeof documents].title
        : "Not found",
    description:
      Object.hasOwn(documents,document)
        ? documents[document as keyof typeof documents].lede
        : "This source could not be found.",
    alternates: { canonical: "/" + document },
  };
}
export default async function Document({
  params,
}: {
  params: Promise<{ document: string }>;
}) {
  const { document } = await params;
  if (!(Object.hasOwn(documents,document))) notFound();
  const doc = documents[document as keyof typeof documents];
  const contact = process.env.CONTACT_EMAIL;
  return (
    <div className="auth-page">
      <header className="simple-header">
        <Brand />
        <Link href="/dashboard">Workspace ↗</Link>
      </header>
      <main id="main" className="document-page">

        <h1>{doc.title}</h1>
        <p className="lede">{doc.lede}</p>
        {document !== "docs" && (
          <p className="notice">
            Effective 15 December 2026 · Production-structured launch draft. The
            operator must finalise its legal identity and obtain
            jurisdiction-specific review before commercial launch.
          </p>
        )}
        {document === "docs" && <section className="worked-example">

          <h2>One source. Explicit fields.</h2>
          <div className="worked-pair">
            <div><span>Source HTML · first catalog record</span><pre>{'<script type="application/ld+json">\n' + JSON.stringify([demoProduct], null, 2) + '\n</script>'}</pre></div>
            <div><span>Returned record · requested fields only</span><pre>{JSON.stringify({name: demoProduct.name, price: demoProduct.price, rating: null}, null, 2)}</pre><p><code>rating</code> is missing from the source. It returns <code>null</code>.</p></div>
          </div>
          <p>Request <code>name</code> as a string, <code>price</code> as a number and <code>rating</code> as a number. The parser reads the JSON-LD inside the HTML, keeps the requested fields and leaves missing values empty. This example is shortened to one catalog record.</p>
        </section>}
        <div className="document-body">
          <aside className="document-index">
            <nav aria-label="On this page">
              <span>On this page</span>
              {doc.sections.map(([heading], i) => (
                <Link key={heading} href={`#section-${i}`}>
                  {heading.replace(/^\d+\.\s*/, "")}
                </Link>
              ))}
            </nav>
          </aside>
          <div className="document-content">
            {doc.sections.map(([heading, body], i) => (
              <section id={`section-${i}`} key={heading}>
                <h2>{heading}</h2>
                <p>{body}</p>
                {document === "bot-info" && i === 1 && (
                  <pre>
                    {"User-agent: Coscina\nDisallow: /\nCrawl-delay: 10"}
                  </pre>
                )}
              </section>
            ))}
          </div>
        </div>
        {document === "bot-info" && (
          <section>
            <h2>Contact the maintainer</h2>
            {contact ? (
              <p>
                For the requests described above, email{" "}
                <Link href={`mailto:${contact}`}>{contact}</Link>. Coscina is
                maintained by Dhruv Maheshwari.
              </p>
            ) : (
              <p>
                Live extraction is unavailable until the operator configures a
                verified contact address. The local demo remains available.
              </p>
            )}
          </section>
        )}
        {document === "docs" && (
          <>
            <pre>
              {JSON.stringify(
                {
                  url: "https://demo.coscina.test/catalog",
                  prompt: "Extract product names and prices.",
                  fields: [
                    { name: "name", type: "string" },
                    { name: "price", type: "number" },
                  ],
                  template: "products",
                  redact: true,
                  attest: true,
                },
                null,
                2,
              )}
            </pre>
            <p>
              <Link className="primary document-cta" href="/#workbench">
                Try the demo ↗
              </Link>{" "}
              <Link className="document-policy" href="/bot-info">Publisher policy</Link>
            </p>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
