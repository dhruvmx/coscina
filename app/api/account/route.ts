import { createHmac } from "node:crypto";
import { serverAuth } from "@/lib/auth/server";
import { limitedJSON } from "@/lib/http";
import { z } from "zod";

const account = z.object({
  operation: z.enum(["login", "create", "recover", "reset-email"]),
  handle: z.string().trim().toLowerCase().max(254),
  password: z.string().max(256).default(""),
  recovery: z.string().max(70).default(""),
});
function fail(error: string, status = 400) {
  return Response.json({ error }, { status });
}
export async function POST(request: Request) {
  if (
    !request.headers.get("content-type")?.startsWith("application/json") ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail("Open Coscina and try again.", 403);
  const input = account.safeParse(
    await limitedJSON(request, 2048).catch(() => null),
  );
  if (!input.success) return fail("Check your account details.");
  const { operation, handle, password, recovery } = input.data;
  const auth = await serverAuth();
  const down = () =>
    fail("Account service unavailable. Please try again shortly.", 503);
  if (!auth) return down();
  const isEmail = handle.includes("@");
  if (
    isEmail
      ? !z.email().safeParse(handle) || handle.endsWith(".invalid")
      : !/^\w{3,32}$/.test(handle)
  )
    return fail(
      "Use 3 to 32 letters, numbers or underscores for your username.",
    );
  const email = isEmail ? handle : handle + "@accounts.coscina.invalid";
  try {
    if (operation === "reset-email") {
      if (!isEmail) return fail("Enter your account email.");
      const { error } = await auth.auth.resetPasswordForEmail(email, {
        redirectTo: process.env.NEXT_PUBLIC_SITE_URL + "/auth/callback",
      });
      if (error)
        return fail(
          "Email recovery isn’t available for this address. Contact support.",
        );
      return Response.json({ sent: true });
    }
    let code: string | undefined;
    if (operation !== "login") {
      if (isEmail)
        return fail(
          "Use your username here. Email accounts can request a reset link.",
        );
      if (password.length < 10 || Buffer.byteLength(password) > 72)
        return fail("Use at least 10 characters and at most 72 bytes.");
      const key = process.env.ACCOUNT_SERVICE_KEY;
      if (!key) return down();
      const ip =
        request.headers.get("x-vercel-forwarded-for")?.split(",")[0] || "local";
      const response = await fetch(
        process.env.NEXT_PUBLIC_SUPABASE_URL +
          "/functions/v1/workspace-account",
        {
          method: "POST",
          headers: { "content-type": "application/json", "x-account-key": key },
          body: JSON.stringify({
            operation,
            handle,
            password,
            recovery: recovery.trim().toLowerCase().replaceAll("-", ""),
            client: createHmac("sha256", key).update(ip).digest("hex"),
          }),
          signal: AbortSignal.timeout(18000),
        },
      );
      const body = await response.json();
      if (!response.ok || !body.code)
        return body.error && response.status < 500
          ? fail(body.error, response.status)
          : down();
      code = body.code;
    }
    const { data, error } = await auth.auth.signInWithPassword({
      email,
      password,
    });
    if (code)
      return Response.json(
        { code, signedIn: !!data.session },
        { headers: { "Cache-Control": "no-store" } },
      );
    if (error)
      return error.status === 429
        ? fail("Too many attempts. Wait a minute and try again.", 429)
        : error.status && error.status >= 500
          ? down()
          : fail("Check your username or email and password.", 401);
    return Response.json({ signedIn: true });
  } catch {
    return down();
  }
}
