"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, KeyRound, Copy } from "lucide-react";
import { Brand } from "@/components/brand";
import { Stream } from "@/components/stream";

const labels = {
  login: "Sign in",
  create: "Create account",
  recover: "Reset password",
  "reset-email": "Send reset link",
  update: "Set password",
};
type Mode = keyof typeof labels;
export function Access({ initial }: { initial: Mode }) {
  const [mode, setMode] = useState<Mode>(initial),
    [show, reveal] = useState(false),
    [busy, setBusy] = useState(false),
    [error, report] = useState(""),
    [message, say] = useState(""),
    [code, saveCode] = useState(""),
    [signed, session] = useState(false);
  function change(next: Mode) {
    setMode(next);
    reveal(false);
    report("");
    say("");
  }
  async function submit(form: HTMLFormElement) {
    if (busy) return;
    setBusy(true);
    report("");
    say("");
    const values = Object.fromEntries(new FormData(form));
    try {
      if (mode === "update") {
        const { browserAuth } = await import("@/lib/auth/client");
        const auth = browserAuth();
        if (
          !auth ||
          (await auth.auth.updateUser({ password: String(values.password) }))
            .error
        )
          throw Error(
            "Could not set the password. Try a new password or request another link.",
          );
        location.replace("/dashboard");
        return;
      }
      const res = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, operation: mode }),
      });
      const data = await res.json();
      if (!res.ok) throw Error(data.error);
      if (data.sent)
        say(
          "If eligible, open the link in this browser. Go to Password in your workspace to set a new one.",
        );
      else if (data.code) {
        saveCode(data.code);
        session(data.signedIn);
      } else {
        location.replace("/dashboard");
        return;
      }
    } catch (e) {
      report(
        e instanceof Error ? e.message : "Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  const mail = mode === "reset-email";
  return (
    <div className="access">
      <header className="bar">
        <Brand />
        <Link href="/docs">Documentation</Link>
      </header>
      <main id="main">
        <section className="access-box">
          {code ? (
            <>
              <KeyRound />
              <h1>Save your recovery code</h1>
              <p>
                Keep this code in a password manager. You’ll need it and your
                username to reset your password. It only appears once.
              </p>
              <button
                className="recovery"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(code);
                    say("Copied");
                  } catch {
                    say("Select and copy the code manually.");
                  }
                }}
              >
                <code>{code}</code>
                <Copy size={17} />
              </button>
              <a className="primary" href={signed ? "/dashboard" : "/sign-in"}>
                {signed ? "Open workspace" : "Sign in"} <ArrowRight size={17} />
              </a>
            </>
          ) : (
            <>
              <h1>
                {mode === "login"
                  ? "Welcome back"
                  : mode === "create"
                    ? "Create your workspace"
                    : mail
                      ? "Email recovery"
                      : labels[mode]}
              </h1>
              <p>
                {mode === "login"
                  ? "Sign in to Coscina to pick up where you left off."
                  : mode === "create"
                    ? "Use 3 to 32 letters, numbers or underscores. You’ll get a private recovery code after signup."
                    : mode === "recover"
                      ? "Use the code you saved when you created your account."
                      : mail
                        ? "For existing email accounts only."
                        : "Choose a new password for your account."}
              </p>
              <form
                key={mode}
                onSubmit={(e) => {
                  e.preventDefault();
                  void submit(e.currentTarget);
                }}
              >
                {mode !== "update" && (
                  <label>
                    {mail
                      ? "Email address"
                      : mode === "login"
                        ? "Username or email"
                        : "Username"}
                    <input
                      name="handle"
                      type={mail ? "email" : "text"}
                      required
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder={mail ? "you@example.com" : "Your username"}
                    />
                  </label>
                )}
                {mode === "recover" && (
                  <label>
                    Recovery code
                    <input name="recovery" required autoComplete="off" />
                  </label>
                )}
                {!mail && (
                  <label>
                    {mode === "recover" ? "New password" : "Password"}
                    <span className="secret">
                      <input
                        name="password"
                        type={show ? "text" : "password"}
                        autoComplete={
                          mode === "login" ? "current-password" : "new-password"
                        }
                        required
                        minLength={mode === "login" ? 1 : 10}
                        placeholder={
                          mode === "login"
                            ? "Your password"
                            : "At least 10 characters"
                        }
                      />
                      <button
                        type="button"
                        aria-label={show ? "Hide password" : "Show password"}
                        onClick={() => reveal(!show)}
                      >
                        {show ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </span>
                  </label>
                )}
                {mode === "login" && (
                  <button
                    className="forgot"
                    type="button"
                    onClick={() => change("recover")}
                  >
                    Forgot password?
                  </button>
                )}
                {error && <div role="alert">{error}</div>}
                <button className="primary" disabled={busy}>
                  {busy ? "Working…" : labels[mode]}
                  <ArrowRight size={17} />
                </button>
              </form>
              {mode === "recover" && (
                <button onClick={() => change("reset-email")}>
                  Recover an email account
                </button>
              )}
              {mode === "login" ? (
                <p>
                  New here?{" "}
                  <button onClick={() => change("create")}>
                    Create account
                  </button>
                </p>
              ) : mode === "update" ? (
                <Link href="/dashboard">Back to workspace</Link>
              ) : (
                <button onClick={() => change("login")}>Back to sign in</button>
              )}
            </>
          )}
          <div role="status">{message}</div>
          <small>
            {mode === "create"
              ? "By creating an account, you agree to the "
              : ""}
            <Link href="/terms">Terms</Link> and{" "}
            <Link href="/privacy">Privacy Policy</Link>
          </small>
        </section>
        <div className="access-art">
          <Stream paused />
        </div>
      </main>
    </div>
  );
}
