import Link from "next/link";
import { Brand } from "@/components/brand";
export default function NotFound() {
  return (
    <>
      <header className="simple-header">
        <Brand />
      </header>
      <main id="main" className="document-page">
        <div className="eyebrow">404 — PAGE NOT FOUND</div>
        <h1>This path has no source.</h1>
        <p>Return to the extraction workbench to start again.</p>
        <Link href="/">Open the workbench →</Link>
      </main>
    </>
  );
}
