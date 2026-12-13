import {
  paginationOptsValidator,
  paginationResultValidator,
} from "convex/server";
import { ConvexError, v } from "convex/values";

import { requireAdmin } from "./adminAuth";
import { mutation, query } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

const videoStatus = v.union(
  v.literal("draft"),
  v.literal("published"),
  v.literal("archived"),
);

const adminVideoResult = v.object({
  _id: v.id("videos"),
  title: v.string(),
  description: v.union(v.string(), v.null()),
  youtubeUrl: v.string(),
  videoId: v.string(),
  status: videoStatus,
  createdAt: v.number(),
  updatedAt: v.number(),
});

const publicVideoResult = v.object({
  _id: v.id("videos"),
  title: v.string(),
  description: v.union(v.string(), v.null()),
  youtubeUrl: v.string(),
  videoId: v.string(),
});

function parseYouTubeLink(value: string) {
  let url: URL;

  try {
    url = new URL(value.trim());
  } catch {
    throw new ConvexError("Veuillez saisir un lien YouTube valide.");
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new ConvexError("Veuillez saisir un lien YouTube valide.");
  }

  const hostname = url.hostname
    .toLowerCase()
    .replace(/^www\./, "")
    .replace(/^m\./, "");
  let videoId: string | undefined;

  if (hostname === "youtu.be") {
    videoId = url.pathname.split("/").filter(Boolean)[0];
  } else if (hostname === "youtube.com") {
    if (url.pathname === "/watch") {
      videoId = url.searchParams.get("v") ?? undefined;
    } else {
      videoId = url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1];
    }
  }

  if (!videoId || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
    throw new ConvexError("Veuillez saisir un lien YouTube valide.");
  }

  return { youtubeUrl: url.toString(), videoId };
}

async function ensureVideoIsUnique(
  ctx: Parameters<typeof requireAdmin>[0],
  videoId: string,
  exceptId?: Id<"videos">,
) {
  const existing = await ctx.db
    .query("videos")
    .withIndex("by_videoId", (q) => q.eq("videoId", videoId))
    .unique();

  if (existing && existing._id !== exceptId) {
    throw new ConvexError("Cette vidéo YouTube est déjà enregistrée.");
  }
}

export const listPublished = query({
  args: { paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(publicVideoResult),
  handler: async (ctx, args) => {
    const page = await ctx.db
      .query("videos")
      .withIndex("by_status_and_createdAt", (q) =>
        q.eq("status", "published"),
      )
      .order("desc")
      .paginate(args.paginationOpts);

    return {
      ...page,
      page: page.page.map((video) => ({
        _id: video._id,
        title: video.title,
        description: video.description ?? null,
        youtubeUrl: video.youtubeUrl,
        videoId: video.videoId,
      })),
    };
  },
});

export const listForAdmin = query({
  args: {
    paginationOpts: paginationOptsValidator,
    searchTerm: v.string(),
  },
  returns: paginationResultValidator(adminVideoResult),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "videos");
    const searchTerm = args.searchTerm.trim();
    const page =
      searchTerm.length > 0
        ? await ctx.db
            .query("videos")
            .withSearchIndex("search_title", (q) =>
              q.search("title", searchTerm),
            )
            .paginate(args.paginationOpts)
        : await ctx.db
            .query("videos")
            .withIndex("by_createdAt")
            .order("desc")
            .paginate(args.paginationOpts);

    return {
      ...page,
      page: page.page.map((video) => ({
        _id: video._id,
        title: video.title,
        description: video.description ?? null,
        youtubeUrl: video.youtubeUrl,
        videoId: video.videoId,
        status: video.status,
        createdAt: video.createdAt,
        updatedAt: video.updatedAt,
      })),
    };
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    youtubeUrl: v.string(),
    status: videoStatus,
  },
  returns: v.id("videos"),
  handler: async (ctx, args) => {
    const user = await requireAdmin(ctx, "videos");
    const title = args.title.trim();
    if (!title) {
      throw new ConvexError("Le titre de la vidéo est requis.");
    }

    const parsedLink = parseYouTubeLink(args.youtubeUrl);
    await ensureVideoIsUnique(ctx, parsedLink.videoId);
    const now = Date.now();

    return await ctx.db.insert("videos", {
      title,
      description: args.description.trim() || undefined,
      ...parsedLink,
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
    videoRecordId: v.id("videos"),
    title: v.string(),
    description: v.string(),
    youtubeUrl: v.string(),
    status: videoStatus,
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireAdmin(ctx, "videos");
    const video = await ctx.db.get(args.videoRecordId);
    if (!video) {
      throw new ConvexError("Vidéo introuvable.");
    }

    const title = args.title.trim();
    if (!title) {
      throw new ConvexError("Le titre de la vidéo est requis.");
    }

    const parsedLink = parseYouTubeLink(args.youtubeUrl);
    await ensureVideoIsUnique(ctx, parsedLink.videoId, video._id);

    await ctx.db.patch(video._id, {
      title,
      description: args.description.trim() || undefined,
      ...parsedLink,
      status: args.status,
      updatedBy: user.appUserId,
      updatedAt: Date.now(),
    });

    return null;
  },
});

export const remove = mutation({
  args: { videoRecordId: v.id("videos") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "videos");
    const video = await ctx.db.get(args.videoRecordId);
    if (!video) {
      throw new ConvexError("Vidéo introuvable.");
    }

    await ctx.db.delete(video._id);
    return null;
  },
});
