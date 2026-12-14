import { v } from "convex/values";

import { internalMutation } from "./_generated/server";

const sampleAdvertisements = [
  {
    key: "sample-magazine",
    title: "Le magazine Axe Capital : l’Afrique en mouvement",
    destinationUrl: "/catalog/magazines",
    alt: "Visuel promotionnel du magazine Axe Capital",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="720" viewBox="0 0 1200 720">
  <defs>
    <linearGradient id="background" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#102c49"/>
      <stop offset="1" stop-color="#071a2c"/>
    </linearGradient>
    <linearGradient id="cover" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#55b5dc"/>
      <stop offset="1" stop-color="#0b1f3a"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="720" fill="url(#background)"/>
  <circle cx="1050" cy="80" r="290" fill="#ff6b00" opacity=".16"/>
  <path d="M0 590 620 240v480H0z" fill="#183c5b" opacity=".65"/>
  <text x="72" y="126" fill="#9bdaf4" font-family="Arial,sans-serif" font-size="30" font-weight="700" letter-spacing="8">LE MAGAZINE</text>
  <text x="72" y="250" fill="#fff" font-family="Arial,sans-serif" font-size="82" font-weight="800" letter-spacing="-5">Axe Capital</text>
  <rect x="76" y="292" width="92" height="8" rx="4" fill="#ff6b00"/>
  <text x="72" y="390" fill="#fff" font-family="Arial,sans-serif" font-size="44" font-weight="700">L’Afrique en mouvement</text>
  <text x="72" y="454" fill="#d0dfeb" font-family="Arial,sans-serif" font-size="28">Analyses, entreprises et grands enjeux économiques</text>
  <g transform="translate(810 86) rotate(5 150 280)">
    <rect x="20" y="20" width="280" height="510" rx="10" fill="#000" opacity=".28"/>
    <rect width="280" height="510" rx="8" fill="url(#cover)"/>
    <rect width="280" height="11" rx="5" fill="#ff6b00"/>
    <text x="24" y="62" fill="#fff" font-family="Arial,sans-serif" font-size="18" font-weight="700">Axe Capital</text>
    <circle cx="214" cy="230" r="115" fill="#f3a05e" opacity=".78"/>
    <path d="M0 355 280 190v320H0z" fill="#0b1f3a" opacity=".75"/>
    <text x="24" y="405" fill="#fff" font-family="Arial,sans-serif" font-size="28" font-weight="700">L’Afrique</text>
    <text x="24" y="442" fill="#fff" font-family="Arial,sans-serif" font-size="28" font-weight="700">en mouvement</text>
    <text x="24" y="480" fill="#cfeaf5" font-family="Arial,sans-serif" font-size="13" letter-spacing="2">ÉCONOMIE · FINANCE · ENTREPRISE</text>
  </g>
</svg>`,
  },
  {
    key: "sample-newsletter",
    title: "Le briefing économique Axe Capital, chaque matin",
    destinationUrl: "/#footer-newsletter",
    alt: "Visuel promotionnel du briefing économique Axe Capital",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="720" viewBox="0 0 1200 720">
  <defs>
    <linearGradient id="background" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e7f4fa"/>
      <stop offset="1" stop-color="#c5e5f2"/>
    </linearGradient>
    <linearGradient id="chart" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2aa8d3"/>
      <stop offset="1" stop-color="#0b1f3a"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="720" fill="url(#background)"/>
  <circle cx="1030" cy="70" r="280" fill="#fff" opacity=".52"/>
  <path d="M0 620 700 340v380H0z" fill="#b5dce9" opacity=".7"/>
  <text x="72" y="126" fill="#ed5d00" font-family="Arial,sans-serif" font-size="30" font-weight="700" letter-spacing="8">LA NEWSLETTER</text>
  <text x="72" y="247" fill="#0b1f3a" font-family="Arial,sans-serif" font-size="74" font-weight="800" letter-spacing="-3">L’essentiel</text>
  <text x="72" y="333" fill="#0b1f3a" font-family="Arial,sans-serif" font-size="74" font-weight="800" letter-spacing="-3">avant 10 heures.</text>
  <rect x="76" y="378" width="92" height="8" rx="4" fill="#ff6b00"/>
  <text x="72" y="455" fill="#26465e" font-family="Arial,sans-serif" font-size="30">Le briefing économique et financier</text>
  <text x="72" y="500" fill="#26465e" font-family="Arial,sans-serif" font-size="30">pour commencer la journée informé.</text>
  <g transform="translate(790 130)">
    <rect x="0" y="0" width="330" height="400" rx="28" fill="#fff" opacity=".9"/>
    <rect x="30" y="34" width="270" height="84" rx="15" fill="#0b1f3a"/>
    <path d="M52 62h226l-113 79z" fill="#ff6b00"/>
    <path d="m52 62 113 79L278 62" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round"/>
    <path d="M48 312h236M48 268h190M48 224h215M48 180h130" stroke="#b9d1df" stroke-width="12" stroke-linecap="round"/>
    <path d="m52 370 65-48 54 18 68-96 56 24" fill="none" stroke="url(#chart)" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="295" cy="268" r="12" fill="#ff6b00"/>
  </g>
</svg>`,
  },
] as const;

export const seed = internalMutation({
  args: {},
  returns: v.object({
    created: v.number(),
    existing: v.number(),
    advertisementIds: v.array(v.id("advertisements")),
  }),
  handler: async (ctx) => {
    let created = 0;
    let existing = 0;
    const advertisementIds = [];
    const now = Date.now();

    for (const sample of sampleAdvertisements) {
      const current = await ctx.db
        .query("advertisements")
        .withIndex("by_seedKey", (q) => q.eq("seedKey", sample.key))
        .unique();

      if (current) {
        existing += 1;
        advertisementIds.push(current._id);
        continue;
      }

      const blob = new Blob([sample.svg], { type: "image/svg+xml" });
      const storageId = await ctx.storage.store(blob);
      const imageId = await ctx.db.insert("media", {
        storageId,
        fileName: `${sample.key}.svg`,
        contentType: blob.type,
        size: blob.size,
        alt: sample.alt,
        uploadedBy: "system:sample-advertisements",
        createdAt: now,
      });
      const advertisementId = await ctx.db.insert("advertisements", {
        title: sample.title,
        imageId,
        destinationUrl: sample.destinationUrl,
        status: "active",
        startsAt: now - 60_000,
        endsAt: now + 365 * 24 * 60 * 60 * 1000,
        seedKey: sample.key,
        createdBy: "system:sample-advertisements",
        updatedBy: "system:sample-advertisements",
        createdAt: now,
        updatedAt: now,
      });

      created += 1;
      advertisementIds.push(advertisementId);
    }

    return { created, existing, advertisementIds };
  },
});
