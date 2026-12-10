"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Brand } from "@/components/brand";
import { Footer } from "@/components/footer";
import { browserAuth } from "@/lib/auth/client";
export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [signup, setSignup] = useState(false);
  async function signIn(method: "google" | "password" | "magic") {
    setBusy(true);
    setMessage("");
    const auth = browserAuth();
    if (!auth) {
      setMessage(
        "Authentication is awaiting operator configuration. You can explore the demo.",
      );
      setBusy(false);
      return;
    }
    try {
      const redirectTo = location.origin + "/auth/callback";
      if (method === "google") {
        const { error } = await auth.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo },
        });
        if (error) throw error;
      } else if (method === "magic") {
        const { error } = await auth.auth.signInWithOtp({
          email,
          options: { emailRedirectTo: redirectTo },
        });
        if (error) throw error;
        setMessage("Check your email for a sign-in link.");
      } else {
        const { data, error } = signup
          ? await auth.auth.signUp({
              email,
              password,
              options: { emailRedirectTo: redirectTo },
            })
          : await auth.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.session) router.push("/dashboard");
        else setMessage("Check your email to confirm your account.");
      }
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "Sign-in failed. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <header className="simple-header">
        <Brand />
        <Link href="/">Explore the demo ↗</Link>
      </header>
      <main id="main" className="auth-card">
        <span className="eyebrow">YOUR WORKSPACE</span>
        <h1>
          A little less noise.
          <br />A lot more structure.
        </h1>
        <p>
          Sign in to save extraction recipes and access your live workbench.
        </p>
        <button
          className="google-button"
          disabled={busy}
          onClick={() => signIn("google")}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M21.6 12.2c0-.7-.1-1.4-.2-2.2H12v4.2h5.4a4.7 4.7 0 0 1-2 3v2.6h3.3c2-1.8 2.9-4.4 2.9-7.6ZM12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.6c-.9.6-2 1-3.4 1a6 6 0 0 1-5.6-4.1H3v2.7A10 10 0 0 0 12 22ZM6.4 13.9a6 6 0 0 1 0-3.8V7.4H3a10 10 0 0 0 0 9.2l3.4-2.7ZM12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A9.6 9.6 0 0 0 12 2a10 10 0 0 0-9 5.4l3.4 2.7A6 6 0 0 1 12 6Z"
            />
          </svg>
          Continue with Google
        </button>
        <div className="divider">or use your email</div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void signIn("password");
          }}
        >
          <label>
            Email address
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="you@company.com"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={signup ? "new-password" : "current-password"}
            />
          </label>
          <button className="primary" disabled={busy} type="submit">
            {busy
              ? "Connecting…"
              : signup
                ? "Create an account"
                : "Sign in with email"}
          </button>
        </form>
        <button
          className="text-button"
          disabled={busy || !email}
          onClick={() => signIn("magic")}
        >
          Email me a magic link
        </button>
        <button className="text-button" onClick={() => setSignup(!signup)}>
          {signup
            ? "Already have an account? Sign in"
            : "New to Coscina? Create an account"}
        </button>
        <p role="status" className="auth-message">
          {message}
        </p>
        <small>
          By continuing, you agree to our <Link href="/terms">Terms</Link> and
          acknowledge our <Link href="/privacy">Privacy Policy</Link>.
        </small>
      </main>
      <Footer />
    </div>
  );
}
