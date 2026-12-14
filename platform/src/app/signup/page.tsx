import Link from "next/link";
import { redirect } from "next/navigation";
import { getSettings } from "@/lib/settings";
import { getLocale, getT } from "@/lib/i18n-server";
import { LANGUAGES } from "@/i18n";
import LanguagePicker from "@/components/LanguagePicker";
import SignupForm from "./SignupForm";

export default async function SignupPage() {
  const s = await getSettings();
  if (!s) redirect("/setup");
  const t = await getT();
  const locale = await getLocale();
  return (
    <div className="center">
      <div className="panel">
        <LanguagePicker />
        <h1>{t("auth.signupTitle")}</h1>
        <p className="hint" style={{ marginBottom: 18 }}>{s.name}</p>
        {s.allowAgencySignup ? (
          <SignupForm
            locale={locale}
            languages={s.locales.filter((l) => LANGUAGES[l]).map((code) => ({ code, label: LANGUAGES[code].label }))}
            text={{
              agencyName: t("auth.agencyName"), yourName: t("auth.yourName"), email: t("common.email"), password: t("common.password"),
              passwordHint: t("auth.passwordHint"), language: t("common.language"), signup: t("auth.signup"),
            }}
          />
        ) : <p className="msg">{t("auth.signupClosed")}</p>}
        <p style={{ marginTop: 18 }}>{t("auth.haveAccount")} <Link href="/login">{t("auth.login")}</Link></p>
      </div>
    </div>
  );
}
