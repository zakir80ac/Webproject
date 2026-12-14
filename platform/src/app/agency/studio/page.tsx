import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAgency } from "@/lib/auth";
import { getLocale, getT } from "@/lib/i18n-server";
import { date } from "@/lib/format";
import { hasAi } from "@/design/copywriter";
import Shell from "@/components/Shell";
import { Card, Notice, Status } from "@/components/ui";
import ActionForm from "@/components/ActionForm";
import { createCampaign } from "./actions";

export default async function StudioPage() {
  const u = await requireAgency();
  const [t, locale] = [await getT(), await getLocale()];
  const [clients, rows] = await Promise.all([
    db.select({ id: schema.clients.id, name: schema.clients.name }).from(schema.clients).where(eq(schema.clients.agencyId, u.agencyId)).orderBy(schema.clients.name),
    db.select({
      c: schema.campaigns, client: schema.clients.name,
      cover: sql<string | null>`(select id from assets a where a.campaign_id = ${schema.campaigns.id} and a.kind = 'post' order by a.position limit 1)`,
      files: sql<number>`(select count(*)::int from assets a where a.campaign_id = ${schema.campaigns.id})`,
    }).from(schema.campaigns).innerJoin(schema.clients, eq(schema.clients.id, schema.campaigns.clientId))
      .where(eq(schema.campaigns.agencyId, u.agencyId)).orderBy(desc(schema.campaigns.createdAt)).limit(60),
  ]);
  return (
    <Shell user={u} active="/agency/studio">
      <div className="top"><div><h1>{t("studio.title")}</h1><p className="hint">{t("studio.sub")}</p></div></div>
      <div className="grid">
        <Card title={t("studio.new")} span={4}>
          {!hasAi() && <Notice ok={t("studio.aiOff")} />}
          <ActionForm action={createCampaign} submit={t("studio.generate")}>
            <label>{t("studio.client")}<select name="clientId" required>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            <label>{t("studio.goal")}<textarea name="goal" maxLength={500} placeholder={t("studio.goalHint")} /></label>
          </ActionForm>
        </Card>
        <Card title={t("studio.campaigns")} span={8}>
          {rows.length ? <div className="camps">{rows.map(({ c, client, cover, files }) => (
            <Link key={c.id} href={`/agency/studio/${c.id}`} className="camp">
              <div className="thumb">{cover ? <img src={`/media/${cover}`} alt="" loading="lazy" /> : <span>…</span>}</div>
              <div><b>{c.title || client}</b><small>{client} · {date(c.createdAt, locale)}</small>
                <div className="row2"><Status value={c.status} label={t(`status.${c.status}`)} />{files ? <small>{t("studio.files", { n: String(files) })}</small> : null}</div></div>
            </Link>
          ))}</div> : <p className="hint">{t("studio.empty")}</p>}
        </Card>
      </div>
    </Shell>
  );
}
