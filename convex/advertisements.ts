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
  startsAt: v.union(v.number(), v.null()),
  endsAt: v.union(v.number(), v.null()),
  createdAt: v.number(),
  updatedAt: v.number(),
});

const publicAdvertisementResult = v.object({
  _id: v.id("advertisements"),
  title: v.string(),
  imageUrl: v.union(v.string(), v.null()),
  destinationUrl: v.string(),
});

function normalizeDestinationUrl(value: string) {
  const trimmed = value.trim();

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    try {
      const internalUrl = new URL(
        trimmed,
        "https://Axe Capital.internal.invalid",
      );
      if (internalUrl.origin !== "https://Axe Capital.internal.invalid") {
        throw new Error("Destination is not a local path.");
      }
      return `${internalUrl.pathname}${internalUrl.search}${internalUrl.hash}`;
    } catch {
      throw new ConvexError(
        "Veuillez saisir un chemin interne ou une URL de destination valide.",
      );
    }
  }

  let url: URL;

  try {
    url = new URL(trimmed);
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
  args: {
    paginationOpts: paginationOptsValidator,
    searchTerm: v.string(),
    statusFilter: v.union(
      v.literal("all"),
      v.literal("draft"),
      v.literal("active"),
      v.literal("paused"),
      v.literal("archived"),
    ),
  },
  returns: paginationResultValidator(adminAdvertisementResult),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "advertisements");
    const searchTerm = args.searchTerm.trim();
    const statusFilter = args.statusFilter;
    const page =
      searchTerm.length > 0
        ? await ctx.db
            .query("advertisements")
            .withSearchIndex("search_title", (q) => {
              const search = q.search("title", searchTerm);
              return statusFilter === "all"
                ? search
                : search.eq("status", statusFilter);
            })
            .paginate(args.paginationOpts)
        : statusFilter === "all"
          ? await ctx.db
              .query("advertisements")
              .withIndex("by_createdAt")
              .order("desc")
              .paginate(args.paginationOpts)
          : await ctx.db
              .query("advertisements")
              .withIndex("by_status_and_createdAt", (q) =>
                q.eq("status", statusFilter),
              )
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
            startsAt: advertisement.startsAt ?? null,
            endsAt: advertisement.endsAt ?? null,
            createdAt: advertisement.createdAt,
            updatedAt: advertisement.updatedAt,
          };
        }),
      ),
    };
  },
});

export const listForHome = query({
  args: { now: v.number() },
  returns: v.array(publicAdvertisementResult),
  handler: async (ctx, args) => {
    const candidates = await ctx.db
      .query("advertisements")
      .withIndex("by_status_and_endsAt", (q) =>
        q.eq("status", "active").gte("endsAt", args.now),
      )
      .order("asc")
      .take(100);
    const activeAdvertisements = candidates
      .filter(
        (advertisement) =>
          advertisement.startsAt !== undefined &&
          advertisement.startsAt <= args.now &&
          advertisement.endsAt !== undefined &&
          advertisement.endsAt >= args.now,
      )
      .slice(0, 2);

    return await Promise.all(
      activeAdvertisements.map(async (advertisement) => {
        const media = await ctx.db.get(advertisement.imageId);
        const imageUrl = media
          ? await ctx.storage.getUrl(media.storageId)
          : null;

        return {
          _id: advertisement._id,
          title: advertisement.title,
          imageUrl,
          destinationUrl: advertisement.destinationUrl,
        };
      }),
    );
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    imageId: v.id("media"),
    destinationUrl: v.string(),
    status: advertisementStatus,
    startsAt: v.number(),
    endsAt: v.number(),
  },
  returns: v.id("advertisements"),
  handler: async (ctx, args) => {
    const user = await requireAdmin(ctx, "advertisements");
    const title = args.title.trim();
    const destinationUrl = normalizeDestinationUrl(args.destinationUrl);

    if (!title || title.length > 160) {
      throw new ConvexError("Le titre doit contenir de 1 à 160 caractères.");
    }
    if (destinationUrl.length > 2048) {
      throw new ConvexError("L’URL de destination est trop longue.");
    }
    if (
      !Number.isFinite(args.startsAt) ||
      !Number.isFinite(args.endsAt) ||
      args.endsAt <= args.startsAt
    ) {
      throw new ConvexError("La période de diffusion doit avoir une fin après son début.");
    }

    await ensureAdvertisementImageExists(ctx, args.imageId);
    const now = Date.now();

    return await ctx.db.insert("advertisements", {
      title,
      imageId: args.imageId,
      destinationUrl,
      status: args.status,
      startsAt: args.startsAt,
      endsAt: args.endsAt,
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
    startsAt: v.number(),
    endsAt: v.number(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireAdmin(ctx, "advertisements");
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
    if (
      !Number.isFinite(args.startsAt) ||
      !Number.isFinite(args.endsAt) ||
      args.endsAt <= args.startsAt
    ) {
      throw new ConvexError("La période de diffusion doit avoir une fin après son début.");
    }

    await ensureAdvertisementImageExists(ctx, args.imageId);
    await ctx.db.patch(advertisement._id, {
      title,
      imageId: args.imageId,
      destinationUrl,
      status: args.status,
      startsAt: args.startsAt,
      endsAt: args.endsAt,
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
    const user = await requireAdmin(ctx, "advertisements");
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
