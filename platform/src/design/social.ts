/**
 * Social design templates. Each post is a self-contained HTML page at an exact pixel size,
 * rendered to PNG (posts, carousels) or animated into MP4 (reels) by the renderer.
 * Layouts are structural; the brand kit "skins" them so every industry has its own look.
 */
import { brandKit, esc, fontFaceCss, mix, onColor, plain, rich, stacks, type BrandKit, type Industry } from "./brand";
import { burst, facade, floorPlan, gingham, grain, oliveBranch, orbs, ripples, squiggle, stamp, sunPlate, blob } from "./art";

export const FORMATS = {
  square: { w: 1080, h: 1080, label: "Instagram / Facebook post 1:1" },
  portrait: { w: 1080, h: 1350, label: "Instagram / Facebook post 4:5" },
  story: { w: 1080, h: 1920, label: "Story / Reel cover 9:16" },
  landscape: { w: 1200, h: 627, label: "LinkedIn / Facebook link 1.91:1" },
  gbp: { w: 1200, h: 900, label: "Google Business Profile 4:3" },
} as const;
export type Format = keyof typeof FORMATS;

export type Layout = "poster" | "offer" | "feature" | "quote" | "cover" | "slide" | "end" | "stat";

export type PostSpec = {
  layout: Layout;
  eyebrow?: string;
  /** Use *word* for an emphasised accent word. */
  headline: string;
  sub?: string;
  body?: string;
  cta?: string;
  code?: string;
  /** Big figure: "20%", "€14", "4.9", "1/5". */
  big?: string;
  price?: string;
  author?: string;
  specs?: string[];
  index?: number;
  total?: number;
};

export type Brand = { industry: Industry; name: string; handle?: string; color?: string; locale?: string; website?: string };

/** Render a post to a complete HTML document. */
export function postHtml(brand: Brand, spec: PostSpec, format: Format, opts: { animate?: boolean } = {}) {
  const k = brandKit(brand.industry, brand.color);
  const { w, h } = FORMATS[format];
  const rtl = (brand.locale ?? "en").startsWith("ar");
  const st = stacks(k, rtl);
  const u = Math.min(w, h) / 1080;
  const shape = format === "landscape" || format === "gbp" ? "wide" : format === "story" ? "tall" : format === "portrait" ? "port" : "sq";
  const s = skin(k, brand, spec, shape, u);
  return `<!DOCTYPE html><html lang="${esc(brand.locale ?? "en")}" dir="${rtl ? "rtl" : "ltr"}"><head><meta charset="utf-8"><style>
${fontFaceCss(k, "inline", rtl)}
${baseCss(k, st, w, h, u)}
${s.css}
</style></head><body><div class="cv ${shape} ind-${k.industry} L-${spec.layout}" style="background:${s.bg};color:${s.fg}">
${s.back}
${s.frame}
${s.html}
<div class="grain"></div>
</div>
<script>${fitScript}${opts.animate ? "" : "document.fonts.ready.then(fitAll);"}</script></body></html>`;
}

// Shrink headline text until it fits its box. Runs in the browser before capture.
const fitScript = `function fitAll(){document.querySelectorAll('[data-fit]').forEach(function(el){var max=parseFloat(el.dataset.fit),min=max*0.3,s=max,box=el.parentElement;function over(){if(el.scrollWidth>el.clientWidth+1)return true;var k=box.children,t=k[0].getBoundingClientRect().top,b=k[k.length-1].getBoundingClientRect().bottom,cs=getComputedStyle(box),av=box.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);return b-t>av+1}el.style.fontSize=s+'px';while(over()&&s>min){s-=2;el.style.fontSize=s+'px'}});document.body.dataset.ready='1'}`;

function baseCss(k: BrandKit, st: { display: string; body: string }, w: number, h: number, u: number) {
  const p = k.palette;
  const U = (n: number) => `${Math.round(n * u * 10) / 10}px`;
  return `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${w}px;height:${h}px;overflow:hidden;background:${p.paper}}
:root{--display:${st.display};--body:${st.body};--ink:${p.ink};--paper:${p.paper};--accent:${p.accent};--accent2:${p.accent2};--pop:${p.pop};--soft:${p.soft};--muted:${p.muted}}
.cv{position:relative;width:${w}px;height:${h}px;overflow:hidden;font-family:var(--body);-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision;display:flex;flex-direction:column;padding:${U(76)}}
.cv.wide{padding:${U(64)} ${U(80)}}
.grain{position:absolute;inset:0;background-image:${grain(k.industry === "clinic" ? 0.1 : 0.2)};mix-blend-mode:multiply;pointer-events:none;opacity:.55;z-index:50}
.layer{position:absolute;pointer-events:none}
.top,.bot{position:relative;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:${U(20)}}
.brand{font-family:var(--display);font-size:${U(34)};letter-spacing:${k.industry === "real_estate" ? "0.28em" : "-0.01em"};${k.industry === "real_estate" ? "text-transform:uppercase;font-size:" + U(24) + ";" : ""}font-weight:${k.industry === "retail" ? 800 : 500};font-variation-settings:${k.displayVariation}}
.label{font-size:${U(22)};font-weight:600;letter-spacing:${k.labelCase === "uppercase" ? "0.22em" : "0.01em"};text-transform:${k.labelCase}}
.mid{position:relative;z-index:5;flex:1;display:flex;flex-direction:column;justify-content:safe center;min-height:0}
.hl{font-family:var(--display);font-weight:${k.displayWeight};letter-spacing:${k.displayTracking};line-height:${k.industry === "retail" ? 0.9 : 0.98};font-variation-settings:${k.displayVariation};overflow-wrap:normal}
.hl em{font-style:italic;color:var(--em,var(--accent))}
.ind-retail .hl em{font-style:normal}
.sub{font-size:${U(36)};line-height:1.35;max-width:24em;margin-top:${U(28)};opacity:.86;font-weight:${k.industry === "retail" ? 600 : 400}}
.wide .sub{font-size:${U(32)}}
.pill{display:inline-flex;align-items:center;gap:${U(14)};padding:${U(20)} ${U(34)};border-radius:${k.radius === "2px" ? "0" : "999px"};font-weight:700;font-size:${U(28)};letter-spacing:${k.labelCase === "uppercase" ? "0.08em" : "0"};${k.labelCase === "uppercase" ? "text-transform:uppercase;" : ""}white-space:nowrap}
.pill .ar{font-family:var(--body);font-weight:400}
.handle{font-size:${U(24)};font-weight:500;opacity:.8}
.dot{display:inline-block;width:${U(12)};height:${U(12)};border-radius:50%;background:currentColor;margin-inline-end:${U(12)}}
.rule{height:1px;background:currentColor;opacity:.35;flex:1}
`;
}

type Skin = { bg: string; fg: string; back: string; frame: string; html: string; css: string };

function skin(k: BrandKit, b: Brand, s: PostSpec, shape: string, u: number): Skin {
  const U = (n: number) => `${Math.round(n * u * 10) / 10}px`;
  const p = k.palette;
  const wide = shape === "wide", tall = shape === "tall";
  const hlMax = (base: number) => Math.round(base * u * (wide ? 0.82 : tall ? 1.12 : 1));
  const handle = b.handle ? `<span class="handle">${esc(b.handle)}</span>` : b.website ? `<span class="handle">${esc(b.website)}</span>` : "";
  const cta = (bg: string, fg: string) => (s.cta ? `<span class="pill" style="background:${bg};color:${fg}">${esc(s.cta)} <span class="ar">${s.layout === "end" ? "↗" : "→"}</span></span>` : "");
  const counter = s.total ? `<span class="label">${String(s.index ?? 1).padStart(2, "0")} / ${String(s.total).padStart(2, "0")}</span>` : "";
  const top = (left = `<span class="brand">${esc(b.name)}</span>`, right = s.eyebrow ? `<span class="label">${esc(s.eyebrow)}</span>` : counter) => `<header class="top">${left}${right}</header>`;
  const hl = (base: number, extra = "") => `<h1 class="hl" data-fit="${hlMax(base)}" style="font-size:${hlMax(base)}px;${extra}">${rich(s.headline)}</h1>`;
  const sub = s.sub ? `<p class="sub">${rich(s.sub)}</p>` : "";
  const ind = k.industry;
  let bg = p.paper, fg = p.ink, back = "", frame = "", html = "", css = "";

  // ------------------------------------------------------------------ RESTAURANT
  if (ind === "restaurant") {
    css += `.hl{font-variation-settings:'SOFT' 100,'WONK' 1,'opsz' 144}.label{font-size:${U(20)}}
.mid .kicker{display:flex;align-items:center;gap:${U(18)};margin-bottom:${U(30)}}`;
    if (s.layout === "poster" || s.layout === "cover") {
      back = `<div class="layer" style="width:${U(820)};height:${U(820)};inset-inline-end:${U(-300)};bottom:${U(-340)}">${sunPlate(k, { size: 820, color: p.accent })}</div>
<div class="layer" style="width:${U(600)};inset-inline-end:${U(-90)};bottom:${U(tall ? 260 : wide ? 20 : 40)};transform:rotate(-10deg)">${oliveBranch(k, s.headline, { w: 600 })}</div>
<div class="layer" style="width:${U(180)};height:${U(180)};inset-inline-end:${U(wide ? 80 : 76)};top:${U(wide ? 130 : 150)};transform:rotate(-12deg)">${stamp(s.eyebrow || "fatto a mano", k, { size: 180, color: p.accent, id: "a1" })}</div>`;
      html = `${top()}<main class="mid" style="padding-top:${U(tall ? 200 : wide ? 0 : 60)};max-width:${wide ? "66%" : "86%"}">${hl(s.layout === "cover" ? 150 : 160)}${s.sub ? `<p class="sub" style="max-width:${wide ? "100%" : "72%"}">${rich(s.sub)}</p>` : ""}</main><footer class="bot">${cta(p.ink, p.paper)}${handle}</footer>`;
    } else if (s.layout === "offer") {
      bg = p.accent; fg = p.paper;
      back = `<div class="layer" style="inset:0 0 auto 0;height:${U(64)};background:${gingham(p.paper, Math.round(32 * u))};opacity:.9"></div>
<div class="layer" style="width:${U(520)};inset-inline-end:${U(-150)};bottom:${U(wide ? 40 : 150)};opacity:.95;transform:rotate(-24deg)">${oliveBranch(k, "offer" + s.headline, { w: 520, leaf: p.paper, stem: p.paper, fruit: p.ink })}</div>`;
      css += `.cv{padding-top:${U(120)}}.ticket{position:relative;background:${p.paper};color:${p.ink};border-radius:${U(26)};padding:${U(40)} ${U(46)};display:flex;align-items:center;gap:${U(40)};margin-top:${U(44)};align-self:flex-start;box-shadow:0 ${U(30)} ${U(60)} rgba(0,0,0,.18)}
.ticket:before,.ticket:after{content:"";position:absolute;width:${U(40)};height:${U(40)};border-radius:50%;background:${p.accent};top:50%;transform:translateY(-50%)}.ticket:before{left:${U(-20)}}.ticket:after{right:${U(-20)}}
.ticket .big{font-family:var(--display);font-size:${U(112)};line-height:.9;color:${p.accent};font-variation-settings:'SOFT' 100,'WONK' 1;letter-spacing:-.04em}
.ticket .code{border-inline-start:2px dashed ${mix(p.ink, p.paper, 0.6)};padding-inline-start:${U(36)};display:flex;flex-direction:column;gap:${U(8)}}
.ticket .code b{font-size:${U(44)};letter-spacing:.14em;font-weight:800}`;
      html = `${top()}<main class="mid" style="max-width:${wide ? "62%" : "88%"}">${hl(150, `--em:${p.pop}`)}${sub}${s.big || s.code ? `<div class="ticket">${s.big ? `<span class="big">${esc(s.big)}</span>` : ""}${s.code ? `<span class="code"><span class="label" style="opacity:.6">Code</span><b>${esc(s.code)}</b></span>` : ""}</div>` : ""}</main><footer class="bot">${cta(p.ink, p.paper)}${handle}</footer>`;
    } else if (s.layout === "feature" || s.layout === "slide") {
      bg = s.layout === "slide" && (s.index ?? 0) % 2 ? p.soft : p.paper;
      const plate = U(wide ? 520 : tall ? 900 : 640);
      back = `<div class="layer" style="width:${plate};height:${plate};inset-inline-end:${U(wide ? -80 : -230)};top:${U(wide ? 50 : tall ? 260 : 120)};border-radius:50%;background:${mix(p.soft, p.accent, 0.12)};box-shadow:inset 0 0 0 ${U(26)} ${p.paper},inset 0 0 0 ${U(28)} ${mix(p.soft, p.ink, 0.2)}"></div>
<div class="layer" style="width:${U(wide ? 520 : 640)};inset-inline-end:${U(wide ? -60 : -200)};top:${U(wide ? 140 : tall ? 520 : 330)};transform:rotate(${s.layout === "slide" ? -24 : -30}deg)">${oliveBranch(k, s.headline, { w: 700 })}</div>`;
      const num = s.layout === "slide" ? `<div style="font-family:var(--display);font-style:italic;font-size:${U(220)};line-height:.8;color:transparent;-webkit-text-stroke:${U(2.5)} ${p.accent};font-variation-settings:'SOFT' 100,'WONK' 1;margin-bottom:${U(18)}">${String(s.index ?? 1).padStart(2, "0")}</div>` : `<div class="kicker"><span class="label" style="color:${p.accent}">${esc(s.eyebrow ?? "")}</span></div>`;
      html = `${top(undefined, s.layout === "slide" ? counter : "")}<main class="mid" style="max-width:${wide ? "52%" : s.layout === "feature" ? "52%" : "60%"};justify-content:${tall ? "flex-end" : "center"};padding-bottom:${U(tall ? 160 : 0)}">${num}${hl(s.layout === "slide" ? 104 : 124)}${s.body ? `<p class="sub" style="font-size:${U(32)}">${rich(s.body)}</p>` : sub}${s.price ? `<div style="margin-top:${U(36)};display:flex;align-items:center;gap:${U(22)}"><span class="rule" style="max-width:${U(70)}"></span><span style="font-family:var(--display);font-size:${U(64)};color:${p.accent};font-variation-settings:'SOFT' 100">${esc(s.price)}</span></div>` : ""}</main><footer class="bot">${cta(p.accent, p.paper)}${handle}</footer>`;
    } else if (s.layout === "quote") {
      bg = p.accent2; fg = p.paper;
      back = `<div class="layer" style="width:${U(520)};height:${U(520)};inset-inline-end:${U(-140)};top:${U(-140)};opacity:.5">${stamp("cinque stelle", k, { size: 520, color: p.pop, id: "q1", center: "★" })}</div>`;
      html = `${top()}<main class="mid"><div style="font-family:var(--display);font-size:${U(260)};line-height:.6;color:${p.pop};height:${U(120)}">“</div>${hl(112, `--em:${p.pop};line-height:1.04`)}<div style="margin-top:${U(44)};display:flex;align-items:center;gap:${U(22)}"><span style="color:${p.pop};font-size:${U(36)};letter-spacing:${U(6)}">★★★★★</span><span class="label">${esc(s.author ?? "")}</span></div></main><footer class="bot">${handle}${cta(p.paper, p.accent2)}</footer>`;
    } else if (s.layout === "stat") {
      bg = p.ink; fg = p.paper;
      back = `<div class="layer" style="width:${U(760)};height:${U(760)};inset-inline-end:${U(-200)};top:${U(-200)}">${sunPlate(k, { size: 760, color: p.pop })}</div>`;
      html = `${top()}<main class="mid"><div style="font-family:var(--display);font-size:${U(wide ? 260 : 340)};line-height:.85;color:${p.pop};letter-spacing:-.05em;font-variation-settings:'SOFT' 100,'WONK' 1">${esc(s.big ?? "")}</div>${hl(84, `margin-top:${U(30)}`)}${sub}</main><footer class="bot">${handle}${cta(p.accent, p.paper)}</footer>`;
    } else { // end
      bg = p.ink; fg = p.paper;
      back = `<div class="layer" style="width:${U(900)};inset-inline-start:${U(90)};bottom:${U(-60)};opacity:.9">${oliveBranch(k, "end", { w: 900, fruit: p.pop })}</div>`;
      html = `${top()}<main class="mid" style="align-items:flex-start">${hl(140, `--em:${p.pop}`)}${sub}<div style="margin-top:${U(50)}">${cta(p.accent, p.paper)}</div></main><footer class="bot">${handle}<span class="label">${esc(b.website ?? "")}</span></footer>`;
    }
  }

  // ------------------------------------------------------------------ CLINIC
  else if (ind === "clinic") {
    css += `.label{display:inline-flex;align-items:center;gap:${U(12)};padding:${U(12)} ${U(22)};border-radius:999px;background:rgba(255,255,255,.6);backdrop-filter:blur(8px);font-size:${U(22)};font-weight:600}
.label:before{content:"";width:${U(10)};height:${U(10)};border-radius:50%;background:var(--accent)}
.brand{font-family:var(--body);font-weight:700;font-size:${U(30)};letter-spacing:-.02em;display:flex;align-items:center;gap:${U(12)}}
.brand:before{content:"";width:${U(34)};height:${U(34)};border-radius:${U(10)} ${U(10)} ${U(17)} ${U(17)};background:var(--accent)}
.hl{letter-spacing:-.025em;line-height:1.0}.sub{font-weight:500}
.arch{position:absolute;border-radius:999px 999px ${U(24)} ${U(24)}}`;
    const archs = (x: number, y: number, wd: number, ht: number) => `<div class="layer arch" style="inset-inline-end:${U(x)};top:${U(y)};width:${U(wd)};height:${U(ht)};background:linear-gradient(180deg,${p.accent2},${mix(p.accent2, p.paper, 0.6)});overflow:hidden"><div style="position:absolute;inset:${U(40)} ${U(-120)} auto ${U(-120)};opacity:.9">${ripples(p.accent, { size: 600, rings: 11 })}</div></div>
<div class="layer arch" style="inset-inline-end:${U(x + wd * 0.12)};top:${U(y + ht * 0.5)};width:${U(wd * 0.36)};height:${U(ht * 0.62)};border:${U(2)} solid ${p.paper};opacity:.9"></div>`;
    if (s.layout === "poster" || s.layout === "cover" || s.layout === "feature") {
      back = `<div class="layer" style="inset:0">${orbs(k, s.headline + shape, { w: 1080, h: 1350 })}</div>${wide ? archs(70, 70, 340, 500) : tall ? archs(-60, 200, 560, 820) : archs(-90, 130, 400, 640)}`;
      html = `${top(undefined, s.eyebrow ? `<span class="label">${esc(s.eyebrow)}</span>` : counter)}<main class="mid" style="max-width:${wide ? "58%" : tall ? "100%" : "60%"};justify-content:${tall ? "flex-end" : "center"};padding-bottom:${U(tall ? 120 : 0)}">${hl(s.layout === "feature" ? 116 : 140)}${s.body ? `<p class="sub">${rich(s.body)}</p>` : sub}${s.price ? `<p style="margin-top:${U(28)};font-size:${U(30)};font-weight:700;color:${p.accent}">${esc(s.price)}</p>` : ""}</main><footer class="bot">${cta(p.ink, p.paper)}${handle}</footer>`;
    } else if (s.layout === "offer" || s.layout === "stat" || s.layout === "end") {
      bg = p.ink; fg = p.paper;
      back = `<div class="layer" style="inset:0;opacity:.55">${orbs(k, "o" + s.headline, { w: 1080, h: 1350 })}</div><div class="layer" style="width:${U(900)};height:${U(900)};inset-inline-end:${U(-300)};bottom:${U(-300)};opacity:.5">${ripples(p.accent2, { size: 900, rings: 14 })}</div>`;
      css += `.label{background:rgba(255,255,255,.1);color:${p.paper}}.card{background:${p.paper};color:${p.ink};border-radius:${U(32)};padding:${U(44)};margin-top:${U(44)};display:flex;align-items:center;gap:${U(36)};align-self:flex-start;box-shadow:0 ${U(40)} ${U(80)} rgba(0,0,0,.25)}
.card .big{font-family:var(--display);font-size:${U(120)};line-height:.85;color:${p.accent}}.card .code{display:flex;flex-direction:column;gap:${U(6)}}.card .code b{font-size:${U(40)};letter-spacing:.12em}`;
      const big = s.big ? (s.layout === "stat" ? `<div style="font-family:var(--display);font-size:${U(wide ? 240 : 320)};line-height:.85;color:${p.accent2};letter-spacing:-.03em;margin-bottom:${U(20)}">${esc(s.big)}</div>` : "") : "";
      const card = s.layout === "offer" && (s.big || s.code) ? `<div class="card">${s.big ? `<span class="big">${esc(s.big)}</span>` : ""}${s.code ? `<span class="code"><span style="font-size:${U(22)};opacity:.6;font-weight:600">Use code</span><b>${esc(s.code)}</b></span>` : ""}</div>` : "";
      html = `${top()}<main class="mid" style="max-width:${wide ? "64%" : "100%"}">${big}${hl(s.layout === "stat" ? 84 : 132, `--em:${p.accent2}`)}${sub}${card}${s.layout === "end" ? `<div style="margin-top:${U(50)}">${cta(p.accent2, p.ink)}</div>` : ""}</main><footer class="bot">${handle}${s.layout !== "end" ? cta(p.accent2, p.ink) : ""}</footer>`;
    } else if (s.layout === "slide") {
      bg = (s.index ?? 0) % 2 ? p.soft : p.paper;
      back = `<div class="layer" style="inset:0;opacity:.7">${orbs(k, "s" + (s.index ?? 0), { w: 1080, h: 1350 })}</div>`;
      html = `${top(undefined, counter)}<main class="mid" style="max-width:${wide ? "70%" : "88%"}"><div style="width:${U(120)};height:${U(150)};border-radius:999px 999px ${U(18)} ${U(18)};background:${p.accent};color:${p.paper};display:grid;place-items:center;font-family:var(--display);font-size:${U(84)};margin-bottom:${U(44)}">${s.index ?? 1}</div>${hl(104)}${s.body ? `<p class="sub">${rich(s.body)}</p>` : sub}</main><footer class="bot">${handle}<span style="font-size:${U(26)};font-weight:600;color:${p.accent}">Swipe →</span></footer>`;
    } else { // quote
      bg = p.accent2; fg = p.ink;
      back = `<div class="layer" style="width:${U(800)};height:${U(800)};inset-inline-end:${U(-260)};top:${U(-260)};opacity:.6">${ripples(p.accent, { size: 800, rings: 12 })}</div>`;
      html = `${top()}<main class="mid"><div style="color:${p.pop};font-size:${U(40)};letter-spacing:${U(8)};margin-bottom:${U(34)}">★★★★★</div>${hl(100, "font-style:italic")}<p class="sub" style="font-size:${U(28)};font-weight:700">— ${esc(s.author ?? "")}</p></main><footer class="bot">${handle}${cta(p.ink, p.paper)}</footer>`;
    }
  }

  // ------------------------------------------------------------------ REAL ESTATE
  else if (ind === "real_estate") {
    const dark = ["poster", "cover", "offer", "end", "stat"].includes(s.layout);
    bg = dark ? p.ink : p.paper; fg = dark ? p.paper : p.ink;
    const line = dark ? p.accent : mix(p.accent, p.ink, 0.2);
    css += `.label{color:${p.accent};font-size:${U(19)};letter-spacing:.32em}.hl{font-weight:400;line-height:1.02}.hl em{color:${p.accent}}
.frame{position:absolute;inset:${U(36)};border:1px solid ${line};opacity:.65;z-index:3;pointer-events:none}
.mark{position:absolute;width:${U(24)};height:${U(24)};z-index:4}.mark:before,.mark:after{content:"";position:absolute;background:${line}}.mark:before{left:50%;top:0;bottom:0;width:1px}.mark:after{top:50%;left:0;right:0;height:1px}
.specs{display:flex;margin-top:${U(40)};border-top:1px solid ${line};border-bottom:1px solid ${line}}.specs span{flex:1;padding:${U(20)} 0;font-size:${U(26)};letter-spacing:.06em;text-align:center}.specs span+span{border-inline-start:1px solid ${line}}
.cv{padding:${U(96)}}.cv.wide{padding:${U(80)} ${U(96)}}.brand{font-weight:600}`;
    frame = `<div class="frame"></div><div class="mark" style="left:${U(24)};top:${U(24)}"></div><div class="mark" style="right:${U(24)};top:${U(24)}"></div><div class="mark" style="left:${U(24)};bottom:${U(24)}"></div><div class="mark" style="right:${U(24)};bottom:${U(24)}"></div>`;
    const coords = `<span class="label" style="color:${line};opacity:.9">51°30′N · 0°7′W</span>`;
    if (s.layout === "poster" || s.layout === "cover" || s.layout === "end") {
      back = `<div class="layer" style="width:${U(wide ? 380 : tall ? 640 : 400)};height:${U(wide ? 500 : tall ? 830 : 520)};inset-inline-end:${U(wide ? 70 : tall ? 220 : 70)};bottom:${U(wide ? 50 : tall ? 200 : 64)};opacity:.95">${facade(k, s.headline, { w: 620, h: 800, color: p.accent, fill: mix(p.ink, p.pop, 0.25) })}</div>`;
      html = `${top(undefined, s.eyebrow ? `<span class="label">${esc(s.eyebrow)}</span>` : coords)}<main class="mid" style="max-width:${wide ? "60%" : tall ? "92%" : "56%"};justify-content:${tall ? "flex-start" : "center"};padding-top:${U(tall ? 160 : 0)};padding-bottom:${U(tall ? 900 : 0)}">${hl(s.layout === "end" ? 112 : 134)}${sub}</main><footer class="bot">${cta(p.accent, p.ink)}${handle}</footer>`;
    } else if (s.layout === "feature") {
      back = `<div class="layer" style="width:${U(wide ? 520 : tall ? 860 : 620)};inset-inline-end:${U(wide ? 90 : tall ? 110 : 96)};top:${U(wide ? 130 : tall ? 330 : 165)};opacity:.95">${floorPlan(k, s.headline, { w: 860, h: 560, color: line })}</div>`;
      css += `.L-feature .mid{justify-content:flex-end}`;
      html = `${top(undefined, s.eyebrow ? `<span class="label">${esc(s.eyebrow)}</span>` : coords)}<main class="mid" style="max-width:${wide ? "46%" : "100%"};flex:none;margin-top:auto;padding-top:${U(24)}">${hl(wide ? 84 : 92)}${s.specs?.length ? `<div class="specs">${s.specs.map((x) => `<span>${esc(x)}</span>`).join("")}</div>` : sub}${s.price ? `<div style="display:flex;align-items:baseline;justify-content:space-between;margin-top:${U(34)}"><span class="label">${esc(s.sub ? plain(s.sub) : "Guide price")}</span><span style="font-family:var(--display);font-size:${U(72)}">${esc(s.price)}</span></div>` : ""}</main><footer class="bot">${cta(p.ink, p.paper)}${handle}</footer>`;
    } else if (s.layout === "offer" || s.layout === "stat") {
      back = `<div class="layer" style="width:${U(760)};inset-inline-end:${U(-160)};top:${U(-90)};opacity:.16">${floorPlan(k, "o", { w: 760, h: 520, color: p.accent })}</div>`;
      html = `${top(undefined, s.eyebrow ? `<span class="label">${esc(s.eyebrow)}</span>` : coords)}<main class="mid" style="max-width:${wide ? "70%" : "100%"}">${s.big ? `<div style="font-family:var(--display);font-size:${U(wide ? 220 : 300)};line-height:.9;color:${p.accent};font-style:italic;letter-spacing:-.03em;margin-bottom:${U(24)}">${esc(s.big)}</div>` : ""}${hl(s.big ? 84 : 120)}${sub}${s.code ? `<div style="margin-top:${U(40)};display:inline-flex;align-self:flex-start;border:1px solid ${p.accent};padding:${U(18)} ${U(30)};gap:${U(24)};font-size:${U(26)};letter-spacing:.24em"><span style="opacity:.6">REF</span><b style="color:${p.accent}">${esc(s.code)}</b></div>` : ""}</main><footer class="bot">${handle}${cta(p.accent, p.ink)}</footer>`;
    } else if (s.layout === "slide") {
      back = "";
      html = `${top(undefined, counter)}<main class="mid" style="max-width:${wide ? "70%" : "86%"}"><div style="font-family:var(--display);font-style:italic;font-size:${U(150)};color:${p.accent};line-height:1;margin-bottom:${U(30)}">${["I", "II", "III", "IV", "V", "VI", "VII", "VIII"][(s.index ?? 1) - 1] ?? s.index}</div>${hl(96)}${s.body ? `<p class="sub">${rich(s.body)}</p>` : sub}</main><footer class="bot">${handle}<span class="label">Continue →</span></footer>`;
    } else { // quote
      const mono = b.name.split(/[\s&]+/).filter(Boolean).map((x) => x[0]).slice(0, 2).join("&");
      back = `<div class="layer" style="inset-inline-end:${U(110)};top:${U(110)};font-family:var(--display);font-style:italic;font-size:${U(300)};line-height:1;color:${p.accent};opacity:.16;letter-spacing:-.02em">${esc(mono)}</div>`;
      html = `${top()}<main class="mid" style="max-width:${wide ? "80%" : "100%"}">${hl(88, "font-style:italic;line-height:1.12")}<div style="margin-top:${U(48)};display:flex;align-items:center;gap:${U(24)}"><span style="width:${U(80)};height:1px;background:${p.accent}"></span><span class="label">${esc(s.author ?? "")}</span></div></main><footer class="bot">${handle}${cta(p.ink, p.paper)}</footer>`;
    }
  }

  // ------------------------------------------------------------------ RETAIL
  else {
    css += `.hl{text-transform:none}.brand{font-size:${U(36)};letter-spacing:-.03em}
.box{border:${U(5)} solid ${p.ink};border-radius:${U(28)};box-shadow:${U(14)} ${U(14)} 0 ${p.ink}}
.ticker{position:absolute;inset-inline:0;bottom:0;height:${U(96)};background:${p.ink};color:${p.pop};display:flex;align-items:center;white-space:nowrap;overflow:hidden;z-index:6;font-family:var(--display);font-weight:800;font-size:${U(44)};letter-spacing:-.01em}
.ticker span{padding:0 ${U(26)}}.has-ticker{padding-bottom:${U(150)}}
.label{background:${p.ink};color:${p.paper};padding:${U(12)} ${U(20)};border-radius:${U(12)};font-size:${U(20)}}`;
    const tickerText = esc(plain(s.eyebrow || s.cta || b.name).toUpperCase());
    const ticker = `<div class="ticker">${Array.from({ length: 8 }, () => `<span>${tickerText}</span><span>✺</span>`).join("")}</div>`;
    if (s.layout === "poster" || s.layout === "cover" || s.layout === "end") {
      bg = s.layout === "end" ? p.accent2 : p.accent; fg = onColor(bg, k);
      back = `<div class="layer" style="width:${U(wide ? 520 : 760)};height:${U(wide ? 520 : 760)};inset-inline-end:${U(-180)};top:${U(wide ? -120 : tall ? 250 : -160)}">${blob(s.headline, s.layout === "end" ? p.accent : p.accent2, { size: 760 })}</div>
${s.layout === "end" ? "" : `<div class="layer" style="inset-inline-end:${U(wide ? 80 : 70)};${wide ? `top:${U(120)}` : tall ? `top:${U(380)}` : `bottom:${U(150)}`};transform:rotate(12deg)">${burst(s.big || "NEW", k, { size: Math.round(250 * u), sub: s.big ? "off" : "drop" })}</div>`}
<div class="layer" style="width:${U(300)};inset-inline-start:${U(76)};top:${U(wide ? 470 : tall ? 1500 : 860)};opacity:${wide ? 0 : 1}">${squiggle(p.pop, { w: 300, stroke: 12 })}</div>`;
      html = `${top(undefined, s.eyebrow ? `<span class="label">${esc(s.eyebrow)}</span>` : counter)}<main class="mid has-ticker" style="max-width:${wide ? "66%" : "80%"};justify-content:${tall ? "flex-end" : "center"};padding-bottom:${U(tall ? 400 : wide ? 110 : 150)}">${hl(s.layout === "end" ? 150 : 176, `--em:${p.pop}`)}${s.sub ? `<p class="sub" style="max-width:${wide ? "100%" : "68%"}">${rich(s.sub)}</p>` : ""}${s.layout === "end" ? `<div style="margin-top:${U(40)}">${cta(p.pop, p.ink)}</div>` : ""}</main>${ticker}`;
    } else if (s.layout === "offer") {
      bg = p.pop; fg = p.ink;
      back = `<div class="layer" style="inset:0;background:repeating-conic-gradient(${p.ink} 0 25%, transparent 0 50%) 0 0/${U(60)} ${U(60)};opacity:.06"></div>
<div class="layer" style="inset-inline-end:${U(wide ? 70 : 70)};top:${U(wide ? 80 : tall ? 260 : 60)};transform:rotate(-10deg)">${burst(s.big || "SALE", k, { size: Math.round((wide ? 330 : 300) * u), fill: p.accent, color: p.ink, sub: "off", points: 22 })}</div>`;
      html = `${top()}<main class="mid has-ticker" style="max-width:${wide ? "60%" : "100%"};justify-content:${tall ? "center" : "flex-end"};padding-bottom:${U(150)};padding-top:${U(wide ? 0 : 300)}">${hl(170, `--em:${p.accent2}`)}${sub}${s.code ? `<div class="box" style="margin-top:${U(40)};background:${p.paper};padding:${U(24)} ${U(36)};align-self:flex-start;display:flex;gap:${U(24)};align-items:center"><span style="font-weight:700;font-size:${U(26)}">CODE</span><b style="font-family:var(--display);font-size:${U(56)};letter-spacing:.02em;color:${p.accent2}">${esc(s.code)}</b></div>` : ""}</main>${ticker}`;
    } else if (s.layout === "feature" || s.layout === "slide") {
      bg = s.layout === "slide" ? [p.paper, p.accent2, p.pop, p.accent][(s.index ?? 0) % 4] : p.paper; fg = onColor(bg, k);
      const cardBg = s.layout === "slide" ? p.paper : p.accent2, cardFg = onColor(cardBg, k);
      back = s.layout === "slide"
        ? `<div class="layer" style="inset-inline-start:${U(wide ? 80 : 60)};top:${U(wide ? 140 : 120)};font-family:var(--display);font-weight:800;font-size:${U(wide ? 300 : 400)};line-height:1;letter-spacing:-.06em;color:transparent;-webkit-text-stroke:${U(5)} ${onColor(bg, k)};opacity:.9">${String(s.index ?? 1).padStart(2, "0")}</div><div class="layer" style="width:${U(260)};inset-inline-end:${U(76)};top:${U(wide ? 150 : 210)}">${squiggle(onColor(bg, k), { w: 260, stroke: 10 })}</div>`
        : `<div class="layer" style="width:${U(wide ? 480 : 700)};height:${U(wide ? 480 : 700)};inset-inline-end:${U(wide ? 80 : -120)};top:${U(wide ? 70 : tall ? 220 : -120)}">${blob(s.headline, p.pop, { size: 700 })}</div>`;
      html = `${top(undefined, s.layout === "slide" ? `<span class="label">${String(s.index ?? 1).padStart(2, "0")} / ${String(s.total ?? 1).padStart(2, "0")}</span>` : s.eyebrow ? `<span class="label">${esc(s.eyebrow)}</span>` : "")}<main class="mid" style="max-width:${wide ? "56%" : "100%"};justify-content:flex-end"><div class="box" style="background:${cardBg};color:${cardFg};padding:${U(54)};display:flex;flex-direction:column;max-height:100%">${hl(s.layout === "slide" ? 104 : 118, `--em:${s.layout === "slide" ? p.accent : p.pop}`)}${s.body ? `<p class="sub" style="font-size:${U(32)}">${rich(s.body)}</p>` : sub}${s.price ? `<div style="display:flex;justify-content:space-between;align-items:center;margin-top:${U(34)}"><span style="font-family:var(--display);font-weight:800;font-size:${U(72)}">${esc(s.price)}</span>${cta(p.pop, p.ink)}</div>` : ""}</div></main>${!s.price ? `<footer class="bot" style="margin-top:${U(34)}">${handle}${s.layout === "slide" ? `<span style="font-weight:800;font-size:${U(28)}">SWIPE →</span>` : cta(p.ink, p.paper)}</footer>` : ""}`;
    } else if (s.layout === "quote") {
      bg = p.accent2; fg = p.paper;
      back = `<div class="layer" style="inset-inline-end:${U(70)};top:${U(70)};transform:rotate(10deg)">${burst("5★", k, { size: Math.round(220 * u), sub: "review" })}</div>`;
      html = `${top()}<main class="mid has-ticker" style="padding-bottom:${U(130)}"><div style="font-family:var(--display);font-weight:800;font-size:${U(300)};line-height:.7;color:${p.pop};height:${U(150)}">“</div>${hl(104, `--em:${p.pop}`)}<p class="sub" style="font-weight:800">— ${esc(s.author ?? "")}</p></main>${ticker}`;
    } else { // stat
      bg = p.ink; fg = p.paper;
      back = `<div class="layer" style="width:${U(600)};height:${U(600)};inset-inline-end:${U(-160)};bottom:${U(-160)}">${blob("stat", p.accent, { size: 600 })}</div>`;
      html = `${top()}<main class="mid"><div style="font-family:var(--display);font-weight:800;font-size:${U(wide ? 250 : 340)};line-height:.85;letter-spacing:-.06em;color:${p.pop}">${esc(s.big ?? "")}</div>${hl(84, `margin-top:${U(26)};--em:${p.accent}`)}${sub}</main><footer class="bot">${handle}${cta(p.pop, p.ink)}</footer>`;
    }
  }
  return { bg, fg, back, frame, html, css };
}
