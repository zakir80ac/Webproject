import Link from "next/link";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAgency } from "@/lib/auth";
import { getAgency, getClient } from "@/lib/tenant";
import { getLocale, getT } from "@/lib/i18n-server";
import { getSettings } from "@/lib/settings";
import { date } from "@/lib/format";
import Shell from "@/components/Shell";
import { Card, Status } from "@/components/ui";
import ActionForm from "@/components/ActionForm";
import ClientFields from "@/components/ClientFields";
import { createClientLogin, createSite, updateClient } from "../../actions";

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await requireAgency();
  const [a, c, t, locale, s] = [await getAgency(u.agencyId), await getClient(u.agencyId, id), await getT(), await getLocale(), await getSettings()];
  const [sites, logins] = await Promise.all([
    db.select().from(schema.sites).where(and(eq(schema.sites.clientId, id), eq(schema.sites.agencyId, u.agencyId))),
    db.select({ email: schema.users.email, name: schema.users.name }).from(schema.users).where(eq(schema.users.clientId, id)),
  ]);
  return (
    <Shell user={u} active="/agency/clients">
      <div className="top"><div><p><Link href="/agency/clients">← {t("clients.title")}</Link></p><h1>{c.name}</h1></div><Status value={c.status} label={t(`status.${c.status}`)} /></div>
      <div className="grid">
        <Card title={t("common.edit")}>
          <ActionForm action={updateClient.bind(null, id)} submit={t("common.save")}>
            <ClientFields t={t} currency={a.currency} c={c} withStatus locales={s?.locales ?? ["en"]} />
          </ActionForm>
        </Card>
        <Card title={t("clients.sites")}>
          {sites.length ? <div className="list">{sites.map((x) => (
            <div className="item" key={x.id}>
              <span><Link href={`/agency/sites/${x.id}`}>{x.name}</Link><small>{x.domain ?? "—"} · {date(x.lastPublishedAt, locale)}</small></span>
              <Status value={x.status} label={t(`status.${x.status}`)} />
            </div>
          ))}</div> : <p className="hint">{t("common.none")}</p>}
          <h2 style={{ marginTop: 20 }}>{t("clients.newSite")}</h2>
          <ActionForm action={createSite.bind(null, id)} submit={t("clients.newSite")}>
            <div className="row">
              <label>{t("common.name")}<input name="name" defaultValue={c.name} /></label>
              <label>{t("sites.template")}<select name="template" defaultValue={c.industry}>
                {(["restaurant", "clinic", "real_estate", "retail"] as const).map((i) => <option key={i} value={i}>{t(`industry.${i}`)}</option>)}
              </select></label>
            </div>
          </ActionForm>
        </Card>
        <Card title={t("clients.inviteTitle")} sub={t("clients.inviteHint")} span={12}>
          {logins.length > 0 && <div className="list" style={{ marginBottom: 12 }}>{logins.map((l) => <div className="item" key={l.email}><span>{l.name}<small>{l.email}</small></span></div>)}</div>}
          <ActionForm action={createClientLogin.bind(null, id)} submit={t("clients.invite")} secondary>
            <div className="row">
              <label>{t("common.name")}<input name="name" required /></label>
              <label>{t("common.email")}<input name="email" type="email" required defaultValue={c.contactEmail ?? ""} /></label>
            </div>
          </ActionForm>
        </Card>
      </div>
    </Shell>
  );
}
