import { limitedJSON } from "@/lib/http";
import { NextResponse } from "next/server";
import { serverAuth } from "@/lib/auth/server";
import { requestSchema } from "@/lib/schema";
export async function POST(req: Request) {
  const auth = await serverAuth();
  const user = await auth?.auth.getUser();
  if (!auth || !user?.data.user)
    return NextResponse.json(
      { error: "Sign in to save a recipe." },
      { status: 401 },
    );
  try {
    const parsed = requestSchema.safeParse(await limitedJSON(req));
    if (!parsed.success)
      return NextResponse.json(
        { error: "The recipe is invalid." },
        { status: 400 },
      );
    const { error } = await auth.from("scraping_jobs").insert({
      user_id: user.data.user.id,
      url: parsed.data.url,
      prompt: parsed.data.prompt,
      schema: parsed.data.fields,
      template: parsed.data.template,
      redact: parsed.data.redact,
    });
    return error
      ? NextResponse.json(
          { error: "Recipe could not be saved." },
          { status: 500 },
        )
      : NextResponse.json({ saved: true });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
