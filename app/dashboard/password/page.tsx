import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/server";
import { Access } from "@/app/sign-in/access";
export default async function Password() {
  if (!(await currentUser())) redirect("/sign-in");
  return <Access initial="update" />;
}
