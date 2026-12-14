"use server";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { audit, checkPassword, endSession, homeFor, hashPassword, startSession } from "@/lib/auth";
import { getT } from "@/lib/i18n-server";
import { getSettings } from "@/lib/settings";
import { email, str, validEmail, type FormState } from "@/lib/form";
import { slugify } from "@/lib/format";

// Basic brute-force protection: 5 failed attempts per email per 15 minutes (per server process).
const fails = new Map<string, { n: number; until: number }>();

export async function login(_: FormState, f: FormData): Promise<FormState> {
  const t = await getT();
  const e = email(f);
  const now = Date.now();
  const rec = fails.get(e);
  if (rec && rec.n >= 5 && rec.until > now) return { error: t("auth.invalid"), data: { email: e } };
  const [u] = await db.select().from(schema.users).where(eq(schema.users.email, e));
  if (!u || !(await checkPassword(str(f, "password"), u.passwordHash))) {
    fails.set(e, { n: (rec && rec.until > now ? rec.n : 0) + 1, until: now + 15 * 60e3 });
    await audit(u?.agencyId ?? null, u?.id ?? null, "auth.failed", e);
    return { error: t("auth.invalid"), data: { email: e } };
  }
  fails.delete(e);
  await startSession(u.id);
  await audit(u.agencyId, u.id, "auth.login");
  redirect(homeFor(u.role));
}


export async function signupAgency(_: FormState, f: FormData): Promise<FormState> {
  const t = await getT();
  const s = await getSettings();
  if (!s) redirect("/setup");
  if (!s.allowAgencySignup) return { error: t("auth.signupClosed") };
  const agencyName = str(f, "agencyName");
  const name = str(f, "name");
  const e = email(f);
  const password = str(f, "password");
  const locale = s.locales.includes(str(f, "locale")) ? str(f, "locale") : s.defaultLocale;
  const data = { agencyName, name, email: e };
  if (!agencyName || !name || !validEmail(e)) return { error: t("error.required"), data };
  if (password.length < 10) return { error: t("auth.passwordHint"), data };
  const [taken] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, e));
  if (taken) return { error: t("auth.emailTaken"), data };

  const base = slugify(agencyName);
  const ids = await db.transaction(async (tx) => {
    let slug = base;
    for (let i = 2; (await tx.select({ id: schema.agencies.id }).from(schema.agencies).where(eq(schema.agencies.slug, slug))).length; i++) slug = `${base}-${i}`;
    const [a] = await tx.insert(schema.agencies).values({ name: agencyName, slug, currency: s.currency, locale }).returning({ id: schema.agencies.id });
    const [u] = await tx.insert(schema.users).values({
      email: e, name, passwordHash: await hashPassword(password), role: "agency_owner", agencyId: a.id, locale,
    }).returning({ id: schema.users.id });
    return { agencyId: a.id, userId: u.id };
  });
  await audit(ids.agencyId, ids.userId, "agency.signup", agencyName);
  await startSession(ids.userId);
  redirect("/agency");
}
