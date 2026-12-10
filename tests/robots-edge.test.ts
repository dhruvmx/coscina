import { it, expect } from "vitest";
import { robotsPolicy } from "@/lib/compliance/robots";
it("matches UTF-8 publisher paths to URL-encoded targets", () => {
  expect(
    robotsPolicy(
      "User-agent: *\nDisallow: /café",
      new URL("https://example.com/caf%C3%A9"),
    ).allowed,
  ).toBe(false);
});
it("ignores empty user agents instead of overriding publisher rules", () => {
  expect(
    robotsPolicy(
      "User-agent: *\nDisallow: /\nUser-agent: \nAllow: /",
      new URL("https://example.com/private"),
    ).allowed,
  ).toBe(false);
});
it("uses the most specific product token", () => {
  expect(
    robotsPolicy(
      "User-agent: Cos\nAllow: /\nUser-agent: Coscina\nDisallow: /",
      new URL("https://example.com"),
    ).allowed,
  ).toBe(false);
});
it("treats a non-terminal dollar sign literally", () => {
  expect(
    robotsPolicy(
      "User-agent: *\nDisallow: /price$usd",
      new URL("https://example.com/price$usd"),
    ).allowed,
  ).toBe(false);
});
