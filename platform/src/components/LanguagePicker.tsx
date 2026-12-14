import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { LANGUAGES } from "@/i18n";
import { currentUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { getLocale } from "@/lib/i18n-server";

async function setLanguage(f: FormData) {
  "use server";
  const l = String(f.get("lang"));
  if (!LANGUAGES[l]) return;
  (await cookies()).set("pos_lang", l, { path: "/", maxAge: 365 * 864e2, sameSite: "lax" });
  const u = await currentUser();
  if (u) await db.update(schema.users).set({ locale: l }).where(eq(schema.users.id, u.id));
  revalidatePath("/", "layout");
}

/** Buttons for each language the platform offers. Saves the choice to the user's profile when signed in. */
export default async function LanguagePicker() {
  const s = await getSettings();
  const current = await getLocale();
  const langs = (s?.locales ?? Object.keys(LANGUAGES)).filter((l) => LANGUAGES[l]);
  if (langs.length < 2) return null;
  return (
    <form action={setLanguage} className="langs" style={{ marginBottom: 16 }}>
      {langs.map((l) => (
        <button key={l} name="lang" value={l} aria-pressed={l === current} lang={l}>{LANGUAGES[l].label}</button>
      ))}
    </form>
  );
}
