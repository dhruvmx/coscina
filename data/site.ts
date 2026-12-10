export const site = {
  name: "Coscina",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://coscina.vercel.app",
  description:
    "Turn public web pages into structured data. A focused extraction studio for JSON, CSV and Markdown.",
  hero: {
    category: "Public web extraction, considered.",
    lines: ["The web.", "Distilled."],
    description:
      "Everything you need from a page. Nothing you don’t. Turn the public web into structured data, one precise extraction at a time.",
  },
  policy: [
    {
      title: "Public by design",
      text: "Public pages only. No login bypass, no paywall shortcuts, no CAPTCHA solving.",
    },
    {
      title: "Publisher rules first",
      text: "Robots directives, crawl delays and domain exclusions are checked before live extraction.",
    },
    {
      title: "Less personal information",
      text: "Common email, phone and SSN patterns are masked by default. You stay in control.",
    },
  ],
} as const;
