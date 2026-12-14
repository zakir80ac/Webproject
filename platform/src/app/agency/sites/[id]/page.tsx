import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAgency } from "@/lib/auth";
import { getClient, getSite } from "@/lib/tenant";
import { getLocale, getT } from "@/lib/i18n-server";
import { getSettings } from "@/lib/settings";
import { date } from "@/lib/format";
import { LANGUAGES } from "@/i18n";
import type { SiteContent } from "@/lib/templates";
import Shell from "@/components/Shell";
import { Card, Status } from "@/components/ui";
import ActionForm from "@/components/ActionForm";
import AutoRefresh from "@/components/AutoRefresh";
import { publishSite, updateSite } from "../../actions";

export default async function SitePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await requireAgency();
  const site = await getSite(u.agencyId, id);
  const [c, t, locale, s] = [await getClient(u.agencyId, site.clientId), await getT(), await getLocale(), await getSettings()];
  const [servers, deps] = await Promise.all([
    db.select().from(schema.servers).where(eq(schema.servers.agencyId, u.agencyId)),
    db.select().from(schema.deployments).where(eq(schema.deployments.siteId, id)).orderBy(desc(schema.deployments.startedAt)).limit(5),
  ]);
  const content = site.content as SiteContent;
  const busy = site.status === "publishing" || deps.some((d) => d.status === "queued" || d.status === "running");
  const field = (k: keyof SiteContent, label: Parameters<typeof t>[0], long = false) => (
    <label key={k}>{t(label)}{long
      ? <textarea name={k} defaultValue={content[k]} maxLength={4000} />
      : <input name={k} defaultValue={content[k]} maxLength={300} type={k === "color" ? "color" : k === "email" ? "email" : "text"} />}</label>
  );
  return (
    <Shell user={u} active="/agency/sites">
      {busy && <AutoRefresh seconds={4} />}
      <div className="top">
        <div><p><Link href={`/agency/clients/${c.id}`}>← {c.name}</Link></p><h1>{site.name}</h1></div>
        <div className="acts">
          <Status value={site.status} label={t(`status.${site.status}`)} />
          <a className="btn" href={`/preview/${site.id}`} target="_blank" rel="noreferrer">{t("sites.preview")}</a>
          {site.status === "live" && site.domain && <a className="btn" href={`https://${site.domain}`} target="_blank" rel="noreferrer">{t("sites.visit")}</a>}
        </div>
      </div>
      <div className="grid">
        <Card title={t("sites.content")} span={8}>
          <ActionForm action={updateSite.bind(null, id)} submit={t("common.save")}>
            <div className="row">
              <label>{t("common.name")}<input name="name" defaultValue={site.name} /></label>
              <label>{t("common.language")}<select name="locale" defaultValue={site.locale}>{(s?.locales ?? ["en"]).map((l) => <option key={l} value={l}>{LANGUAGES[l]?.label ?? l}</option>)}</select></label>
            </div>
            <div className="row">
              <label>{t("sites.domain")}<input name="domain" defaultValue={site.domain ?? ""} placeholder="www.example.com" /><small>{t("sites.domainHint")}</small></label>
              <label>{t("sites.server")}<select name="serverId" defaultValue={site.serverId ?? ""}>
                <option value="">{servers.length ? "—" : t("sites.noServer")}</option>
                {servers.map((x) => <option key={x.id} value={x.id}>{x.name} · {x.ipv4 ?? x.status}</option>)}
              </select></label>
            </div>
            <div className="row">{field("businessName", "sites.f.businessName")}{field("color", "sites.f.color")}</div>
            {field("tagline", "sites.f.tagline")}
            {field("about", "sites.f.about", true)}
            <div className="row">{field("phone", "sites.f.phone")}{field("email", "common.email")}</div>
            <div className="row">{field("address", "sites.f.address")}{field("hours", "sites.f.hours")}</div>
            <div className="row">{field("offerTitle", "sites.f.offerTitle")}{field("offerCode", "sites.f.offerCode")}</div>
            {field("offerText", "sites.f.offerText")}
            {field("items", "sites.f.items", true)}
          </ActionForm>
        </Card>
        <Card title={t("sites.publish")} span={4}>
          <ActionForm action={publishSite.bind(null, id)} submit={t("sites.publish")} className="stack">
            <p className="hint">{site.domain ? `https://${site.domain}` : t("sites.domainHint")}</p>
          </ActionForm>
          <h2 style={{ marginTop: 20 }}>{t("sites.deployments")}</h2>
          {deps.length ? deps.map((d) => (
            <details key={d.id} open={d === deps[0]} style={{ marginTop: 10 }}>
              <summary><Status value={d.status} /> · {date(d.startedAt, locale)}</summary>
              <pre className="log">{d.log || "…"}</pre>
            </details>
          )) : <p className="hint">{t("common.none")}</p>}
        </Card>
      </div>
    </Shell>
  );
}
