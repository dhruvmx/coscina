export const site = {
  name: "Coscina",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://coscina.vercel.app",
  description:
    "Extract structured data from public web pages. Choose your fields, save reusable recipes and export JSON, CSV or Markdown.",
  hero: {
    lines: ["Turn web pages", "into data."],
    description:
      "Choose the fields you need from a public page. Preview the rows, then export JSON, CSV or Markdown.",
  },
} as const;
