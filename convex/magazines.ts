import {
  paginationOptsValidator,
  paginationResultValidator,
} from "convex/server";
import { ConvexError, v } from "convex/values";

import { requireAdmin } from "./adminAuth";
import { getCurrentAppUser } from "./auth";
import { internalQuery, mutation, query, type MutationCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import schema from "./schema";

const magazineType = v.union(v.literal("biweekly"), v.literal("special"));
const publicationStatus = v.union(
  v.literal("draft"),
  v.literal("published"),
  v.literal("archived"),
);

const magazineAdminSummary = v.object({
  _id: v.id("magazines"),
  type: magazineType,
  issueNumber: v.string(),
  title: v.string(),
  slug: v.string(),
  issueDate: v.number(),
  summary: v.union(v.string(), v.null()),
  status: publicationStatus,
  isPremium: v.boolean(),
  price: v.union(v.number(), v.null()),
  currency: v.union(v.string(), v.null()),
  coverUrl: v.union(v.string(), v.null()),
  coverAlt: v.union(v.string(), v.null()),
  hasPdf: v.boolean(),
});

const publicMagazine = v.object({
  type: magazineType,
  issueNumber: v.string(),
  title: v.string(),
  slug: v.string(),
  issueDate: v.number(),
  summary: v.union(v.string(), v.null()),
  isPremium: v.boolean(),
  price: v.union(v.number(), v.null()),
  currency: v.union(v.string(), v.null()),
  coverUrl: v.union(v.string(), v.null()),
  coverAlt: v.union(v.string(), v.null()),
  hasAccess: v.boolean(),
  hasPdf: v.boolean(),
});

const magazineInput = {
  type: magazineType,
  issueNumber: v.string(),
  title: v.string(),
  issueDate: v.number(),
  summary: v.string(),
  coverImageId: v.id("media"),
  pdfStorageId: v.id("_storage"),
  isPremium: v.boolean(),
  price: v.union(v.number(), v.null()),
  currency: v.string(),
  status: publicationStatus,
};

const createSlug = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "magazine";

async function validateMagazineFiles(
  ctx: MutationCtx,
  coverImageId: Id<"media">,
  pdfStorageId: Id<"_storage">,
) {
  const [cover, pdf] = await Promise.all([
    ctx.db.get(coverImageId),
    ctx.db.system.get("_storage", pdfStorageId),
  ]);
  if (!cover || !cover.contentType.startsWith("image/")) {
    throw new ConvexError("Choisissez une image de couverture valide.");
  }
  if (!pdf || pdf.contentType !== "application/pdf") {
    throw new ConvexError("Le fichier du magazine doit être un PDF valide.");
  }
}

async function removeUnreferencedPdf(
  ctx: MutationCtx,
  storageId: Id<"_storage">,
) {
  const references = await ctx.db
    .query("magazines")
    .withIndex("by_pdfStorageId", (q) => q.eq("pdfStorageId", storageId))
    .take(1);
  if (references.length === 0) {
    await ctx.storage.delete(storageId);
  }
}

export const generateUploadUrl = mutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    await requireAdmin(ctx, "magazines");
    return await ctx.storage.generateUploadUrl();
  },
});

export const registerCoverImage = mutation({
  args: {
    storageId: v.id("_storage"),
    fileName: v.string(),
    alt: v.string(),
  },
  returns: v.id("media"),
  handler: async (ctx, args) => {
    const user = await requireAdmin(ctx, "magazines");
    const file = await ctx.db.system.get("_storage", args.storageId);
    if (
      !file ||
      !file.contentType ||
      !["image/avif", "image/gif", "image/jpeg", "image/png", "image/webp"].includes(
        file.contentType,
      )
    ) {
      throw new ConvexError("Format refusé. Utilisez JPEG, PNG, WebP, GIF ou AVIF.");
    }
    if (file.size > 10 * 1024 * 1024) {
      throw new ConvexError("L’image de couverture ne doit pas dépasser 10 Mo.");
    }
    const alt = args.alt.trim();
    if (!alt || alt.length > 300) {
      throw new ConvexError("Le texte alternatif doit contenir 1 à 300 caractères.");
    }

    return await ctx.db.insert("media", {
      storageId: args.storageId,
      fileName: args.fileName.trim().replace(/[\\/]/g, "").slice(0, 200),
      contentType: file.contentType,
      size: file.size,
      alt,
      uploadedBy: user.appUserId,
      createdAt: Date.now(),
    });
  },
});

export const listForAdmin = query({
  args: { paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(magazineAdminSummary),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "magazines");
    const page = await ctx.db
      .query("magazines")
      .withIndex("by_createdAt")
      .order("desc")
      .paginate(args.paginationOpts);
    const magazines = await Promise.all(
      page.page.map(async (magazine) => {
        const cover = magazine.coverImageId
          ? await ctx.db.get(magazine.coverImageId)
          : null;
        return {
          _id: magazine._id,
          type: magazine.type,
          issueNumber: magazine.issueNumber,
          title: magazine.title,
          slug: magazine.slug,
          issueDate: magazine.issueDate,
          summary: magazine.summary ?? null,
          status: magazine.status,
          isPremium: magazine.isPremium ?? false,
          price: magazine.price ?? null,
          currency: magazine.currency ?? null,
          coverUrl: cover ? await ctx.storage.getUrl(cover.storageId) : null,
          coverAlt: cover?.alt ?? null,
          hasPdf: magazine.pdfStorageId !== undefined,
        };
      }),
    );
    return { ...page, page: magazines };
  },
});

export const getForAdmin = query({
  args: { magazineId: v.id("magazines") },
  returns: v.union(
    v.object({
      magazine: schema.doc("magazines"),
      coverUrl: v.union(v.string(), v.null()),
      coverAlt: v.union(v.string(), v.null()),
    }),
    v.null(),
  ),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "magazines");
    const magazine = await ctx.db.get(args.magazineId);
    if (!magazine) {
      return null;
    }
    const cover = magazine.coverImageId
      ? await ctx.db.get(magazine.coverImageId)
      : null;
    return {
      magazine,
      coverUrl: cover ? await ctx.storage.getUrl(cover.storageId) : null,
      coverAlt: cover?.alt ?? null,
    };
  },
});

export const create = mutation({
  args: magazineInput,
  returns: v.id("magazines"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "magazines");
    const title = args.title.trim();
    const issueNumber = args.issueNumber.trim();
    if (!title || !issueNumber || !Number.isFinite(args.issueDate)) {
      throw new ConvexError("Le titre, le numéro et la date sont requis.");
    }
    if (args.price !== null && args.price < 0) {
      throw new ConvexError("Le prix ne peut pas être négatif.");
    }
    await validateMagazineFiles(ctx, args.coverImageId, args.pdfStorageId);

    const baseSlug = createSlug(title);
    let slug = baseSlug;
    let suffix = 2;
    while (
      await ctx.db
        .query("magazines")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique()
    ) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const price = args.price ?? undefined;
    const currency = price === undefined ? undefined : args.currency.trim().toUpperCase();
    return await ctx.db.insert("magazines", {
      type: args.type,
      issueNumber,
      title,
      slug,
      issueDate: args.issueDate,
      summary: args.summary.trim() || undefined,
      coverImageId: args.coverImageId,
      pdfStorageId: args.pdfStorageId,
      isPremium: args.isPremium,
      price,
      currency,
      status: args.status,
      createdAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: { magazineId: v.id("magazines"), ...magazineInput },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "magazines");
    const magazine = await ctx.db.get(args.magazineId);
    if (!magazine) {
      throw new ConvexError("Magazine introuvable.");
    }
    const title = args.title.trim();
    const issueNumber = args.issueNumber.trim();
    if (!title || !issueNumber || !Number.isFinite(args.issueDate)) {
      throw new ConvexError("Le titre, le numéro et la date sont requis.");
    }
    if (args.price !== null && args.price < 0) {
      throw new ConvexError("Le prix ne peut pas être négatif.");
    }
    await validateMagazineFiles(ctx, args.coverImageId, args.pdfStorageId);

    const baseSlug = createSlug(title);
    let slug = baseSlug;
    let suffix = 2;
    while (true) {
      const existing = await ctx.db
        .query("magazines")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique();
      if (!existing || existing._id === magazine._id) {
        break;
      }
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const oldPdfStorageId = magazine.pdfStorageId;
    const price = args.price ?? undefined;
    const currency = price === undefined ? undefined : args.currency.trim().toUpperCase();
    await ctx.db.patch(magazine._id, {
      type: args.type,
      issueNumber,
      title,
      slug,
      issueDate: args.issueDate,
      summary: args.summary.trim() || undefined,
      coverImageId: args.coverImageId,
      pdfStorageId: args.pdfStorageId,
      isPremium: args.isPremium,
      price,
      currency,
      status: args.status,
    });
    if (oldPdfStorageId && oldPdfStorageId !== args.pdfStorageId) {
      await removeUnreferencedPdf(ctx, oldPdfStorageId);
    }
    return null;
  },
});

export const remove = mutation({
  args: { magazineId: v.id("magazines") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "magazines");
    const magazine = await ctx.db.get(args.magazineId);
    if (!magazine) {
      throw new ConvexError("Magazine introuvable.");
    }
    await ctx.db.delete(magazine._id);
    if (magazine.pdfStorageId) {
      await removeUnreferencedPdf(ctx, magazine.pdfStorageId);
    }
    return null;
  },
});

export const getForReading = query({
  args: { slug: v.string() },
  returns: v.union(publicMagazine, v.null()),
  handler: async (ctx, args) => {
    const magazine = await ctx.db
      .query("magazines")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!magazine || magazine.status !== "published") {
      return null;
    }

    const user = await getCurrentAppUser(ctx);
    const profile = user
      ? await ctx.db
          .query("profiles")
          .withIndex("by_user", (q) => q.eq("userId", user.appUserId))
          .unique()
      : null;
    const isPremium = magazine.isPremium ?? false;
    const hasPremiumAccess =
      profile?.status === "active" && profile.membershipTier === "premium";
    const cover = magazine.coverImageId
      ? await ctx.db.get(magazine.coverImageId)
      : null;
    return {
      type: magazine.type,
      issueNumber: magazine.issueNumber,
      title: magazine.title,
      slug: magazine.slug,
      issueDate: magazine.issueDate,
      summary: magazine.summary ?? null,
      isPremium,
      price: magazine.price ?? null,
      currency: magazine.currency ?? null,
      coverUrl: cover ? await ctx.storage.getUrl(cover.storageId) : null,
      coverAlt: cover?.alt ?? null,
      hasAccess: !isPremium || hasPremiumAccess,
      hasPdf: magazine.pdfStorageId !== undefined,
    };
  },
});

export const getPdfAccess = internalQuery({
  args: { slug: v.string() },
  returns: v.union(
    v.object({
      status: v.literal("available"),
      storageId: v.id("_storage"),
      issueNumber: v.string(),
    }),
    v.object({ status: v.literal("forbidden") }),
    v.object({ status: v.literal("unavailable") }),
    v.null(),
  ),
  handler: async (ctx, args) => {
    const magazine = await ctx.db
      .query("magazines")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!magazine || magazine.status !== "published") {
      return null;
    }
    if (!magazine.pdfStorageId) {
      return { status: "unavailable" as const };
    }

    if (magazine.isPremium) {
      const user = await getCurrentAppUser(ctx);
      const profile = user
        ? await ctx.db
            .query("profiles")
            .withIndex("by_user", (q) => q.eq("userId", user.appUserId))
            .unique()
        : null;
      if (profile?.status !== "active" || profile.membershipTier !== "premium") {
        return { status: "forbidden" as const };
      }
    }

    return {
      status: "available" as const,
      storageId: magazine.pdfStorageId,
      issueNumber: magazine.issueNumber,
    };
  },
});
