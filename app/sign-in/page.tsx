import { currentUser } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { Access } from "./access";
export default async function SignIn({
  searchParams,
}: {
  searchParams: Promise<{ create?: string }>;
}) {
  if (await currentUser()) redirect("/dashboard");
  return <Access initial={(await searchParams).create ? "create" : "login"} />;
}
