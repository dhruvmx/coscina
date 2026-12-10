import { limitedJSON } from "@/lib/http";
import { NextResponse } from "next/server";
import { requestSchema } from "@/lib/schema";
import { demoExtract } from "@/lib/scraper/demo";
export async function POST(req: Request) {
  if (Number(req.headers.get("content-length") || 0) > 16000)
    return NextResponse.json({ error: "Request too large." }, { status: 413 });
  try {
    const input = requestSchema.safeParse(await limitedJSON(req));
    if (!input.success)
      return NextResponse.json(
        {
          error:
            "Enter a valid URL, prompt, unique fields, and access attestation.",
        },
        { status: 400 },
      );
    return NextResponse.json(demoExtract(input.data));
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request." },
      { status: 400 },
    );
  }
}
