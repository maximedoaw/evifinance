import { adminPermissionValues, requireAdmin } from "./adminAuth";
import { mutation, query, type MutationCtx } from "./_generated/server";
import {
  paginationOptsValidator,
  paginationResultValidator,
} from "convex/server";
import { ConvexError, v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import schema from "./schema";

const articleStatus = v.union(
  v.literal("draft"),
  v.literal("review"),
  v.literal("scheduled"),
  v.literal("published"),
  v.literal("archived"),
);

const publicationStatus = v.union(
  v.literal("draft"),
  v.literal("published"),
  v.literal("archived"),
);

const breakingStatus = v.union(
  v.literal("scheduled"),
  v.literal("active"),
  v.literal("archived"),
);

const articleResult = v.object({
  _id: v.id("articles"),
  title: v.string(),
  slug: v.string(),
  excerpt: v.string(),
  categoryId: v.id("categories"),
  categoryName: v.string(),
  status: articleStatus,
  isPremium: v.boolean(),
  isFeatured: v.boolean(),
  isPinned: v.boolean(),
  readingTime: v.number(),
  updatedAt: v.number(),
});

const categoryResult = v.object({
  _id: v.id("categories"),
  name: v.string(),
  slug: v.string(),
  description: v.union(v.string(), v.null()),
  order: v.number(),
  showInMenu: v.boolean(),
  showOnHome: v.boolean(),
  status: publicationStatus,
});

const tagResult = v.object({
  _id: v.id("tags"),
  name: v.string(),
  slug: v.string(),
  description: v.union(v.string(), v.null()),
});

const pageResult = v.object({
  _id: v.id("pages"),
  title: v.string(),
  slug: v.string(),
  status: publicationStatus,
  updatedAt: v.number(),
});

const breakingNewsResult = v.object({
  _id: v.id("breakingNews"),
  title: v.string(),
  url: v.union(v.string(), v.null()),
  startsAt: v.number(),
  endsAt: v.union(v.number(), v.null()),
  status: breakingStatus,
});

const normalizeSlug = (slug: string) => slug.trim().toLowerCase();
const maxArticleTags = 8;

async function getSelectedArticleTags(
  ctx: MutationCtx,
  tagIds: Id<"tags">[],
  tagNames: string[],
) {
  if (tagIds.length + tagNames.length > maxArticleTags) {
    throw new ConvexError(`Un article ne peut pas avoir plus de ${maxArticleTags} tags.`);
  }
  if (new Set(tagIds).size !== tagIds.length) {
    throw new ConvexError("Un même tag ne peut pas être associé plusieurs fois.");
  }

  const selectedTags = await Promise.all(tagIds.map((tagId) => ctx.db.get(tagId)));
  if (selectedTags.some((tag) => tag === null)) {
    throw new ConvexError("Un des tags sélectionnés n’existe plus.");
  }

  const tagsById = new Map(
    selectedTags
      .filter((tag): tag is Doc<"tags"> => tag !== null)
      .map((tag) => [tag._id, tag]),
  );
  const uniqueNames = new Map<string, string>();
  for (const rawName of tagNames) {
    const name = rawName.trim();
    const slug = slugifyTitle(name, "");
    if (!name || name.length > 60 || !slug) {
      throw new ConvexError("Chaque mot-clé doit contenir de 1 à 60 caractères valides.");
    }
    if (!uniqueNames.has(slug)) {
      uniqueNames.set(slug, name);
    }
  }

  for (const [slug, name] of uniqueNames) {
    const existing = await ctx.db
      .query("tags")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    const tagId =
      existing?._id ??
      (await ctx.db.insert("tags", {
        name,
        slug,
      }));
    if (!tagsById.has(tagId)) {
      const tag = await ctx.db.get(tagId);
      if (!tag) {
        throw new ConvexError("Impossible de charger un mot-clé sélectionné.");
      }
      tagsById.set(tagId, tag);
    }
  }

  if (tagsById.size > maxArticleTags) {
    throw new ConvexError(`Un article ne peut pas avoir plus de ${maxArticleTags} tags.`);
  }
  return [...tagsById.values()];
}

async function replaceArticleTags(
  ctx: MutationCtx,
  articleId: Id<"articles">,
  tags: Doc<"tags">[],
) {
  for await (const relation of ctx.db
    .query("articleTags")
    .withIndex("by_article", (q) => q.eq("articleId", articleId))) {
    await ctx.db.delete(relation._id);
  }
  for (const tag of tags) {
    await ctx.db.insert("articleTags", {
      articleId,
      tagId: tag._id,
    });
  }
}

const slugifyTitle = (title: string, fallback: string) =>
  title
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || fallback;

const parseEditorContent = (content: string): unknown => {
  try {
    const parsed: unknown = JSON.parse(content);
    return parsed;
  } catch {
    return content;
  }
};

async function ensureFeaturedCapacity(
  ctx: MutationCtx,
  shouldBeFeatured: boolean,
  currentArticleId?: Id<"articles">,
) {
  if (!shouldBeFeatured) {
    return;
  }

  const featuredArticles = await ctx.db
    .query("articles")
    .withIndex("by_status_and_isFeatured_and_publishedAt", (q) =>
      q.eq("status", "published").eq("isFeatured", true),
    )
    .take(5);
  const otherFeaturedCount = featuredArticles.filter(
    (article) => article._id !== currentArticleId,
  ).length;

  if (otherFeaturedCount >= 4) {
    throw new ConvexError(
      "La page d’accueil affiche au maximum quatre articles à la une.",
    );
  }
}

export const listArticles = query({
  args: {
    searchTerm: v.string(),
    categoryId: v.union(v.id("categories"), v.null()),
    featuredOnly: v.boolean(),
    sortDirection: v.union(v.literal("asc"), v.literal("desc")),
    paginationOpts: paginationOptsValidator,
  },
  returns: paginationResultValidator(articleResult),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "articles");
    const searchTerm = args.searchTerm.trim();
    const categoryId = args.categoryId;
    let page;
    if (searchTerm.length >= 2) {
      const searchQuery = ctx.db
        .query("articles")
        .withSearchIndex("search_title", (q) => {
          const search = q.search("searchText", searchTerm);
          return categoryId
            ? search.eq("categoryId", categoryId)
            : search;
        });
      page = args.featuredOnly
        ? await searchQuery
            .filter((q) =>
              q.and(
                q.eq(q.field("status"), "published"),
                q.eq(q.field("isFeatured"), true),
              ),
            )
            .paginate(args.paginationOpts)
        : await searchQuery.paginate(args.paginationOpts);
    } else if (args.featuredOnly) {
      page = await ctx.db
        .query("articles")
        .withIndex("by_status_and_isFeatured_and_publishedAt", (q) =>
          q.eq("status", "published").eq("isFeatured", true),
        )
        .filter((q) =>
          categoryId
            ? q.eq(q.field("categoryId"), categoryId)
            : q.eq(q.field("isFeatured"), true),
        )
        .order(args.sortDirection)
        .paginate(args.paginationOpts);
    } else {
      const articlesQuery = categoryId
        ? ctx.db
            .query("articles")
            .withIndex("by_category_and_createdAt", (q) =>
              q.eq("categoryId", categoryId),
            )
            .order(args.sortDirection)
        : ctx.db
            .query("articles")
            .withIndex("by_createdAt")
            .order(args.sortDirection);
      page = await articlesQuery.paginate(args.paginationOpts);
    }

    const articles = await Promise.all(
      page.page.map(async (article) => {
        const category = await ctx.db.get(article.categoryId);
        return {
          _id: article._id,
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          categoryId: article.categoryId,
          categoryName: category?.name ?? "Catégorie supprimée",
          status: article.status,
          isPremium: article.isPremium,
          isFeatured: article.isFeatured,
          isPinned: article.isPinned,
          readingTime: article.readingTime,
          updatedAt: article.updatedAt,
        };
      }),
    );

    return {
      ...page,
      page: articles,
    };
  },
});

export const listCategories = query({
  args: { searchTerm: v.string(), paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(categoryResult),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "categories");
    const searchTerm = args.searchTerm.trim();
    const categoriesQuery =
      searchTerm.length >= 2
        ? ctx.db
            .query("categories")
            .withSearchIndex("search_name", (q) => q.search("name", searchTerm))
        : ctx.db.query("categories").order("desc");
    const page = await categoriesQuery.paginate(args.paginationOpts);

    return {
      ...page,
      page: page.page.map((category) => ({
        _id: category._id,
        name: category.name,
        slug: category.slug,
        description: category.description ?? null,
        order: category.order,
        showInMenu: category.showInMenu,
        showOnHome: category.showOnHome,
        status: category.status,
      })),
    };
  },
});

export const listCategoryOptions = query({
  args: {},
  returns: v.array(categoryResult),
  handler: async (ctx) => {
    await requireAdmin(ctx, ["articles", "categories"]);
    const categories = await ctx.db.query("categories").order("asc").take(100);

    return categories.map((category) => ({
        _id: category._id,
        name: category.name,
        slug: category.slug,
        description: category.description ?? null,
        order: category.order,
        showInMenu: category.showInMenu,
        showOnHome: category.showOnHome,
        status: category.status,
    }));
  },
});

export const listTags = query({
  args: { searchTerm: v.string(), paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(tagResult),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "tags");
    const searchTerm = args.searchTerm.trim();
    const tagsQuery =
      searchTerm.length >= 2
        ? ctx.db
            .query("tags")
            .withSearchIndex("search_name", (q) => q.search("name", searchTerm))
        : ctx.db.query("tags").order("desc");
    const page = await tagsQuery.paginate(args.paginationOpts);
    return {
      ...page,
      page: page.page.map((tag) => ({
        _id: tag._id,
        name: tag.name,
        slug: tag.slug,
        description: tag.description ?? null,
      })),
    };
  },
});

export const listArticleTagOptions = query({
  args: {},
  returns: v.array(
    v.object({
      _id: v.id("tags"),
      name: v.string(),
      slug: v.string(),
      description: v.union(v.string(), v.null()),
    }),
  ),
  handler: async (ctx) => {
    await requireAdmin(ctx, "articles");
    const tags = await ctx.db
      .query("tags")
      .withIndex("by_slug")
      .take(100);
    return tags.map((tag) => ({
      _id: tag._id,
      name: tag.name,
      slug: tag.slug,
      description: tag.description ?? null,
    }));
  },
});

export const listPages = query({
  args: { searchTerm: v.string(), paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(pageResult),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "pages");
    const searchTerm = args.searchTerm.trim();
    const pagesQuery =
      searchTerm.length >= 2
        ? ctx.db
            .query("pages")
            .withSearchIndex("search_title", (q) => q.search("title", searchTerm))
        : ctx.db.query("pages").order("desc");
    const page = await pagesQuery.paginate(args.paginationOpts);
    return {
      ...page,
      page: page.page.map((item) => ({
        _id: item._id,
        title: item.title,
        slug: item.slug,
        status: item.status,
        updatedAt: item.updatedAt,
      })),
    };
  },
});

export const listBreakingNews = query({
  args: { searchTerm: v.string(), paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(breakingNewsResult),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "breakingNews");
    const searchTerm = args.searchTerm.trim();
    const newsQuery =
      searchTerm.length >= 2
        ? ctx.db
            .query("breakingNews")
            .withSearchIndex("search_title", (q) => q.search("title", searchTerm))
        : ctx.db.query("breakingNews").order("desc");
    const page = await newsQuery.paginate(args.paginationOpts);
    return {
      ...page,
      page: page.page.map((item) => ({
        _id: item._id,
        title: item.title,
        url: item.url ?? null,
        startsAt: item.startsAt,
        endsAt: item.endsAt ?? null,
        status: item.status,
      })),
    };
  },
});

export const getArticleForEdit = query({
  args: { articleId: v.id("articles") },
  returns: v.union(schema.doc("articles"), v.null()),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "articles");
    return await ctx.db.get(args.articleId);
  },
});

export const getArticleTagsForEdit = query({
  args: { articleId: v.id("articles") },
  returns: v.array(
    v.object({
      _id: v.id("tags"),
      name: v.string(),
    }),
  ),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "articles");
    const article = await ctx.db.get(args.articleId);
    if (!article) {
      return [];
    }
    const relations = await ctx.db
      .query("articleTags")
      .withIndex("by_article", (q) => q.eq("articleId", args.articleId))
      .take(maxArticleTags);
    const tags = await Promise.all(
      relations.map((relation) => ctx.db.get(relation.tagId)),
    );
    if (tags.some((tag) => tag === null)) {
      throw new ConvexError("Un mot-clé associé à cet article n’existe plus.");
    }
    return tags
      .filter((tag): tag is Doc<"tags"> => tag !== null)
      .map((tag) => ({ _id: tag._id, name: tag.name }));
  },
});

export const getImageUrlForEdit = query({
  args: { mediaId: v.id("media") },
  returns: v.union(
    v.object({ url: v.string(), alt: v.string() }),
    v.null(),
  ),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, adminPermissionValues);
    const media = await ctx.db.get(args.mediaId);
    if (!media) {
      return null;
    }
    const url = await ctx.storage.getUrl(media.storageId);
    return url ? { url, alt: media.alt } : null;
  },
});

export const generateImageUploadUrl = mutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    await requireAdmin(ctx, adminPermissionValues);
    return await ctx.storage.generateUploadUrl();
  },
});

export const registerUploadedImage = mutation({
  args: {
    storageId: v.id("_storage"),
    fileName: v.string(),
    alt: v.string(),
  },
  returns: v.id("media"),
  handler: async (ctx, args) => {
    const user = await requireAdmin(ctx, adminPermissionValues);
    const storedFile = await ctx.db.system.get("_storage", args.storageId);
    if (!storedFile) {
      throw new ConvexError("Fichier téléversé introuvable.");
    }

    const allowedTypes = new Set([
      "image/avif",
      "image/gif",
      "image/jpeg",
      "image/png",
      "image/webp",
    ]);
    if (!storedFile.contentType || !allowedTypes.has(storedFile.contentType)) {
      throw new ConvexError("Format refusé. Utilisez JPEG, PNG, WebP, GIF ou AVIF.");
    }
    if (storedFile.size > 10 * 1024 * 1024) {
      throw new ConvexError("L’image ne doit pas dépasser 10 Mo.");
    }

    const alt = args.alt.trim();
    if (!alt || alt.length > 300) {
      throw new ConvexError("Le texte alternatif doit contenir 1 à 300 caractères.");
    }

    return await ctx.db.insert("media", {
      storageId: args.storageId,
      fileName: args.fileName.trim().replace(/[\\/]/g, "").slice(0, 200),
      contentType: storedFile.contentType,
      size: storedFile.size,
      alt,
      uploadedBy: user.appUserId,
      createdAt: Date.now(),
    });
  },
});

export const getPageForEdit = query({
  args: { pageId: v.id("pages") },
  returns: v.union(schema.doc("pages"), v.null()),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "pages");
    return await ctx.db.get(args.pageId);
  },
});

const articleArgs = {
  title: v.string(),
  excerpt: v.string(),
  excerptContent: v.string(),
  content: v.string(),
  coverImageId: v.union(v.id("media"), v.null()),
  coverCaption: v.string(),
  categoryId: v.id("categories"),
  status: articleStatus,
  isPremium: v.boolean(),
  isFeatured: v.boolean(),
  isPinned: v.boolean(),
  readingTime: v.number(),
  tagIds: v.optional(v.array(v.id("tags"))),
  tagNames: v.optional(v.array(v.string())),
};

export const createArticle = mutation({
  args: articleArgs,
  returns: v.id("articles"),
  handler: async (ctx, args) => {
    const user = await requireAdmin(ctx, "articles");
    const title = args.title.trim();
    const baseSlug = slugifyTitle(title, "article");
    let slug = baseSlug;
    const category = await ctx.db.get(args.categoryId);

    if (!title || !args.excerpt.trim()) {
      throw new ConvexError("Le titre et le résumé sont requis.");
    }
    if (!category || category.status === "archived") {
      throw new ConvexError("Choisissez une catégorie active.");
    }
    const { tagIds = [], tagNames = [], ...articleData } = args;
    const tags = await getSelectedArticleTags(ctx, tagIds, tagNames);
    if (args.status === "published") {
      await ensureFeaturedCapacity(ctx, args.isFeatured);
    }
    let suffix = 2;
    while (
      await ctx.db
        .query("articles")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique()
    ) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    if (args.coverImageId && !(await ctx.db.get(args.coverImageId))) {
      throw new ConvexError("L’image de couverture sélectionnée n’existe plus.");
    }

    const now = Date.now();
    const articleId = await ctx.db.insert("articles", {
      ...articleData,
      title,
      slug,
      excerpt: args.excerpt.trim(),
      excerptContent: parseEditorContent(args.excerptContent),
      content: parseEditorContent(args.content),
      coverImageId: args.coverImageId ?? undefined,
      coverCaption: args.coverCaption.trim() || undefined,
      searchText: `${title} ${args.excerpt} ${tags.map((tag) => tag.name).join(" ")}`,
      authorId: user.appUserId,
      publishedAt: args.status === "published" ? now : undefined,
      scheduledAt: args.status === "scheduled" ? now : undefined,
      readingTime: Math.max(1, Math.round(args.readingTime)),
      views: 0,
      createdAt: now,
      updatedAt: now,
    });
    await replaceArticleTags(ctx, articleId, tags);
    return articleId;
  },
});

export const updateArticle = mutation({
  args: { articleId: v.id("articles"), ...articleArgs },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "articles");
    const article = await ctx.db.get(args.articleId);
    if (!article) {
      throw new ConvexError("Article introuvable.");
    }

    const title = args.title.trim();
    const baseSlug = slugifyTitle(title, "article");
    let slug = baseSlug;
    const category = await ctx.db.get(args.categoryId);
    if (!title || !args.excerpt.trim()) {
      throw new ConvexError("Le titre et le résumé sont requis.");
    }
    if (!category || category.status === "archived") {
      throw new ConvexError("Choisissez une catégorie active.");
    }
    const tags = await getSelectedArticleTags(
      ctx,
      args.tagIds ?? [],
      args.tagNames ?? [],
    );
    if (args.status === "published") {
      await ensureFeaturedCapacity(ctx, args.isFeatured, article._id);
    }

    let suffix = 2;
    while (true) {
      const existing = await ctx.db
        .query("articles")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique();
      if (!existing || existing._id === article._id) {
        break;
      }
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    if (args.coverImageId && !(await ctx.db.get(args.coverImageId))) {
      throw new ConvexError("L’image de couverture sélectionnée n’existe plus.");
    }

    const now = Date.now();
    await ctx.db.patch(article._id, {
      title,
      slug,
      excerpt: args.excerpt.trim(),
      excerptContent: parseEditorContent(args.excerptContent),
      searchText: `${title} ${args.excerpt} ${tags.map((tag) => tag.name).join(" ")}`,
      content: parseEditorContent(args.content),
      coverImageId: args.coverImageId ?? undefined,
      coverCaption: args.coverCaption.trim() || undefined,
      categoryId: args.categoryId,
      status: args.status,
      isPremium: args.isPremium,
      isFeatured: args.isFeatured,
      isPinned: args.isPinned,
      readingTime: Math.max(1, Math.round(args.readingTime)),
      publishedAt:
        args.status === "published"
          ? article.publishedAt ?? now
          : undefined,
      scheduledAt:
        args.status === "scheduled"
          ? article.scheduledAt ?? now
          : undefined,
      updatedAt: now,
    });
    await replaceArticleTags(ctx, article._id, tags);
    return null;
  },
});

export const archiveArticle = mutation({
  args: { articleId: v.id("articles") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "articles");
    const article = await ctx.db.get(args.articleId);
    if (!article) {
      throw new ConvexError("Article introuvable.");
    }
    await ctx.db.patch(article._id, {
      status: "archived",
      publishedAt: undefined,
      scheduledAt: undefined,
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const deleteArticle = mutation({
  args: { articleId: v.id("articles") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "articles");
    const article = await ctx.db.get(args.articleId);
    if (!article) {
      throw new ConvexError("Article introuvable.");
    }

    for await (const relation of ctx.db
      .query("articleCategories")
      .withIndex("by_article", (q) => q.eq("articleId", article._id))) {
      await ctx.db.delete(relation._id);
    }
    for await (const relation of ctx.db
      .query("articleTags")
      .withIndex("by_article", (q) => q.eq("articleId", article._id))) {
      await ctx.db.delete(relation._id);
    }
    for await (const relation of ctx.db
      .query("articleCountries")
      .withIndex("by_article", (q) => q.eq("articleId", article._id))) {
      await ctx.db.delete(relation._id);
    }
    for await (const relation of ctx.db
      .query("folderArticles")
      .withIndex("by_article", (q) => q.eq("articleId", article._id))) {
      await ctx.db.delete(relation._id);
    }
    for await (const news of ctx.db
      .query("breakingNews")
      .withIndex("by_article", (q) => q.eq("articleId", article._id))) {
      await ctx.db.patch(news._id, {
        articleId: undefined,
        url: undefined,
        status: "archived",
      });
    }

    await ctx.db.delete(article._id);
    return null;
  },
});

export const createCategory = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    order: v.number(),
    showInMenu: v.boolean(),
    showOnHome: v.boolean(),
    status: publicationStatus,
  },
  returns: v.id("categories"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "categories");
    const name = args.name.trim();
    const baseSlug = slugifyTitle(name, "categorie");
    let slug = baseSlug;
    if (!name) {
      throw new ConvexError("Le nom de la catégorie est requis.");
    }
    let suffix = 2;
    while (
      await ctx.db
        .query("categories")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique()
    ) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    return await ctx.db.insert("categories", {
      ...args,
      name,
      slug,
      description: args.description.trim() || undefined,
      parentId: undefined,
      order: Math.round(args.order),
      color: undefined,
    });
  },
});

export const updateCategory = mutation({
  args: {
    categoryId: v.id("categories"),
    name: v.string(),
    description: v.string(),
    order: v.number(),
    showInMenu: v.boolean(),
    showOnHome: v.boolean(),
    status: publicationStatus,
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "categories");
    const category = await ctx.db.get(args.categoryId);
    if (!category) {
      throw new ConvexError("Catégorie introuvable.");
    }
    const name = args.name.trim();
    const baseSlug = slugifyTitle(name, "categorie");
    let slug = baseSlug;
    if (!name) {
      throw new ConvexError("Le nom de la catégorie est requis.");
    }
    let suffix = 2;
    while (true) {
      const existing = await ctx.db
        .query("categories")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique();
      if (!existing || existing._id === category._id) {
        break;
      }
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    await ctx.db.patch(category._id, {
      name,
      slug,
      description: args.description.trim() || undefined,
      order: Math.round(args.order),
      showInMenu: args.showInMenu,
      showOnHome: args.showOnHome,
      status: args.status,
    });
    return null;
  },
});

export const reorderDisplayCategories = mutation({
  args: { categoryIds: v.array(v.id("categories")) },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "categories");
    if (new Set(args.categoryIds).size !== args.categoryIds.length) {
      throw new ConvexError("Une catégorie ne peut apparaître qu’une seule fois.");
    }

    const categories = await Promise.all(
      args.categoryIds.map((categoryId) => ctx.db.get(categoryId)),
    );
    const displayableCategories = categories.filter(
      (category): category is NonNullable<typeof category> =>
        category !== null &&
        category.status === "published" &&
        (category.showInMenu || category.showOnHome),
    );
    if (displayableCategories.length !== args.categoryIds.length) {
      throw new ConvexError(
        "La liste contient une catégorie qui n’est plus affichée.",
      );
    }

    for (const [order, category] of displayableCategories.entries()) {
      await ctx.db.patch(category._id, { order: order + 1 });
    }
    return null;
  },
});

export const archiveCategory = mutation({
  args: { categoryId: v.id("categories") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "categories");
    const category = await ctx.db.get(args.categoryId);
    if (!category) {
      throw new ConvexError("Catégorie introuvable.");
    }
    await ctx.db.patch(category._id, {
      status: "archived",
      showInMenu: false,
      showOnHome: false,
    });
    return null;
  },
});

export const createTag = mutation({
  args: { name: v.string(), slug: v.string(), description: v.string() },
  returns: v.id("tags"),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "tags");
    const name = args.name.trim();
    const slug = normalizeSlug(args.slug);
    if (!name || !slug) {
      throw new ConvexError("Le nom et le slug sont requis.");
    }
    if (await ctx.db.query("tags").withIndex("by_slug", (q) => q.eq("slug", slug)).unique()) {
      throw new ConvexError("Ce slug de tag est déjà utilisé.");
    }
    return await ctx.db.insert("tags", {
      name,
      slug,
      description: args.description.trim() || undefined,
    });
  },
});

export const updateTag = mutation({
  args: {
    tagId: v.id("tags"),
    name: v.string(),
    slug: v.string(),
    description: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "tags");
    const tag = await ctx.db.get(args.tagId);
    if (!tag) {
      throw new ConvexError("Tag introuvable.");
    }
    const name = args.name.trim();
    const slug = normalizeSlug(args.slug);
    if (!name || !slug) {
      throw new ConvexError("Le nom et le slug sont requis.");
    }
    const existing = await ctx.db
      .query("tags")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (existing && existing._id !== tag._id) {
      throw new ConvexError("Ce slug de tag est déjà utilisé.");
    }
    await ctx.db.patch(tag._id, {
      name,
      slug,
      description: args.description.trim() || undefined,
    });
    return null;
  },
});

export const deleteTag = mutation({
  args: { tagId: v.id("tags") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "tags");
    const tag = await ctx.db.get(args.tagId);
    if (!tag) {
      throw new ConvexError("Tag introuvable.");
    }
    const relation = await ctx.db
      .query("articleTags")
      .withIndex("by_tag", (q) => q.eq("tagId", tag._id))
      .first();
    if (relation) {
      throw new ConvexError(
        "Ce tag est associé à un article. Retirez d’abord cette association.",
      );
    }
    await ctx.db.delete(tag._id);
    return null;
  },
});

export const createPage = mutation({
  args: {
    title: v.string(),
    slug: v.string(),
    content: v.string(),
    status: publicationStatus,
  },
  returns: v.id("pages"),
  handler: async (ctx, args) => {
    const user = await requireAdmin(ctx, "pages");
    const title = args.title.trim();
    const slug = normalizeSlug(args.slug);
    if (!title || !slug) {
      throw new ConvexError("Le titre et le slug sont requis.");
    }
    if (await ctx.db.query("pages").withIndex("by_slug", (q) => q.eq("slug", slug)).unique()) {
      throw new ConvexError("Ce slug de page est déjà utilisé.");
    }
    const now = Date.now();
    return await ctx.db.insert("pages", {
      title,
      slug,
      content: parseEditorContent(args.content),
      status: args.status,
      publishedAt: args.status === "published" ? now : undefined,
      updatedBy: user.appUserId,
      updatedAt: now,
    });
  },
});

export const updatePage = mutation({
  args: {
    pageId: v.id("pages"),
    title: v.string(),
    slug: v.string(),
    content: v.string(),
    status: publicationStatus,
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireAdmin(ctx, "pages");
    const page = await ctx.db.get(args.pageId);
    if (!page) {
      throw new ConvexError("Page introuvable.");
    }
    const title = args.title.trim();
    const slug = normalizeSlug(args.slug);
    if (!title || !slug) {
      throw new ConvexError("Le titre et le slug sont requis.");
    }
    const existing = await ctx.db
      .query("pages")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (existing && existing._id !== page._id) {
      throw new ConvexError("Ce slug de page est déjà utilisé.");
    }
    await ctx.db.patch(page._id, {
      title,
      slug,
      content: parseEditorContent(args.content),
      status: args.status,
      publishedAt:
        args.status === "published" ? page.publishedAt ?? Date.now() : undefined,
      updatedBy: user.appUserId,
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const archivePage = mutation({
  args: { pageId: v.id("pages") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "pages");
    const page = await ctx.db.get(args.pageId);
    if (!page) {
      throw new ConvexError("Page introuvable.");
    }
    await ctx.db.patch(page._id, {
      status: "archived",
      publishedAt: undefined,
      updatedAt: Date.now(),
    });
    return null;
  },
});

export const createBreakingNews = mutation({
  args: {
    title: v.string(),
    url: v.string(),
    startsAt: v.number(),
    endsAt: v.union(v.number(), v.null()),
    status: breakingStatus,
  },
  returns: v.id("breakingNews"),
  handler: async (ctx, args) => {
    const user = await requireAdmin(ctx, "breakingNews");
    const title = args.title.trim();
    if (!title) {
      throw new ConvexError("Le titre de la brève est requis.");
    }
    return await ctx.db.insert("breakingNews", {
      title,
      url: args.url.trim() || undefined,
      startsAt: args.startsAt,
      endsAt: args.endsAt ?? undefined,
      status: args.status,
      createdBy: user.appUserId,
    });
  },
});

export const updateBreakingNews = mutation({
  args: {
    newsId: v.id("breakingNews"),
    title: v.string(),
    url: v.string(),
    startsAt: v.number(),
    endsAt: v.union(v.number(), v.null()),
    status: breakingStatus,
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "breakingNews");
    const item = await ctx.db.get(args.newsId);
    if (!item) {
      throw new ConvexError("Brève introuvable.");
    }
    const title = args.title.trim();
    if (!title) {
      throw new ConvexError("Le titre de la brève est requis.");
    }
    await ctx.db.patch(item._id, {
      title,
      url: args.url.trim() || undefined,
      startsAt: args.startsAt,
      endsAt: args.endsAt ?? undefined,
      status: args.status,
    });
    return null;
  },
});

export const archiveBreakingNews = mutation({
  args: { newsId: v.id("breakingNews") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx, "breakingNews");
    const item = await ctx.db.get(args.newsId);
    if (!item) {
      throw new ConvexError("Brève introuvable.");
    }
    await ctx.db.patch(item._id, { status: "archived" });
    return null;
  },
});
