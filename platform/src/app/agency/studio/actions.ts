"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { audit, requireAgency } from "@/lib/auth";
import { getT } from "@/lib/i18n-server";
import { getClient } from "@/lib/tenant";
import { str, type FormState } from "@/lib/form";
import { studioQueue } from "@/lib/queue";

async function enqueue(campaignId: string) {
  await studioQueue().add("campaign", { campaignId }, { attempts: 1, removeOnComplete: 100, removeOnFail: 100 });
}

export async function createCampaign(_: FormState, f: FormData): Promise<FormState> {
  const u = await requireAgency();
  const t = await getT();
  const client = await getClient(u.agencyId, str(f, "clientId"));
  const [site] = await db.select().from(schema.sites).where(and(eq(schema.sites.clientId, client.id), eq(schema.sites.agencyId, u.agencyId))).orderBy(desc(schema.sites.createdAt)).limit(1);
  if (!site) return { error: t("studio.noSite") };
  const [c] = await db.insert(schema.campaigns).values({
    agencyId: u.agencyId, clientId: client.id, siteId: site.id, goal: str(f, "goal").slice(0, 500), locale: site.locale,
  }).returning({ id: schema.campaigns.id });
  try {
    await enqueue(c.id);
  } catch {
    await db.update(schema.campaigns).set({ status: "failed", log: "Job queue (Redis) is not reachable.\n" }).where(eq(schema.campaigns.id, c.id));
    return { error: t("error.generic") };
  }
  await audit(u.agencyId, u.id, "campaign.created", client.name);
  redirect(`/agency/studio/${c.id}`);
}

/** Re-render the designs (keep copy), or rewrite the copy too. */
export async function rerunCampaign(campaignId: string, rewrite: boolean, _: FormState): Promise<FormState> {
  const u = await requireAgency();
  const t = await getT();
  const [c] = await db.select({ id: schema.campaigns.id }).from(schema.campaigns).where(and(eq(schema.campaigns.id, campaignId), eq(schema.campaigns.agencyId, u.agencyId)));
  if (!c) return { error: t("error.generic") };
  await db.update(schema.campaigns).set({ status: "queued", log: "", finishedAt: null, ...(rewrite ? { data: null } : {}) }).where(eq(schema.campaigns.id, campaignId));
  try { await enqueue(campaignId); } catch { return { error: t("error.generic") }; }
  revalidatePath(`/agency/studio/${campaignId}`);
  return { ok: t("studio.queued") };
}
