import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Your workspace",
  description:
    "Sign in to Coscina to save extraction recipes and access your public-web extraction workspace.",
  alternates: { canonical: "/sign-in" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
