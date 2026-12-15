import Link from "next/link";
export function Footer() {
  return (
    <footer className="footer">
      <span>Coscina</span>
      <nav aria-label="Legal">
        <Link href="/docs">Docs</Link><Link href="/terms">Terms</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/bot-info">Bot &amp; opt-out</Link>
      </nav>
      <span className="mono">© {new Date().getFullYear()} Coscina</span>
    </footer>
  );
}
