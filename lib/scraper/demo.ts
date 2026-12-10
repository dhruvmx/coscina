import type { ExtractionRequest, ExtractionResult } from "@/lib/schema";
import { parsePage } from "./parser";
import { markdown } from "./format";
import { redactDeep } from "@/lib/compliance/pii";
const fixtures = {
  products: [
    {
      name: "Arc desk light",
      price: 89,
      description: "Adjustable aluminium task light",
      url: "https://demo.coscina.test/products/arc",
    },
    {
      name: "Ridge notebook",
      price: 24,
      description: "Lay-flat notebook, recycled paper",
      url: "https://demo.coscina.test/products/ridge",
    },
    {
      name: "Field tray",
      price: 38,
      description: "Solid ash desktop organiser",
      url: "https://demo.coscina.test/products/field",
    },
  ],
  papers: [
    {
      name: "DOM-LM: Learning Generalizable Representations for HTML Documents",
      author: "Xiang Deng et al.",
      datePublished: "2022",
      url: "https://arxiv.org/abs/2201.10608",
    },
  ],
  jobs: [
    {
      name: "Senior product engineer",
      hiringOrganization: "Coscina demo studio",
      jobLocation: "Remote",
      url: "https://demo.coscina.test/jobs/engineer",
    },
    {
      name: "Design engineer",
      hiringOrganization: "Coscina demo studio",
      jobLocation: "Bengaluru",
      url: "https://demo.coscina.test/jobs/design",
    },
  ],
  docs: [
    {
      name: "Extraction API",
      description:
        "POST /api/extract accepts a URL, prompt, fields, redaction preference and access attestation. Live requests require an authenticated session.",
      url: "https://demo.coscina.test/docs",
    },
  ],
};
export function demoExtract(input: ExtractionRequest): ExtractionResult {
  const start = performance.now();
  const html =
    '<html><body><script type="application/ld+json">' +
    JSON.stringify(fixtures[input.template]) +
    "</script></body></html>";
  let data = parsePage(html, input.fields, "https://demo.coscina.test");
  if (input.redact) data = redactDeep(data);
  return {
    data,
    markdown: markdown(data),
    metadata: {
      source: "Bundled " + input.template + " fixture",
      mode: "demo",
      latencyMs: Math.round(performance.now() - start),
      fields: input.fields.length,
      records: data.length,
      tokens: null,
      compliance: [
        "Local fixture — no network request",
        "PII redaction " + (input.redact ? "enabled" : "disabled"),
        "Live compliance checks not applicable",
      ],
      timestamp: new Date().toISOString(),
    },
  };
}
