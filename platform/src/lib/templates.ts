/**
 * Website generator: turns a client's editable content (the mini CMS) into a designed static site.
 * Four art-directed designs (one per industry) built on the same brand kits as the social content,
 * so a client's website, posts and reels share one visual identity.
 * Output: index.html, style.css and self-hosted fonts. Plain static files: fast, secure, cheap on Caddy.
 */
import { dir } from "@/i18n";
import { brandKit, esc, fontFaceCss, fontFiles, mix, onColor, rich, stacks, type BrandKit, type Industry } from "@/design/brand";
import { blob, burst, facade, floorPlan, gingham, grain, heroArt, oliveBranch, orbs, ripples, squiggle, stamp, sunPlate } from "@/design/art";

export type { Industry };

export type SiteContent = {
  businessName: string;
  /** Use *word* to emphasise a word in the accent colour. */
  tagline: string;
  about: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  offerTitle: string;
  offerText: string;
  offerCode: string;
  /** One item per line: name | description | price */
  items: string;
  color: string;
};

const L = (en: string, de: string, fr: string, es: string, ar: string) => ({ en, de, fr, es, ar });
const T = {
  about: L("Our story", "Unsere Geschichte", "Notre histoire", "Nuestra historia", "قصتنا"),
  visit: L("Visit us", "Besuchen Sie uns", "Nous rendre visite", "Visítanos", "زورونا"),
  hours: L("Opening hours", "Öffnungszeiten", "Horaires", "Horario", "ساعات العمل"),
  address: L("Address", "Adresse", "Adresse", "Dirección", "العنوان"),
  contact: L("Contact", "Kontakt", "Contact", "Contacto", "اتصل بنا"),
  code: L("Code", "Code", "Code", "Código", "الرمز"),
  call: L("Call us", "Anrufen", "Appelez-nous", "Llámanos", "اتصل بنا"),
  offer: L("This month", "Diesen Monat", "Ce mois-ci", "Este mes", "هذا الشهر"),
};

type Preset = {
  color: string;
  itemsHeading: Record<string, string>;
  cta: Record<string, string>;
  sample: (name: string) => Omit<SiteContent, "businessName" | "color" | "email">;
};

export const PRESETS: Record<Industry, Preset> = {
  restaurant: {
    color: "#c8442b",
    itemsHeading: L("The menu", "Die Speisekarte", "La carte", "La carta", "قائمة الطعام"),
    cta: L("Book a table", "Tisch reservieren", "Réserver une table", "Reservar mesa", "احجز طاولة"),
    sample: () => ({
      tagline: "Pasta rolled at *dawn.* Gone by nine.",
      about: "A neighbourhood osteria where the pasta is rolled by hand every morning and the wine list fits on one page. We cook what the market gives us, slowly, and serve it to the people who live around the corner.",
      phone: "+00 000 000 000", address: "Via del Corso 14", hours: "Tue–Sun 12:00–15:00 · 18:00–23:00",
      offerTitle: "Aperitivo hour: two *spritz* for one", offerText: "Monday to Thursday, 17:00–19:00 on the terrace. Olives and warm focaccia on the house.", offerCode: "APERITIVO",
      items: "Burrata, blood orange | Pistachio, basil oil, sea salt | 12\nCacio e pepe | Tonnarelli, aged Pecorino Romano, cracked pepper | 16\nTagliatelle al ragù | Hand-cut, eight-hour beef and pork ragù | 18\nTiramisù | Mascarpone, espresso, cocoa, made each morning | 8",
    }),
  },
  clinic: {
    color: "#2b8a7e",
    itemsHeading: L("Treatments", "Behandlungen", "Soins", "Tratamientos", "خدماتنا العلاجية"),
    cta: L("Book an appointment", "Termin buchen", "Prendre rendez-vous", "Pedir cita", "احجز موعدًا"),
    sample: () => ({
      tagline: "Care that feels like a *deep breath.*",
      about: "Calm rooms, unhurried appointments and a team that explains every step before it happens. We take the time to listen, so you leave understanding your treatment, not just having had it.",
      phone: "+00 000 000 000", address: "Health Avenue 5", hours: "Mon–Fri 08:00–18:00 · Sat 09:00–13:00",
      offerTitle: "New patients: *check-up and clean*", offerText: "Full examination, digital X-rays and a hygiene clean in one 60-minute visit.", offerCode: "WELCOME",
      items: "Check-up | Full examination, X-rays and a clear plan | 79\nHygiene clean | Gentle scale and polish by our hygienists | 65\nInvisible aligners | Free 3D scan to preview your new smile | Free scan\nWhitening | Custom trays, visible results in two weeks | 290",
    }),
  },
  real_estate: {
    color: "#a8834f",
    itemsHeading: L("Selected homes", "Ausgewählte Immobilien", "Biens sélectionnés", "Viviendas seleccionadas", "عقارات مختارة"),
    cta: L("Book a viewing", "Besichtigung vereinbaren", "Planifier une visite", "Concertar visita", "احجز معاينة"),
    sample: () => ({
      tagline: "Some homes are listed. *Yours* will be introduced.",
      about: "An independent agency for considered homes. We photograph, write and price every property as if it were our own, and we only take on as many as we can sell well.",
      phone: "+00 000 000 000", address: "Market Square 12", hours: "Mon–Sat 09:00–18:00",
      offerTitle: "What is your home *really* worth?", offerText: "A written valuation from a local partner within 48 hours. No obligation.", offerCode: "VALUATION",
      items: "The Linden Residence | 3 bed, 2 bath, 148 m², garden | €1,250,000\nCanal House | 4 bed, 3 bath, 210 m², roof terrace | €1,890,000\nAtelier Loft | 1 bed, 1 bath, 92 m², north light | €640,000",
    }),
  },
  retail: {
    color: "#ff5a36",
    itemsHeading: L("Just landed", "Neu eingetroffen", "Nouveautés", "Novedades", "وصل حديثًا"),
    cta: L("Shop now", "Jetzt shoppen", "Acheter", "Comprar", "تسوق الآن"),
    sample: () => ({
      tagline: "Make your home *ridiculously* cosy.",
      about: "A small shop full of things made by people we know: stoneware thrown down the road, wool from a mill two valleys over, candles poured in batches of forty. Come in, touch everything, stay for a coffee.",
      phone: "+00 000 000 000", address: "High Street 20", hours: "Mon–Sat 10:00–19:00 · Sun 12:00–17:00",
      offerTitle: "The Winter Edit: *30% off*", offerText: "Throws, mugs and candles. This weekend, in store and online.", offerCode: "COSY30",
      items: "Speckle mug | Hand-thrown stoneware, 350 ml | €24\nMerino throw | Oat colour, 130 × 180 cm | €49\nCabin candle | Cedar and smoke, 50 hours | €18\nLinen apron | Washed linen, two pockets | €36",
    }),
  },
};

export function defaultContent(industry: Industry, businessName: string, email = ""): SiteContent {
  const p = PRESETS[industry];
  return { businessName, email, color: p.color, ...p.sample(businessName) };
}

const pick = (m: Record<string, string>, locale: string) => m[locale.split("-")[0]] ?? m.en;

export function parseItems(items: string) {
  return items.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((p) => p[0]).map(([name, desc = "", price = ""]) => ({ name, desc, price }));
}

/** A price like "16" becomes "16" (shown as is); currency symbols are the client's choice. */
const price = (p: string) => esc(p);

const ICONS: Record<Industry, string> = {
  restaurant: "Restaurant", clinic: "MedicalClinic", real_estate: "RealEstateAgent", retail: "Store",
};

/**
 * Render a full static site. Returns file path → contents.
 * fonts "files": fonts are separate files (published sites). "inline": embedded (single-file preview).
 */
export function renderSite(industry: Industry, c: SiteContent, locale: string, opts: { fonts?: "files" | "inline" } = {}): Record<string, string | Buffer> {
  const k = brandKit(industry, c.color);
  const rtl = dir(locale) === "rtl";
  const st = stacks(k, rtl);
  const p = k.palette;
  const items = parseItems(c.items);
  const tel = c.phone.replace(/[^+0-9]/g, "");
  const cta = pick(PRESETS[industry].cta, locale);
  const itemsHeading = pick(PRESETS[industry].itemsHeading, locale);
  const t = (key: keyof typeof T) => pick(T[key], locale);
  const name = esc(c.businessName);
  const ctaHref = tel ? `tel:${esc(tel)}` : c.email ? `mailto:${esc(c.email)}` : "#visit";
  const first = c.about.split(/(?<=[.!?])\s/)[0] ?? "";
  const ticker = (text: string) => `<div class="ticker" aria-hidden="true"><div>${Array.from({ length: 10 }, () => `<span>${esc(text)}</span><i>✺</i>`).join("")}</div></div>`;

  const nav = `<header class="nav"><div class="wrap navin"><a class="logo" href="#top">${name}</a><nav><a href="#items">${esc(itemsHeading)}</a><a href="#about">${esc(t("about"))}</a><a href="#visit">${esc(t("visit"))}</a></nav><a class="btn" href="${ctaHref}">${esc(cta)}</a></div></header>`;

  // ---- hero, per industry
  let hero = "";
  if (industry === "restaurant") {
    hero = `<section class="hero" id="top"><div class="wrap heroin"><div class="htext"><p class="eyebrow">${esc(c.hours.split("·")[0] ?? "")}</p><h1>${rich(c.tagline)}</h1><p class="lead">${esc(first)}</p><div class="acts"><a class="btn big" href="${ctaHref}">${esc(cta)} →</a><a class="link" href="#items">${esc(itemsHeading)}</a></div></div><div class="hart">${heroArt(k, c.businessName, "fatto a mano")}</div></div></section>
<div class="cloth" aria-hidden="true"></div>`;
  } else if (industry === "clinic") {
    hero = `<section class="hero" id="top"><div class="orbs" aria-hidden="true">${orbs(k, c.businessName, { w: 1400, h: 900 })}</div><div class="wrap heroin"><div class="htext"><p class="chip"><span></span>${esc(c.hours.split("·")[0] ?? "")}</p><h1>${rich(c.tagline)}</h1><p class="lead">${esc(first)}</p><div class="acts"><a class="btn big" href="${ctaHref}">${esc(cta)}</a><a class="link" href="#items">${esc(itemsHeading)} →</a></div></div><div class="hart">${heroArt(k, c.businessName)}</div></div></section>`;
  } else if (industry === "real_estate") {
    hero = `<section class="hero" id="top"><div class="frame" aria-hidden="true"></div><div class="wrap heroin"><div class="htext"><p class="eyebrow">${esc(c.address)}</p><h1>${rich(c.tagline)}</h1><p class="lead">${esc(first)}</p><div class="acts"><a class="btn big" href="${ctaHref}">${esc(cta)}</a><a class="link" href="#items">${esc(itemsHeading)} →</a></div></div><div class="hart">${heroArt(k, c.businessName)}</div></div><div class="wrap coords" aria-hidden="true"><span>N 51°30′</span><span>${name}</span><span>W 0°7′</span></div></section>`;
  } else {
    hero = `<section class="hero" id="top"><div class="wrap heroin"><div class="htext"><p class="tag">${esc(c.offerTitle ? c.offerTitle.replace(/\*/g, "") : itemsHeading)}</p><h1>${rich(c.tagline)}</h1><p class="lead">${esc(first)}</p><div class="acts"><a class="btn big" href="${ctaHref}">${esc(cta)} →</a><a class="btn ghost" href="#items">${esc(itemsHeading)}</a></div></div><div class="hart">${heroArt(k, c.businessName, c.offerTitle.match(/-?\d+%/)?.[0] ?? "NEW")}</div></div></section>${ticker(c.offerTitle ? c.offerTitle.replace(/\*/g, "") : c.businessName)}`;
  }

  // ---- offer
  const offer = c.offerTitle ? `<section class="offer" id="offer"><div class="wrap offin"><div><p class="eyebrow">${esc(t("offer"))}</p><h2>${rich(c.offerTitle)}</h2><p>${esc(c.offerText)}</p></div>${c.offerCode ? `<div class="ticket"><span>${esc(t("code"))}</span><b>${esc(c.offerCode)}</b></div>` : ""}</div>${industry === "restaurant" ? `<div class="offart" aria-hidden="true">${oliveBranch(k, "offer", { w: 520, leaf: p.paper, stem: p.paper, fruit: p.ink })}</div>` : industry === "retail" ? `<div class="offart" aria-hidden="true">${burst(c.offerTitle.match(/-?\d+%/)?.[0] ?? "SALE", k, { size: 220, fill: p.accent, sub: "off" })}</div>` : industry === "clinic" ? `<div class="offart" aria-hidden="true">${ripples(p.accent2, { size: 600, rings: 12 })}</div>` : ""}</section>` : "";

  // ---- items
  let list = "";
  if (industry === "restaurant") {
    list = `<ol class="menu">${items.map((i) => `<li><div class="mrow"><h3>${esc(i.name)}</h3><span class="lead-dots"></span>${i.price ? `<span class="pr">${price(i.price)}</span>` : ""}</div>${i.desc ? `<p>${esc(i.desc)}</p>` : ""}</li>`).join("")}</ol>`;
  } else if (industry === "clinic") {
    list = `<div class="cards">${items.map((i, n) => `<article class="card"><div class="archi" aria-hidden="true"><span>${n + 1}</span></div><h3>${esc(i.name)}</h3>${i.desc ? `<p>${esc(i.desc)}</p>` : ""}${i.price ? `<p class="pr">${price(i.price)}</p>` : ""}</article>`).join("")}</div>`;
  } else if (industry === "real_estate") {
    list = `<div class="props">${items.map((i, n) => `<article class="prop"><div class="plan" aria-hidden="true">${floorPlan(k, i.name + n, { w: 800, h: 540, color: p.accent })}<span class="no">No. ${String(n + 1).padStart(2, "0")}</span></div><h3>${esc(i.name)}</h3>${i.desc ? `<ul class="specs">${i.desc.split(",").map((x) => `<li>${esc(x.trim())}</li>`).join("")}</ul>` : ""}${i.price ? `<p class="pr">${price(i.price)}</p>` : ""}</article>`).join("")}</div>`;
  } else {
    const fills = [p.pop, p.accent2, p.accent, p.soft];
    list = `<div class="prods">${items.map((i, n) => `<article class="prod"><div class="pimg" style="background:${fills[n % 4]}" aria-hidden="true">${blob(i.name, fills[(n + 1) % 4], { size: 400 })}${i.price ? `<span class="ptag">${price(i.price)}</span>` : ""}</div><h3>${esc(i.name)}</h3>${i.desc ? `<p>${esc(i.desc)}</p>` : ""}</article>`).join("")}</div>`;
  }
  const itemsSec = items.length ? `<section class="items" id="items"><div class="wrap"><div class="shead"><p class="eyebrow">${name}</p><h2>${esc(itemsHeading)}</h2></div>${list}</div></section>` : "";

  // ---- about
  const aboutArt = industry === "restaurant" ? stamp(c.businessName, k, { size: 240, color: p.accent, id: "ab" })
    : industry === "clinic" ? ripples(p.accent, { size: 320, rings: 10 })
      : industry === "real_estate" ? facade(k, "about", { w: 300, h: 400, color: p.accent })
        : squiggle(p.accent, { w: 300, stroke: 14 });
  const about = `<section class="about" id="about"><div class="wrap aboutin"><div class="aart" aria-hidden="true">${aboutArt}</div><div><p class="eyebrow">${esc(t("about"))}</p><p class="big">${esc(c.about)}</p></div></div></section>`;

  // ---- visit
  const visit = `<section class="visit" id="visit"><div class="wrap visitin"><div><p class="eyebrow">${esc(t("visit"))}</p><h2>${esc(cta)}</h2>${tel ? `<a class="btn big inv" href="tel:${esc(tel)}">${esc(c.phone)}</a>` : ""}</div><dl><div><dt>${esc(t("address"))}</dt><dd>${esc(c.address)}</dd></div><div><dt>${esc(t("hours"))}</dt><dd>${esc(c.hours).replace(/ · /g, "<br>")}</dd></div><div><dt>${esc(t("contact"))}</dt><dd>${tel ? `<a href="tel:${esc(tel)}">${esc(c.phone)}</a><br>` : ""}${c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ""}</dd></div></dl></div></section>`;
  const footer = `<footer class="foot"><div class="wrap"><p class="mark">${name}</p><p class="small">© ${new Date().getFullYear()} ${name} · ${esc(c.address)}</p></div></footer>`;

  const ld = JSON.stringify({
    "@context": "https://schema.org", "@type": ICONS[industry], name: c.businessName, description: c.about.slice(0, 300),
    telephone: c.phone || undefined, email: c.email || undefined, address: c.address || undefined, openingHours: c.hours || undefined,
    ...(industry === "restaurant" && items.length ? { hasMenu: { "@type": "Menu", hasMenuItem: items.map((i) => ({ "@type": "MenuItem", name: i.name, description: i.desc || undefined })) } } : {}),
  }).replace(/</g, "\\u003c");

  const plainTagline = c.tagline.replace(/\*/g, "");
  const html = `<!DOCTYPE html>
<html lang="${esc(locale)}" dir="${dir(locale)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name} · ${esc(plainTagline)}</title>
<meta name="description" content="${esc(c.about.slice(0, 160))}">
<meta property="og:title" content="${name}">
<meta property="og:description" content="${esc(plainTagline)}">
<meta name="theme-color" content="${p.paper}">
<link rel="stylesheet" href="/style.css">
<script type="application/ld+json">${ld}</script>
</head>
<body class="ind-${industry}">
${nav}
<main>
${hero}
${offer}
${itemsSec}
${about}
${visit}
</main>
${footer}
</body>
</html>`;
  const css = siteCss(k, st, rtl, opts.fonts ?? "files");
  return { "index.html": html, "style.css": css, ...(opts.fonts === "inline" ? {} : fontFiles(k, rtl)) };
}

function siteCss(k: BrandKit, st: { display: string; body: string }, rtl: boolean, fonts: "files" | "inline") {
  const p = k.palette, ind = k.industry;
  const dark = ind === "real_estate";
  const heroBg = { restaurant: p.paper, clinic: p.paper, real_estate: p.ink, retail: p.accent }[ind];
  const heroFg = onColor(heroBg, k);
  const offerBg = { restaurant: p.accent, clinic: p.ink, real_estate: p.accent2, retail: p.pop }[ind];
  const offerFg = onColor(offerBg, k);
  const btnBg = { restaurant: p.ink, clinic: p.ink, real_estate: p.accent, retail: p.ink }[ind];
  const r = k.radius;
  return `${fontFaceCss(k, fonts, rtl)}
:root{--paper:${p.paper};--ink:${p.ink};--accent:${p.accent};--accent2:${p.accent2};--pop:${p.pop};--soft:${p.soft};--muted:${p.muted};--display:${st.display};--body:${st.body};color-scheme:light}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:var(--paper);color:var(--ink);font:400 clamp(16px,1.1vw,18px)/1.65 var(--body);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
body:after{content:"";position:fixed;inset:0;pointer-events:none;background-image:${grain(0.16)};opacity:${ind === "clinic" ? 0.25 : 0.45};mix-blend-mode:multiply;z-index:100}
a{color:inherit}img,svg{max-width:100%;display:block}svg{direction:ltr}
.wrap{width:min(1200px,100% - 2*clamp(20px,5vw,56px));margin-inline:auto}
h1,h2,h3,.logo,.mark,.big{font-family:var(--display);font-weight:${k.displayWeight};font-variation-settings:${k.displayVariation};letter-spacing:${k.displayTracking};margin:0}
h1 em,h2 em{font-style:${ind === "retail" ? "normal" : "italic"};color:var(--em,var(--accent))}
.eyebrow,.chip,.tag{font:600 13px/1.2 var(--body);letter-spacing:${k.labelCase === "uppercase" ? ".22em" : ".02em"};text-transform:${k.labelCase};margin:0 0 22px;color:var(--accent)}
.btn{display:inline-flex;align-items:center;gap:10px;padding:13px 22px;border-radius:${r === "2px" ? "0" : "999px"};background:${btnBg};color:${onColor(btnBg, k)};font:700 15px/1 var(--body);text-decoration:none;white-space:nowrap;transition:transform .2s ease,box-shadow .2s ease;${k.labelCase === "uppercase" ? "letter-spacing:.08em;text-transform:uppercase;font-size:13px;" : ""}}
.btn:hover{transform:translateY(-2px);box-shadow:0 10px 24px -10px rgba(0,0,0,.4)}
.btn.big{padding:18px 30px;font-size:${k.labelCase === "uppercase" ? 14 : 17}px}
.link{font-weight:600;text-underline-offset:6px}
/* nav */
.nav{position:sticky;top:0;z-index:50;background:color-mix(in srgb,${heroBg} 86%,transparent);backdrop-filter:blur(14px);color:${heroFg};border-bottom:1px solid color-mix(in srgb,${heroFg} 12%,transparent)}
.navin{display:flex;align-items:center;gap:28px;min-height:76px}
.logo{font-size:${ind === "real_estate" ? "16px" : "26px"};text-decoration:none;${ind === "real_estate" ? "letter-spacing:.3em;text-transform:uppercase;font-weight:600;" : ""}${ind === "retail" ? "font-weight:800;" : ""}}
.nav nav{display:flex;gap:26px;margin-inline-start:auto;font-size:15px;font-weight:500}.nav nav a{text-decoration:none;opacity:.8}.nav nav a:hover{opacity:1}
${ind === "real_estate" ? ".nav .btn{background:transparent;color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}" : ""}
${ind === "retail" ? `.nav .btn{background:${p.ink};color:${p.pop}}` : ""}
/* hero */
.hero{position:relative;overflow:hidden;background:${heroBg};color:${heroFg};padding:clamp(56px,9vw,120px) 0 clamp(64px,9vw,128px)}
.heroin{position:relative;display:grid;grid-template-columns:1.25fr 1fr;gap:clamp(24px,5vw,72px);align-items:center}
.hero h1{font-size:clamp(46px,7.4vw,${ind === "retail" ? 124 : 112}px);line-height:${ind === "retail" ? 0.9 : 0.98};margin-bottom:28px}
.lead{font-size:clamp(18px,1.5vw,21px);max-width:34em;opacity:.85;margin:0 0 36px}
.acts{display:flex;flex-wrap:wrap;align-items:center;gap:22px}
.hart{position:relative;aspect-ratio:1;max-width:560px;width:100%;justify-self:end}
.art{position:absolute;inset:0}.art>svg,.art>div{position:absolute}
.art-rest>svg:first-child{inset:0;width:100%;height:100%}.art-rest .branch{width:110%;inset-inline-start:-6%;top:26%;transform:rotate(-14deg)}.art-rest .stamp{width:30%;height:auto;inset-inline-end:0;top:2%;transform:rotate(-12deg)}
.orbs,.orbs svg,svg.orbs{overflow:visible}.art-clinic .orbs{inset:-10%;width:120%;height:120%}.art-clinic .arch{border-radius:999px 999px 28px 28px}.art-clinic .a1{inset:8% 18% 0 18%;background:linear-gradient(180deg,${p.accent2},${mix(p.accent2, p.paper, 0.5)})}.art-clinic .a2{inset:40% 4% 10% 56%;border:2px solid ${p.accent}}.art-clinic>svg:last-child{width:70%;inset-inline-start:15%;top:22%}
.art-estate .facade{inset:0;width:100%;height:100%}
.art-retail>svg:first-child{inset:-6%;width:112%;height:112%}.art-retail .burst{width:46%;height:auto;inset-inline-end:-4%;top:-2%;transform:rotate(12deg)}.art-retail>svg:last-child{width:64%;inset-inline-start:-8%;bottom:-6%}
${ind === "restaurant" ? `.cloth{height:22px;background:${gingham(p.accent, 22)};background-color:${p.paper}}.hero .eyebrow{display:inline-block;border:1px solid var(--accent);border-radius:999px;padding:8px 16px}` : ""}
${ind === "clinic" ? `.hero .orbs{position:absolute;inset:-20% -10% auto auto;width:80%;opacity:.7}.chip{display:inline-flex;align-items:center;gap:10px;background:#fff;color:var(--ink);padding:10px 16px;border-radius:999px;box-shadow:0 6px 30px -12px rgba(15,43,51,.3)}.chip span{width:8px;height:8px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 4px ${p.accent2}}h1,h2{line-height:1.02}` : ""}
${ind === "real_estate" ? `.hero .frame{position:absolute;inset:24px;border:1px solid color-mix(in srgb,var(--accent) 60%,transparent);pointer-events:none}.coords{display:flex;justify-content:space-between;margin-top:56px;font:500 12px var(--body);letter-spacing:.3em;text-transform:uppercase;color:var(--accent)}.hero h1{font-weight:400}.hart{max-width:440px;aspect-ratio:3/4}` : ""}
${ind === "retail" ? `.tag{display:inline-block;background:${p.ink};color:${p.pop};padding:9px 14px;border-radius:10px}.hero h1 em{color:${p.pop}}.btn.ghost{background:transparent;color:${p.ink};box-shadow:inset 0 0 0 3px ${p.ink}}.hero .btn.big{box-shadow:6px 6px 0 ${p.ink};background:${p.pop};color:${p.ink}}
.ticker{background:${p.ink};color:${p.pop};overflow:hidden;white-space:nowrap;font:800 clamp(22px,2.4vw,34px)/1 var(--display);letter-spacing:-.01em;padding:22px 0}.ticker div{display:inline-flex;gap:28px;animation:tick 30s linear infinite}.ticker i{font-style:normal}@keyframes tick{to{transform:translateX(${rtl ? "" : "-"}50%)}}@media (prefers-reduced-motion:reduce){.ticker div{animation:none}}` : ""}
/* offer */
.offer{position:relative;overflow:hidden;background:${offerBg};color:${offerFg};padding:clamp(56px,7vw,96px) 0;--em:${offerBg === p.accent ? p.pop : offerBg === p.pop ? p.accent2 : p.pop}}
.offer .eyebrow{color:currentColor;opacity:.75}
.offin{position:relative;z-index:2;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:36px}
.offer h2{font-size:clamp(34px,4.6vw,64px);line-height:1;max-width:14em;margin-bottom:14px}.offer p{margin:0;max-width:36em;font-size:18px;opacity:.9}
.ticket{position:relative;display:flex;flex-direction:column;gap:6px;background:${p.paper};color:${p.ink};padding:22px 40px;border-radius:${ind === "real_estate" ? "0" : "18px"};${ind === "retail" ? `border:3px solid ${p.ink};box-shadow:8px 8px 0 ${p.ink};` : "box-shadow:0 20px 50px -20px rgba(0,0,0,.4);"}}
.ticket span{font:600 12px var(--body);letter-spacing:.2em;text-transform:uppercase;opacity:.6}.ticket b{font:800 30px/1 var(--body);letter-spacing:.12em}
${ind === "restaurant" || ind === "clinic" ? `.ticket:before,.ticket:after{content:"";position:absolute;width:26px;height:26px;border-radius:50%;background:${offerBg};top:50%;translate:0 -50%}.ticket:before{left:-13px}.ticket:after{right:-13px}` : ""}
.offart{position:absolute;inset-inline-end:-60px;bottom:-60px;width:420px;opacity:${ind === "real_estate" ? 0.25 : ind === "clinic" ? 0.5 : 0.9};pointer-events:none}
${ind === "retail" ? ".offart{width:200px;inset-inline-end:3%;top:-20px;bottom:auto;transform:rotate(10deg)}.offin{padding-inline-end:200px}" : ""}
/* sections */
section.items,section.about{padding:clamp(72px,9vw,140px) 0}
.shead{display:flex;flex-direction:column;margin-bottom:clamp(36px,5vw,64px)}
.items h2,.visit h2{font-size:clamp(40px,5.6vw,84px);line-height:1}
h3{font-size:clamp(22px,2vw,28px);line-height:1.15}
.pr{font-family:var(--display);color:var(--accent);font-size:22px;margin:0}
${ind === "restaurant" ? `.menu{list-style:none;margin:0 auto;padding:0;max-width:860px;columns:1}.menu li{padding:26px 0;border-bottom:1px solid color-mix(in srgb,var(--ink) 18%,transparent)}.mrow{display:flex;align-items:baseline;gap:14px}.lead-dots{flex:1;border-bottom:2px dotted color-mix(in srgb,var(--ink) 35%,transparent);transform:translateY(-6px)}.menu p{margin:6px 0 0;color:var(--muted);max-width:36em}.menu .pr{font-size:26px}.items .shead{align-items:center;text-align:center}.items{background:${p.paper}}` : ""}
${ind === "clinic" ? `.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px}.card{background:#fff;border-radius:28px;padding:32px;box-shadow:0 30px 60px -40px rgba(15,43,51,.35);transition:transform .25s ease}.card:hover{transform:translateY(-4px)}.archi{width:64px;height:80px;border-radius:999px 999px 14px 14px;background:${p.accent2};display:grid;place-items:center;margin-bottom:26px;font:400 34px var(--display);color:var(--accent)}.card p{margin:10px 0 0;color:var(--muted)}.card .pr{color:var(--accent);font:700 17px var(--body);margin-top:18px}.items{background:${p.soft}}` : ""}
${ind === "real_estate" ? `.props{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:clamp(24px,3vw,44px)}.prop{border-top:1px solid var(--ink);padding-top:20px}.plan{position:relative;background:${p.soft};padding:28px;margin-bottom:22px;aspect-ratio:4/3;display:grid;place-items:center}.plan .no{position:absolute;top:14px;inset-inline-end:16px;font:500 11px var(--body);letter-spacing:.25em;text-transform:uppercase;color:var(--accent)}.specs{list-style:none;display:flex;padding:0;margin:14px 0;border-block:1px solid color-mix(in srgb,var(--ink) 20%,transparent)}.specs li{flex:1;padding:10px 0;font-size:14px;text-align:center}.specs li+li{border-inline-start:1px solid color-mix(in srgb,var(--ink) 20%,transparent)}.prop .pr{font-size:28px;color:var(--ink)}` : ""}
${ind === "retail" ? `.prods{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:26px}.prod{background:#fff;border:3px solid ${p.ink};border-radius:22px;padding:14px 14px 22px;box-shadow:8px 8px 0 ${p.ink};transition:transform .2s ease,box-shadow .2s ease}.prod:hover{transform:translate(-3px,-3px);box-shadow:11px 11px 0 ${p.ink}}.pimg{position:relative;aspect-ratio:1;border-radius:14px;overflow:hidden;display:grid;place-items:center;margin-bottom:16px}.pimg svg{width:80%}.ptag{position:absolute;top:12px;inset-inline-end:12px;background:${p.ink};color:${p.pop};font:800 18px var(--display);padding:8px 12px;border-radius:10px}.prod h3{font-weight:800;padding:0 6px}.prod p{margin:6px 0 0;padding:0 6px;color:var(--muted);font-size:15px}.items h2{font-weight:800}` : ""}
.about{background:${dark ? p.paper : ind === "retail" ? p.paper : p.soft}}
.aboutin{display:grid;grid-template-columns:minmax(160px,300px) 1fr;gap:clamp(32px,6vw,96px);align-items:center}
.about .big{font-size:clamp(26px,3vw,44px);line-height:1.22;margin:0}
${ind === "clinic" ? ".about{background:var(--paper)}" : ""}
.visit{background:${p.ink};color:${p.paper};padding:clamp(72px,9vw,130px) 0}
.visitin{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:end}
.visit .eyebrow{color:${ind === "real_estate" ? p.accent : p.pop}}.visit h2{margin-bottom:34px}
.btn.inv{background:${ind === "real_estate" ? p.accent : p.paper};color:${p.ink}}
dl{margin:0;display:grid;gap:26px}dl div{border-top:1px solid color-mix(in srgb,${p.paper} 22%,transparent);padding-top:16px}dt{font:600 12px var(--body);letter-spacing:.2em;text-transform:uppercase;opacity:.6;margin-bottom:8px}dd{margin:0;font-size:19px}dd a{text-decoration:none}
.foot{background:${p.ink};color:${p.paper};padding:0 0 40px;overflow:hidden}
.mark{font-size:clamp(56px,12vw,190px);line-height:.9;opacity:.95;margin:0 0 20px;white-space:nowrap;${ind === "real_estate" ? "letter-spacing:.08em;text-transform:uppercase;font-size:clamp(36px,7vw,110px);" : ""}${ind === "retail" ? `font-weight:800;color:${p.pop};` : ""}}
.small{font-size:14px;opacity:.6;margin:0}
@media (max-width:860px){.heroin,.visitin,.aboutin{grid-template-columns:1fr}.hart{max-width:420px;justify-self:center;order:-1;width:80%}.nav nav{display:none}.navin{justify-content:space-between}.offin{padding-inline-end:0}.offart{display:none}.mark{white-space:normal;overflow-wrap:anywhere}.logo{font-size:min(22px,6vw)}${ind === "real_estate" ? ".hart{display:none}.logo{font-size:12px;letter-spacing:.2em}" : ""}.aart{max-width:200px}}
@media (max-width:480px){.nav .btn{padding:10px 14px;font-size:13px}.btn.big{width:100%;justify-content:center}}
${ind === "real_estate" ? ".about .big{letter-spacing:0;line-height:1.3}" : ""}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
`;
}
