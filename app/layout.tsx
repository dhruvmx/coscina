import type { Metadata } from "next";
import "./globals.css";
import "./pages.css";
import { Motion } from "@/components/motion";
import { site } from "@/data/site";
export const metadata: Metadata = {
  verification: { google: "SXrK5rlLZBFRUnPZzIC6o-j5Y9_wLouhZYWQeclsWyk" },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://coscina.vercel.app",
  ),
  title: {
    default: "Coscina | Web data extraction",
    template: "%s · Coscina",
  },
  description: site.description,
  alternates: { canonical: "./" },
  twitter: { card: "summary_large_image" },
  openGraph: {
    title: "Coscina | Web data extraction",
    description: "Extract public web pages into JSON, CSV and Markdown.",
    images: ["/opengraph-image"],
    type: "website",
    siteName: "Coscina",
  },
  icons: { icon: "/favicon.svg" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/fonts/jakarta-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              name: "Coscina",
              applicationCategory: "DeveloperApplication",
              operatingSystem: "Web",
              description: site.description,
              url: site.url,
            }).replace(/</g, "\\u003c"),
          }}
        />
        <Motion />
      </body>
    </html>
  );
}
