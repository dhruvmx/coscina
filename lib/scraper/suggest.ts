import type { Field } from "@/lib/schema";
import type { Template } from "@/data/templates";
const vocabulary: [string, RegExp][] = [
  ["title", /\b(titles?|headlines?|roles?|positions?)\b/i],
  ["name", /\bnames?\b/i],
  ["price", /\b(prices?|costs?)\b/i],
  ["description", /\b(descriptions?|summar(?:y|ies)|content|abstracts?)\b/i],
  ["authors", /\b(authors?|writers?)\b/i],
  ["company", /\b(compan(?:ies|y)|employers?)\b/i],
  ["location", /\b(locations?|cities|city)\b/i],
  ["date", /\b(dates?|published)\b/i],
  ["url", /\b(urls?|links?|sources?)\b/i],
  ["rating", /\bratings?\b/i],
  ["sku", /\bskus?\b/i],
  ["text", /\btext\b/i],
];
export function suggest(description: string, template: Template): Field[] {
  const matches = vocabulary
    .map(([name, pattern]) => ({ name, index: description.search(pattern) }))
    .filter((field) => field.index !== -1)
    .sort((a, b) => a.index - b.index);
  if (
    template === "products" &&
    !matches.some((f) => ["name", "title"].includes(f.name)) &&
    /\bproducts?\b/i.test(description)
  )
    matches.unshift({ name: "name", index: 0 });
  return matches.map(({ name }) => ({
    name,
    type: name === "price" || name === "rating" ? "number" : "string",
  }));
}
