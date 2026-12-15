import type { Metadata } from "next";
import "./globals.css";
import "./pages.css";
import NotFound from "./not-found";
import { Motion } from "@/components/motion";
import { site } from "@/data/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: "Source not found · Coscina",
  description: "This page is outside the source. Return to Coscina's extraction workbench.",
  robots: { index: false, follow: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Source not found · Coscina", images: ["/opengraph-image"] },
  twitter: { card: "summary_large_image" },
};

export default function GlobalNotFound() {
  return <html lang="en"><body><a className="skip" href="#main">Skip to content</a><NotFound /><Motion /></body></html>;
}
