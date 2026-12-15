import { createClient } from "npm:@supabase/supabase-js@2.120.0";
const digest = async (s: string) =>
  Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
    ),
    (n) => n.toString(16).padStart(2, "0"),
  ).join("");
const fail = (error: string, status = 400) =>
  Response.json({ error }, { status });
const unavailable = () =>
  fail("Account service unavailable. Try again shortly.", 503);
Deno.serve(async (req) => {
  if (
    req.method !== "POST" ||
    (await digest(req.headers.get("x-account-key") || "")) !==
      "6383d1c2a662eca77df14b88d1e532b4b55b3c6cb968eabadacedfdddfeda92f"
  )
    return fail("Unauthorized", 401);
  try {
    const { handle, password, operation, recovery, client } = await req.json();
    if (
      !/^[a-z0-9_]{3,32}$/.test(handle) ||
      typeof password !== "string" ||
      password.length < 10 ||
      new TextEncoder().encode(password).length > 72 ||
      !["create", "recover"].includes(operation)
    )
      return fail("Check your username and password.");
    const db = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { autoRefreshToken: false, persistSession: false } },
    );
    const { data: ok, error } = await db.rpc("workspace_attempt", {
      bucket_key: operation + ":" + client,
      cap: operation === "create" ? 8 : 12,
    });
    if (error) return unavailable();
    if (!ok) return fail("Too many attempts. Try again in an hour.", 429);
    const code = crypto.randomUUID().replaceAll("-", "");
    const recovery_hash = await digest(code);
    const email = handle + "@accounts.coscina.invalid";
    if (operation === "create") {
      const { data, error } = await db.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });
      if (error || !data.user)
        return error?.status === 422
          ? fail("That username is unavailable. Try another.", 409)
          : unavailable();
      const { error: insert } = await db
        .from("workspace_accounts")
        .insert({ handle, owner_id: data.user.id, recovery_hash });
      if (insert) {
        await db.auth.admin.deleteUser(data.user.id);
        return unavailable();
      }
    } else {
      if (!/^[0-9a-f]{32}$/.test(recovery))
        return fail("Check your recovery code.");
      const old = await digest(recovery);
      const { data: row, error } = await db
        .from("workspace_accounts")
        .update({ recovery_hash })
        .eq("handle", handle)
        .eq("recovery_hash", old)
        .select("owner_id")
        .maybeSingle();
      if (error) return unavailable();
      if (!row) return fail("Check your username and recovery code.");
      const { error: reset } = await db.auth.admin.updateUserById(
        row.owner_id,
        { password },
      );
      if (reset) {
        await db
          .from("workspace_accounts")
          .update({ recovery_hash: old })
          .eq("owner_id", row.owner_id)
          .eq("recovery_hash", recovery_hash);
        return fail("Could not update the password. Choose a different one.");
      }
    }
    return Response.json(
      { code },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return unavailable();
  }
});
