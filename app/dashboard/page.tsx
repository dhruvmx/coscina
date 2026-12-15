import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/server";
import { Workbench } from "@/components/workbench";
export const metadata = {
  title: "Workspace",
  robots: { index: false, follow: false },
};
export default async function Dashboard() {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  return (
    <Workbench account={user.handle} model={!!process.env.OPENAI_API_KEY} />
  );
}
