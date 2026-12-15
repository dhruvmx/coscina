import { redirect } from "next/navigation";
import { serverAuth } from "@/lib/auth/server";
import { Workbench } from "@/components/workbench";
export const metadata = {
  title: "Workspace",
  robots: { index: false, follow: false },
};
export default async function Dashboard() {
  const auth = await serverAuth();
  const user = (await auth?.auth.getUser())?.data.user;
  if (!user) redirect("/sign-in");
  return (
    <Workbench
      account={
        user.email?.replace(/@accounts\.coscina\.invalid$/, "") || "My account"
      }
      model={!!process.env.OPENAI_API_KEY}
    />
  );
}
