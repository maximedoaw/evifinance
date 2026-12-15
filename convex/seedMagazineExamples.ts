import { v } from "convex/values";

import { internal } from "./_generated/api";
import { internalMutation, internalQuery } from "./_generated/server";
import { demoMagazines } from "./demoMagazines";

const demoUploader = "system:demo-magazines";
const seedBatchSize = 4;
const coverColors = [
  ["#0b1f3a", "#0369a1", "#ff6b00"],
  ["#142b43", "#16769a", "#e98736"],
  ["#11283b", "#216080", "#55b5dc"],
  ["#0b1f3a", "#396c78", "#d68e41"],
  ["#17324f", "#396b86", "#e97f3d"],
] as const;

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function createCover(title: string, issueNumber: string, index: number) {
  const [start, middle, end] = coverColors[index % coverColors.length];
  const titleLines = title.match(/.{1,24}(?:\s|$)/g)?.slice(0, 3) ?? [title];
  const titleText = titleLines
    .map(
      (line, lineIndex) =>
        `<tspan x="56" dy="${lineIndex === 0 ? 0 : 58}">${escapeXml(
          line.trim(),
        )}</tspan>`,
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="700" height="980" viewBox="0 0 700 980">
  <defs>
    <linearGradient id="cover" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${start}"/>
      <stop offset=".58" stop-color="${middle}"/>
      <stop offset="1" stop-color="${end}"/>
    </linearGradient>
  </defs>
  <rect width="700" height="980" fill="url(#cover)"/>
  <circle cx="590" cy="260" r="220" fill="#ffffff" opacity=".12"/>
  <path d="M0 730 700 430v550H0z" fill="#071a2c" opacity=".55"/>
  <rect width="700" height="18" fill="#ff6b00"/>
  <text x="56" y="82" fill="#ffffff" font-family="Arial,sans-serif" font-size="24" font-weight="700" letter-spacing="5">EVIFINANCE · MAGAZINE</text>
  <text x="56" y="160" fill="#d5edf7" font-family="Arial,sans-serif" font-size="20" font-weight="700" letter-spacing="3">MAQUETTE DE DÉMONSTRATION</text>
  <text x="56" y="620" fill="#ffffff" font-family="Arial,sans-serif" font-size="43" font-weight="800">${titleText}</text>
  <rect x="56" y="835" width="110" height="7" rx="3" fill="#ff6b00"/>
  <text x="56" y="890" fill="#ffffff" font-family="Arial,sans-serif" font-size="22" font-weight="700">${issueNumber}</text>
  <text x="56" y="930" fill="#d5edf7" font-family="Arial,sans-serif" font-size="15" letter-spacing="2">ÉCONOMIE · FINANCE · ENTREPRISE</text>
</svg>`;
}

function escapePdfText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7e]/g, "?")
    .replace(/[\\()]/g, "\\$&");
}

function wrapText(value: string, lineLength: number) {
  const words = value.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > lineLength && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) {
    lines.push(line);
  }
  return lines;
}

function createDemoPdf(title: string, summary: string) {
  const lines = [
    "EVIFINANCE - MAGAZINE DE DEMONSTRATION",
    ...wrapText(title, 48),
    "",
    ...wrapText(summary, 82),
    "",
    "Cette maquette est fictive et fournie uniquement pour tester le lecteur PDF.",
    "Elle ne constitue pas une edition commerciale ni une information de presse.",
  ];
  const content = [
    "BT",
    ...lines.map((line, index) => {
      const fontSize = index === 0 ? 11 : index < 3 ? 19 : 12;
      const y = 780 - index * 32;
      return `/F1 ${fontSize} Tf\n1 0 0 1 52 ${y} Tm\n(${escapePdfText(
        line,
      )}) Tj`;
    }),
    "ET",
  ].join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${new TextEncoder().encode(content).length} >>\nstream\n${content}\nendstream`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const [index, object] of objects.entries()) {
    offsets.push(new TextEncoder().encode(pdf).length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  }
  const crossReferenceOffset = new TextEncoder().encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${crossReferenceOffset}\n%%EOF`;
  return new Blob([pdf], { type: "application/pdf" });
}

export const seedBatch = internalMutation({
  args: { startIndex: v.number() },
  returns: v.null(),
  handler: async (ctx, { startIndex }) => {
    if (
      !Number.isInteger(startIndex) ||
      startIndex < 0 ||
      startIndex >= demoMagazines.length
    ) {
      throw new Error("Invalid magazine seed batch index.");
    }

    const now = Date.now();
    const endIndex = Math.min(startIndex + seedBatchSize, demoMagazines.length);

    for (let index = startIndex; index < endIndex; index += 1) {
      const sample = demoMagazines[index];
      if (!sample) {
        continue;
      }

      const issueNumber = `DEMO-${String(index + 1).padStart(2, "0")}`;
      const slug = sample.title
        .normalize("NFD")
        .toLowerCase()
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      const existing = await ctx.db
        .query("magazines")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique();

      let coverImageId = existing?.coverImageId;
      if (!coverImageId) {
        const cover = new Blob(
          [createCover(sample.title, issueNumber, index)],
          { type: "image/svg+xml" },
        );
        const storageId = await ctx.storage.store(cover);
        coverImageId = await ctx.db.insert("media", {
          storageId,
          fileName: `${slug}-cover.svg`,
          contentType: cover.type,
          size: cover.size,
          alt: `Couverture fictive du magazine ${sample.title}`,
          uploadedBy: demoUploader,
          createdAt: now,
        });
      }

      let pdfStorageId = existing?.pdfStorageId;
      if (!pdfStorageId) {
        pdfStorageId = await ctx.storage.store(
          createDemoPdf(sample.title, sample.summary),
        );
      }

      const oldMissingPdfNote = "Aucun PDF réel n’est disponible.";
      const summary =
        existing?.summary?.includes(oldMissingPdfNote) === true
          ? existing.summary.replace(
              oldMissingPdfNote,
              "Un PDF fictif est disponible dans le lecteur.",
            )
          : existing?.summary ??
            `MAQUETTE FICTIVE — ${sample.summary} PDF de démonstration disponible.`;
      if (existing) {
        const patch = {
          coverImageId,
          pdfStorageId,
          isPremium: existing.isPremium ?? index % 2 === 1,
          summary,
        };
        const changed =
          existing.coverImageId !== patch.coverImageId ||
          existing.pdfStorageId !== patch.pdfStorageId ||
          existing.isPremium === undefined ||
          existing.summary !== patch.summary;
        if (changed) {
          await ctx.db.patch(existing._id, patch);
        }
        continue;
      }

      await ctx.db.insert("magazines", {
        type: sample.type,
        issueNumber,
        title: sample.title,
        slug,
        issueDate: Date.UTC(2026, 11 - index, 1),
        coverImageId,
        pdfStorageId,
        isPremium: index % 2 === 1,
        summary,
        status: "published",
        createdAt: now,
      });
    }

    if (endIndex < demoMagazines.length) {
      await ctx.scheduler.runAfter(
        0,
        internal.seedMagazineExamples.seedBatch,
        { startIndex: endIndex },
      );
    }
    return null;
  },
});

export const seed = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    await ctx.scheduler.runAfter(
      0,
      internal.seedMagazineExamples.seedBatch,
      { startIndex: 0 },
    );
    return null;
  },
});

export const verifySeed = internalQuery({
  args: {},
  returns: v.object({
    total: v.number(),
    withCover: v.number(),
    withPdf: v.number(),
    premium: v.number(),
  }),
  handler: async (ctx) => {
    let total = 0;
    let withCover = 0;
    let withPdf = 0;
    let premium = 0;

    for (const sample of demoMagazines) {
      const slug = sample.title
        .normalize("NFD")
        .toLowerCase()
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      const existing = await ctx.db
        .query("magazines")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique();
      if (!existing) {
        continue;
      }
      total += 1;
      withCover += Number(existing.coverImageId !== undefined);
      withPdf += Number(existing.pdfStorageId !== undefined);
      premium += Number(existing.isPremium === true);
    }
    return { total, withCover, withPdf, premium };
  },
});
