import { redirect } from "next/navigation";
import { getSettings } from "@/lib/settings";
import { getLocale } from "@/lib/i18n-server";
import { LANGUAGES, translator } from "@/i18n";
import { currencies } from "@/lib/format";
import SetupForm from "./SetupForm";

export default async function SetupPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  if (await getSettings()) redirect("/login");
  const { lang } = await searchParams;
  const locale = lang && LANGUAGES[lang] ? lang : await getLocale();
  const t = translator(locale);
  const keys = [
    "setup.title", "setup.intro", "setup.step1", "setup.step2", "setup.step3", "setup.platformName", "setup.platformNameHint",
    "setup.currency", "setup.currencyHint", "setup.languages", "setup.defaultLanguage", "setup.allowSignup", "setup.finish",
    "common.next", "common.back", "common.name", "common.email", "common.password", "auth.passwordHint",
  ] as const;
  const text = Object.fromEntries(keys.map((k) => [k, t(k)]));
  return (
    <div className="center" dir={["ar"].includes(locale) ? "rtl" : "ltr"} lang={locale}>
      <div className="panel">
        <div className="langs" style={{ marginBottom: 16 }}>
          {Object.entries(LANGUAGES).map(([code, l]) => (
            <a key={code} href={`/setup?lang=${code}`} aria-current={code === locale ? "true" : undefined}>{l.label}</a>
          ))}
        </div>
        <SetupForm
          text={text}
          locale={locale}
          currencies={currencies().map((code) => { let label = code; try { label = new Intl.DisplayNames([locale], { type: "currency" }).of(code) ?? code; } catch {} return { code, label }; })}
          languages={Object.entries(LANGUAGES).map(([code, l]) => ({ code, label: l.label }))}
        />
      </div>
    </div>
  );
}
