import Link from "next/link";
import { Brand } from "@/components/brand";
import { Footer } from "@/components/footer";
export default function AuthError() {
  return (
    <div className="auth-page">
      <header className="simple-header">
        <Brand />
      </header>
      <main id="main" className="document-page">
        <div className="eyebrow">SIGN-IN COULD NOT FINISH</div>
        <h1>Let’s try that link again.</h1>
        <p>
          The sign-in link may have expired, already been used, or opened in a
          different browser. Request a fresh link in the browser where you
          started.
        </p>
        <Link className="primary" href="/sign-in">
          Return to sign in →
        </Link>
        <p>
          You can also <Link href="/">explore the demo</Link> without an
          account.
        </p>
      </main>
      <Footer />
    </div>
  );
}
