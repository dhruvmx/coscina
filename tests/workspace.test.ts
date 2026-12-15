import { it, expect } from "vitest";
import { suggest } from "@/lib/scraper/suggest";
import { parsePage } from "@/lib/scraper/parser";
it("reads product cards when site software metadata is also present", () => {
  const html = `
    <script type="application/ld+json">{"@type":"SoftwareApplication","name":"Coscina"}</script>
    <article><h2>Arc desk light</h2><strong class="price">$<!-- -->89</strong></article>
    <article><h2>Ridge notebook</h2><strong class="price">$24</strong></article>
    <article><h2>Field tray</h2><strong class="price">$38</strong></article>`;
  expect(
    parsePage(html, suggest("names and prices", "products"), "https://example.com"),
  ).toEqual([
    { name: "Arc desk light", price: 89 },
    { name: "Ridge notebook", price: 24 },
    { name: "Field tray", price: 38 },
  ]);
});
it("suggests typed fields in the requested order", () =>
  expect(
    suggest("Get prices, titles and links", "products").map((f) => f.name),
  ).toEqual(["price", "title", "url"]));
it("uses table headers and parses currency", () =>
  expect(
    parsePage(
      "<table><tr><th>Name</th><th>Price</th></tr><tr><td>Lamp</td><td>£19.99</td></tr></table>",
      suggest("names and prices", "products"),
      "https://example.com",
    ),
  ).toEqual([{ name: "Lamp", price: 19.99 }]));
it("keeps missing selector values local to each item", () =>
  expect(
    parsePage(
      '<article><a href="/a">First</a></article><article>Second</article>',
      [{ name: "url", type: "string", selector: "a" }],
      "https://example.com",
    ),
  ).toEqual([{ url: "https://example.com/a" }, { url: null }]));
