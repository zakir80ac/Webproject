import { redirect } from "next/navigation";
import { currentUser, homeFor } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

export default async function Home() {
  if (!(await getSettings())) redirect("/setup");
  const u = await currentUser();
  redirect(u ? homeFor(u.role) : "/login");
}
