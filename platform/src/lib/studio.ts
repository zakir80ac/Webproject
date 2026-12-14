/**
 * Content Studio pipeline (runs in the worker): write the campaign copy, then render every
 * post, carousel slide and the reel to files, recording each as an asset.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { and, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { writeCampaign } from "@/design/copywriter";
import type { Campaign } from "@/design/library";
import { FORMATS, postHtml, type Format } from "@/design/social";
import { reelHtml, reelSeconds } from "@/design/reel";
import { renderPng, renderVideo } from "@/design/render";
import type { Industry } from "@/design/brand";
import type { SiteContent } from "./templates";

import { storageDir } from "./storage";
export { storageDir };

/** Which formats each piece is rendered in. */
const POST_FORMATS: Record<string, Format[]> = {
  poster: ["square", "portrait", "story"],
  offer: ["square", "portrait", "story", "landscape", "gbp"],
  feature: ["square", "portrait"],
  quote: ["square", "portrait"],
  stat: ["square", "landscape"],
};

type Deps = { png: typeof renderPng; video: typeof renderVideo; write: typeof writeCampaign };
const real: Deps = { png: renderPng, video: renderVideo, write: writeCampaign };

export async function runCampaign(campaignId: string, deps: Deps = real) {
  const [c] = await db.select().from(schema.campaigns).where(eq(schema.campaigns.id, campaignId));
  if (!c) return;
  const log = async (line: string) => {
    await db.update(schema.campaigns).set({ log: sql`${schema.campaigns.log} || ${`[${new Date().toISOString().slice(11, 19)}] ${line}\n`}` }).where(eq(schema.campaigns.id, campaignId));
  };
  try {
    const [client] = await db.select().from(schema.clients).where(and(eq(schema.clients.id, c.clientId), eq(schema.clients.agencyId, c.agencyId)));
    const [site] = c.siteId ? await db.select().from(schema.sites).where(and(eq(schema.sites.id, c.siteId), eq(schema.sites.agencyId, c.agencyId))) : [];
    if (!client || !site) throw new Error("The client needs a website with content first: the studio writes from the site's facts.");
    const facts = site.content as SiteContent;
    const brand = { industry: site.template as Industry, name: facts.businessName || client.name, color: facts.color, locale: c.locale, website: site.domain ?? undefined };

    let campaign = c.data as Campaign | null;
    if (!campaign) {
      await db.update(schema.campaigns).set({ status: "writing" }).where(eq(schema.campaigns.id, campaignId));
      await log("Writing the campaign copy…");
      const r = await deps.write({ brand, facts, goal: c.goal, locale: c.locale });
      campaign = r.campaign;
      await db.update(schema.campaigns).set({ data: campaign, title: campaign.title, source: r.source }).where(eq(schema.campaigns.id, campaignId));
      await log(r.source === "ai" ? "Copy written by Claude." : "No AI key configured: copy built from the client's own facts.");
    }
    campaign = { ...campaign, brand: { ...brand, ...campaign.brand, color: brand.color, locale: c.locale } };

    await db.update(schema.campaigns).set({ status: "rendering" }).where(eq(schema.campaigns.id, campaignId));
    await db.delete(schema.assets).where(eq(schema.assets.campaignId, campaignId));
    const dir = path.join(storageDir(), c.agencyId, campaignId);
    await mkdir(dir, { recursive: true });
    let pos = 0;
    const save = async (kind: string, name: string, format: string, caption: string, file: string, bytes: Buffer, mime: string) => {
      await writeFile(path.join(dir, file), bytes);
      await db.insert(schema.assets).values({ agencyId: c.agencyId, campaignId, kind, name, format, caption, mime, path: path.join(c.agencyId, campaignId, file), bytes: bytes.length, position: pos++ });
    };

    for (const [i, p] of campaign.posts.entries()) {
      for (const f of POST_FORMATS[p.spec.layout] ?? ["square"]) {
        const { w, h } = FORMATS[f];
        await save("post", p.name, f, p.caption, `post-${i + 1}-${f}.png`, await deps.png(postHtml(campaign.brand, p.spec, f), w, h), "image/png");
      }
      await log(`Rendered “${p.name}”`);
    }
    const n = campaign.carousel.slides.length;
    for (const [i, s] of campaign.carousel.slides.entries()) {
      const { w, h } = FORMATS.portrait;
      await save("slide", campaign.carousel.name, "portrait", i === 0 ? campaign.carousel.caption : "", `carousel-${String(i + 1).padStart(2, "0")}.png`,
        await deps.png(postHtml(campaign.brand, { ...s, index: i, total: n - 1 }, "portrait"), w, h), "image/png");
    }
    await log(`Rendered the ${n}-slide carousel`);
    await log("Rendering the reel (this takes about 20 seconds)…");
    const mp4 = await deps.video(reelHtml(campaign.brand, campaign.reel.spec), 1080, 1920, reelSeconds(campaign.reel.spec));
    await save("reel", campaign.reel.name, "story", campaign.reel.caption, "reel.mp4", mp4, "video/mp4");
    await db.update(schema.campaigns).set({ status: "ready", finishedAt: new Date() }).where(eq(schema.campaigns.id, campaignId));
    await log(`Done: ${pos} files ready.`);
  } catch (e) {
    await log(`Failed: ${(e as Error).message}`);
    await db.update(schema.campaigns).set({ status: "failed", finishedAt: new Date() }).where(eq(schema.campaigns.id, campaignId));
  }
}
