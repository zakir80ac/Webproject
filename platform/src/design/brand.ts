/**
 * Brand kits: the design DNA every generated asset (website, post, carousel, reel) is built from.
 * Each industry has an art-directed default; a client's own colour replaces the accent.
 */
import { readFileSync } from "node:fs";
import path from "node:path";

export type Industry = "restaurant" | "clinic" | "real_estate" | "retail";

export type Palette = {
  paper: string; // main background
  ink: string; // main text
  accent: string; // brand colour
  accent2: string; // secondary colour
  pop: string; // small highlights
  soft: string; // tinted surfaces
  muted: string; // secondary text
};

export type FontRef = { family: string; pkg: string; file: string; weight: string; style?: "normal" | "italic"; axes?: string };

export type BrandKit = {
  industry: Industry;
  name: string;
  palette: Palette;
  display: FontRef;
  displayItalic?: FontRef;
  body: FontRef;
  /** CSS font-variation-settings for display type (e.g. Fraunces softness). */
  displayVariation: string;
  displayWeight: number;
  displayTracking: string;
  /** Uppercase small labels? */
  labelCase: "uppercase" | "none";
  radius: string;
};

const F = {
  fraunces: { family: "Fraunces", pkg: "@fontsource-variable/fraunces", file: "fraunces-latin-full-normal.woff2", weight: "100 900" },
  frauncesItalic: { family: "Fraunces", pkg: "@fontsource-variable/fraunces", file: "fraunces-latin-full-italic.woff2", weight: "100 900", style: "italic" },
  inter: { family: "Inter", pkg: "@fontsource-variable/inter", file: "inter-latin-wght-normal.woff2", weight: "100 900" },
  manrope: { family: "Manrope", pkg: "@fontsource-variable/manrope", file: "manrope-latin-wght-normal.woff2", weight: "200 800" },
  instrument: { family: "Instrument Serif", pkg: "@fontsource/instrument-serif", file: "instrument-serif-latin-400-normal.woff2", weight: "400" },
  instrumentItalic: { family: "Instrument Serif", pkg: "@fontsource/instrument-serif", file: "instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  bodoni: { family: "Bodoni Moda", pkg: "@fontsource-variable/bodoni-moda", file: "bodoni-moda-latin-opsz-normal.woff2", weight: "400 900" },
  bodoniItalic: { family: "Bodoni Moda", pkg: "@fontsource-variable/bodoni-moda", file: "bodoni-moda-latin-opsz-italic.woff2", weight: "400 900", style: "italic" },
  bricolage: { family: "Bricolage Grotesque", pkg: "@fontsource-variable/bricolage-grotesque", file: "bricolage-grotesque-latin-opsz-normal.woff2", weight: "200 800" },
  arabic: { family: "IBM Plex Sans Arabic", pkg: "@fontsource/ibm-plex-sans-arabic", file: "ibm-plex-sans-arabic-arabic-400-normal.woff2", weight: "400" },
  arabicBold: { family: "IBM Plex Sans Arabic", pkg: "@fontsource/ibm-plex-sans-arabic", file: "ibm-plex-sans-arabic-arabic-700-normal.woff2", weight: "700" },
} satisfies Record<string, FontRef>;

export const KITS: Record<Industry, BrandKit> = {
  // Warm trattoria editorial: cream paper, espresso ink, soft Fraunces with a wonky italic.
  restaurant: {
    industry: "restaurant", name: "Trattoria",
    palette: { paper: "#f3ebdd", ink: "#2a1a12", accent: "#c8442b", accent2: "#5f6b32", pop: "#e2a73c", soft: "#ead9c0", muted: "#7a6556" },
    display: F.fraunces, displayItalic: F.frauncesItalic, body: F.inter,
    displayVariation: "'SOFT' 100, 'WONK' 1, 'opsz' 144", displayWeight: 420, displayTracking: "-0.035em", labelCase: "uppercase", radius: "999px",
  },
  // Calm modern care: airy mint-white, deep teal ink, elegant serif italics over a clean grotesk.
  clinic: {
    industry: "clinic", name: "Serene",
    palette: { paper: "#f3f6f3", ink: "#0f2b33", accent: "#2b8a7e", accent2: "#cfe6de", pop: "#f0b27a", soft: "#e3eeea", muted: "#5a7178" },
    display: F.instrument, displayItalic: F.instrumentItalic, body: F.manrope,
    displayVariation: "normal", displayWeight: 400, displayTracking: "-0.02em", labelCase: "none", radius: "28px",
  },
  // Quiet luxury: stone and charcoal, brass hairlines, high-contrast Bodoni.
  real_estate: {
    industry: "real_estate", name: "Atelier",
    palette: { paper: "#efebe4", ink: "#15191b", accent: "#a8834f", accent2: "#27352f", pop: "#d8c3a0", soft: "#e3ddd3", muted: "#6c6a64" },
    display: F.bodoni, displayItalic: F.bodoniItalic, body: F.manrope,
    displayVariation: "'opsz' 96", displayWeight: 420, displayTracking: "-0.02em", labelCase: "uppercase", radius: "2px",
  },
  // Loud and joyful: hot orange, electric blue, sunshine yellow, chunky Bricolage.
  retail: {
    industry: "retail", name: "Playground",
    palette: { paper: "#fff4e4", ink: "#161616", accent: "#ff5a36", accent2: "#3b5bff", pop: "#ffd23f", soft: "#ffe6c7", muted: "#5d5548" },
    display: F.bricolage, body: F.inter,
    displayVariation: "'opsz' 96", displayWeight: 800, displayTracking: "-0.045em", labelCase: "uppercase", radius: "22px",
  },
};

export const HEX = /^#[0-9a-f]{6}$/i;

/** Build a kit for a client: the industry kit with the client's colour as accent. */
export function brandKit(industry: Industry, color?: string): BrandKit {
  const base = KITS[industry] ?? KITS.retail;
  if (!color || !HEX.test(color) || color.toLowerCase() === base.palette.accent) return base;
  return { ...base, palette: { ...base.palette, accent: color.toLowerCase() } };
}

// ---------- colour helpers ----------
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function luminance(h: string) {
  const [r, g, b] = rgb(h).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
/** Pick the readable text colour (kit ink or paper) for a given background. */
export const onColor = (bg: string, k: BrandKit) => (contrast(bg, k.palette.ink) >= contrast(bg, k.palette.paper) ? k.palette.ink : k.palette.paper);
export function mix(a: string, b: string, t: number) {
  const [x, y] = [rgb(a), rgb(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

// ---------- fonts ----------
/** Fonts ship in node_modules (the @fontsource packages); FONT_ROOT overrides where to look. */
const fontRoot = () => process.env.FONT_ROOT ?? path.join(process.cwd(), "node_modules");
const cache = new Map<string, Buffer>();
export function fontBytes(f: FontRef): Buffer {
  const key = `${f.pkg}/${f.file}`;
  let b = cache.get(key);
  if (!b) {
    b = readFileSync(path.join(fontRoot(), f.pkg, "files", f.file));
    cache.set(key, b);
  }
  return b;
}

export function kitFonts(k: BrandKit, rtl = false): FontRef[] {
  const list = [k.display, k.displayItalic, k.body, ...(rtl ? [F.arabic, F.arabicBold] : [])].filter(Boolean) as FontRef[];
  return list.filter((f, i) => list.findIndex((g) => g.file === f.file) === i);
}

/**
 * @font-face rules. mode "inline" embeds the fonts (for rendering images and video);
 * mode "files" points at /fonts/<file> (for published websites, see fontFiles()).
 */
export function fontFaceCss(k: BrandKit, mode: "inline" | "files", rtl = false) {
  return kitFonts(k, rtl).map((f) => {
    const src = mode === "inline" ? `data:font/woff2;base64,${fontBytes(f).toString("base64")}` : `/fonts/${f.file}`;
    return `@font-face{font-family:"${f.family}";src:url(${src}) format("woff2");font-weight:${f.weight};font-style:${f.style ?? "normal"};font-display:swap}`;
  }).join("\n");
}

export function fontFiles(k: BrandKit, rtl = false): Record<string, Buffer> {
  return Object.fromEntries(kitFonts(k, rtl).map((f) => [`fonts/${f.file}`, fontBytes(f)]));
}

export function stacks(k: BrandKit, rtl = false) {
  const ar = rtl ? `"IBM Plex Sans Arabic",` : "";
  const serifish = k.industry === "retail" ? "system-ui, sans-serif" : "Georgia, serif";
  return {
    display: `"${k.display.family}",${ar}${serifish}`,
    body: `"${k.body.family}",${ar}system-ui,-apple-system,"Segoe UI",sans-serif`,
  };
}

// ---------- text helpers ----------
export const esc = (s: string) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
/** Escape, then turn *words* into emphasised accent words (the editorial touch). */
export const rich = (s: string) => esc(s).replace(/\*([^*]{1,80})\*/g, "<em>$1</em>");
export const plain = (s: string) => String(s ?? "").replace(/\*/g, "");

/** Small deterministic PRNG so generated art is stable for the same input. */
export function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
