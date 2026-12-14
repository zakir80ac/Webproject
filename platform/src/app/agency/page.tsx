import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAgency } from "@/lib/auth";
import { getAgency } from "@/lib/tenant";
import { getLocale, getT } from "@/lib/i18n-server";
import { money, number, date } from "@/lib/format";
import Shell from "@/components/Shell";
import { Bars, Card, Kpi, Status } from "@/components/ui";
import type { MessageKey } from "@/i18n";

export default async function AgencyDashboard() {
  const u = await requireAgency();
  const [a, t, locale] = [await getAgency(u.agencyId), await getT(), await getLocale()];
  const [clients, sites, servers, invoices, activity] = await Promise.all([
    db.select().from(schema.clients).where(eq(schema.clients.agencyId, u.agencyId)),
    db.select().from(schema.sites).where(eq(schema.sites.agencyId, u.agencyId)),
    db.select().from(schema.servers).where(eq(schema.servers.agencyId, u.agencyId)),
    db.select().from(schema.invoices).where(eq(schema.invoices.agencyId, u.agencyId)),
    db.select().from(schema.auditLog).where(eq(schema.auditLog.agencyId, u.agencyId)).orderBy(desc(schema.auditLog.createdAt)).limit(10),
  ]);
  const paying = clients.filter((c) => c.status === "active" || c.status === "onboarding");
  const mrr = paying.reduce((s, c) => s + c.monthlyFee, 0);
  const active = clients.filter((c) => c.status === "active").length;
  const overdue = invoices.filter((i) => i.status === "overdue").reduce((s, i) => s + i.amount, 0);
  const statusColors: Record<string, string> = { active: "var(--s1)", onboarding: "var(--s3)", paused: "var(--s2)", cancelled: "var(--mute)" };
  const steps: [boolean, MessageKey, string][] = [
    [!!a.hetznerTokenEnc, "dash.step.hetzner", "/agency/servers"],
    [clients.length > 0, "dash.step.client", "/agency/clients"],
    [sites.length > 0, "dash.step.site", "/agency/clients"],
    [sites.some((s) => s.status === "live"), "dash.step.publish", "/agency/sites"],
  ];
  return (
    <Shell user={u} active="/agency">
      <div className="top"><div><h1>{t("dash.title")}</h1><p>{a.name}</p></div></div>
      <div className="kpis">
        <Kpi label={t("dash.mrr")} value={money(mrr, a.currency, locale)} />
        <Kpi label={t("dash.activeClients")} value={number(active, locale)} note={t("dash.ofTotal", { n: clients.length })} />
        <Kpi label={t("dash.sitesLive")} value={`${sites.filter((s) => s.status === "live").length} / ${sites.length}`} />
        <Kpi label={t("dash.servers")} value={servers.length} />
        <Kpi label={t("dash.overdue")} value={money(overdue, a.currency, locale)} />
      </div>
      <div className="grid">
        {steps.some((s) => !s[0]) && (
          <Card title={t("dash.gettingStarted")} span={12}>
            <div className="list">
              {steps.map(([done, key, href]) => (
                <div className="item" key={key}>
                  <Status value={done ? "active" : "draft"} label={t(key)} />
                  {!done && <Link href={href}>{t("common.open")} →</Link>}
                </div>
              ))}
            </div>
          </Card>
        )}
        <Card title={t("dash.byStatus")}>
          <Bars format={(n) => number(n, locale)} rows={(["active", "onboarding", "paused", "cancelled"] as const).map((s) => ({
            label: t(`status.${s}`), value: clients.filter((c) => c.status === s).length, color: statusColors[s],
          }))} />
        </Card>
        <Card title={t("dash.byPackage")}>
          <Bars format={(n) => money(n, a.currency, locale)} rows={(["starter", "growth", "pro"] as const).map((p) => ({
            label: t(`package.${p}`), value: paying.filter((c) => c.package === p).reduce((s, c) => s + c.monthlyFee, 0),
          }))} />
        </Card>
        <Card title={t("dash.activity")} span={12}>
          {activity.length ? (
            <div className="list">{activity.map((e) => (
              <div className="item" key={e.id}><span>{t(`activity.${e.action}` as MessageKey)}<small>{e.detail}</small></span><small>{date(e.createdAt, locale)}</small></div>
            ))}</div>
          ) : <p className="hint">{t("common.none")}</p>}
        </Card>
      </div>
    </Shell>
  );
}
