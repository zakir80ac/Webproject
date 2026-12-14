import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAgency } from "@/lib/auth";
import { getAgency } from "@/lib/tenant";
import { getT } from "@/lib/i18n-server";
import { getSettings } from "@/lib/settings";
import { currencies } from "@/lib/format";
import { LANGUAGES, type MessageKey } from "@/i18n";
import Shell from "@/components/Shell";
import { Card } from "@/components/ui";
import ActionForm from "@/components/ActionForm";
import { addStaff, updateAgency } from "../actions";

export default async function SettingsPage() {
  const u = await requireAgency(true);
  const [a, t, s] = [await getAgency(u.agencyId), await getT(), await getSettings()];
  const team = await db.select().from(schema.users).where(eq(schema.users.agencyId, u.agencyId));
  return (
    <Shell user={u} active="/agency/settings">
      <div className="top"><h1>{t("settings.title")}</h1></div>
      <div className="grid">
        <Card title={t("settings.title")}>
          <ActionForm action={updateAgency} submit={t("common.save")}>
            <label>{t("auth.agencyName")}<input name="name" required defaultValue={a.name} /></label>
            <div className="row">
              <label>{t("common.currency")}<select name="currency" defaultValue={a.currency}>{currencies().map((c) => <option key={c}>{c}</option>)}</select></label>
              <label>{t("common.language")}<select name="locale" defaultValue={a.locale}>{(s?.locales ?? ["en"]).map((l) => <option key={l} value={l}>{LANGUAGES[l]?.label ?? l}</option>)}</select></label>
            </div>
          </ActionForm>
        </Card>
        <Card title={t("settings.team")}>
          <div className="list">{team.filter((m) => m.role !== "client").map((m) => (
            <div className="item" key={m.id}><span>{m.name}<small>{m.email}</small></span><small>{t(`role.${m.role}` as MessageKey)}</small></div>
          ))}</div>
          <h2 style={{ marginTop: 20 }}>{t("settings.addStaff")}</h2>
          <ActionForm action={addStaff} submit={t("settings.addStaff")} secondary>
            <div className="row">
              <label>{t("common.name")}<input name="name" required /></label>
              <label>{t("common.email")}<input name="email" type="email" required /></label>
            </div>
          </ActionForm>
        </Card>
      </div>
    </Shell>
  );
}
