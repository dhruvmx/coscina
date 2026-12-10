import type { MetadataRoute } from "next";
import { site } from "@/data/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/docs", "/terms", "/privacy", "/bot-info"].map((path) => ({
    url: site.url + path,
    changeFrequency: "monthly",
    priority: path ? 0.5 : 1,
  }));
}
