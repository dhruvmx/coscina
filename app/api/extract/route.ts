import { limitedJSON } from "@/lib/http";
import { NextResponse } from "next/server";
import { requestSchema } from "@/lib/schema";
import { reserve, archiveRun } from "@/lib/workspace";
import { currentUser } from "@/lib/auth/server";
import { safeFetch } from "@/lib/compliance/network";
import { robotsPolicy } from "@/lib/compliance/robots";
import { assertPublicPage } from "@/lib/compliance/policy";
import { redactDeep } from "@/lib/compliance/pii";
import { parsePage } from "@/lib/scraper/parser";
import { modelExtract } from "@/lib/scraper/model";
import { markdown } from "@/lib/scraper/format";
export const runtime = "nodejs";
export const maxDuration = 60;
export async function POST(req: Request) {
  const start = performance.now();
  if (Number(req.headers.get("content-length") || 0) > 16000)
    return NextResponse.json({ error: "Request too large." }, { status: 413 });
  const user = await currentUser();
  if (!user)
    return NextResponse.json(
      { error: "Sign in to extract from a live URL." },
      { status: 401 },
    );
  if (
    process.env.LIVE_EXTRACTION_ENABLED !== "true" ||
    !process.env.CONTACT_EMAIL
  )
    return NextResponse.json(
      {
        error:
          "Live extraction is awaiting operator activation. The interactive demo is available now.",
      },
      { status: 503 },
    );
  try {
    const raw = await limitedJSON(req);
    const archive =
      raw &&
      typeof raw === "object" &&
      "archive" in raw &&
      raw.archive === true;
    const parsed = requestSchema.safeParse(raw);
    if (!parsed.success)
      return NextResponse.json(
        {
          error:
            "Enter a valid HTTPS URL, prompt, schema and access attestation.",
        },
        { status: 400 },
      );
    const input = parsed.data;
    const url = new URL(input.url);
    const checkQuota = async (delay: number) => {
      if (!(await reserve(user.id, url.hostname, delay)))
        throw Error("Rate limit or daily quota reached. Wait before retrying.");
    };
    await checkQuota(2);
    const robots = await safeFetch(new URL("/robots.txt", url).href, 512000);
    if (robots.status !== 404 && (robots.status < 200 || robots.status >= 300))
      throw Error(
        "robots.txt could not be verified. No target page was requested.",
      );
    if (robots.status !== 404 && !/text\/plain/i.test(robots.type))
      throw Error(
        "robots.txt did not return plain text. Extraction was stopped.",
      );
    const policy = robotsPolicy(robots.status === 404 ? "" : robots.body, url);
    if (!policy.allowed)
      throw Error("robots.txt disallows extraction of this URL.");
    if (policy.delaySeconds > 10)
      throw Error(
        "Publisher requests a crawl delay above this synchronous workbench limit.",
      );
    await new Promise((r) => setTimeout(r, policy.delaySeconds * 1000));
    await checkQuota(policy.delaySeconds);
    const response = await safeFetch(input.url);
    if (response.status >= 300 && response.status < 400)
      throw Error(
        "Redirect detected. Use the final public URL; redirects are not followed.",
      );
    if (response.status !== 200)
      throw Error("The target did not return an accessible public page.");
    if (!/text\/html|application\/xhtml\+xml/i.test(response.type))
      throw Error("Only public HTML documents are supported.");
    assertPublicPage(response.body);
    let data;
    let tokens: number | null = null;
    let mode: "structured" | "model" = "structured";
    if (process.env.OPENAI_API_KEY) {
      const result = await modelExtract(
        input.redact ? redactDeep(response.body) : response.body,
        input,
      );
      data = result.data;
      tokens = result.tokens;
      mode = "model";
    } else data = parsePage(response.body, input.fields, input.url);
    if (input.redact) data = redactDeep(data);
    const result = {
      data,
      markdown: markdown(data),
      metadata: {
        source: input.url,
        mode,
        latencyMs: Math.round(performance.now() - start),
        fields: input.fields.length,
        records: data.length,
        tokens,
        compliance: [
          "robots.txt allowed",
          "Crawl delay respected",
          "Public HTTPS / pinned DNS",
          "Access-wall screening passed",
          "PII redaction " + (input.redact ? "enabled" : "disabled"),
        ],
        timestamp: new Date().toISOString(),
      },
    };
    if (Buffer.byteLength(JSON.stringify(result)) > 3800000)
      throw Error("Output too large. Request fewer fields.");
    const history = archive ? await archiveRun(user.id, input, result) : {};
    return NextResponse.json({ ...result, ...history });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Extraction failed.";
    return NextResponse.json(
      { error: message },
      { status: /Rate limit/.test(message) ? 429 : 422 },
    );
  }
}
