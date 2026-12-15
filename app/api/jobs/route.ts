import { limitedJSON } from "@/lib/http";
import { serverAuth } from "@/lib/auth/server";
import { requestSchema } from "@/lib/schema";
import { z } from "zod";
const selection = "id,url,prompt,schema,template,redact,created_at";
const columns = "id,source,records,created_at";
const fail = (error: string, status = 400) =>
  Response.json({ error }, { status });
const unauthorized = () => fail("Sign in again to open your library.", 401);
export async function GET(req: Request) {
  const auth = await serverAuth(),
    user = (await auth?.auth.getUser())?.data.user;
  if (!auth || !user) return unauthorized();
  const id = new URL(req.url).searchParams.get("id");
  if (id) {
    if (!z.uuid().safeParse(id).success) return fail("Invalid run.");
    const { data, error } = await auth
      .from("extraction_runs")
      .select("config,output")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (error || !data) return fail("This run is unavailable.", 404);
    return Response.json(data);
  }
  const [jobs, runs] = await Promise.all([
    auth
      .from("scraping_jobs")
      .select(selection)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    auth
      .from("extraction_runs")
      .select(columns)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);
  if (jobs.error || runs.error)
    return fail("Could not load your library. Try again.", 503);
  return Response.json({ jobs: jobs.data, runs: runs.data });
}
export async function POST(req: Request) {
  const auth = await serverAuth(),
    user = (await auth?.auth.getUser())?.data.user;
  if (!auth || !user) return unauthorized();
  const input = requestSchema.safeParse(
    await limitedJSON(req).catch(() => null),
  );
  if (!input.success)
    return fail(
      "Enter a public HTTPS URL and valid fields, then confirm access.",
    );
  const { url, prompt, fields, template, redact } = input.data;
  const { error, data } = await auth
    .from("scraping_jobs")
    .insert({ user_id: user.id, url, prompt, schema: fields, template, redact })
    .select(selection)
    .single();
  return error ? fail("Could not save this recipe.", 503) : Response.json(data);
}
export async function DELETE(req: Request) {
  const auth = await serverAuth(),
    user = (await auth?.auth.getUser())?.data.user;
  if (!auth || !user) return unauthorized();
  const input = z
    .object({ id: z.uuid(), kind: z.enum(["jobs", "runs"]) })
    .safeParse(await limitedJSON(req).catch(() => null));
  if (!input.success) return fail("Invalid selection.");
  const { id, kind } = input.data;
  const { error, data } = await auth
    .from(kind === "jobs" ? "scraping_jobs" : "extraction_runs")
    .delete()
    .eq("user_id", user.id)
    .eq("id", id)
    .select("id")
    .maybeSingle();
  return error || !data
    ? fail("Could not remove the item. Refresh and try again.", 404)
    : Response.json({ id });
}
