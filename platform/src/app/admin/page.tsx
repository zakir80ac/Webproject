import { sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { getLocale, getT } from "@/lib/i18n-server";
import { getSettings } from "@/lib/settings";
import { date, number } from "@/lib/format";
import Shell from "@/components/Shell";
import { Card, Kpi, Status } from "@/components/ui";
import { toggleAgency } from "./actions";

export default async function AdminPage() {
  const u = await requireUser("platform_admin");
  const [t, locale, s] = [await getT(), await getLocale(), await getSettings()];
  const rows = await db.select({
    a: schema.agencies,
    clients: sql<number>`(select count(*) from ${schema.clients} where ${schema.clients.agencyId} = ${schema.agencies.id})::int`,
    users: sql<number>`(select count(*) from ${schema.users} where ${schema.users.agencyId} = ${schema.agencies.id})::int`,
    sites: sql<number>`(select count(*) from ${schema.sites} where ${schema.sites.agencyId} = ${schema.agencies.id})::int`,
  }).from(schema.agencies).orderBy(schema.agencies.createdAt);
  return (
    <Shell user={u} active="/admin">
      <div className="top"><h1>{t("admin.title", { platform: s?.name ?? "" })}</h1></div>
      <div className="kpis">
        <Kpi label={t("nav.agencies")} value={number(rows.length, locale)} />
        <Kpi label={t("admin.clients")} value={number(rows.reduce((x, r) => x + r.clients, 0), locale)} />
        <Kpi label={t("nav.sites")} value={number(rows.reduce((x, r) => x + r.sites, 0), locale)} />
      </div>
      <div className="grid">
        <Card title={t("nav.agencies")} span={12}>
          {rows.length ? <div className="scroll"><table>
            <thead><tr><th>{t("common.name")}</th><th>{t("common.currency")}</th><th className="num">{t("admin.clients")}</th><th className="num">{t("admin.users")}</th><th className="num">{t("nav.sites")}</th><th>{t("common.created")}</th><th>{t("common.status")}</th></tr></thead>
            <tbody>{rows.map(({ a, clients, users, sites }) => (
              <tr key={a.id}>
                <td>{a.name}</td><td>{a.currency}</td><td className="num">{clients}</td><td className="num">{users}</td><td className="num">{sites}</td><td>{date(a.createdAt, locale)}</td>
                <td><form action={toggleAgency.bind(null, a.id)}><button className="btn" title={a.active ? "Suspend" : "Reactivate"}><Status value={a.active ? "active" : "paused"} label={t(a.active ? "status.active" : "status.paused")} /></button></form></td>
              </tr>
            ))}</tbody>
          </table></div> : <p className="hint">{t("common.none")}</p>}
        </Card>
      </div>
    </Shell>
  );
}
