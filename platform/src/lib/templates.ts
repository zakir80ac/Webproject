/**
 * Website generator: turns a client's editable content (the mini CMS) into a static site.
 * One layout, four industry presets. Output is plain HTML/CSS: fast, secure, cheap to host on Caddy.
 */
import { dir } from "@/i18n";

export type Industry = "restaurant" | "clinic" | "real_estate" | "retail";

export type SiteContent = {
  businessName: string;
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

type Preset = {
  color: string;
  font: string;
  itemsHeading: Record<string, string>;
  cta: Record<string, string>;
  sample: (name: string) => Omit<SiteContent, "businessName" | "color" | "email">;
};

const L = (en: string, de: string, fr: string, es: string, ar: string) => ({ en, de, fr, es, ar });

export const PRESETS: Record<Industry, Preset> = {
  restaurant: {
    color: "#b5482b",
    font: "Georgia, 'Times New Roman', serif",
    itemsHeading: L("Our menu", "Unsere Speisekarte", "Notre carte", "Nuestro menú", "قائمة الطعام"),
    cta: L("Book a table", "Tisch reservieren", "Réserver une table", "Reservar mesa", "احجز طاولة"),
    sample: () => ({
      tagline: "Fresh, seasonal food made with care",
      about: "A neighbourhood kitchen serving honest food from local suppliers. Come for lunch, stay for dessert.",
      phone: "+00 000 000 000", address: "Main Street 1", hours: "Tue–Sun 12:00–22:00",
      offerTitle: "Lunch offer", offerText: "Two courses and a drink, Tuesday to Friday.", offerCode: "LUNCH",
      items: "Soup of the day | Ask your server | 6.50\nGrilled chicken | Herb potatoes, salad | 16.00\nChocolate cake | With vanilla cream | 7.00",
    }),
  },
  clinic: {
    color: "#1b64be",
    font: "system-ui, 'Segoe UI', sans-serif",
    itemsHeading: L("Treatments", "Behandlungen", "Soins", "Tratamientos", "خدماتنا العلاجية"),
    cta: L("Book an appointment", "Termin buchen", "Prendre rendez-vous", "Pedir cita", "احجز موعدًا"),
    sample: () => ({
      tagline: "Caring, modern treatment close to home",
      about: "Our experienced team takes time to listen and explain every step of your treatment.",
      phone: "+00 000 000 000", address: "Health Avenue 5", hours: "Mon–Fri 08:00–18:00",
      offerTitle: "New patient check-up", offerText: "A full check-up for new patients this month.", offerCode: "WELCOME",
      items: "Check-up | Full examination and advice | \nCleaning | Professional hygiene treatment | \nConsultation | Personal treatment plan | ",
    }),
  },
  real_estate: {
    color: "#0b5d63",
    font: "system-ui, 'Segoe UI', sans-serif",
    itemsHeading: L("Featured properties", "Ausgewählte Immobilien", "Biens à la une", "Propiedades destacadas", "عقارات مميزة"),
    cta: L("Book a viewing", "Besichtigung vereinbaren", "Planifier une visite", "Concertar visita", "احجز معاينة"),
    sample: () => ({
      tagline: "Find the home that fits your life",
      about: "Local experts helping you buy, sell and rent with confidence.",
      phone: "+00 000 000 000", address: "Market Square 12", hours: "Mon–Sat 09:00–18:00",
      offerTitle: "Free valuation", offerText: "Find out what your home is worth, at no cost.", offerCode: "VALUE",
      items: "City apartment | 2 bedrooms, balcony, 78 m² | 320000\nFamily house | 4 bedrooms, garden, 160 m² | 640000\nStudio | Furnished, central, 34 m² | 950 / month",
    }),
  },
  retail: {
    color: "#6a4ce2",
    font: "system-ui, 'Segoe UI', sans-serif",
    itemsHeading: L("Products and services", "Produkte und Leistungen", "Produits et services", "Productos y servicios", "المنتجات والخدمات"),
    cta: L("Visit us", "Besuchen Sie uns", "Venez nous voir", "Visítanos", "زورونا"),
    sample: () => ({
      tagline: "Quality you can see, service you can trust",
      about: "A local shop with a personal touch. Ask us anything, we are happy to help.",
      phone: "+00 000 000 000", address: "High Street 20", hours: "Mon–Sat 10:00–19:00",
      offerTitle: "Winter sale", offerText: "20% off selected items this week.", offerCode: "WINTER20",
      items: "Gift cards | Any amount | \nPersonal advice | Book a free session | \nSame-day pickup | Order online, collect today | ",
    }),
  },
};

export function defaultContent(industry: Industry, businessName: string, email = ""): SiteContent {
  const p = PRESETS[industry];
  return { businessName, email, color: p.color, ...p.sample(businessName) };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const pick = (m: Record<string, string>, locale: string) => m[locale.split("-")[0]] ?? m.en;
const safeColor = (c: string) => (/^#[0-9a-f]{6}$/i.test(c) ? c : "#0b5d63");

export function parseItems(items: string) {
  return items.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((p) => p[0]).map(([name, desc = "", price = ""]) => ({ name, desc, price }));
}

/** Render a full static site. Returns a map of file path → file contents. */
export function renderSite(industry: Industry, c: SiteContent, locale: string): Record<string, string> {
  const p = PRESETS[industry];
  const color = safeColor(c.color);
  const items = parseItems(c.items);
  const tel = c.phone.replace(/[^+0-9]/g, "");
  const html = `<!DOCTYPE html>
<html lang="${esc(locale)}" dir="${dir(locale)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.businessName)} – ${esc(c.tagline)}</title>
<meta name="description" content="${esc(c.about.slice(0, 160))}">
<link rel="stylesheet" href="/style.css">
<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": industry === "restaurant" ? "Restaurant" : industry === "clinic" ? "MedicalClinic" : industry === "real_estate" ? "RealEstateAgent" : "LocalBusiness",
    name: c.businessName, telephone: c.phone, email: c.email || undefined, address: c.address, openingHours: c.hours,
  }).replace(/</g, "\\u003c")}</script>
</head>
<body>
<header><div class="wrap nav"><strong>${esc(c.businessName)}</strong>${tel ? `<a class="btn" href="tel:${esc(tel)}">${esc(pick(p.cta, locale))}</a>` : ""}</div></header>
<section class="hero"><div class="wrap"><h1>${esc(c.tagline)}</h1><p>${esc(c.about)}</p>${tel ? `<a class="btn light" href="tel:${esc(tel)}">${esc(c.phone)}</a>` : ""}</div></section>
${c.offerTitle ? `<section class="offer"><div class="wrap"><h2>${esc(c.offerTitle)}</h2><p>${esc(c.offerText)}</p>${c.offerCode ? `<p class="code">${esc(c.offerCode)}</p>` : ""}</div></section>` : ""}
${items.length ? `<section><div class="wrap"><h2>${esc(pick(p.itemsHeading, locale))}</h2><div class="items">${items.map((i) => `<article><h3>${esc(i.name)}</h3>${i.desc ? `<p>${esc(i.desc)}</p>` : ""}${i.price ? `<p class="price">${esc(i.price)}</p>` : ""}</article>`).join("")}</div></div></section>` : ""}
<footer><div class="wrap foot"><div><strong>${esc(c.businessName)}</strong><p>${esc(c.address)}</p></div><div><p>${esc(c.hours)}</p><p>${esc(c.phone)}${c.email ? ` · <a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ""}</p></div></div></footer>
</body>
</html>`;
  const css = `:root{--c:${color};color-scheme:light}
*{box-sizing:border-box}body{margin:0;font:17px/1.6 ${p.font};color:#1a1a1a;background:#fff}
.wrap{max-width:1100px;margin:0 auto;padding:0 20px}
header{border-bottom:1px solid #eee}.nav{display:flex;justify-content:space-between;align-items:center;min-height:64px;gap:12px}
.hero{background:var(--c);color:#fff;padding:clamp(56px,10vw,120px) 0}.hero h1{font-size:clamp(34px,6vw,60px);line-height:1.05;margin:0 0 16px;max-width:16ch}.hero p{max-width:60ch;font-size:19px;opacity:.95}
.btn{display:inline-block;background:var(--c);color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:600}.btn.light{background:#fff;color:var(--c);margin-top:20px}
section{padding:56px 0}h2{font-size:clamp(26px,3.4vw,36px);margin:0 0 20px}
.offer{background:color-mix(in srgb,var(--c) 10%,#fff)}.code{display:inline-block;border:2px dashed var(--c);padding:6px 14px;border-radius:8px;font-weight:700;letter-spacing:.05em}
.items{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
article{border:1px solid #eee;border-radius:14px;padding:20px}article h3{margin:0 0 6px}article p{margin:0;color:#555}.price{color:var(--c)!important;font-weight:700;margin-top:10px!important}
footer{background:#111;color:#ddd;padding:40px 0}footer a{color:#fff}.foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:20px}footer p{margin:4px 0}
`;
  return { "index.html": html, "style.css": css };
}
