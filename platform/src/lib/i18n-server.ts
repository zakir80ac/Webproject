import { cookies } from "next/headers";
import { cache } from "react";
import { LANGUAGES, translator } from "@/i18n";
import { currentUser } from "./auth";
import { getSettings } from "./settings";

/** Language for this request: the user's choice, then the language cookie, then the platform default. */
export const getLocale = cache(async () => {
  const u = await currentUser();
  const c = (await cookies()).get("pos_lang")?.value;
  const s = await getSettings();
  for (const l of [u?.locale, c, s?.defaultLocale, "en"]) if (l && LANGUAGES[l]) return l;
  return "en";
});

export const getT = cache(async () => translator(await getLocale()));
