import { createHmac, randomBytes, randomUUID } from "node:crypto";
import {
  type Account,
  accountPath,
  addSession,
  currentSession,
  hashPassword,
  setSession,
  verifyPassword,
} from "@/lib/auth/server";
import { consume, digest, read, write } from "@/lib/storage";
import { limitedJSON } from "@/lib/http";
import { z } from "zod";

const input = z.object({
  operation: z.enum(["login", "create", "recover", "update", "logout"]),
  handle: z.string().trim().toLowerCase().max(254).default(""),
  password: z.string().max(256).default(""),
  current: z.string().max(256).default(""),
  recovery: z.string().trim().toLowerCase().max(70).default(""),
});
function reply(body: object, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
const fail = (error: string, status = 400) => reply({ error }, status);
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  // Next may use its internal localhost URL even for a public request.
  const url = new URL(request.url);
  const host = request.headers.get("host") ?? url.host;
  const protocol = process.env.VERCEL ? "https:" : url.protocol;
  if (
    request.headers.get("content-type")?.split(";")[0] !== "application/json" ||
    (origin && origin !== protocol + "//" + host) ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail("Open Coscina and try again.", 403);
  const parsed = input.safeParse(
    await limitedJSON(request, 3072).catch(() => null),
  );
  if (!parsed.success) return fail("Check your account details.");
  const { operation, handle, password, current, recovery } = parsed.data;
  try {
    if (operation === "logout") {
      const session = await currentSession();
      if (session) {
        const account = session.value;
        account.sessions = account.sessions.filter(
          (s) => s.hash !== session.hash,
        );
        await write(session.path, account, session.etag);
      }
      await setSession("");
      return reply({ signedIn: false });
    }
    if (
      operation !== "update" &&
      !/^\w{3,32}$/.test(handle) &&
      !z.email().safeParse(handle).success
    )
      return fail(
        "Enter an email or a username with 3–32 letters, numbers or underscores.",
      );
    if (!password || (operation !== "login" && password.length < 10))
      return fail("Use a password with 10 or more characters.");

    const ip =
      request.headers.get("x-vercel-forwarded-for")?.split(",")[0] || "local";
    const client = createHmac("sha256", process.env.BLOB_READ_WRITE_TOKEN!)
      .update(ip)
      .digest("hex");
    const signup = operation === "create";
    const cap = signup ? 8 : 25;
    if (
      !(await consume(
        "limits/" + operation + "/" + client,
        cap,
        signup ? 3600000 : 900000,
      ))
    )
      return fail("Too many attempts. Please try again later.", 429);

    const session = operation === "update" ? await currentSession() : null;
    if (operation === "update" && !session) return fail("Sign in again.", 401);
    const path = session?.path ?? accountPath(digest(handle));
    const stored = session ?? (await read<Account>(path));
    let account: Account;
    let code: string | undefined;
    if (signup) {
      if (stored)
        return fail("That email or username is taken. Try signing in.", 409);
      account = {
        id: randomUUID(),
        handle,
        password: "",
        recoveryHash: "",
        sessions: [],
      };
    } else if (operation === "recover") {
      if (
        !stored ||
        !recovery ||
        digest(recovery.replaceAll("-", "")) !== stored.value.recoveryHash
      )
        return fail("Check your account and recovery code.", 401);
      account = stored.value;
    } else {
      const verified = await verifyPassword(
        operation === "update" ? current : password,
        stored?.value.password,
      );
      if (!verified || !stored)
        return fail(
          operation === "update"
            ? "Check your current password."
            : "Check your email or username and password.",
          401,
        );
      account = stored.value;
    }
    if (operation !== "login") {
      account.password = await hashPassword(password);
      code = randomBytes(16).toString("hex");
      account.recoveryHash = digest(code);
    }
    const value = addSession(account, operation !== "login");
    await write(path, account, stored?.etag);
    await setSession(value);
    return reply({ signedIn: true, code });
  } catch {
    return fail(
      "Could not complete this request. Please try again shortly.",
      503,
    );
  }
}
