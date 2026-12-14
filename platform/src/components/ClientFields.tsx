import type { T } from "@/i18n";
import { LANGUAGES } from "@/i18n";
import { fromMinor } from "@/lib/format";

type C = { name?: string; industry?: string; package?: string; monthlyFee?: number; contactEmail?: string | null; locale?: string; status?: string };

export default function ClientFields({ t, currency, c = {}, withStatus, locales }: { t: T; currency: string; c?: C; withStatus?: boolean; locales: string[] }) {
  return (
    <>
      <label>{t("common.name")}<input name="name" required defaultValue={c.name} /></label>
      <div className="row">
        <label>{t("clients.industry")}<select name="industry" defaultValue={c.industry ?? "restaurant"}>
          {(["restaurant", "clinic", "real_estate", "retail"] as const).map((i) => <option key={i} value={i}>{t(`industry.${i}`)}</option>)}
        </select></label>
        <label>{t("clients.package")}<select name="package" defaultValue={c.package ?? "starter"}>
          {(["starter", "growth", "pro"] as const).map((p) => <option key={p} value={p}>{t(`package.${p}`)}</option>)}
        </select></label>
      </div>
      <div className="row">
        <label>{t("clients.fee")} ({currency})<input name="fee" inputMode="decimal" defaultValue={c.monthlyFee != null ? fromMinor(c.monthlyFee, currency) : ""} /></label>
        <label>{t("common.language")}<select name="locale" defaultValue={c.locale}>
          {locales.map((l) => <option key={l} value={l}>{LANGUAGES[l]?.label ?? l}</option>)}
        </select></label>
      </div>
      <div className="row">
        <label>{t("clients.contact")}<input name="contactEmail" type="email" defaultValue={c.contactEmail ?? ""} /></label>
        {withStatus && <label>{t("common.status")}<select name="status" defaultValue={c.status}>
          {(["onboarding", "active", "paused", "cancelled"] as const).map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}
        </select></label>}
      </div>
    </>
  );
}
