import { desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { getLocale, getT } from "@/lib/i18n-server";
import { date, money } from "@/lib/format";
import Shell from "@/components/Shell";
import { Card, Kpi, Status } from "@/components/ui";

export default async function Portal() {
  const u = await requireUser("client");
  if (!u.clientId) redirect("/login");
  const [t, locale] = [await getT(), await getLocale()];
  const [c] = await db.select().from(schema.clients).where(eq(schema.clients.id, u.clientId));
  const [a] = await db.select().from(schema.agencies).where(eq(schema.agencies.id, c.agencyId));
  const [sites, invoices] = await Promise.all([
    db.select().from(schema.sites).where(eq(schema.sites.clientId, c.id)),
    db.select().from(schema.invoices).where(eq(schema.invoices.clientId, c.id)).orderBy(desc(schema.invoices.issuedAt)),
  ]);
  await db.update(schema.clients).set({ lastActiveAt: new Date() }).where(eq(schema.clients.id, c.id));
  return (
    <Shell user={u} active="/portal">
      <div className="top"><div><h1>{t("portal.title", { name: u.name })}</h1><p>{c.name} · {a.name}</p></div></div>
      <div className="kpis">
        <Kpi label={t("dash.sitesLive")} value={`${sites.filter((s) => s.status === "live").length} / ${sites.length}`} />
        <Kpi label={t("clients.package")} value={t(`package.${c.package}`)} note={money(c.monthlyFee, a.currency, locale)} />
      </div>
      <div className="grid">
        <Card title={t("portal.yourSites")}>
          {sites.length ? <div className="list">{sites.map((s) => (
            <div className="item" key={s.id}>
              <span>{s.status === "live" && s.domain ? <a href={`https://${s.domain}`} target="_blank" rel="noreferrer">{s.name}</a> : s.name}<small>{s.domain ?? "—"} · {date(s.lastPublishedAt, locale)}</small></span>
              <span className="acts"><Status value={s.status} label={t(`status.${s.status}`)} /><a href={`/preview/${s.id}`} target="_blank" rel="noreferrer">{t("sites.preview")}</a></span>
            </div>
          ))}</div> : <p className="hint">{t("common.none")}</p>}
        </Card>
        <Card title={t("portal.invoices")}>
          {invoices.length ? <table>
            <thead><tr><th>#</th><th className="num">{t("portal.amount")}</th><th>{t("portal.due")}</th><th>{t("common.status")}</th></tr></thead>
            <tbody>{invoices.map((i) => <tr key={i.id}><td>{i.number}</td><td className="num">{money(i.amount, i.currency, locale)}</td><td>{date(i.dueAt, locale)}</td><td><Status value={i.status} /></td></tr>)}</tbody>
          </table> : <p className="hint">{t("common.none")}</p>}
        </Card>
      </div>
    </Shell>
  );
}
