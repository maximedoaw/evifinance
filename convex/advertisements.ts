import {
  paginationOptsValidator,
  paginationResultValidator,
} from "convex/server";
import { ConvexError, v } from "convex/values";

import { requireAdmin } from "./adminAuth";
import { mutation, query } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

const advertisementStatus = v.union(
  v.literal("draft"),
  v.literal("active"),
  v.literal("paused"),
  v.literal("archived"),
);

const adminAdvertisementResult = v.object({
  _id: v.id("advertisements"),
  title: v.string(),
  imageId: v.id("media"),
  imageUrl: v.union(v.string(), v.null()),
  destinationUrl: v.string(),
  status: advertisementStatus,
  createdAt: v.number(),
  updatedAt: v.number(),
});

function normalizeDestinationUrl(value: string) {
  let url: URL;

  try {
    url = new URL(value.trim());
  } catch {
    throw new ConvexError("Veuillez saisir une URL de destination valide.");
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new ConvexError("L’URL doit commencer par http:// ou https://.");
  }

  return url.toString();
}

async function ensureAdvertisementImageExists(
  ctx: Parameters<typeof requireAdmin>[0],
  imageId: Id<"media">,
) {
  const image = await ctx.db.get(imageId);

  if (!image || !image.contentType.startsWith("image/")) {
    throw new ConvexError("Veuillez choisir un visuel publicitaire valide.");
  }
}

export const listForAdmin = query({
  args: { paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(adminAdvertisementResult),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const page = await ctx.db
      .query("advertisements")
      .withIndex("by_createdAt")
      .order("desc")
      .paginate(args.paginationOpts);

    return {
      ...page,
      page: await Promise.all(
        page.page.map(async (advertisement) => {
          const image = await ctx.db.get(advertisement.imageId);
          const imageUrl = image
            ? await ctx.storage.getUrl(image.storageId)
            : null;

          return {
            _id: advertisement._id,
            title: advertisement.title,
            imageId: advertisement.imageId,
            imageUrl,
            destinationUrl: advertisement.destinationUrl,
            status: advertisement.status,
            createdAt: advertisement.createdAt,
            updatedAt: advertisement.updatedAt,
          };
        }),
      ),
    };
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    imageId: v.id("media"),
    destinationUrl: v.string(),
    status: advertisementStatus,
  },
  returns: v.id("advertisements"),
  handler: async (ctx, args) => {
    const user = await requireAdmin(ctx);
    const title = args.title.trim();
    const destinationUrl = normalizeDestinationUrl(args.destinationUrl);

    if (!title || title.length > 160) {
      throw new ConvexError("Le titre doit contenir de 1 à 160 caractères.");
    }
    if (destinationUrl.length > 2048) {
      throw new ConvexError("L’URL de destination est trop longue.");
    }

    await ensureAdvertisementImageExists(ctx, args.imageId);
    const now = Date.now();

    return await ctx.db.insert("advertisements", {
      title,
      imageId: args.imageId,
      destinationUrl,
      status: args.status,
      createdBy: user.appUserId,
      updatedBy: user.appUserId,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    advertisementId: v.id("advertisements"),
    title: v.string(),
    imageId: v.id("media"),
    destinationUrl: v.string(),
    status: advertisementStatus,
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireAdmin(ctx);
    const advertisement = await ctx.db.get(args.advertisementId);

    if (!advertisement) {
      throw new ConvexError("Publicité introuvable.");
    }

    const title = args.title.trim();
    const destinationUrl = normalizeDestinationUrl(args.destinationUrl);

    if (!title || title.length > 160) {
      throw new ConvexError("Le titre doit contenir de 1 à 160 caractères.");
    }
    if (destinationUrl.length > 2048) {
      throw new ConvexError("L’URL de destination est trop longue.");
    }

    await ensureAdvertisementImageExists(ctx, args.imageId);
    await ctx.db.patch(advertisement._id, {
      title,
      imageId: args.imageId,
      destinationUrl,
      status: args.status,
      updatedBy: user.appUserId,
      updatedAt: Date.now(),
    });

    return null;
  },
});

export const archive = mutation({
  args: { advertisementId: v.id("advertisements") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireAdmin(ctx);
    const advertisement = await ctx.db.get(args.advertisementId);

    if (!advertisement) {
      throw new ConvexError("Publicité introuvable.");
    }

    await ctx.db.patch(advertisement._id, {
      status: "archived",
      updatedBy: user.appUserId,
      updatedAt: Date.now(),
    });

    return null;
  },
});
