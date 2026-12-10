import { NextResponse } from "next/server";
import { serverAuth } from "@/lib/auth/server";
export async function GET(req: Request) {
  const url = new URL(req.url);
  const auth = await serverAuth();
  const code = url.searchParams.get("code");
  if (code && auth) {
    const { error } = await auth.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/dashboard", url.origin));
  }
  return NextResponse.redirect(new URL("/auth/error", url.origin));
}
