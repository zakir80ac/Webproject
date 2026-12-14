import en, { type MessageKey } from "./messages/en";
import de from "./messages/de.json";
import ar from "./messages/ar.json";
import fr from "./messages/fr.json";
import es from "./messages/es.json";

/**
 * Languages with a translation file. To add one: drop a <code>.json next to en.ts with the same keys
 * (missing keys fall back to English) and add it here.
 */
export const LANGUAGES: Record<string, { label: string; messages: Partial<Record<MessageKey, string>> }> = {
  en: { label: "English", messages: en },
  de: { label: "Deutsch", messages: de },
  fr: { label: "Français", messages: fr },
  es: { label: "Español", messages: es },
  ar: { label: "العربية", messages: ar },
};

const RTL = new Set(["ar", "he", "fa", "ur"]);
export const isRtl = (locale: string) => RTL.has(locale.split("-")[0]);
export const dir = (locale: string) => (isRtl(locale) ? "rtl" : "ltr");

export type T = (key: MessageKey, vars?: Record<string, string | number>) => string;

export function translator(locale: string): T {
  const m = LANGUAGES[locale]?.messages ?? {};
  return (key, vars) => {
    let s: string = m[key] ?? en[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  };
}

export type { MessageKey };
