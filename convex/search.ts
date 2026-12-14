import {
  paginationOptsValidator,
  paginationResultValidator,
} from "convex/server";
import { query } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentAppUser } from "./auth";

const searchResultValidator = v.object({
  title: v.string(),
  excerpt: v.string(),
  slug: v.string(),
  category: v.string(),
  publishedAt: v.union(v.number(), v.null()),
  coverUrl: v.union(v.string(), v.null()),
});

const publicArticleValidator = v.object({
  title: v.string(),
  excerpt: v.string(),
  excerptContent: v.any(),
  slug: v.string(),
  category: v.string(),
  publishedAt: v.union(v.number(), v.null()),
  isPremium: v.boolean(),
  coverUrl: v.union(v.string(), v.null()),
  coverAlt: v.union(v.string(), v.null()),
});

const publicCategoryValidator = v.object({
  _id: v.id("categories"),
  name: v.string(),
  slug: v.string(),
});

const publicMagazineValidator = v.object({
  type: v.union(v.literal("biweekly"), v.literal("special")),
  issueNumber: v.string(),
  title: v.string(),
  slug: v.string(),
  issueDate: v.number(),
  summary: v.union(v.string(), v.null()),
});

const currentMembershipValidator = v.object({
  isAuthenticated: v.boolean(),
  membershipTier: v.union(v.literal("free"), v.literal("premium")),
  hasPremiumAccess: v.boolean(),
});

export const getCurrentMembership = query({
  args: {},
  returns: currentMembershipValidator,
  handler: async (ctx) => {
    const user = await getCurrentAppUser(ctx);
    if (!user) {
      return {
        isAuthenticated: false,
        membershipTier: "free" as const,
        hasPremiumAccess: false,
      };
    }

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", user.appUserId))
      .unique();
    const hasPremiumAccess =
      profile?.status === "active" && profile.membershipTier === "premium";

    return {
      isAuthenticated: true,
      membershipTier: hasPremiumAccess ? ("premium" as const) : ("free" as const),
      hasPremiumAccess,
    };
  },
});

export const listPublicMagazines = query({
  args: {},
  returns: v.array(publicMagazineValidator),
  handler: async (ctx) => {
    const magazines = await ctx.db
      .query("magazines")
      .withIndex("by_status_and_issueDate", (q) =>
        q.eq("status", "published"),
      )
      .order("desc")
      .take(30);

    return magazines.map((magazine) => ({
      type: magazine.type,
      issueNumber: magazine.issueNumber,
      title: magazine.title,
      slug: magazine.slug,
      issueDate: magazine.issueDate,
      summary: magazine.summary ?? null,
    }));
  },
});

export const searchPublishedArticles = query({
  args: {
    searchTerm: v.string(),
    paginationOpts: paginationOptsValidator,
  },
  returns: paginationResultValidator(searchResultValidator),
  handler: async (ctx, args) => {
    const searchTerm = args.searchTerm.trim();
    if (searchTerm.length < 2) {
      return {
        page: [],
        isDone: true,
        continueCursor: "",
      };
    }

    const results = await ctx.db
      .query("articles")
      .withSearchIndex("search_title", (q) =>
        q.search("searchText", searchTerm).eq("status", "published"),
      )
      .paginate(args.paginationOpts);

    const page = await Promise.all(
      results.page.map(async (article) => {
        const [category, coverImage] = await Promise.all([
          ctx.db.get(article.categoryId),
          article.coverImageId
            ? ctx.db.get(article.coverImageId)
            : Promise.resolve(null),
        ]);
        const coverUrl = coverImage
          ? await ctx.storage.getUrl(coverImage.storageId)
          : null;

        return {
          title: article.title,
          excerpt: article.excerpt,
          slug: article.slug,
          category: category?.name ?? "Économie",
          publishedAt: article.publishedAt ?? null,
          coverUrl,
        };
      }),
    );

    return {
      ...results,
      page,
    };
  },
});

export const listPublicCategories = query({
  args: {},
  returns: v.array(publicCategoryValidator),
  handler: async (ctx) => {
    const categories = await ctx.db
      .query("categories")
      .withIndex("by_status_showInMenu_order", (q) =>
        q.eq("status", "published").eq("showInMenu", true),
      )
      .order("asc")
      .take(20);

    return categories.map(({ _id, name, slug }) => ({ _id, name, slug }));
  },
});

export const getFeaturedArticles = query({
  args: {},
  returns: v.array(publicArticleValidator),
  handler: async (ctx) => {
    const articles = await ctx.db
      .query("articles")
      .withIndex("by_status_and_isFeatured_and_publishedAt", (q) =>
        q.eq("status", "published").eq("isFeatured", true),
      )
      .order("desc")
      .take(4);

    return await Promise.all(
      articles.map(async (article) => {
        const [category, cover] = await Promise.all([
          ctx.db.get(article.categoryId),
          article.coverImageId
            ? ctx.db.get(article.coverImageId)
            : Promise.resolve(null),
        ]);
        return {
          title: article.title,
          excerpt: article.excerpt,
          excerptContent: article.excerptContent ?? null,
          slug: article.slug,
          category: category?.name ?? "Économie",
          publishedAt: article.publishedAt ?? null,
          isPremium: article.isPremium,
          coverUrl: cover ? await ctx.storage.getUrl(cover.storageId) : null,
          coverAlt: cover?.alt ?? null,
        };
      }),
    );
  },
});

export const getHomeCategorySections = query({
  args: { paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(
    v.object({
      category: publicCategoryValidator,
      articles: v.array(publicArticleValidator),
    }),
  ),
  handler: async (ctx, args) => {
    const results = await ctx.db
      .query("categories")
      .withIndex("by_status_showOnHome_order", (q) =>
        q.eq("status", "published").eq("showOnHome", true),
      )
      .order("asc")
      .paginate(args.paginationOpts);

    const page = await Promise.all(
      results.page.map(async (category) => {
        const articles = await ctx.db
          .query("articles")
          .withIndex("by_category_status_publishedAt", (q) =>
            q.eq("categoryId", category._id).eq("status", "published"),
          )
          .order("desc")
          .take(4);
        const publicArticles = await Promise.all(
          articles.map(async (article) => {
            const cover = article.coverImageId
              ? await ctx.db.get(article.coverImageId)
              : null;
            return {
              title: article.title,
              excerpt: article.excerpt,
              excerptContent: article.excerptContent ?? null,
              slug: article.slug,
              category: category.name,
              publishedAt: article.publishedAt ?? null,
              isPremium: article.isPremium,
              coverUrl: cover ? await ctx.storage.getUrl(cover.storageId) : null,
              coverAlt: cover?.alt ?? null,
            };
          }),
        );

        return {
          category: {
            _id: category._id,
            name: category.name,
            slug: category.slug,
          },
          articles: publicArticles,
        };
      }),
    );

    return { ...results, page };
  },
});

export const getPublicCategoryBySlug = query({
  args: { slug: v.string() },
  returns: v.union(publicCategoryValidator, v.null()),
  handler: async (ctx, args) => {
    const category = await ctx.db
      .query("categories")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!category || category.status !== "published") {
      return null;
    }

    return {
      _id: category._id,
      name: category.name,
      slug: category.slug,
    };
  },
});

export const listPublishedArticlesByCategory = query({
  args: {
    categoryId: v.id("categories"),
    paginationOpts: paginationOptsValidator,
  },
  returns: paginationResultValidator(publicArticleValidator),
  handler: async (ctx, args) => {
    const category = await ctx.db.get(args.categoryId);
    if (!category || category.status !== "published") {
      return {
        page: [],
        isDone: true,
        continueCursor: "",
      };
    }

    const results = await ctx.db
      .query("articles")
      .withIndex("by_category_status_publishedAt", (q) =>
        q.eq("categoryId", category._id).eq("status", "published"),
      )
      .order("desc")
      .paginate(args.paginationOpts);
    const page = await Promise.all(
      results.page.map(async (article) => {
        const cover = article.coverImageId
          ? await ctx.db.get(article.coverImageId)
          : null;
        return {
          title: article.title,
          excerpt: article.excerpt,
          excerptContent: article.excerptContent ?? null,
          slug: article.slug,
          category: category.name,
          publishedAt: article.publishedAt ?? null,
          isPremium: article.isPremium,
          coverUrl: cover ? await ctx.storage.getUrl(cover.storageId) : null,
          coverAlt: cover?.alt ?? null,
        };
      }),
    );

    return { ...results, page };
  },
});

export const getPublishedArticleForReader = query({
  args: { slug: v.string() },
  returns: v.union(
    v.object({
      title: v.string(),
      excerpt: v.string(),
      authorName: v.string(),
      category: v.string(),
      categorySlug: v.union(v.string(), v.null()),
      publishedAt: v.union(v.number(), v.null()),
      readingTime: v.number(),
      isPremium: v.boolean(),
      membershipTier: v.union(v.literal("free"), v.literal("premium")),
      hasAccess: v.boolean(),
      content: v.any(),
    }),
    v.null(),
  ),
  handler: async (ctx, args) => {
    const article = await ctx.db
      .query("articles")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!article || article.status !== "published") {
      return null;
    }

    const user = await getCurrentAppUser(ctx);
    const [profile, authorProfile] = await Promise.all([
      user
        ? ctx.db
            .query("profiles")
            .withIndex("by_user", (q) => q.eq("userId", user.appUserId))
            .unique()
        : Promise.resolve(null),
      ctx.db
        .query("profiles")
        .withIndex("by_user", (q) => q.eq("userId", article.authorId))
        .unique(),
    ]);
    const membershipTier: "free" | "premium" =
      profile?.status === "active" && profile.membershipTier === "premium"
        ? "premium"
        : "free";
    const hasAccess = !article.isPremium || membershipTier === "premium";
    const category = await ctx.db.get(article.categoryId);

    return {
      title: article.title,
      excerpt: article.excerpt,
      authorName:
        authorProfile?.status === "active"
          ? authorProfile.authorName?.trim() ||
            authorProfile.name.trim() ||
            "Rédaction Axe Capital"
          : "Rédaction Axe Capital",
      category: category?.name ?? "Économie",
      categorySlug: category?.slug ?? null,
      publishedAt: article.publishedAt ?? null,
      readingTime: article.readingTime,
      isPremium: article.isPremium,
      membershipTier,
      hasAccess,
      content: hasAccess ? article.content : null,
    };
  },
});

export const getPublishedArticleCover = query({
  args: { slug: v.string() },
  returns: v.union(
    v.object({
      url: v.union(v.string(), v.null()),
      alt: v.string(),
      caption: v.union(v.string(), v.null()),
    }),
    v.null(),
  ),
  handler: async (ctx, args) => {
    const article = await ctx.db
      .query("articles")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!article || article.status !== "published" || !article.coverImageId) {
      return null;
    }

    const media = await ctx.db.get(article.coverImageId);
    if (!media) {
      return null;
    }
    return {
      url: await ctx.storage.getUrl(media.storageId),
      alt: media.alt,
      caption: article.coverCaption ?? null,
    };
  },
});
