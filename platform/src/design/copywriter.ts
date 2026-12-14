/**
 * AI copywriter: turns a client's facts (the website CMS content) and a campaign goal into a full
 * campaign — posts, a carousel, a reel script and per-network captions — written to fit the designs.
 * Uses Claude with structured outputs. Without an API key it falls back to a rule-based campaign
 * built only from the client's own facts, so the studio always works.
 */
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { Industry } from "./brand";
import type { Campaign } from "./library";
import type { Brand, PostSpec } from "./social";
import type { Scene } from "./reel";
import { parseItems, type SiteContent } from "@/lib/templates";
import { LANGUAGES } from "@/i18n";

export const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";

const Post = z.object({
  name: z.string().describe("Short internal name, e.g. 'Hook poster'"),
  layout: z.enum(["poster", "offer", "feature", "quote", "stat"]),
  eyebrow: z.string().describe("2–4 word label, e.g. 'Dish of the week'. Empty string if none."),
  headline: z.string().describe("Max 9 words. Wrap exactly one word or short phrase in *asterisks* for accent emphasis."),
  sub: z.string().describe("One sentence, max 16 words. Empty string if none."),
  body: z.string().describe("For feature posts: one or two sentences describing the item. Empty string otherwise."),
  cta: z.string().describe("2–4 word call to action."),
  big: z.string().describe("Offer/stat figure such as '-30%', '€79', '2×1', '48h'. Only from the facts. Empty string if none."),
  code: z.string().describe("Offer code from the facts, or empty string."),
  price: z.string().describe("Price from the facts for feature posts, or empty string."),
  author: z.string().describe("Quote attribution for quote posts, or empty string."),
  caption: z.string().describe("Instagram/Facebook caption for this post: hook line, 1–3 short lines, CTA. Emojis sparingly."),
});

const CampaignOut = z.object({
  title: z.string().describe("Campaign name, max 4 words"),
  posts: z.array(Post).describe("4 or 5 posts with different layouts"),
  carousel: z.object({
    name: z.string(),
    cover: z.object({ eyebrow: z.string(), headline: z.string().describe("Save-worthy promise, max 9 words, one *emphasis*") }),
    slides: z.array(z.object({ headline: z.string().describe("Max 7 words, one *emphasis*"), body: z.string().describe("Max 18 words") })).describe("3 or 4 value slides"),
    end: z.object({ headline: z.string(), sub: z.string(), cta: z.string() }),
    caption: z.string(),
  }),
  reel: z.object({
    scenes: z.array(z.object({
      kind: z.enum(["hook", "words", "reveal", "offer", "cta"]),
      text: z.string().describe("hook: max 4 words; words: exactly three one-word beats separated by '. ' e.g. 'Rolled. Cut. *Dried.*'; reveal: item name; offer: offer in max 5 words; cta: max 4 words. Use *emphasis* on one word."),
      sub: z.string().describe("Max 7 words, or empty string"),
      code: z.string().describe("Offer code on the offer scene, else empty string"),
    })).describe("Exactly 5 scenes in the order hook, words, reveal, offer, cta"),
    caption: z.string(),
  }),
  captions: z.object({
    instagram: z.string(), facebook: z.string(),
    linkedin: z.string().describe("Professional angle: the business story, a lesson, or a B2B offer. No emojis."),
    tiktok: z.string().describe("Short, playful, trend-aware hook"),
    gbp: z.string().describe("Google Business Profile update: plain, factual, max 2 sentences, includes the offer"),
  }),
  hashtags: z.array(z.string()).describe("5–8 hashtags, mix of brand, local and niche"),
});

const SYSTEM = `You are the senior copywriter at a design-led agency. You write social campaigns for local businesses that will be set in large editorial typography, so every word must earn its place.

Rules:
- Specific and sensory beats generic. "Pasta rolled at dawn" not "Delicious food". Never write filler such as "quality you can trust", "look no further", "elevate", "unlock".
- Headlines are short and rhythmic. Mark exactly one word or short phrase per headline with *asterisks*; it will be set in the accent colour.
- Use ONLY facts given to you: names, prices, offers, codes, hours, items. Never invent prices, statistics, awards, reviews, customer names or claims. If no reviews are provided, do not write a quote post; use another layout. A stat post may only use a number present in the facts.
- Match the brand's industry and voice. Write every piece in the requested language.
- Each post needs a clear reason to stop scrolling and one clear action.`;

export type CopyInput = { brand: Brand; facts: SiteContent; goal: string; locale: string; reviews?: string[] };

export function hasAi() {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

export async function writeCampaign(input: CopyInput): Promise<{ campaign: Campaign; source: "ai" | "rules" }> {
  if (!hasAi()) return { campaign: rulesCampaign(input), source: "rules" };
  const client = new Anthropic();
  const lang = LANGUAGES[input.locale]?.label ?? input.locale;
  const f = input.facts;
  const facts = [
    `Business: ${f.businessName} (${input.brand.industry.replace("_", " ")})`,
    `Tagline: ${f.tagline}`, `About: ${f.about}`,
    f.offerTitle && `Current offer: ${f.offerTitle}. ${f.offerText}${f.offerCode ? ` Code: ${f.offerCode}` : ""}`,
    `Items (name | description | price):\n${f.items}`,
    f.hours && `Hours: ${f.hours}`, f.address && `Address: ${f.address}`,
    input.brand.website && `Website: ${input.brand.website}`, input.brand.handle && `Instagram: ${input.brand.handle}`,
    input.reviews?.length ? `Real customer reviews:\n${input.reviews.join("\n")}` : "No customer reviews provided.",
  ].filter(Boolean).join("\n");

  const msg = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "high", format: betaZodOutputFormat(CampaignOut) },
    system: SYSTEM,
    messages: [{ role: "user", content: `Campaign goal: ${input.goal || "Drive bookings and visits this month"}\nLanguage: ${lang}\n\nFacts:\n${facts}` }],
  });
  if (msg.stop_reason === "refusal" || !msg.parsed_output) throw new Error(msg.stop_reason === "refusal" ? "The AI declined this request." : "The AI returned no campaign.");
  return { campaign: fromAi(msg.parsed_output, input), source: "ai" };
}

const nz = (s?: string) => (s && s.trim() ? s.trim() : undefined);

function fromAi(o: z.infer<typeof CampaignOut>, input: CopyInput): Campaign {
  const slides: PostSpec[] = [
    { layout: "cover", eyebrow: nz(o.carousel.cover.eyebrow), headline: o.carousel.cover.headline, cta: "Swipe" },
    ...o.carousel.slides.slice(0, 4).map((s) => ({ layout: "slide" as const, headline: s.headline, body: nz(s.body) })),
    { layout: "end", headline: o.carousel.end.headline, sub: nz(o.carousel.end.sub), cta: nz(o.carousel.end.cta) },
  ];
  return {
    title: o.title, brand: input.brand,
    posts: o.posts.slice(0, 5).map((p) => ({
      name: p.name, caption: p.caption,
      spec: { layout: p.layout, eyebrow: nz(p.eyebrow), headline: p.headline, sub: nz(p.sub), body: nz(p.body), cta: nz(p.cta), big: nz(p.big), code: nz(p.code), price: nz(p.price), author: nz(p.author) },
    })),
    carousel: { name: o.carousel.name, slides, caption: o.carousel.caption },
    reel: { name: "Reel", spec: { scenes: o.reel.scenes.slice(0, 6).map((s) => ({ kind: s.kind, text: s.text, sub: nz(s.sub), code: nz(s.code) })) }, caption: o.reel.caption },
    captions: o.captions,
    hashtags: o.hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`)).slice(0, 10),
  };
}

const LABELS: Record<Industry, { item: string; cta: string; cover: string }> = {
  restaurant: { item: "On the menu", cta: "Book a table", cover: "What to order" },
  clinic: { item: "Treatment", cta: "Book a visit", cover: "Good to know" },
  real_estate: { item: "For sale", cta: "Book a viewing", cover: "Selected homes" },
  retail: { item: "Just landed", cta: "Shop now", cover: "Our favourites" },
};

/** Rule-based campaign from the client's own facts. No invented claims. */
export function rulesCampaign({ brand, facts: f }: CopyInput): Campaign {
  const items = parseItems(f.items);
  const L = LABELS[brand.industry];
  const first = f.about.split(/(?<=[.!?])\s/)[0] ?? "";
  const big = f.offerTitle.match(/-?\d+\s?%|[€$£]\s?\d+|\d+\s?[€$£]|\d+×\d+/)?.[0];
  const site = brand.website ?? "";
  const emph = (s: string) => (s.includes("*") ? s : s.replace(/(\S+)([.!?]?)$/, "*$1*$2"));
  const posts: Campaign["posts"] = [
    { name: "Hook poster", spec: { layout: "poster", eyebrow: f.hours.split("·")[0]?.trim(), headline: emph(f.tagline), sub: first, cta: L.cta }, caption: `${f.tagline.replace(/\*/g, "")}\n\n${first}\n\n${L.cta} → ${site || "link in bio"}` },
  ];
  if (f.offerTitle) posts.push({ name: "Offer", spec: { layout: "offer", headline: emph(f.offerTitle), sub: f.offerText, big, code: nz(f.offerCode), cta: L.cta }, caption: `${f.offerTitle.replace(/\*/g, "")}. ${f.offerText}${f.offerCode ? `\nUse code ${f.offerCode}.` : ""}` });
  items.slice(0, 2).forEach((i) => posts.push({ name: i.name, spec: { layout: "feature", eyebrow: L.item, headline: emph(i.name), body: i.desc, price: nz(i.price), cta: L.cta, specs: brand.industry === "real_estate" ? i.desc.split(",").map((x) => x.trim()).slice(0, 3) : undefined, sub: brand.industry === "real_estate" ? "Guide price" : undefined }, caption: `${i.name}${i.desc ? `: ${i.desc}` : ""}${i.price ? ` · ${i.price}` : ""}` }));
  const slides: PostSpec[] = [
    { layout: "cover", eyebrow: "Save this", headline: `${L.cover} at *${f.businessName}*`, cta: "Swipe" },
    ...items.slice(0, 4).map((i) => ({ layout: "slide" as const, headline: emph(i.name), body: [i.desc, i.price].filter(Boolean).join(" · ") })),
    { layout: "end", headline: emph(L.cta), sub: [f.address, f.hours.split("·")[0]?.trim()].filter(Boolean).join(" · "), cta: L.cta },
  ];
  const scenes: Scene[] = [
    { kind: "hook", text: emph(f.tagline.split(/[.,]/)[0].split(" ").slice(0, 4).join(" ")), sub: f.businessName },
    { kind: "words", text: items.slice(0, 3).map((i, n) => (n === 2 ? `*${i.name.split(" ")[0]}.*` : `${i.name.split(" ")[0]}.`)).join(" ") || "Fresh. Local. *Yours.*" },
    ...(items[0] ? [{ kind: "reveal" as const, text: emph(items[0].name), sub: [items[0].price, items[0].desc.split(",")[0]].filter(Boolean).join(" · ") }] : []),
    ...(f.offerTitle ? [{ kind: "offer" as const, text: f.offerTitle.replace(/\*/g, ""), sub: f.offerText.split(/[.]/)[0], code: nz(f.offerCode) }] : []),
    { kind: "cta", text: emph(L.cta), sub: site || f.address },
  ];
  const tag = `#${f.businessName.toLowerCase().replace(/[^a-z0-9]/g, "")}`;
  return {
    title: f.offerTitle ? f.offerTitle.replace(/\*/g, "").slice(0, 40) : "This month",
    brand, posts,
    carousel: { name: L.cover, slides, caption: `${L.cover} at ${f.businessName}. Save this for later.` },
    reel: { name: "Reel", spec: { scenes }, caption: `${f.tagline.replace(/\*/g, "")} ${tag}` },
    captions: {
      instagram: `${f.tagline.replace(/\*/g, "")} ${f.offerTitle ? `· ${f.offerTitle.replace(/\*/g, "")}` : ""}`.trim(),
      facebook: `${first} ${f.offerTitle ? `${f.offerTitle.replace(/\*/g, "")}: ${f.offerText}` : ""}`.trim(),
      linkedin: `${f.about}`,
      tiktok: `${f.tagline.replace(/\*/g, "")} ${tag}`,
      gbp: f.offerTitle ? `${f.offerTitle.replace(/\*/g, "")}. ${f.offerText}` : first,
    },
    hashtags: [tag],
  };
}
