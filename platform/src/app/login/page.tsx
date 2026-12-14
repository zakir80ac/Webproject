import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser, homeFor } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { getT } from "@/lib/i18n-server";
import LanguagePicker from "@/components/LanguagePicker";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  const s = await getSettings();
  if (!s) redirect("/setup");
  const u = await currentUser();
  if (u) redirect(homeFor(u.role));
  const t = await getT();
  return (
    <div className="center">
      <div className="panel">
        <LanguagePicker />
        <h1>{t("auth.loginTitle", { platform: s.name })}</h1>
        <p className="hint" style={{ marginBottom: 18 }}>{t("app.tagline")}</p>
        <LoginForm text={{ email: t("common.email"), password: t("common.password"), login: t("auth.login") }} />
        {s.allowAgencySignup && (
          <p style={{ marginTop: 18 }}>{t("auth.noAccount")} <Link href="/signup">{t("auth.signupLink")}</Link></p>
        )}
      </div>
    </div>
  );
}
