"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { audit, hashPassword, requireAgency } from "@/lib/auth";
import { encrypt, decrypt, token } from "@/lib/crypto";
import { generateDeployKey, HOSTNAME } from "@/lib/deploy";
import { hetzner, cloudInit, HetznerError } from "@/lib/hetzner";
import { getT } from "@/lib/i18n-server";
import { getAgency, getClient, getSite } from "@/lib/tenant";
import { defaultContent, PRESETS, type Industry, type SiteContent } from "@/lib/templates";
import { email, str, validEmail, type FormState } from "@/lib/form";
import { toMinor, currencies } from "@/lib/format";
import { publishQueue } from "@/lib/queue";
import { LANGUAGES } from "@/i18n";

const INDUSTRIES = Object.keys(PRESETS) as Industry[];
const PACKAGES = ["starter", "growth", "pro"] as const;
const STATUSES = ["onboarding", "active", "paused", "cancelled"] as const;
const oneOf = <T extends string>(v: string, list: readonly T[], d: T): T => (list.includes(v as T) ? (v as T) : d);

export async function createClient(_: FormState, f: FormData): Promise<FormState> {
  const u = await requireAgency();
  const t = await getT();
  const a = await getAgency(u.agencyId);
  const name = str(f, "name");
  const contact = email(f, "contactEmail");
  if (!name || (contact && !validEmail(contact))) return { error: t("error.required") };
  const [c] = await db.insert(schema.clients).values({
    agencyId: u.agencyId, name,
    industry: oneOf(str(f, "industry"), INDUSTRIES, "retail"),
    package: oneOf(str(f, "package"), PACKAGES, "starter"),
    monthlyFee: toMinor(str(f, "fee"), a.currency),
    contactEmail: contact || null,
    locale: LANGUAGES[str(f, "locale")] ? str(f, "locale") : a.locale,
    status: "onboarding",
  }).returning({ id: schema.clients.id });
  await audit(u.agencyId, u.id, "client.created", name);
  redirect(`/agency/clients/${c.id}`);
}

export async function updateClient(id: string, _: FormState, f: FormData): Promise<FormState> {
  const u = await requireAgency();
  const t = await getT();
  const a = await getAgency(u.agencyId);
  await getClient(u.agencyId, id);
  const name = str(f, "name");
  if (!name) return { error: t("error.required") };
  await db.update(schema.clients).set({
    name,
    industry: oneOf(str(f, "industry"), INDUSTRIES, "retail"),
    package: oneOf(str(f, "package"), PACKAGES, "starter"),
    status: oneOf(str(f, "status"), STATUSES, "onboarding"),
    monthlyFee: toMinor(str(f, "fee"), a.currency),
    contactEmail: email(f, "contactEmail") || null,
    locale: LANGUAGES[str(f, "locale")] ? str(f, "locale") : a.locale,
  }).where(and(eq(schema.clients.id, id), eq(schema.clients.agencyId, u.agencyId)));
  await audit(u.agencyId, u.id, "client.updated", name);
  revalidatePath(`/agency/clients/${id}`);
  return { ok: t("common.saved") };
}

/** Create a person's login with a one-time temporary password shown to the agency user once. */
async function createLogin(f: FormData, role: "client" | "agency_staff", agencyId: string, clientId: string | null): Promise<FormState> {
  const t = await getT();
  const e = email(f);
  const name = str(f, "name");
  if (!name || !validEmail(e)) return { error: t("error.required") };
  const [taken] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, e));
  if (taken) return { error: t("auth.emailTaken") };
  const password = token(9);
  await db.insert(schema.users).values({ email: e, name, role, agencyId, clientId, passwordHash: await hashPassword(password) });
  return { ok: `${t("clients.tempPassword")} ${password}` };
}

export async function createClientLogin(clientId: string, _: FormState, f: FormData): Promise<FormState> {
  const u = await requireAgency();
  await getClient(u.agencyId, clientId);
  const r = await createLogin(f, "client", u.agencyId, clientId);
  if (r?.ok) await audit(u.agencyId, u.id, "client.login_created", email(f));
  revalidatePath(`/agency/clients/${clientId}`);
  return r;
}

export async function addStaff(_: FormState, f: FormData): Promise<FormState> {
  const u = await requireAgency(true);
  const r = await createLogin(f, "agency_staff", u.agencyId, null);
  if (r?.ok) await audit(u.agencyId, u.id, "team.added", email(f));
  revalidatePath("/agency/settings");
  return r;
}

export async function createSite(clientId: string, _: FormState, f: FormData): Promise<FormState> {
  const u = await requireAgency();
  const t = await getT();
  const c = await getClient(u.agencyId, clientId);
  const template = oneOf(str(f, "template"), INDUSTRIES, c.industry);
  const [first] = await db.select({ id: schema.servers.id }).from(schema.servers).where(eq(schema.servers.agencyId, u.agencyId)).limit(1);
  const name = str(f, "name") || c.name;
  if (!name) return { error: t("error.required") };
  const [s] = await db.insert(schema.sites).values({
    agencyId: u.agencyId, clientId, name, template, locale: c.locale, serverId: first?.id ?? null,
    content: defaultContent(template, c.name, c.contactEmail ?? ""),
  }).returning({ id: schema.sites.id });
  await audit(u.agencyId, u.id, "site.created", name);
  redirect(`/agency/sites/${s.id}`);
}

const FIELDS: (keyof SiteContent)[] = ["businessName", "tagline", "about", "phone", "email", "address", "hours", "offerTitle", "offerText", "offerCode", "items", "color"];

export async function updateSite(siteId: string, _: FormState, f: FormData): Promise<FormState> {
  const u = await requireAgency();
  const t = await getT();
  const site = await getSite(u.agencyId, siteId);
  const domain = str(f, "domain").toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  if (domain && !HOSTNAME.test(domain)) return { error: `${t("sites.domain")}: ${domain}` };
  const serverId = str(f, "serverId");
  if (serverId) {
    const [srv] = await db.select({ id: schema.servers.id }).from(schema.servers).where(and(eq(schema.servers.id, serverId), eq(schema.servers.agencyId, u.agencyId)));
    if (!srv) return { error: t("error.generic") };
  }
  const content = Object.fromEntries(FIELDS.map((k) => [k, str(f, k).slice(0, k === "items" || k === "about" ? 4000 : 300)])) as SiteContent;
  await db.update(schema.sites).set({
    name: str(f, "name") || site.name,
    domain: domain || null,
    serverId: serverId || null,
    locale: LANGUAGES[str(f, "locale")] ? str(f, "locale") : site.locale,
    content,
  }).where(eq(schema.sites.id, siteId));
  await audit(u.agencyId, u.id, "site.updated", site.name);
  revalidatePath(`/agency/sites/${siteId}`);
  return { ok: t("common.saved") };
}

export async function publishSite(siteId: string, _: FormState): Promise<FormState> {
  const u = await requireAgency();
  const t = await getT();
  const site = await getSite(u.agencyId, siteId);
  if (!site.serverId) return { error: t("sites.noServer") };
  const [d] = await db.insert(schema.deployments).values({ siteId, status: "queued" }).returning({ id: schema.deployments.id });
  try {
    await publishQueue().add("publish", { deploymentId: d.id }, { attempts: 1, removeOnComplete: 100 });
  } catch {
    await db.update(schema.deployments).set({ status: "failed", log: "Job queue (Redis) is not reachable.", finishedAt: new Date() }).where(eq(schema.deployments.id, d.id));
    return { error: t("error.generic") };
  }
  await db.update(schema.sites).set({ status: "publishing" }).where(eq(schema.sites.id, siteId));
  await audit(u.agencyId, u.id, "site.publish_requested", site.name);
  revalidatePath(`/agency/sites/${siteId}`);
  return { ok: t("sites.publishQueued") };
}

export async function saveHetznerToken(_: FormState, f: FormData): Promise<FormState> {
  const u = await requireAgency(true);
  const t = await getT();
  const tok = str(f, "token");
  if (!tok) return { error: t("error.required") };
  try {
    await hetzner(tok).verify();
  } catch {
    return { error: t("servers.tokenInvalid") };
  }
  const a = await getAgency(u.agencyId);
  const keys = a.sshPrivateKeyEnc ? null : generateDeployKey(`presenceos-${a.slug}`);
  await db.update(schema.agencies).set({
    hetznerTokenEnc: encrypt(tok),
    ...(keys ? { sshPrivateKeyEnc: encrypt(keys.privateKey), sshPublicKey: keys.publicKey } : {}),
  }).where(eq(schema.agencies.id, u.agencyId));
  await audit(u.agencyId, u.id, "hetzner.connected");
  revalidatePath("/agency/servers");
  return { ok: t("servers.connected") };
}

async function client(agencyId: string) {
  const a = await getAgency(agencyId);
  if (!a.hetznerTokenEnc || !a.sshPublicKey) throw new Error("not connected");
  return { a, api: hetzner(decrypt(a.hetznerTokenEnc)) };
}

export async function createServer(_: FormState, f: FormData): Promise<FormState> {
  const u = await requireAgency(true);
  const t = await getT();
  const name = str(f, "name").toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(name)) return { error: t("error.required") };
  try {
    const { a, api } = await client(u.agencyId);
    const sshKeyId = await api.ensureSshKey(`presenceos-${a.slug}`, a.sshPublicKey!);
    const s = await api.createServer({
      name, serverType: str(f, "serverType"), location: str(f, "location"), sshKeyId,
      userData: cloudInit(a.sshPublicKey!), labels: { agency: a.slug },
    });
    await db.insert(schema.servers).values({
      agencyId: u.agencyId, hetznerId: s.id, name: s.name, location: s.datacenter.location.name,
      serverType: s.server_type.name, ipv4: s.public_net.ipv4?.ip ?? null, status: s.status,
    });
    await audit(u.agencyId, u.id, "server.created", name);
  } catch (e) {
    return { error: e instanceof HetznerError ? `Hetzner: ${e.message}` : t("error.generic") };
  }
  revalidatePath("/agency/servers");
  return { ok: t("common.saved") };
}

export async function syncServers(): Promise<void> {
  const u = await requireAgency();
  const { api } = await client(u.agencyId);
  const list = await api.listServers();
  const mine = await db.select().from(schema.servers).where(eq(schema.servers.agencyId, u.agencyId));
  for (const m of mine) {
    const h = list.find((x) => x.id === m.hetznerId);
    await db.update(schema.servers).set(h ? { status: h.status, ipv4: h.public_net.ipv4?.ip ?? m.ipv4 } : { status: "deleted" }).where(eq(schema.servers.id, m.id));
  }
  revalidatePath("/agency/servers");
}

export async function updateAgency(_: FormState, f: FormData): Promise<FormState> {
  const u = await requireAgency(true);
  const t = await getT();
  const name = str(f, "name");
  const currency = str(f, "currency").toUpperCase();
  if (!name || !currencies().includes(currency)) return { error: t("error.required") };
  await db.update(schema.agencies).set({ name, currency, locale: LANGUAGES[str(f, "locale")] ? str(f, "locale") : "en" }).where(eq(schema.agencies.id, u.agencyId));
  await audit(u.agencyId, u.id, "agency.updated");
  revalidatePath("/agency", "layout");
  return { ok: t("common.saved") };
}
