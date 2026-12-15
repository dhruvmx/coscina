import type { Field } from "@/lib/schema";
export type Template = "products" | "papers" | "jobs" | "docs";
export const templates: {
  id: Template;
  name: string;
  description: string;
  fields: Field[];
  prompt: string;
}[] = [
  {
    id: "products",
    name: "Product catalog",
    description: "Names, prices & descriptions",
    fields: [
      { name: "name", type: "string" },
      { name: "price", type: "number" },
      { name: "description", type: "string" },
      { name: "url", type: "string" },
    ],
    prompt: "Extract each product with its name, price, description and URL.",
  },
  {
    id: "papers",
    name: "Research papers",
    description: "Titles, authors & sources",
    fields: [
      { name: "title", type: "string" },
      { name: "authors", type: "string" },
      { name: "date", type: "string" },
      { name: "url", type: "string" },
    ],
    prompt:
      "Extract the paper title, authors, publication date and source URL.",
  },
  {
    id: "jobs",
    name: "Job listings",
    description: "Roles, companies & locations",
    fields: [
      { name: "title", type: "string" },
      { name: "company", type: "string" },
      { name: "location", type: "string" },
      { name: "url", type: "string" },
    ],
    prompt: "Extract each role, hiring company, location and application URL.",
  },
  {
    id: "docs",
    name: "Documentation",
    description: "Clean, readable Markdown",
    fields: [
      { name: "title", type: "string" },
      { name: "description", type: "string" },
      { name: "url", type: "string" },
    ],
    prompt: "Extract the documentation title, main content and canonical URL.",
  },
];
