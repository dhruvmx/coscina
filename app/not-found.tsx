import Link from "next/link";
import { Brand } from "@/components/brand";
import { Footer } from "@/components/footer";
export default function NotFound() {
  return (
    <div className="auth-page notfound-page">
      <header className="simple-header">
        <Brand />
        <Link href="/">Return to Coscina ↗</Link>
      </header>
      <main id="main" className="notfound-layout">
        <div className="notfound-number" aria-hidden="true">
          4<span>0</span>4
        </div>
        <div className="notfound-copy">
          <span className="section-kicker">Source not found</span>
          <h1>
            All noise.
            <br />
            <span>No signal.</span>
          </h1>
          <p>
            This page is outside the source.
            <br />
            Let’s get back to the useful parts.
          </p>
          <Link className="primary" href="/">
            Open the workbench <span>↗</span>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
