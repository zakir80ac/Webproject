/** Render the demo campaigns to PNG/MP4 so designs can be reviewed. Usage: tsx scripts/showcase.ts <outDir> [industry] [--reels] [--only=layout] */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { DEMO } from "../src/design/library";
import { FORMATS, postHtml, type Format } from "../src/design/social";
import { reelHtml, reelSeconds } from "../src/design/reel";
import { closeRenderer, renderPng, renderVideo } from "../src/design/render";
import type { Industry } from "../src/design/brand";

const out = process.argv[2] ?? "showcase";
const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7);
const fmts = (process.argv.find((a) => a.startsWith("--formats="))?.slice(10).split(",") ?? ["square"]) as Format[];
const inds = (process.argv[3] && !process.argv[3].startsWith("--") ? [process.argv[3]] : Object.keys(DEMO)) as Industry[];
mkdirSync(out, { recursive: true });

for (const ind of inds) {
  const c = DEMO[ind];
  const jobs: { name: string; html: string; f: Format }[] = [];
  for (const f of fmts) {
    c.posts.forEach((p, i) => { if (!only || p.spec.layout === only) jobs.push({ name: `${ind}-${i}-${p.spec.layout}-${f}`, html: postHtml(c.brand, p.spec, f), f }); });
    if (!only || only === "carousel") c.carousel.slides.forEach((s, i) => jobs.push({ name: `${ind}-car${i}-${f}`, html: postHtml(c.brand, { ...s, index: i, total: c.carousel.slides.length - 1 }, f), f }));
  }
  for (const j of jobs) {
    const { w, h } = FORMATS[j.f];
    writeFileSync(path.join(out, j.name + ".png"), await renderPng(j.html, w, h));
    console.log("png", j.name);
  }
  if (process.argv.includes("--reels")) {
    const t = Date.now();
    writeFileSync(path.join(out, `${ind}-reel.mp4`), await renderVideo(reelHtml(c.brand, c.reel.spec), 1080, 1920, reelSeconds(c.reel.spec)));
    console.log("reel", ind, (Date.now() - t) / 1000, "s");
  }
}
await closeRenderer();
