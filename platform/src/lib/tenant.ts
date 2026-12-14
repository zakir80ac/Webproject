import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db, schema } from "@/db";

/** Every agency query goes through these helpers so one agency can never read another's data. */
export async function getAgency(agencyId: string) {
  const [a] = await db.select().from(schema.agencies).where(eq(schema.agencies.id, agencyId));
  if (!a) notFound();
  return a;
}
export async function getClient(agencyId: string, id: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [c] = await db.select().from(schema.clients).where(and(eq(schema.clients.id, id), eq(schema.clients.agencyId, agencyId)));
  if (!c) notFound();
  return c;
}
export async function getSite(agencyId: string, id: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [s] = await db.select().from(schema.sites).where(and(eq(schema.sites.id, id), eq(schema.sites.agencyId, agencyId)));
  if (!s) notFound();
  return s;
}
