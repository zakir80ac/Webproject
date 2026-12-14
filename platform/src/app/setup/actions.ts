"use server";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { LANGUAGES, translator } from "@/i18n";
import { hashPassword, startSession, audit } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { currencies } from "@/lib/format";
import { email, str, validEmail, type FormState } from "@/lib/form";

export async function completeSetup(_: FormState, f: FormData): Promise<FormState> {
  if (await getSettings()) redirect("/login");
  const t = translator(str(f, "defaultLocale") || "en");
  const name = str(f, "name");
  const currency = str(f, "currency").toUpperCase();
  const locales = f.getAll("locales").map(String).filter((l) => LANGUAGES[l]);
  const defaultLocale = str(f, "defaultLocale");
  const adminName = str(f, "adminName");
  const adminEmail = email(f, "adminEmail");
  const password = str(f, "password");
  if (!name || !adminName || !validEmail(adminEmail) || !currencies().includes(currency) || !locales.length)
    return { error: t("error.required") };
  if (password.length < 10) return { error: t("auth.passwordHint") };
  if (!locales.includes(defaultLocale)) locales.unshift(defaultLocale);

  const userId = await db.transaction(async (tx) => {
    await tx.insert(schema.platformSettings).values({
      id: 1, name, currency, locales, defaultLocale, allowAgencySignup: f.get("allowSignup") === "on",
    });
    const [u] = await tx.insert(schema.users).values({
      email: adminEmail, name: adminName, passwordHash: await hashPassword(password), role: "platform_admin", locale: defaultLocale,
    }).returning({ id: schema.users.id });
    return u.id;
  });
  await audit(null, userId, "platform.setup", name);
  await startSession(userId);
  redirect("/admin");
}
