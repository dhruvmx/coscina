import { limitedJSON } from "@/lib/http";
import { currentUser } from "@/lib/auth/server";
import { deleteItem, library, loadRun, saveJob } from "@/lib/workspace";
import { requestSchema } from "@/lib/schema";
import { z } from "zod";

const fail = (error: string, status = 400) =>
  Response.json({ error }, { status });
async function jobs(req: Request) {
  try {
    const user = await currentUser();
    if (!user) return fail("Sign in again to open your library.", 401);
    if (req.method === "GET") {
      const id = new URL(req.url).searchParams.get("id");
      if (!id) return Response.json((await library(user.id)).value);
      if (!z.uuid().safeParse(id).success) return fail("Invalid run.");
      const data = await loadRun(user.id, id);
      return data ? Response.json(data) : fail("This run is unavailable.", 404);
    }
    if (
      !req.headers.get("content-type")?.startsWith("application/json") ||
      req.headers.get("sec-fetch-site") === "cross-site"
    )
      return fail("Open Coscina and try again.", 403);
    const body = await limitedJSON(req).catch(() => null);
    if (req.method === "POST") {
      const input = requestSchema.safeParse(body);
      if (!input.success)
        return fail(
          "Enter a public HTTPS URL and valid fields, then confirm access.",
        );
      const job = await saveJob(user.id, input.data);
      return job
        ? Response.json(job)
        : fail("Remove a recipe to save more.", 409);
    }
    const input = z
      .object({ id: z.uuid(), kind: z.enum(["jobs", "runs"]) })
      .safeParse(body);
    if (!input.success) return fail("Invalid selection.");
    const { id, kind } = input.data;
    return (await deleteItem(user.id, kind, id))
      ? Response.json({ id })
      : fail("Refresh your library and try again.", 404);
  } catch {
    return fail("Could not access your library. Please try again.", 503);
  }
}
export { jobs as GET, jobs as POST, jobs as DELETE };
