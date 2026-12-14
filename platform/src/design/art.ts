/**
 * Procedural, art-directed illustration. Every industry has its own visual vocabulary,
 * drawn as crisp SVG so it scales from a phone screen to a 4K reel frame.
 */
import { esc, rng, type BrandKit } from "./brand";

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Film-grain texture as a CSS background (tiny SVG noise tile). */
export function grain(opacity = 0.18) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${opacity} 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/"/g, "'").replace(/#/g, "%23").replace(/</g, "%3C").replace(/>/g, "%3E")}")`;
}

/** Circular text badge ("stamp"), e.g. FRESH · DAILY · HANDMADE. */
export function stamp(text: string, k: BrandKit, o: { size?: number; color?: string; fill?: string; center?: string; id?: string } = {}) {
  const s = o.size ?? 220, c = o.color ?? k.palette.ink, id = o.id ?? "st" + Math.round(s);
  const R = s / 2 - s * 0.13;
  const t = `${text} · ${text} · `.toUpperCase();
  return `<svg class="stamp" viewBox="0 0 ${s} ${s}" width="${s}" height="${s}" aria-hidden="true">
<defs><path id="${id}" d="M ${s / 2},${s / 2} m -${R},0 a ${R},${R} 0 1,1 ${2 * R},0 a ${R},${R} 0 1,1 -${2 * R},0"/></defs>
${o.fill ? `<circle cx="${s / 2}" cy="${s / 2}" r="${s / 2 - 2}" fill="${o.fill}"/>` : ""}
<circle cx="${s / 2}" cy="${s / 2}" r="${s / 2 - 3}" fill="none" stroke="${c}" stroke-width="1.5"/>
<circle cx="${s / 2}" cy="${s / 2}" r="${R - s * 0.09}" fill="none" stroke="${c}" stroke-width="1"/>
<text fill="${c}" font-size="${r2(s * 0.082)}" letter-spacing="${r2(s * 0.012)}" font-family="var(--body)" font-weight="600"><textPath href="#${id}" textLength="${r2(2 * Math.PI * R - 4)}">${esc(t)}</textPath></text>
<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" fill="${c}" font-size="${r2(s * 0.26)}" font-family="var(--display)" font-style="italic">${esc(o.center ?? "✶")}</text>
</svg>`;
}

/** Olive branch: a curved stem with leaves and fruit. */
export function oliveBranch(k: BrandKit, seed = "olive", o: { w?: number; leaf?: string; fruit?: string; stem?: string } = {}) {
  const w = o.w ?? 600, h = w * 0.5, rand = rng(seed);
  const leaf = o.leaf ?? k.palette.accent2, fruit = o.fruit ?? k.palette.ink, stem = o.stem ?? k.palette.accent2;
  const P = (t: number) => { // quadratic bezier
    const [x0, y0, x1, y1, x2, y2] = [w * 0.04, h * 0.8, w * 0.5, h * 0.05, w * 0.96, h * 0.55];
    const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * x1 + t * t * x2, y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * y1 + t * t * y2;
    const dx = 2 * (1 - t) * (x1 - x0) + 2 * t * (x2 - x1), dy = 2 * (1 - t) * (y1 - y0) + 2 * t * (y2 - y1);
    return { x, y, a: (Math.atan2(dy, dx) * 180) / Math.PI };
  };
  let g = `<path d="M ${w * 0.04} ${h * 0.8} Q ${w * 0.5} ${h * 0.05} ${w * 0.96} ${h * 0.55}" fill="none" stroke="${stem}" stroke-width="${w * 0.006}" stroke-linecap="round"/>`;
  for (let i = 0; i < 14; i++) {
    const t = 0.06 + i * 0.065, p = P(t), side = i % 2 ? 1 : -1, len = w * (0.085 + rand() * 0.03);
    const ang = p.a + side * (38 + rand() * 18);
    g += `<g transform="translate(${r2(p.x)} ${r2(p.y)}) rotate(${r2(ang)})"><ellipse cx="${r2(len / 2)}" cy="0" rx="${r2(len / 2)}" ry="${r2(len * 0.17)}" fill="${leaf}" opacity="${r2(0.82 + rand() * 0.18)}"/><path d="M0 0 L ${r2(len * 0.92)} 0" stroke="${k.palette.paper}" stroke-width="${r2(w * 0.0016)}" opacity=".45"/></g>`;
    if (i % 4 === 2) {
      const q = P(t + 0.02), d = side * w * 0.05;
      g += `<ellipse cx="${r2(q.x + d * 0.3)}" cy="${r2(q.y + Math.abs(d))}" rx="${r2(w * 0.022)}" ry="${r2(w * 0.028)}" fill="${fruit}"/><circle cx="${r2(q.x + d * 0.3 - w * 0.007)}" cy="${r2(q.y + Math.abs(d) - w * 0.01)}" r="${r2(w * 0.005)}" fill="${k.palette.paper}" opacity=".6"/>`;
    }
  }
  return `<svg class="branch" viewBox="0 0 ${w} ${h}" aria-hidden="true">${g}</svg>`;
}

/** Gingham band (trattoria tablecloth). Returns CSS background. */
export function gingham(color: string, size = 28) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size * 2}" height="${size * 2}"><rect width="${size}" height="${size * 2}" fill="${color}" fill-opacity=".5"/><rect width="${size * 2}" height="${size}" fill="${color}" fill-opacity=".5"/></svg>`;
  return `url('data:image/svg+xml,${encodeURIComponent(svg)}')`;
}

/** Sun-ray / plate: concentric rings and rays. */
export function sunPlate(k: BrandKit, o: { size?: number; color?: string; rays?: number } = {}) {
  const s = o.size ?? 600, c = o.color ?? k.palette.accent, n = o.rays ?? 36, R = s / 2;
  let rays = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, a2 = a + Math.PI / n;
    rays += `<path d="M${R} ${R} L${r2(R + Math.cos(a) * R)} ${r2(R + Math.sin(a) * R)} L${r2(R + Math.cos(a2) * R)} ${r2(R + Math.sin(a2) * R)}Z" fill="${c}"/>`;
  }
  return `<svg viewBox="0 0 ${s} ${s}" aria-hidden="true"><defs><clipPath id="sp"><circle cx="${R}" cy="${R}" r="${R}"/></clipPath></defs><g clip-path="url(#sp)" opacity=".16">${rays}</g><circle cx="${R}" cy="${R}" r="${R * 0.62}" fill="none" stroke="${c}" stroke-width="2"/><circle cx="${R}" cy="${R}" r="${R * 0.56}" fill="none" stroke="${c}" stroke-width="1"/></svg>`;
}

/** Soft blurred orbs + ripples (clinic). */
export function orbs(k: BrandKit, seed = "orbs", o: { w?: number; h?: number } = {}) {
  const w = o.w ?? 1080, h = o.h ?? 1080, rand = rng(seed), cols = [k.palette.accent, k.palette.accent2, k.palette.pop, k.palette.accent2];
  let g = `<defs><filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${r2(w * 0.06)}"/></filter></defs><g filter="url(#blur)">`;
  for (let i = 0; i < 4; i++) g += `<circle cx="${r2(w * (0.15 + rand() * 0.8))}" cy="${r2(h * (0.1 + rand() * 0.8))}" r="${r2(w * (0.16 + rand() * 0.14))}" fill="${cols[i]}" opacity="${i === 0 ? 0.35 : 0.6}"/>`;
  return `<svg class="orbs" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g}</g></svg>`;
}

/** Concentric ripples, like calm water. */
export function ripples(color: string, o: { size?: number; rings?: number } = {}) {
  const s = o.size ?? 600, n = o.rings ?? 9, R = s / 2;
  let g = "";
  for (let i = 1; i <= n; i++) g += `<circle cx="${R}" cy="${R}" r="${r2((R - 2) * (i / n))}" fill="none" stroke="${color}" stroke-width="${i === n ? 1.5 : 1}" opacity="${r2(0.15 + (i / n) * 0.6)}"/>`;
  return `<svg viewBox="0 0 ${s} ${s}" aria-hidden="true">${g}</svg>`;
}

/** Architectural facade elevation drawn in hairlines (real estate). */
export function facade(k: BrandKit, seed = "facade", o: { w?: number; h?: number; color?: string; fill?: string } = {}) {
  const w = o.w ?? 600, h = o.h ?? 800, c = o.color ?? k.palette.accent, rand = rng(seed);
  const floors = 5 + Math.floor(rand() * 3), cols = 4 + Math.floor(rand() * 2);
  const bx = w * 0.1, bw = w * 0.8, top = h * 0.12, base = h * 0.92, fh = (base - top - h * 0.12) / floors;
  let g = `<g fill="none" stroke="${c}" stroke-width="1.4">`;
  g += `<path d="M${bx - w * 0.04} ${top} H${bx + bw + w * 0.04} M${bx} ${top} V${base} H${bx + bw} V${top}"/>`;
  g += `<path d="M${bx - w * 0.06} ${top - h * 0.02} H${bx + bw + w * 0.06}" stroke-width="3"/>`;
  for (let f = 0; f < floors; f++) {
    const y = top + h * 0.03 + f * fh;
    g += `<path d="M${bx} ${r2(y + fh)} H${bx + bw}" opacity=".5"/>`;
    for (let i = 0; i < cols; i++) {
      const cw = bw / cols, x = bx + i * cw + cw * 0.22, ww = cw * 0.56, wh = fh * 0.62, wy = y + fh * 0.2;
      g += `<path d="M${r2(x)} ${r2(wy + wh)} V${r2(wy + ww / 2)} A${r2(ww / 2)} ${r2(ww / 2)} 0 0 1 ${r2(x + ww)} ${r2(wy + ww / 2)} V${r2(wy + wh)} Z"${o.fill && rand() > 0.72 ? ` fill="${o.fill}"` : ""}/>`;
      g += `<path d="M${r2(x + ww / 2)} ${r2(wy + ww * 0.1)} V${r2(wy + wh)} M${r2(x)} ${r2(wy + wh * 0.62)} H${r2(x + ww)}" opacity=".55"/>`;
      if (f > 0 && f % 2 === 0) g += `<path d="M${r2(x - cw * 0.08)} ${r2(wy + wh + 2)} H${r2(x + ww + cw * 0.08)} M${r2(x - cw * 0.08)} ${r2(wy + wh + 2)} v${r2(fh * 0.14)} M${r2(x + ww + cw * 0.08)} ${r2(wy + wh + 2)} v${r2(fh * 0.14)}" opacity=".7"/>`;
    }
  }
  const dw = bw * 0.18, dx = bx + bw / 2 - dw / 2, dh = h * 0.12;
  g += `<path d="M${r2(dx)} ${base} V${r2(base - dh + dw / 2)} A${r2(dw / 2)} ${r2(dw / 2)} 0 0 1 ${r2(dx + dw)} ${r2(base - dh + dw / 2)} V${base}" stroke-width="2"/>`;
  g += `<path d="M${bx - w * 0.08} ${base} H${bx + bw + w * 0.08}" stroke-width="2"/></g>`;
  // survey marks
  g += `<g fill="${c}" font-family="var(--body)" font-size="${r2(w * 0.02)}" letter-spacing="1"><text x="${bx}" y="${r2(base + h * 0.045)}">ELEVATION · A</text><text x="${bx + bw}" y="${r2(base + h * 0.045)}" text-anchor="end">1 : 100</text></g>`;
  return `<svg class="facade" viewBox="0 0 ${w} ${h}" aria-hidden="true">${g}</svg>`;
}

/** Floor plan sketch with door swings (real estate). */
export function floorPlan(k: BrandKit, seed = "plan", o: { w?: number; h?: number; color?: string } = {}) {
  const w = o.w ?? 800, h = o.h ?? 560, c = o.color ?? k.palette.accent, rand = rng(seed), m = 20;
  const vx = w * (0.38 + rand() * 0.12), hy = h * (0.45 + rand() * 0.15), vx2 = vx + (w - vx) * 0.5;
  let g = `<g fill="none" stroke="${c}" stroke-linecap="square">`;
  g += `<rect x="${m}" y="${m}" width="${w - 2 * m}" height="${h - 2 * m}" stroke-width="6"/>`;
  g += `<path d="M${r2(vx)} ${m} V${r2(hy - 60)} M${r2(vx)} ${r2(hy)} V${h - m} M${m} ${r2(hy)} H${r2(vx - 70)} M${r2(vx)} ${r2(hy)} H${r2(vx2 - 40)} M${r2(vx2 + 40)} ${r2(hy)} H${w - m} M${r2(vx2)} ${r2(hy)} V${h - m}" stroke-width="3"/>`;
  const door = (x: number, y: number, r: number, rot: number) => `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${rot})"><path d="M0 0 L${r} 0" stroke-width="2"/><path d="M${r} 0 A${r} ${r} 0 0 1 0 ${r}" stroke-width="1" stroke-dasharray="4 4"/></g>`;
  g += door(vx - 70, hy, 60, 0) + door(vx, hy - 60, 60, 90) + door(vx2 - 40, hy, 50, 0);
  for (let i = 0; i < 6; i++) g += `<path d="M${r2(vx + 20 + i * 14)} ${r2(m + 30)} v${r2(hy * 0.3)}" stroke-width="1" opacity=".5"/>`;
  g += `</g><g fill="${c}" font-family="var(--body)" font-size="${r2(w * 0.022)}" letter-spacing="2">
<text x="${r2(m + 24)}" y="${r2(m + 40)}">LIVING</text><text x="${r2(vx + 24)}" y="${r2(hy + 40)}">BED 01</text><text x="${r2(vx2 + 24)}" y="${r2(hy + 40)}">BED 02</text><text x="${r2(m + 24)}" y="${r2(hy + 40)}">KITCHEN</text></g>`;
  return `<svg class="plan" viewBox="0 0 ${w} ${h}" aria-hidden="true">${g}</svg>`;
}

/** Starburst sticker (retail). */
export function burst(text: string, k: BrandKit, o: { size?: number; fill?: string; color?: string; points?: number; sub?: string } = {}) {
  const s = o.size ?? 260, n = o.points ?? 18, R = s / 2, fill = o.fill ?? k.palette.pop, col = o.color ?? k.palette.ink;
  let d = "";
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? R * 0.82 : R - 2;
    d += `${i ? "L" : "M"}${r2(R + Math.cos(a) * rr)} ${r2(R + Math.sin(a) * rr)}`;
  }
  return `<svg class="burst" viewBox="0 0 ${s} ${s}" width="${s}" height="${s}" aria-hidden="true"><path d="${d}Z" fill="${fill}" stroke="${col}" stroke-width="${r2(s * 0.012)}" stroke-linejoin="round"/>
<text x="50%" y="${o.sub ? "46%" : "50%"}" text-anchor="middle" dominant-baseline="central" fill="${col}" font-family="var(--display)" font-weight="800" font-size="${r2(s * (text.length > 4 ? 0.19 : 0.28))}" letter-spacing="-1">${esc(text)}</text>
${o.sub ? `<text x="50%" y="66%" text-anchor="middle" dominant-baseline="central" fill="${col}" font-family="var(--body)" font-weight="700" font-size="${r2(s * 0.075)}" letter-spacing="2">${esc(o.sub.toUpperCase())}</text>` : ""}</svg>`;
}

/** Hand-drawn squiggle line. */
export function squiggle(color: string, o: { w?: number; amp?: number; waves?: number; stroke?: number } = {}) {
  const w = o.w ?? 400, a = o.amp ?? 14, n = o.waves ?? 6, sw = o.stroke ?? 8;
  let d = `M${sw} ${a + sw}`;
  const step = (w - 2 * sw) / n;
  for (let i = 0; i < n; i++) d += ` q${r2(step / 2)} ${i % 2 ? 2 * a : -2 * a} ${r2(step)} 0`;
  return `<svg viewBox="0 0 ${w} ${2 * a + 2 * sw}" aria-hidden="true"><path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/></svg>`;
}

/** Organic blob path for photo masks and shapes. */
export function blob(seed: string, color: string, o: { size?: number; points?: number } = {}) {
  const s = o.size ?? 500, n = o.points ?? 7, R = s / 2, rand = rng(seed);
  const pts = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, rr = R * (0.72 + rand() * 0.26); return [R + Math.cos(a) * rr, R + Math.sin(a) * rr]; });
  let d = "";
  for (let i = 0; i < n; i++) {
    const [p0, p1] = [pts[i], pts[(i + 1) % n]], mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
    d += i === 0 ? `M${r2((pts[n - 1][0] + p0[0]) / 2)} ${r2((pts[n - 1][1] + p0[1]) / 2)}` : "";
    d += ` Q${r2(p0[0])} ${r2(p0[1])} ${r2(mx)} ${r2(my)}`;
  }
  return `<svg viewBox="0 0 ${s} ${s}" aria-hidden="true"><path d="${d}Z" fill="${color}"/></svg>`;
}

/** Industry hero illustration used when there is no photo. */
export function heroArt(k: BrandKit, seed: string, word = "") {
  const p = k.palette;
  switch (k.industry) {
    case "restaurant": return `<div class="art art-rest">${sunPlate(k, { size: 600, color: p.accent })}${oliveBranch(k, seed, { w: 620 })}${stamp(word || "fatto a mano", k, { size: 190, id: "hs" })}</div>`;
    case "clinic": return `<div class="art art-clinic">${orbs(k, seed, { w: 700, h: 760 })}<div class="arch a1"></div><div class="arch a2"></div>${ripples(p.accent, { size: 420 })}</div>`;
    case "real_estate": return `<div class="art art-estate">${facade(k, seed, { w: 560, h: 720, color: p.accent, fill: p.pop })}</div>`;
    default: return `<div class="art art-retail">${blob(seed, p.accent2, { size: 560 })}${burst(word || "NEW", k, { size: 230, sub: "in store" })}${squiggle(p.pop, { w: 360, stroke: 12 })}</div>`;
  }
}
