/**
 * Reels: 1080×1920 kinetic-typography videos. Each scene is laid out in HTML and animated by a
 * pure function of time (window.seek), so every frame is deterministic and render speed is irrelevant.
 */
import { brandKit, esc, fontFaceCss, mix, onColor, rich, stacks } from "./brand";
import { blob, burst, facade, floorPlan, gingham, grain, oliveBranch, orbs, ripples, squiggle, stamp, sunPlate } from "./art";
import type { Brand } from "./social";

export type Scene = { kind: "hook" | "words" | "reveal" | "offer" | "cta"; text: string; sub?: string; code?: string };
export type ReelSpec = { scenes: Scene[] };

export const SCENE_SECONDS = 2.4;
export const reelSeconds = (r: ReelSpec) => r.scenes.length * SCENE_SECONDS + 0.6;

export function reelHtml(brand: Brand, reel: ReelSpec) {
  const k = brandKit(brand.industry, brand.color);
  const p = k.palette;
  const rtl = (brand.locale ?? "en").startsWith("ar");
  const st = stacks(k, rtl);
  const ind = k.industry;
  const bgs: Record<Scene["kind"], string> = ind === "real_estate"
    ? { hook: p.ink, words: p.paper, reveal: p.ink, offer: p.accent2, cta: p.ink }
    : ind === "retail"
      ? { hook: p.accent, words: p.pop, reveal: p.paper, offer: p.accent2, cta: p.ink }
      : ind === "clinic"
        ? { hook: p.paper, words: p.accent2, reveal: p.paper, offer: p.ink, cta: p.accent }
        : { hook: p.ink, words: p.accent, reveal: p.paper, offer: p.accent2, cta: p.ink };
  const emFor = (bg: string) => (bg === p.accent ? p.pop : bg === p.pop ? p.accent2 : bg === p.accent2 && ind !== "clinic" ? p.pop : p.accent);

  const art = (kind: Scene["kind"], i: number, bg: string) => {
    const fg = onColor(bg, k);
    if (ind === "restaurant") {
      if (kind === "hook") return `<div class="drift" style="width:1300px;height:1300px;left:-110px;top:900px;opacity:.9">${sunPlate(k, { size: 1300, color: p.pop })}</div>`;
      if (kind === "reveal") return `<div class="zoom" style="width:1100px;height:1100px;left:-10px;top:180px;border-radius:50%;background:${p.soft};box-shadow:inset 0 0 0 40px ${p.paper},inset 0 0 0 43px ${mix(p.soft, p.ink, 0.2)}"></div><div class="drift" style="width:1000px;left:40px;top:420px">${oliveBranch(k, "r" + i, { w: 1000 })}</div>`;
      if (kind === "offer") return `<div class="spin" style="width:420px;height:420px;right:60px;top:200px">${stamp("aperitivo", k, { size: 420, color: p.pop, id: "rs" + i })}</div><div style="position:absolute;left:0;right:0;top:0;height:90px;background:${gingham(p.paper, 32)};opacity:.85"></div>`;
      if (kind === "cta") return `<div class="drift" style="width:1100px;left:-20px;top:1180px">${oliveBranch(k, "c", { w: 1100, fruit: p.pop })}</div>`;
      return "";
    }
    if (ind === "clinic") {
      if (kind === "hook" || kind === "reveal") return `<div class="drift" style="inset:0;width:1080px;height:1920px">${orbs(k, "h" + i, { w: 1080, h: 1920 })}</div><div class="zoom" style="width:620px;height:900px;left:230px;top:${kind === "hook" ? 820 : 300}px;border-radius:999px 999px 40px 40px;background:linear-gradient(180deg,${p.accent2},${mix(p.accent2, p.paper, 0.6)});overflow:hidden"><div style="position:absolute;left:-200px;top:120px;width:1020px">${ripples(p.accent, { size: 1020, rings: 14 })}</div></div>`;
      if (kind === "offer") return `<div class="spin" style="width:1400px;height:1400px;left:-160px;top:900px;opacity:.5">${ripples(p.accent2, { size: 1400, rings: 18 })}</div>`;
      return `<div class="drift" style="width:1300px;height:1300px;left:-110px;top:-300px;opacity:.5">${ripples(fg, { size: 1300, rings: 16 })}</div>`;
    }
    if (ind === "real_estate") {
      if (kind === "hook" || kind === "cta") return `<div class="rise" style="width:860px;height:1100px;left:110px;top:${kind === "hook" ? 760 : 1060}px">${facade(k, "f" + i, { w: 860, h: 1100, color: p.accent, fill: mix(p.ink, p.pop, 0.3) })}</div>`;
      if (kind === "reveal") return `<div class="zoom" style="width:920px;left:80px;top:360px">${floorPlan(k, "p" + i, { w: 920, h: 640, color: p.accent })}</div>`;
      return `<div class="frame"></div>`;
    }
    // retail
    if (kind === "hook") return `<div class="spin" style="width:1000px;height:1000px;left:300px;top:1000px">${blob("h", p.accent2, { size: 1000 })}</div><div class="pop2" style="left:600px;top:1180px">${burst("NEW", k, { size: 360, sub: "drop" })}</div>`;
    if (kind === "reveal") return `<div class="spin" style="width:980px;height:980px;left:50px;top:300px">${blob("r", p.pop, { size: 980 })}</div><div class="drift" style="width:700px;left:190px;top:1260px">${squiggle(p.accent, { w: 700, stroke: 16, amp: 22 })}</div>`;
    if (kind === "offer") return `<div class="pop2" style="left:270px;top:280px">${burst(reel.scenes.find((s) => s.kind === "offer")?.text.match(/-?\d+%|€\d+|\d+×\d+/)?.[0] ?? "SALE", k, { size: 540, fill: p.pop, sub: "off", points: 22 })}</div>`;
    if (kind === "cta") return `<div class="drift" style="width:900px;left:90px;top:1350px">${squiggle(p.pop, { w: 900, stroke: 18, amp: 26, waves: 8 })}</div>`;
    return "";
  };

  const scenes = reel.scenes.map((s, i) => {
    const bg = bgs[s.kind] ?? p.paper, fg = onColor(bg, k), em = emFor(bg);
    let content = "";
    if (s.kind === "words") {
      const words = s.text.split(/\s+/);
      content = `<div class="stack">${words.map((w, j) => `<div class="w slam" data-in="${0.15 + j * 0.42}" style="color:${j % 2 ? em : fg}">${rich(w)}</div>`).join("")}</div>`;
    } else if (s.kind === "offer") {
      content = `<div class="block bottom">${s.sub ? `<div class="kick fade" data-in=".1">${esc(s.sub)}</div>` : ""}<h1 class="hl rise-in" data-in=".2" style="--em:${em}">${rich(s.text)}</h1>${s.code ? `<div class="code pop" data-in=".75" style="background:${p.paper};color:${p.ink}"><span>CODE</span><b class="type" data-text="${esc(s.code)}" data-in=".95"></b></div>` : ""}</div>`;
    } else if (s.kind === "cta") {
      content = `<div class="block center"><div class="brandmark fade" data-in=".05">${esc(brand.name)}</div><h1 class="hl rise-in" data-in=".2" style="--em:${em}">${rich(s.text)}</h1>${s.sub ? `<div class="url pop" data-in=".8" style="background:${em};color:${onColor(em, k)}">${esc(s.sub)} →</div>` : ""}</div>`;
    } else {
      const pos = s.kind === "reveal" ? "bottom" : ind === "real_estate" || ind === "retail" || ind === "clinic" ? "top" : "center";
      content = `<div class="block ${pos}">${s.kind === "hook" ? `<div class="kick fade" data-in=".05">${esc(brand.name)}</div>` : ""}<h1 class="hl lines" data-in=".1" style="--em:${em}">${rich(s.text).split(" ").map((w) => `<span class="ln"><span>${w}</span></span>`).join(" ")}</h1>${s.sub ? `<div class="sub fade" data-in=".9">${rich(s.sub)}</div>` : ""}</div>`;
    }
    return `<section class="scene" data-i="${i}" style="background:${bg};color:${fg}">${art(s.kind, i, bg)}${content}</section>`;
  }).join("");

  const wipe = [p.accent, p.pop, p.accent2, p.ink, p.accent][0];
  const css = `
${fontFaceCss(k, "inline", rtl)}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:${p.ink}}
:root{--display:${st.display};--body:${st.body}}
.scene{position:absolute;inset:0;overflow:hidden;font-family:var(--body);display:none}
.scene>div[class]{position:absolute}
.block{position:absolute;left:96px;right:96px;z-index:5}
.block.top{top:260px}.block.center{top:50%;transform:translateY(-50%)}.block.bottom{bottom:300px}
.hl{font-family:var(--display);font-weight:${k.displayWeight};font-variation-settings:${k.displayVariation};letter-spacing:${k.displayTracking};line-height:${ind === "retail" ? 0.92 : 1};font-size:${ind === "retail" ? 168 : 156}px}
.hl em{font-style:${ind === "retail" ? "normal" : "italic"};color:var(--em)}
.ln{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em}.ln>span{display:inline-block}
.kick{font-size:34px;font-weight:700;letter-spacing:${k.labelCase === "uppercase" ? ".24em" : "0"};text-transform:${k.labelCase};margin-bottom:40px;opacity:.8}
.sub{font-size:52px;margin-top:40px;font-weight:500;opacity:.9}
.stack{position:absolute;left:96px;right:96px;top:50%;transform:translateY(-50%)}
.w{font-family:var(--display);font-weight:${k.displayWeight};font-variation-settings:${k.displayVariation};font-size:${ind === "retail" ? 250 : 230}px;line-height:1.02;letter-spacing:${k.displayTracking}}
.w em{font-style:${ind === "retail" ? "normal" : "italic"}}
.code{display:inline-flex;gap:28px;align-items:center;margin-top:60px;padding:30px 44px;border-radius:${ind === "real_estate" ? 0 : 24}px;font-size:34px;font-weight:700;letter-spacing:.12em}
.code b{font-size:64px;letter-spacing:.1em;min-width:1ch}
.brandmark{font-family:var(--display);font-size:64px;margin-bottom:50px;${ind === "real_estate" ? "letter-spacing:.3em;text-transform:uppercase;font-size:44px;" : ""}}
.url{display:inline-block;margin-top:70px;padding:30px 50px;border-radius:999px;font-size:42px;font-weight:700}
.frame{position:absolute;inset:60px;border:2px solid ${p.accent};opacity:.6}
.progress{position:absolute;left:40px;right:40px;top:40px;display:flex;gap:10px;z-index:40}.progress i{flex:1;height:6px;border-radius:3px;background:rgba(128,128,128,.35);overflow:hidden}.progress i b{display:block;height:100%;width:0;background:#fff}
.wipe{position:absolute;inset:0;z-index:30;background:${wipe};transform:translateY(100%)}
.grain{position:absolute;inset:0;z-index:35;background-image:${grain(0.22)};mix-blend-mode:multiply;opacity:.5}
`;
  const js = `
var S=[].slice.call(document.querySelectorAll('.scene')),N=S.length,D=${SCENE_SECONDS},T=.38;
var bars=document.querySelectorAll('.progress b');
function cl(x){return x<0?0:x>1?1:x}
function eo(x){return 1-Math.pow(1-x,3)}
function eio(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
function back(x){var c=1.70158,d=c+1;return 1+d*Math.pow(x-1,3)+c*Math.pow(x-1,2)}
function seek(t){
  var i=Math.min(N-1,Math.floor(t/D)),lt=t-i*D;
  S.forEach(function(s,j){s.style.display=j===i?'block':'none'});
  bars.forEach(function(b,j){b.style.width=(j<i?100:j===i?cl(lt/D)*100:0)+'%'});
  var s=S[i];
  s.querySelectorAll('[data-in]').forEach(function(el){
    var p=cl((lt-parseFloat(el.dataset.in))/.6),e=eo(p);
    if(el.classList.contains('fade')){el.style.opacity=e;el.style.transform='translateY('+(1-e)*30+'px)'}
    if(el.classList.contains('rise-in')){el.style.opacity=cl(p*2);el.style.transform='translateY('+(1-e)*120+'px)'}
    if(el.classList.contains('pop')){var b=p<=0?0:back(cl(p*1.4));el.style.transform='scale('+b+')';el.style.opacity=cl(p*3)}
    if(el.classList.contains('slam')){var q=cl((lt-parseFloat(el.dataset.in))/.32);el.style.opacity=q>0?1:0;el.style.transform='scale('+(1+(1-eo(q))*0.6)+') rotate('+(1-eo(q))*-4+'deg)';el.style.transformOrigin='left center'}
    if(el.classList.contains('lines')){el.querySelectorAll('.ln>span').forEach(function(sp,k){var q=eo(cl((lt-parseFloat(el.dataset.in)-k*.09)/.55));sp.style.transform='translateY('+(1-q)*110+'%)'})}
    if(el.classList.contains('type')){var n=Math.floor(cl((lt-parseFloat(el.dataset.in))/.6)*el.dataset.text.length);el.textContent=el.dataset.text.slice(0,n)+(n<el.dataset.text.length&&n>0?'▍':'')}
  });
  s.querySelectorAll('.drift').forEach(function(el){el.style.transform='translate('+(-lt*14)+'px,'+(-lt*10)+'px) rotate('+lt*2+'deg)'});
  s.querySelectorAll('.spin').forEach(function(el){el.style.transform='rotate('+lt*12+'deg) scale('+(0.9+eo(cl(lt/.8))*0.1)+')'});
  s.querySelectorAll('.zoom').forEach(function(el){var e=eo(cl(lt/1));el.style.transform='scale('+(0.85+e*0.15+lt*0.015)+')';el.style.opacity=e});
  s.querySelectorAll('.rise').forEach(function(el){var e=eo(cl(lt/1.1));el.style.transform='translateY('+(1-e)*260+'px)';el.style.opacity=e});
  s.querySelectorAll('.pop2').forEach(function(el){var p=cl((lt-.3)/.5);el.style.transform='scale('+(p<=0?0:back(p))+') rotate('+(-12+lt*6)+'deg)'});
  // scene transition: panel wipes up over the last T seconds and away in the first T seconds
  var w=document.querySelector('.wipe'),out=lt-(D-T),y=100;
  if(i<N-1&&out>0)y=100-eio(cl(out/T))*100;else if(i>0&&lt<T)y=-eio(cl(lt/T))*100;
  w.style.transform='translateY('+y+'%)';
  w.style.background=['${p.accent}','${p.pop}','${p.accent2}','${p.ink}'][(out>0?i:i-1+4)%4];
  if(t>N*D-.3){}
}
window.seek=seek;seek(0);document.body.dataset.ready='1';`;
  return `<!DOCTYPE html><html lang="${esc(brand.locale ?? "en")}" dir="${rtl ? "rtl" : "ltr"}"><head><meta charset="utf-8"><style>${css}</style></head><body>
<div class="progress">${reel.scenes.map(() => "<i><b></b></i>").join("")}</div>
${scenes}<div class="wipe"></div><div class="grain"></div>
<script>${js}</script></body></html>`;
}

