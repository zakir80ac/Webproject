"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { audit, requireUser } from "@/lib/auth";
import { getT } from "@/lib/i18n-server";
import { currencies } from "@/lib/format";
import { LANGUAGES } from "@/i18n";
import { str, type FormState } from "@/lib/form";

export async function updatePlatform(_: FormState, f: FormData): Promise<FormState> {
  const u = await requireUser("platform_admin");
  const t = await getT();
  const name = str(f, "name");
  const currency = str(f, "currency").toUpperCase();
  const locales = f.getAll("locales").map(String).filter((l) => LANGUAGES[l]);
  const defaultLocale = str(f, "defaultLocale");
  if (!name || !currencies().includes(currency) || !locales.length) return { error: t("error.required") };
  if (!locales.includes(defaultLocale)) locales.unshift(defaultLocale);
  await db.update(schema.platformSettings).set({ name, currency, locales, defaultLocale, allowAgencySignup: f.get("allowSignup") === "on" }).where(eq(schema.platformSettings.id, 1));
  await audit(null, u.id, "platform.updated");
  revalidatePath("/", "layout");
  return { ok: t("common.saved") };
}

export async function toggleAgency(id: string) {
  const u = await requireUser("platform_admin");
  const [a] = await db.select().from(schema.agencies).where(eq(schema.agencies.id, id));
  if (!a) return;
  await db.update(schema.agencies).set({ active: !a.active }).where(eq(schema.agencies.id, id));
  await audit(id, u.id, a.active ? "agency.suspended" : "agency.reactivated");
  revalidatePath("/admin");
}
