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
      if (o.name || o.headline) objects.push(o);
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
  const containers = $(
    'article,[itemtype*="Product"],.product,.job,.paper',
  ).toArray();
  const sources: Record<string, unknown>[] = objects.length
    ? objects
    : containers.length
      ? containers.map((el) => ({
          __text: $(el).text().trim(),
          name: $(el).find('h1,h2,h3,[itemprop="name"]').first().text().trim(),
          url: $(el).find("a").first().attr("href"),
        }))
      : [
          {
            name: $("h1").first().text() || $("title").text(),
            description:
              $('meta[name="description"]').attr("content") ||
              $("main,body")
                .first()
                .text()
                .replace(/\s+/g, " ")
                .trim()
                .slice(0, 12000),
            url: source,
          },
        ];
  const aliases: Record<string, string[]> = {
    title: ["name", "headline"],
    name: ["name", "headline"],
    price: ["price"],
    description: ["description", "__text"],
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
            v =
              $(containers[index] || "body")
                .find(f.selector)
                .first()
                .text()
                .trim() ||
              $(f.selector).first().text().trim() ||
              null;
          } catch {
            throw Error("One of the CSS selectors is invalid.");
          }
        } else {
          for (const k of [f.name, ...(aliases[f.name] || [])])
            if (obj[k] !== undefined) {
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
          if (f.name === "url" && typeof v === "string") {
            try {
              v = new URL(v, source).href;
            } catch {
              v = null;
            }
          }
          if (v && typeof v === "object") v = JSON.stringify(v);
        }
        if (v === null || v === undefined || v === "") return [f.name, null];
        if (f.type === "number") {
          const n = Number(v);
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
