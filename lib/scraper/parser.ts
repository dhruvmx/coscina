import { load } from "cheerio";
import type { Field, Row } from "@/lib/schema";
export function parsePage(html: string, fields: Field[], source: string) {
  const $ = load(html);
  const objects: Record<string, unknown>[] = [];
  const collect = (v: unknown): void => {
    if (Array.isArray(v)) {
      v.forEach(collect);
      return;
    }
    if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      if (o["@graph"]) collect(o["@graph"]);
      if (o.itemListElement) collect(o.itemListElement);
      if (o.item) collect(o.item);
      if ((o.name || o.headline) && !o.item) objects.push(o);
    }
  };
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      collect(JSON.parse($(el).text()));
    } catch {
      /* Invalid publisher JSON-LD is ignored. */
    }
  });
  $("script,style,nav,footer,header,noscript,iframe,form").remove();
  const cards = $(
    'article,[itemtype*="Product"],.product,.job,.paper,.product_pod,.result,.listing,.quote',
  ).toArray();
  const table = $("table").first();
  const headings = table
    .find("tr")
    .first()
    .find("th")
    .toArray()
    .map((el) =>
      $(el)
        .text()
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, ""),
    );
  const containers = cards.length
    ? cards
    : headings.length
      ? table
          .find("tr")
          .toArray()
          .filter((el) => $(el).children("td").length > 0)
      : [];
  const items = objects.filter(
    (o) =>
      ![
        "WebSite",
        "SoftwareApplication",
        "WebApplication",
        "Organization",
        "BreadcrumbList",
        "ListItem",
        "Person",
        "WebPage",
      ].includes(String(o["@type"])),
  );
  const useful = items.length ? items : containers.length ? [] : objects;
  const sources: Record<string, unknown>[] =
    useful.length && !fields.some((f) => f.selector)
      ? useful
      : containers.length
        ? containers.slice(0, 50).map((el) => ({
            __text: $(el).text().trim(),
            name:
              $(el).find("h3 a[title]").first().attr("title") ||
              $(el)
                .find('h1,h2,h3,[itemprop="name"],.title,.text')
                .first()
                .text()
                .trim(),
            price:
              $(el).find('[itemprop="price"]').first().attr("content") ||
              $(el)
                .find('.price,.price_color,[itemprop="price"]')
                .first()
                .text()
                .trim(),
            description:
              $(el)
                .find(".description,p:not(.price,.price_color,.availability)")
                .first()
                .text()
                .trim() || undefined,
            author: $(el).find('.author,[rel="author"]').first().text().trim(),
            datePublished:
              $(el).find("time").attr("datetime") ||
              $(el).find("time").first().text().trim(),
            hiringOrganization: $(el).find(".company").first().text().trim(),
            jobLocation: $(el).find(".location").first().text().trim(),
            url: $(el).find("a").first().attr("href") || source,
            ...(!cards.length
              ? Object.fromEntries(
                  $(el)
                    .children("td")
                    .toArray()
                    .map((cell, i) => [headings[i], $(cell).text().trim()]),
                )
              : {}),
          }))
        : [
            {
              name: $("h1").first().text() || $("title").text(),
              description:
                $('meta[name="description"]').attr("content") ||
                ($("main").length ? $("main") : $("body"))
                  .first()
                  .text()
                  .replace(/\s+/g, " ")
                  .trim()
                  .slice(0, 12000),
              url: source,
              text: ($("main").length ? $("main") : $("body"))
                .text()
                .replace(/\s+/g, " ")
                .trim(),
              author: $('meta[name="author"]').attr("content"),
            },
          ];
  const aliases: Record<string, string[]> = {
    title: ["name", "headline"],
    name: ["name", "headline"],
    price: ["price"],
    description: ["description"],
    text: ["__text", "description"],
    link: ["url", "@id"],
    company: ["hiringOrganization"],
    authors: ["author"],
    author: ["author"],
    location: ["jobLocation"],
    date: ["datePublished"],
    url: ["url", "@id"],
  };
  const rows: Row[] = sources.slice(0, 50).map((obj, index) =>
    Object.fromEntries(
      fields.map((f) => {
        let v: unknown = null;
        if (f.selector) {
          try {
            const match = (
              containers[index]
                ? $(containers[index]).find(f.selector)
                : $(f.selector)
            ).first();
            v =
              (["url", "link"].includes(f.name) ? match.attr("href") : null) ||
              match.attr("content") ||
              match.text().trim() ||
              null;
          } catch {
            throw Error("One of the CSS selectors is invalid.");
          }
        } else {
          for (const k of [
            f.name,
            ...(Object.hasOwn(aliases, f.name) ? aliases[f.name] : []),
          ])
            if (Object.hasOwn(obj, k) && obj[k] !== undefined) {
              v = obj[k];
              break;
            }
          if (f.name === "price" && obj.offers) {
            const offer = Array.isArray(obj.offers)
              ? obj.offers[0]
              : obj.offers;
            if (offer && typeof offer === "object")
              v = (offer as Record<string, unknown>).price ?? null;
          }
        }
        if (["url", "link"].includes(f.name) && typeof v === "string") {
          try {
            const link = new URL(v, source);
            v = ["https:", "http:"].includes(link.protocol) ? link.href : null;
          } catch {
            v = null;
          }
        }
        if (v && typeof v === "object") v = JSON.stringify(v);
        if (v === null || v === undefined || v === "") return [f.name, null];
        if (f.type === "number") {
          const n =
            typeof v === "string"
              ? Number(
                  v
                    .replace(/^[^\d+.-]+(?=\d)/, "")
                    .replace(/,(?=\d{3}(?:\D|$))/g, ""),
                )
              : Number(v);
          return [f.name, Number.isFinite(n) ? n : null];
        }
        if (f.type === "boolean")
          return [
            f.name,
            v === true || v === "true"
              ? true
              : v === false || v === "false"
                ? false
                : null,
          ];
        return [f.name, String(v).slice(0, 12000)];
      }),
    ),
  );
  return rows;
}
