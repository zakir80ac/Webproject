import { describe, expect, it } from "vitest";
import { brandKit, contrast, onColor, rich, KITS } from "@/design/brand";
import { postHtml, FORMATS } from "@/design/social";
import { reelHtml, reelSeconds } from "@/design/reel";
import { rulesCampaign } from "@/design/copywriter";
import { DEMO } from "@/design/library";
import { defaultContent, renderSite, type Industry } from "@/lib/templates";

const INDUSTRIES = Object.keys(KITS) as Industry[];

describe("brand kits", () => {
  it("uses a valid client colour and ignores anything else", () => {
    expect(brandKit("clinic", "#123456").palette.accent).toBe("#123456");
    expect(brandKit("clinic", "red;}body{").palette.accent).toBe(KITS.clinic.palette.accent);
  });
  it("picks readable text on every kit colour", () => {
    for (const k of Object.values(KITS)) for (const bg of [k.palette.paper, k.palette.ink, k.palette.accent, k.palette.accent2, k.palette.pop])
      expect(contrast(bg, onColor(bg, k))).toBeGreaterThan(3);
  });
  it("emphasises *words* but escapes markup", () => {
    expect(rich("Pasta at *dawn*")).toBe("Pasta at <em>dawn</em>");
    expect(rich("<img onerror=x> *<b>*")).toBe("&lt;img onerror=x&gt; <em>&lt;b&gt;</em>");
  });
});

describe("social designs", () => {
  it("renders every demo post in every format, escaping text", () => {
    for (const ind of INDUSTRIES) for (const p of DEMO[ind].posts) for (const f of Object.keys(FORMATS) as (keyof typeof FORMATS)[]) {
      const html = postHtml(DEMO[ind].brand, { ...p.spec, sub: "<script>x()</script>" }, f);
      expect(html).toContain(`width:${FORMATS[f].w}px`);
      expect(html).not.toContain("<script>x()");
    }
  });
  it("embeds fonts so rendering needs no network", () => {
    expect(postHtml(DEMO.retail.brand, DEMO.retail.posts[0].spec, "square")).toContain("data:font/woff2;base64,");
  });
  it("builds a reel with a frame-exact seek function", () => {
    const html = reelHtml(DEMO.clinic.brand, DEMO.clinic.reel.spec);
    expect(html).toContain("window.seek=seek");
    expect(reelSeconds(DEMO.clinic.reel.spec)).toBeGreaterThan(10);
  });
});

describe("rule-based copy", () => {
  it("only uses the client's own facts", () => {
    for (const ind of INDUSTRIES) {
      const facts = defaultContent(ind, "Testco");
      const c = rulesCampaign({ brand: { industry: ind, name: "Testco" }, facts, goal: "", locale: "en" });
      const all = JSON.stringify(c);
      expect(c.posts.some((p) => p.spec.layout === "quote")).toBe(false); // no invented reviews
      for (const price of all.match(/€\s?\d[\d,.]*/g) ?? []) expect(facts.items + facts.offerTitle + facts.offerText).toContain(price.replace(/\s/g, ""));
      expect(c.reel.spec.scenes[0].kind).toBe("hook");
      expect(c.carousel.slides.at(-1)?.layout).toBe("end");
    }
  });
});

describe("websites", () => {
  it("ships self-hosted fonts and four distinct designs", () => {
    const css = new Set<string>();
    for (const ind of INDUSTRIES) {
      const files = renderSite(ind, defaultContent(ind, "Testco"), "en");
      expect(Object.keys(files).some((f) => f.startsWith("fonts/") && f.endsWith(".woff2"))).toBe(true);
      expect(Buffer.isBuffer(files[Object.keys(files).find((f) => f.startsWith("fonts/"))!])).toBe(true);
      css.add(String(files["style.css"]));
    }
    expect(css.size).toBe(4);
  });
  it("inlines fonts for the preview", () => {
    const files = renderSite("retail", defaultContent("retail", "x"), "en", { fonts: "inline" });
    expect(Object.keys(files)).toEqual(["index.html", "style.css"]);
  });
});
