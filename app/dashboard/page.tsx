import { redirect } from "next/navigation";
import { serverAuth } from "@/lib/auth/server";
import { Workbench } from "@/components/workbench";
export default async function Dashboard() {
  const auth = await serverAuth();
  const user = await auth?.auth.getUser();
  if (!user?.data.user) redirect("/sign-in");
  const { data } = await auth!
    .from("scraping_jobs")
    .select("id,url,prompt,schema,template,redact")
    .order("created_at", { ascending: false })
    .limit(20);
  return <Workbench email={user.data.user.email} saved={data || []} />;
}
