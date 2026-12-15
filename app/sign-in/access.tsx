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
  update: "Change password",
};
type Mode = keyof typeof labels;
export function Access({ initial }: { initial: Mode }) {
  const [mode, setMode] = useState<Mode>(initial),
    [show, reveal] = useState(false),
    [busy, setBusy] = useState(false),
    [error, report] = useState(""),
    [message, say] = useState(""),
    [code, saveCode] = useState("");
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
      const res = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, operation: mode }),
      });
      const data = await res.json();
      if (!res.ok) throw Error(data.error);
      if (data.code) {
        saveCode(data.code);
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
                email or username to reset your password. It only appears once.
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
              <Link className="primary" href="/dashboard" prefetch={false}>
                Open workspace <ArrowRight size={17} />
              </Link>
            </>
          ) : (
            <>
              <h1>
                {mode === "login"
                  ? "Welcome back"
                  : mode === "create"
                    ? "Create your workspace"
                    : labels[mode]}
              </h1>
              <p>
                {mode === "login"
                  ? "Enter the email or username you signed up with."
                  : mode === "create"
                    ? "Choose an email or username and a password. No email confirmation required."
                    : mode === "recover"
                      ? "Use the code you saved when you created your account."
                      : "Changing your password signs out other devices and replaces your recovery code."}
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
                    Email or username
                    <input
                      name="handle"
                      type="text"
                      maxLength={254}
                      required
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="you@example.com or username"
                    />
                  </label>
                )}
                {mode === "recover" && (
                  <label>
                    Recovery code
                    <input name="recovery" required autoComplete="off" />
                  </label>
                )}
                {mode === "update" && (
                  <label>
                    Current password
                    <input
                      type="password"
                      name="current"
                      autoComplete="current-password"
                      required
                    />
                  </label>
                )}
                <label>
                  {mode === "recover" || mode === "update"
                    ? "New password"
                    : "Password"}
                  <span className="secret">
                    <input
                      name="password"
                      type={show ? "text" : "password"}
                      autoComplete={
                        mode === "login" ? "current-password" : "new-password"
                      }
                      required
                      maxLength={256}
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
                {mode === "login" && (
                  <button
                    className="forgot"
                    disabled={busy}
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
              {mode === "login" ? (
                <p>
                  New here?{" "}
                  <button disabled={busy} onClick={() => change("create")}>
                    Create account
                  </button>
                </p>
              ) : mode === "update" ? (
                <Link href="/dashboard">Back to workspace</Link>
              ) : (
                <button disabled={busy} onClick={() => change("login")}>
                  Back to sign in
                </button>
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
