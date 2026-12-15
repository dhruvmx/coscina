import { serverAuth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { Access } from "./access";
export default async function SignIn({
  searchParams,
}: {
  searchParams: Promise<{ create?: string }>;
}) {
  const auth = await serverAuth();
  if ((await auth?.auth.getUser())?.data.user) redirect("/dashboard");
  return <Access initial={(await searchParams).create ? "create" : "login"} />;
}
