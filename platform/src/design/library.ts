/**
 * Hand-written campaign library. It does two jobs:
 *  1. showcase/demo content for each industry, and
 *  2. the fallback when no AI key is configured (the client's own facts are merged in).
 * Copy rule: specific, sensory, short. No filler like "quality you can trust".
 */
import type { Brand, PostSpec } from "./social";
import type { ReelSpec } from "./reel";
import type { Industry } from "./brand";

export type Captions = { instagram: string; facebook: string; linkedin: string; tiktok: string; gbp: string };

export type Campaign = {
  title: string;
  brand: Brand;
  posts: { name: string; spec: PostSpec; caption: string }[];
  carousel: { name: string; slides: PostSpec[]; caption: string };
  reel: { name: string; spec: ReelSpec; caption: string };
  captions: Captions;
  hashtags: string[];
};

export const DEMO: Record<Industry, Campaign> = {
  restaurant: {
    title: "Aperitivo season",
    brand: { industry: "restaurant", name: "Osteria Lume", handle: "@osterialume", website: "osterialume.com" },
    posts: [
      { name: "Hook poster", spec: { layout: "poster", eyebrow: "Since 2009", headline: "Pasta rolled at *dawn.* Gone by nine.", sub: "Twelve covers of hand-cut tagliatelle a night. When it's gone, it's gone.", cta: "Book tonight" },
        caption: "Every morning at 6, Nonna Ada rolls the day's tagliatelle by hand. Twelve plates. That's it. 🍝\n\nBook before the board says 'finito' — link in bio." },
      { name: "Offer", spec: { layout: "offer", eyebrow: "Mon – Thu · 17–19h", headline: "Aperitivo hour, *two* spritz for one.", sub: "Golden hour on the terrace. Olives, focaccia and a second glass on us.", big: "2×1", code: "LUME2X1", cta: "Reserve a terrace table" },
        caption: "Golden hour tastes better with a second spritz 🍊 Mon–Thu, 5–7pm. Show code LUME2X1 at the bar." },
      { name: "Menu spotlight", spec: { layout: "feature", eyebrow: "Dish of the week", headline: "Cacio e *pepe*", body: "Tonnarelli, aged Pecorino Romano, Tellicherry pepper cracked to order. Four ingredients, no hiding.", price: "€16", cta: "See the menu" },
        caption: "Four ingredients. Zero places to hide. Our cacio e pepe is tossed tableside so the sauce turns glossy right in front of you. 🧀" },
      { name: "Review", spec: { layout: "quote", headline: "The kind of place you *don't* tell your friends about. I told everyone.", author: "Giulia R. · Google review" },
        caption: "We read every review. This one made the kitchen cheer. Grazie, Giulia ❤️" },
    ],
    carousel: {
      name: "How to order like a Roman",
      slides: [
        { layout: "cover", eyebrow: "Save this", headline: "Order like a *Roman*, not a tourist.", cta: "Swipe" },
        { layout: "slide", headline: "Start with *antipasti* to share.", body: "Supplì, carciofi, a little burrata. Food is a conversation here." },
        { layout: "slide", headline: "Pasta is the *primo*, not the main.", body: "Go half portion, then a secondo. Your table will thank you." },
        { layout: "slide", headline: "Never ask for *parmesan* on seafood.", body: "Trust the chef. And never, ever cappuccino after noon." },
        { layout: "end", headline: "Now come *practise* with us.", sub: "Tables from 18:00. Walk-ins at the bar.", cta: "Book a table" },
      ],
      caption: "Save this before your next Italian dinner 📌 Which rule did you break? Be honest 👇",
    },
    reel: { name: "Tonight at Lume", spec: { scenes: [
      { kind: "hook", text: "6:00 am.", sub: "The flour hits the board" },
      { kind: "words", text: "Rolled. Cut. *Dried.*" },
      { kind: "reveal", text: "Tagliatelle al *ragù*", sub: "€18 · only twelve tonight" },
      { kind: "offer", text: "Two spritz for one", sub: "Mon–Thu · 17–19h", code: "LUME2X1" },
      { kind: "cta", text: "Book before it's *finito.*", sub: "osterialume.com" },
    ] }, caption: "From 6am flour to your 8pm plate 🍝 Only twelve tonight. #pasta #handmade" },
    captions: {
      instagram: "Golden hour, hand-cut pasta and a second spritz on us. Mon–Thu 5–7pm. 🍊🍝",
      facebook: "Aperitivo season is back at Osteria Lume! Two spritz for one, Monday to Thursday 5–7pm, with olives and warm focaccia on the terrace. Show code LUME2X1 at the bar.",
      linkedin: "Planning a team dinner? Osteria Lume takes private bookings for up to 28 guests, with a set menu built around our hand-rolled pasta. Weekday aperitivo for teams: two spritz for one, 5–7pm.",
      tiktok: "POV: you got the last plate of hand-cut tagliatelle 🍝 #pastatok #aperitivo",
      gbp: "Aperitivo hour is on: two spritz for one, Mon–Thu 17:00–19:00 on our terrace. Book online or walk in.",
    },
    hashtags: ["#osterialume", "#aperitivo", "#handmadepasta", "#cacioepepe", "#italianfood", "#spritz"],
  },

  clinic: {
    title: "New patient month",
    brand: { industry: "clinic", name: "Halden Dental", handle: "@haldendental", website: "haldendental.com" },
    posts: [
      { name: "Hook poster", spec: { layout: "poster", eyebrow: "Now booking", headline: "Dentistry that feels like a *deep breath.*", sub: "Calm rooms, unhurried appointments, and a team that explains every step.", cta: "Book a visit" },
        caption: "Nervous about the dentist? You're in good company, and in gentle hands. 🌿 New patients welcome this month." },
      { name: "Offer", spec: { layout: "offer", eyebrow: "New patients", headline: "Check-up *and* hygiene clean.", sub: "Full exam, digital X-rays and a polish, in one 60-minute visit.", big: "€79", code: "HELLO79", cta: "Claim your visit" },
        caption: "Your first visit, made simple: check-up, X-rays and hygiene clean for €79 (usually €140). Mention HELLO79 when you book. ✨" },
      { name: "Treatment spotlight", spec: { layout: "feature", eyebrow: "Treatment", headline: "Invisible aligners, *visible* results.", body: "A free 3D scan shows your new smile before you commit. Most cases in 6 to 12 months.", price: "Free 3D smile scan", cta: "Book a scan" },
        caption: "See your future smile before you start. Our 3D scan takes 10 minutes and it's free. 😁" },
      { name: "Review", spec: { layout: "quote", headline: "I actually *look forward* to my check-ups now. Never thought I'd say that.", author: "Mark T., patient since 2021" },
        caption: "Words like these are why we do what we do. Thank you, Mark 💚" },
      { name: "Insight", spec: { layout: "stat", big: "2×", headline: "a year is all it takes to catch *most* problems early.", sub: "Six-monthly check-ups keep treatment small, quick and affordable.", cta: "Book now" },
        caption: "Small check-ups prevent big treatments. When was your last one? 🗓️" },
    ],
    carousel: {
      name: "Five habits",
      slides: [
        { layout: "cover", eyebrow: "Save for later", headline: "Five habits your *dentist* wishes you had.", cta: "Swipe" },
        { layout: "slide", headline: "Brush for *two* full minutes.", body: "Most people stop at 45 seconds. Play one song. Done." },
        { layout: "slide", headline: "Floss *before* you brush.", body: "It loosens what the brush then sweeps away." },
        { layout: "slide", headline: "Wait *30 minutes* after coffee.", body: "Acid softens enamel. Rinse with water, then brush later." },
        { layout: "end", headline: "Habit five: *see us* twice a year.", sub: "New patients: check-up + clean €79.", cta: "Book a visit" },
      ],
      caption: "Save this and send it to someone who brushes for 30 seconds 😅 Which one surprised you?",
    },
    reel: { name: "60 seconds of calm", spec: { scenes: [
      { kind: "hook", text: "Scared of the *dentist?*", sub: "Watch this." },
      { kind: "words", text: "Calm rooms. Soft light. *No rush.*" },
      { kind: "reveal", text: "We explain *every* step.", sub: "You stay in control" },
      { kind: "offer", text: "First visit €79", sub: "Check-up · X-rays · clean", code: "HELLO79" },
      { kind: "cta", text: "Breathe *easy.*", sub: "haldendental.com" },
    ] }, caption: "This is what a calm dental visit looks like 🌿 #dentist #dentalanxiety" },
    captions: {
      instagram: "New patient month: check-up, X-rays and clean for €79. Calm rooms, no rush. 🌿",
      facebook: "Welcoming new patients this month! Your first visit includes a full check-up, digital X-rays and a hygiene clean for €79 (usually €140). Mention HELLO79 when you book.",
      linkedin: "Healthy teams take fewer sick days. Halden Dental now offers company dental days: on-site check-ups for teams of 10+, with priority booking for follow-up care.",
      tiktok: "Dentist reacts to how long you actually brush 😬 #dentaltok #teeth",
      gbp: "New patients: check-up, X-rays and hygiene clean for €79 this month. Book online in 2 minutes.",
    },
    hashtags: ["#haldendental", "#dentist", "#healthysmile", "#invisiblealigners", "#dentalcare", "#newpatients"],
  },

  real_estate: {
    title: "The Linden launch",
    brand: { industry: "real_estate", name: "Hartwell & Vane", handle: "@hartwellvane", website: "hartwellvane.com" },
    posts: [
      { name: "Hook poster", spec: { layout: "poster", eyebrow: "New instruction", headline: "Some homes are listed. *This one* is introduced.", sub: "The Linden Residence. Viewings by private appointment.", cta: "Request a viewing" },
        caption: "Light from three sides, a garden you'll actually use, and ceilings that let a room breathe. The Linden Residence is now available. Viewings by appointment." },
      { name: "Property", spec: { layout: "feature", eyebrow: "For sale · Linden Park", headline: "The Linden *Residence*", specs: ["3 bed", "2 bath", "148 m²"], sub: "Guide price", price: "€1,250,000", cta: "View details" },
        caption: "3 bedrooms · 2 bathrooms · 148 m² · south-west garden. A rare family home in Linden Park. Guide €1,250,000." },
      { name: "Offer", spec: { layout: "offer", eyebrow: "For homeowners", headline: "What is your home *really* worth?", sub: "A written valuation from a local partner within 48 hours. No obligation.", big: "48h", code: "HV-VALUE", cta: "Book a valuation" },
        caption: "Thinking of selling in spring? Get a written valuation within 48 hours, from someone who's actually walked your street. 🏡" },
      { name: "Review", spec: { layout: "quote", headline: "They sold our home in *eleven days*, and somehow made it feel calm.", author: "The Okafor family, Linden Park" },
        caption: "Eleven days, four viewings, one very happy family. Thank you for trusting us." },
      { name: "Insight", spec: { layout: "stat", eyebrow: "Market note · Q4", big: "11", headline: "days: our median time to *accepted offer* this quarter.", sub: "Honest pricing and beautiful presentation still win.", cta: "Read the report" },
        caption: "Our Q4 market note is out. The short version: well-priced homes are moving fast." },
    ],
    carousel: {
      name: "Before you list",
      slides: [
        { layout: "cover", eyebrow: "Sellers' guide", headline: "Four things to do *before* you list.", cta: "Swipe" },
        { layout: "slide", headline: "Fix the *front door* first.", body: "Buyers decide in the first eight seconds. Paint, hardware, a plant." },
        { layout: "slide", headline: "Edit, don't *empty*.", body: "Remove a third of the furniture. Rooms read larger, not colder." },
        { layout: "slide", headline: "Price for the *first* fortnight.", body: "Most serious buyers view in the first two weeks. Meet them there." },
        { layout: "end", headline: "Then call us. We'll do the *rest.*", sub: "Free written valuation in 48 hours.", cta: "Book a valuation" },
      ],
      caption: "Selling in spring? Save these four steps. They're worth more than any renovation.",
    },
    reel: { name: "The Linden tour", spec: { scenes: [
      { kind: "hook", text: "Just *listed.*", sub: "Linden Park" },
      { kind: "words", text: "Light. Space. *Garden.*" },
      { kind: "reveal", text: "3 bed · 2 bath · 148 m²", sub: "Guide €1,250,000" },
      { kind: "offer", text: "Private viewings", sub: "This weekend only", code: "HV-LINDEN" },
      { kind: "cta", text: "Come *home.*", sub: "hartwellvane.com" },
    ] }, caption: "The Linden Residence, just listed. Private viewings this weekend. 🗝️" },
    captions: {
      instagram: "The Linden Residence: 3 bed, 2 bath, a south-west garden. Viewings by appointment. 🗝️",
      facebook: "New to the market: The Linden Residence in Linden Park. 3 bedrooms, 2 bathrooms, 148 m² and a south-west garden. Guide €1,250,000. Message us to book a private viewing.",
      linkedin: "Q4 market note: our median time to accepted offer was 11 days. What still works: honest pricing, beautiful presentation and acting in the first fortnight. Full report on our website.",
      tiktok: "Rate this kitchen out of 10 👀 #housetour #realestate",
      gbp: "Just listed: The Linden Residence, 3 bed / 2 bath, 148 m². Book a private viewing online.",
    },
    hashtags: ["#hartwellvane", "#justlisted", "#realestate", "#homeforsale", "#interiors", "#lindenpark"],
  },

  retail: {
    title: "The Winter Edit",
    brand: { industry: "retail", name: "Marlow Goods", handle: "@marlowgoods", website: "marlowgoods.com" },
    posts: [
      { name: "Hook poster", spec: { layout: "poster", eyebrow: "Winter edit", headline: "Make your home *ridiculously* cosy.", sub: "Wool throws, stoneware and candles that smell like a cabin trip.", big: "-30%", cta: "Shop the edit" },
        caption: "Cosy season is officially open 🧣 Up to 30% off the Winter Edit, in store and online." },
      { name: "Offer", spec: { layout: "offer", headline: "The whole *Winter Edit.*", sub: "Throws, mugs, candles. This weekend only.", big: "-30%", code: "COSY30", cta: "Shop now" },
        caption: "30% off EVERYTHING in the Winter Edit 🔥 Code COSY30, this weekend only." },
      { name: "Product drop", spec: { layout: "feature", eyebrow: "Just landed", headline: "The *speckle* mug.", body: "Hand-thrown stoneware, glazed in small batches. No two the same. Holds a proper 350 ml.", price: "€24", cta: "Add to bag" },
        caption: "Your coffee deserves better than a freebie mug ☕ Hand-thrown, no two alike. €24." },
      { name: "Review", spec: { layout: "quote", headline: "Came in for a candle. Left with a *new living room.*", author: "Priya, regular since 2022" },
        caption: "We hear this a lot 😅 Thanks Priya!" },
      { name: "Insight", spec: { layout: "stat", big: "312", headline: "makers we work with, *all* within 200 km.", sub: "Local makers, fair prices, things that last.", cta: "Meet the makers" },
        caption: "Every product has a maker with a name. Meet a few of them on our blog. 🧶" },
    ],
    carousel: {
      name: "Cosy corner",
      slides: [
        { layout: "cover", eyebrow: "Save this", headline: "Build a *cosy corner* for under €100.", cta: "Swipe" },
        { layout: "slide", headline: "One chunky *throw.*", body: "Merino blend, oat colour. Drape it, don't fold it. €49." },
        { layout: "slide", headline: "Light *low,* not bright.", body: "A candle and a warm 2700K bulb. Instant evening mood. €18." },
        { layout: "slide", headline: "Something to *hold.*", body: "The speckle mug, filled with something hot. €24." },
        { layout: "end", headline: "Total: *€91.* Cosiness: priceless.", sub: "Code COSY30 takes 30% off this weekend.", cta: "Shop the edit" },
      ],
      caption: "Cosy corner for under €100? Easy. Save this for your next lazy Sunday 🛋️",
    },
    reel: { name: "Winter drop", spec: { scenes: [
      { kind: "hook", text: "Stop *scrolling.*", sub: "Your sofa needs this" },
      { kind: "words", text: "Throws. Mugs. *Candles.*" },
      { kind: "reveal", text: "The *speckle* mug", sub: "Hand-thrown · €24" },
      { kind: "offer", text: "-30% everything", sub: "This weekend only", code: "COSY30" },
      { kind: "cta", text: "Get *cosy.*", sub: "marlowgoods.com" },
    ] }, caption: "Cosy season starts now 🧣 -30% with COSY30 this weekend. #homedecor #cosy" },
    captions: {
      instagram: "The Winter Edit is here: throws, stoneware, candles. -30% this weekend with COSY30 🧣",
      facebook: "Our Winter Edit just landed! Wool throws, hand-thrown mugs and small-batch candles from local makers. Take 30% off this weekend with code COSY30, in store or online.",
      linkedin: "312 makers, all within 200 km. Marlow Goods is proof that local supply chains can be both beautiful and profitable. Here is what we learned in our first three years.",
      tiktok: "Cosy corner for under €100, challenge accepted 🛋️ #cosyhome #homedecor",
      gbp: "Winter Edit: 30% off throws, mugs and candles this weekend. Code COSY30, in store and online.",
    },
    hashtags: ["#marlowgoods", "#winteredit", "#cosyhome", "#homedecor", "#shoplocal", "#stoneware"],
  },
};
