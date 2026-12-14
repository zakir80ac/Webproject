/** Screenshot the four website designs (desktop full page + mobile). Usage: tsx scripts/site-shots.ts <outDir> [locale] */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { defaultContent, PRESETS, renderSite, type Industry } from "../src/lib/templates";
import { DEMO } from "../src/design/library";

const out = process.argv[2] ?? "site-shots", locale = process.argv[3] ?? "en";
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
for (const ind of Object.keys(PRESETS) as Industry[]) {
  const files = renderSite(ind, defaultContent(ind, DEMO[ind].brand.name, "hello@example.com"), locale, { fonts: "inline" });
  const html = String(files["index.html"]).replace('<link rel="stylesheet" href="/style.css">', () => `<style>${files["style.css"]}</style>`);
  writeFileSync(path.join(out, `${ind}.html`), html);
  for (const [tag, vp] of [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]] as const) {
    const pg = await b.newPage({ viewport: vp, deviceScaleFactor: 1 });
    await pg.setContent(html, { waitUntil: "load" });
    await pg.evaluate(() => document.fonts.ready);
    writeFileSync(path.join(out, `${ind}-${tag}.png`), await pg.screenshot({ fullPage: true }));
    await pg.close();
  }
  console.log(ind);
}
await b.close();
