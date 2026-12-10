import { NextResponse } from "next/server";
import { serverAuth } from "@/lib/auth/server";
export async function GET(req: Request) {
  const url = new URL(req.url);
  const hash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  const auth = await serverAuth();
  if (auth && hash && type === "email") {
    const { error } = await auth.auth.verifyOtp({
      token_hash: hash,
      type: "email",
    });
    if (!error) return NextResponse.redirect(new URL("/dashboard", url.origin));
  }
  return NextResponse.redirect(new URL("/auth/error", url.origin));
}
