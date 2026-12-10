import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://coscina.vercel.app",
  ),
  title: {
    default: "Coscina — Web data, with structure.",
    template: "%s · Coscina",
  },
  description:
    "A considered workbench for turning public web pages into structured JSON, CSV and Markdown. Inspect, refine, and export.",
  openGraph: {
    title: "Coscina — Web data, with structure.",
    description: "Describe what matters. Extract the structure.",
    images: ["/opengraph-image"],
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
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
