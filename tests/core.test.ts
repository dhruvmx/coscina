import { describe, it, expect } from "vitest";
import { robotsPolicy } from "@/lib/compliance/robots";
import { publicIP, validateTarget } from "@/lib/compliance/network";
import { redactPII, redactDeep } from "@/lib/compliance/pii";
import { assertPublicPage } from "@/lib/compliance/policy";
import { parsePage } from "@/lib/scraper/parser";
import { csv } from "@/lib/scraper/format";
import { requestSchema } from "@/lib/schema";
describe("robots policy", () => {
  it("denies private paths and allows longest exceptions", () => {
    const text =
      "User-agent: *\nDisallow: /private\nAllow: /private/public\nCrawl-delay: 4";
    expect(
      robotsPolicy(text, new URL("https://example.com/private")).allowed,
    ).toBe(false);
    expect(
      robotsPolicy(text, new URL("https://example.com/private/public")).allowed,
    ).toBe(true);
    expect(
      robotsPolicy(text, new URL("https://example.com")).delaySeconds,
    ).toBe(4);
  });
  it("uses specific agents over wildcard", () => {
    expect(
      robotsPolicy(
        "User-agent: *\nDisallow: /\nUser-agent: coscina\nAllow: /",
        new URL("https://example.com/"),
      ).allowed,
    ).toBe(true);
  });
  it("combines matching groups and lets allow win ties", () => {
    expect(
      robotsPolicy(
        "User-agent: Coscina\nDisallow: /a\nUser-agent: Coscina\nAllow: /a",
        new URL("https://example.com/a"),
      ).allowed,
    ).toBe(true);
  });
  it("supports wildcard, end anchors and encoded paths", () => {
    expect(
      robotsPolicy(
        "User-agent: *\nDisallow: /*.pdf$",
        new URL("https://example.com/a.pdf"),
      ).allowed,
    ).toBe(false);
    expect(
      robotsPolicy(
        "User-agent: *\nDisallow: /~private",
        new URL("https://example.com/%7Eprivate"),
      ).allowed,
    ).toBe(false);
  });
});
describe("network boundary", () => {
  for (const ip of [
    "127.0.0.1",
    "10.0.0.1",
    "172.16.0.1",
    "192.168.0.1",
    "169.254.169.254",
    "0.0.0.0",
    "100.64.0.1",
    "224.0.0.1",
    "::1",
    "fc00::1",
    "fe80::1",
    "::ffff:127.0.0.1",
    "2001:db8::1",
  ])
    it("blocks " + ip, () => expect(publicIP(ip)).toBe(false));
  it("permits public unicast", () => expect(publicIP("8.8.8.8")).toBe(true));
  for (const url of [
    "http://example.com",
    "https://localhost",
    "https://localhost.localhost",
    "https://foo.internal",
    "https://example.com:8443",
    "https://user:password@example.com",
    "https://example.com/login",
    "https://linkedin.com",
  ])
    it("rejects " + url, async () => {
      await expect(validateTarget(url)).rejects.toThrow();
    });
});
describe("redaction and access walls", () => {
  it("masks common identifiers without changing prices", () => {
    const s = redactPII(
      "a@example.com +1 415-555-1234 123-45-6789 price 89.00",
    );
    expect(s).not.toContain("a@example.com");
    expect(s).not.toContain("555-1234");
    expect(s).not.toContain("123-45-6789");
    expect(s).toContain("89.00");
  });
  it("redacts nested structures", () =>
    expect(redactDeep([{ email: "a@example.com" }])).toEqual([
      { email: "[email redacted]" },
    ]));
  for (const html of [
    '<input type="password">',
    '<div class="g-recaptcha"></div>',
    "<h1>Sign in to continue</h1>",
    '<script type="application/ld+json">{"isAccessibleForFree":false}</script>',
  ])
    it("refuses wall " + html, () =>
      expect(() => assertPublicPage(html)).toThrow(),
    );
});
describe("extraction parser", () => {
  it("extracts product offers and resolves relative URLs", () => {
    const html =
      '<script type="application/ld+json">{"@type":"Product","name":"Lamp","offers":{"price":"19.95"},"url":"/lamp"}</script>';
    expect(
      parsePage(
        html,
        [
          { name: "title", type: "string" },
          { name: "price", type: "number" },
          { name: "url", type: "string" },
        ],
        "https://example.com",
      ),
    ).toEqual([
      { title: "Lamp", price: 19.95, url: "https://example.com/lamp" },
    ]);
  });
  it("uses semantic HTML and leaves missing values null", () =>
    expect(
      parsePage(
        "<article><h2>Role</h2><p>Details</p></article>",
        [
          { name: "title", type: "string" },
          { name: "price", type: "number" },
        ],
        "https://example.com",
      ),
    ).toEqual([{ title: "Role", price: null }]));
  it("rejects malformed selectors", () =>
    expect(() =>
      parsePage(
        "<h1>Hello</h1>",
        [{ name: "title", type: "string", selector: "[" }],
        "https://example.com",
      ),
    ).toThrow());
  it("escapes CSV formula values and quotes", () => {
    const s = csv([{ name: '=IMPORTXML("x")', other: "a,b" }]);
    expect(s).toContain("'=");
    expect(s).toContain('"a,b"');
  });
  it("requires unique field names and attestation", () => {
    expect(
      requestSchema.safeParse({
        url: "https://example.com",
        prompt: "extract data",
        fields: [
          { name: "x", type: "string" },
          { name: "x", type: "number" },
        ],
        attest: true,
      }).success,
    ).toBe(false);
    expect(requestSchema.safeParse({}).success).toBe(false);
  });
});
