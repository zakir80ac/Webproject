import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAgency } from "@/lib/auth";
import { getLocale, getT } from "@/lib/i18n-server";
import { date } from "@/lib/format";
import Shell from "@/components/Shell";
import { Card, Status } from "@/components/ui";

export default async function SitesPage() {
  const u = await requireAgency();
  const [t, locale] = [await getT(), await getLocale()];
  const rows = await db.select({ site: schema.sites, client: schema.clients.name }).from(schema.sites)
    .innerJoin(schema.clients, eq(schema.clients.id, schema.sites.clientId))
    .where(eq(schema.sites.agencyId, u.agencyId)).orderBy(desc(schema.sites.createdAt));
  return (
    <Shell user={u} active="/agency/sites">
      <div className="top"><h1>{t("sites.title")}</h1></div>
      <div className="grid">
        <Card title={t("sites.title")} span={12}>
          {rows.length ? <div className="scroll"><table>
            <thead><tr><th>{t("common.name")}</th><th>{t("nav.clients")}</th><th>{t("sites.domain")}</th><th>{t("sites.template")}</th><th>{t("common.status")}</th><th>{t("sites.lastPublished")}</th></tr></thead>
            <tbody>{rows.map(({ site: s, client }) => (
              <tr key={s.id}>
                <td><Link href={`/agency/sites/${s.id}`}>{s.name}</Link></td><td>{client}</td>
                <td>{s.domain && s.status === "live" ? <a href={`https://${s.domain}`} target="_blank" rel="noreferrer">{s.domain}</a> : s.domain ?? "—"}</td>
                <td>{t(`industry.${s.template}`)}</td><td><Status value={s.status} label={t(`status.${s.status}`)} /></td><td>{date(s.lastPublishedAt, locale)}</td>
              </tr>
            ))}</tbody>
          </table></div> : <p className="hint">{t("common.none")} <Link href="/agency/clients">{t("clients.newSite")} →</Link></p>}
        </Card>
      </div>
    </Shell>
  );
}
