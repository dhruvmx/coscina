import { redirect } from "next/navigation";
import { serverAuth } from "@/lib/auth/server";
import { Access } from "@/app/sign-in/access";
export default async function Password() {
  const auth = await serverAuth();
  if (!(await auth?.auth.getUser())?.data.user) redirect("/sign-in");
  return <Access initial="update" />;
}
