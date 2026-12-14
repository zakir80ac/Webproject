import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAgency } from "@/lib/auth";
import { getT } from "@/lib/i18n-server";
import type { Campaign } from "@/design/library";
import { FORMATS, type Format } from "@/design/social";
import Shell from "@/components/Shell";
import { Card, Status } from "@/components/ui";
import ActionForm from "@/components/ActionForm";
import AutoRefresh from "@/components/AutoRefresh";
import CopyButton from "@/components/CopyButton";
import { rerunCampaign } from "../actions";

export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await requireAgency();
  const t = await getT();
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [row] = await db.select({ c: schema.campaigns, client: schema.clients.name }).from(schema.campaigns)
    .innerJoin(schema.clients, eq(schema.clients.id, schema.campaigns.clientId))
    .where(and(eq(schema.campaigns.id, id), eq(schema.campaigns.agencyId, u.agencyId)));
  if (!row) notFound();
  const { c, client } = row;
  const assets = await db.select().from(schema.assets).where(eq(schema.assets.campaignId, id)).orderBy(asc(schema.assets.position));
  const data = c.data as Campaign | null;
  const busy = ["queued", "writing", "rendering"].includes(c.status);
  const posts = assets.filter((a) => a.kind === "post");
  const groups = [...new Set(posts.map((a) => a.name))].map((name) => ({ name, files: posts.filter((a) => a.name === name) }));
  const slides = assets.filter((a) => a.kind === "slide");
  const reel = assets.find((a) => a.kind === "reel");
  const fmt = (f: string) => FORMATS[f as Format]?.label ?? f;
  return (
    <Shell user={u} active="/agency/studio">
      {busy && <AutoRefresh seconds={3} />}
      <div className="top">
        <div><p><Link href="/agency/studio">← {t("studio.title")}</Link></p><h1>{c.title || client}</h1><p className="hint">{client}{c.goal ? ` · ${c.goal}` : ""}</p></div>
        <div className="acts">
          <Status value={c.status} label={t(`status.${c.status}`)} />
          {c.source && <span className="pill">{t(c.source === "ai" ? "studio.source.ai" : "studio.source.rules")}</span>}
        </div>
      </div>
      <div className="grid">
        {busy || c.status === "failed" ? <Card title={t("studio.log")} span={12}><pre className="log">{c.log || "…"}</pre></Card> : null}

        {groups.length > 0 && <Card title={t("studio.posts")} span={12} sub={t("studio.shareHint")}>
          {groups.map((g) => (
            <div key={g.name} className="pgroup">
              <h3>{g.name}</h3>
              <div className="shots">{g.files.map((a) => (
                <figure key={a.id} className={`shot f-${a.format}`}>
                  <a href={`/media/${a.id}`} target="_blank" rel="noreferrer"><img src={`/media/${a.id}`} alt={`${g.name}, ${fmt(a.format)}`} loading="lazy" /></a>
                  <figcaption>{fmt(a.format)} · <a href={`/media/${a.id}?download`}>{t("studio.download")}</a></figcaption>
                </figure>
              ))}</div>
              {g.files[0]?.caption && <div className="caption"><p>{g.files[0].caption}</p><CopyButton text={g.files[0].caption} /></div>}
            </div>
          ))}
        </Card>}

        {slides.length > 0 && <Card title={`${t("studio.carousel")} · ${slides[0].name}`} span={reel ? 8 : 12}>
          <div className="strip">{slides.map((a, i) => (
            <figure key={a.id} className="shot f-portrait"><a href={`/media/${a.id}`} target="_blank" rel="noreferrer"><img src={`/media/${a.id}`} alt={`${i + 1}`} loading="lazy" /></a>
              <figcaption>{i + 1} · <a href={`/media/${a.id}?download`}>{t("studio.download")}</a></figcaption></figure>
          ))}</div>
          {slides[0].caption && <div className="caption"><p>{slides[0].caption}</p><CopyButton text={slides[0].caption} /></div>}
        </Card>}

        {reel && <Card title={t("studio.reel")} span={4}>
          <video className="reel" src={`/media/${reel.id}`} controls loop muted playsInline preload="metadata" />
          <p><a className="btn" href={`/media/${reel.id}?download`}>{t("studio.download")} MP4</a></p>
          {reel.caption && <div className="caption"><p>{reel.caption}</p><CopyButton text={reel.caption} /></div>}
        </Card>}

        {data && <Card title={t("studio.captions")} span={8}>
          {(Object.entries(data.captions) as [string, string][]).map(([net, text]) => (
            <div key={net} className="caption"><b>{({ instagram: "Instagram", facebook: "Facebook", linkedin: "LinkedIn", tiktok: "TikTok", gbp: "Google Business Profile" } as Record<string, string>)[net] ?? net}</b><p>{text}</p><CopyButton text={text} /></div>
          ))}
          {data.hashtags.length > 0 && <div className="caption"><b>{t("studio.hashtags")}</b><p>{data.hashtags.join(" ")}</p><CopyButton text={data.hashtags.join(" ")} /></div>}
        </Card>}

        {!busy && <Card title={t("studio.new")} span={4}>
          <ActionForm action={rerunCampaign.bind(null, id, false)} submit={t("studio.rerender")} secondary />
          <ActionForm action={rerunCampaign.bind(null, id, true)} submit={t("studio.rewrite")} />
        </Card>}
      </div>
    </Shell>
  );
}
