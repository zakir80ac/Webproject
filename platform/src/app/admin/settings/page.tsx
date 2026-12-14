import { requireUser } from "@/lib/auth";
import { getT } from "@/lib/i18n-server";
import { getSettings } from "@/lib/settings";
import { currencies } from "@/lib/format";
import { LANGUAGES } from "@/i18n";
import Shell from "@/components/Shell";
import { Card } from "@/components/ui";
import ActionForm from "@/components/ActionForm";
import { updatePlatform } from "../actions";

export default async function PlatformSettings() {
  const u = await requireUser("platform_admin");
  const [t, s] = [await getT(), (await getSettings())!];
  return (
    <Shell user={u} active="/admin/settings">
      <div className="top"><h1>{t("settings.platform")}</h1></div>
      <div className="grid">
        <Card title={t("settings.platform")} span={8}>
          <ActionForm action={updatePlatform} submit={t("common.save")}>
            <label>{t("setup.platformName")}<input name="name" required defaultValue={s.name} /></label>
            <label>{t("setup.currency")}<select name="currency" defaultValue={s.currency}>{currencies().map((c) => <option key={c}>{c}</option>)}</select><small>{t("setup.currencyHint")}</small></label>
            <div><p style={{ fontWeight: 500, fontSize: 14, marginBottom: 6 }}>{t("setup.languages")}</p>
              <div className="row">{Object.entries(LANGUAGES).map(([code, l]) => <label className="check" key={code}><input type="checkbox" name="locales" value={code} defaultChecked={s.locales.includes(code)} />{l.label}</label>)}</div></div>
            <label>{t("setup.defaultLanguage")}<select name="defaultLocale" defaultValue={s.defaultLocale}>{Object.entries(LANGUAGES).map(([code, l]) => <option key={code} value={code}>{l.label}</option>)}</select></label>
            <label className="check"><input type="checkbox" name="allowSignup" defaultChecked={s.allowAgencySignup} />{t("setup.allowSignup")}</label>
          </ActionForm>
        </Card>
      </div>
    </Shell>
  );
}
