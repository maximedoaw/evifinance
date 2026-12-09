import { getCurrentAppUser } from "./auth";
import { env } from "./_generated/server";
import {
  mutation,
  query,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";
import {
  paginationOptsValidator,
  paginationResultValidator,
} from "convex/server";
import { ConvexError, v } from "convex/values";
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

const requireAdmin = async (ctx: QueryCtx | MutationCtx) => {
  const adminEmail = env.ADMIN_EMAIL.trim().toLowerCase();
  const user = await getCurrentAppUser(ctx);

  if (
    !adminEmail ||
    !user ||
    user.identity.emailVerified !== true ||
    user.identity.email?.trim().toLowerCase() !== adminEmail
  ) {
    throw new ConvexError("Forbidden");
  }

  return user;
};

const normalizeSlug = (slug: string) => slug.trim().toLowerCase();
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

export const listArticles = query({
  args: { searchTerm: v.string(), paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(articleResult),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const searchTerm = args.searchTerm.trim();
    const articlesQuery =
      searchTerm.length >= 2
        ? ctx.db
            .query("articles")
            .withSearchIndex("search_title", (q) =>
              q.search("searchText", searchTerm),
            )
        : ctx.db.query("articles").order("desc");
    const page = await articlesQuery.paginate(args.paginationOpts);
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
    await requireAdmin(ctx);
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
    await requireAdmin(ctx);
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
    await requireAdmin(ctx);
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

export const listPages = query({
  args: { searchTerm: v.string(), paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(pageResult),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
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
    await requireAdmin(ctx);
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
    await requireAdmin(ctx);
    return await ctx.db.get(args.articleId);
  },
});

export const getImageUrlForEdit = query({
  args: { mediaId: v.id("media") },
  returns: v.union(
    v.object({ url: v.string(), alt: v.string() }),
    v.null(),
  ),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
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
    await requireAdmin(ctx);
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
    const user = await requireAdmin(ctx);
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
    await requireAdmin(ctx);
    return await ctx.db.get(args.pageId);
  },
});

const articleArgs = {
  title: v.string(),
  excerpt: v.string(),
  content: v.string(),
  coverImageId: v.union(v.id("media"), v.null()),
  coverCaption: v.string(),
  categoryId: v.id("categories"),
  status: articleStatus,
  isPremium: v.boolean(),
  isFeatured: v.boolean(),
  isPinned: v.boolean(),
  readingTime: v.number(),
};

export const createArticle = mutation({
  args: articleArgs,
  returns: v.id("articles"),
  handler: async (ctx, args) => {
    const user = await requireAdmin(ctx);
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
    return await ctx.db.insert("articles", {
      ...args,
      title,
      slug,
      excerpt: args.excerpt.trim(),
      content: parseEditorContent(args.content),
      coverImageId: args.coverImageId ?? undefined,
      coverCaption: args.coverCaption.trim() || undefined,
      searchText: `${title} ${args.excerpt}`,
      authorId: user.appUserId,
      publishedAt: args.status === "published" ? now : undefined,
      scheduledAt: args.status === "scheduled" ? now : undefined,
      readingTime: Math.max(1, Math.round(args.readingTime)),
      views: 0,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const updateArticle = mutation({
  args: { articleId: v.id("articles"), ...articleArgs },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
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
      searchText: `${title} ${args.excerpt}`,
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
    return null;
  },
});

export const archiveArticle = mutation({
  args: { articleId: v.id("articles") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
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
    await requireAdmin(ctx);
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
    await requireAdmin(ctx);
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

export const archiveCategory = mutation({
  args: { categoryId: v.id("categories") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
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
    await requireAdmin(ctx);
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
    await requireAdmin(ctx);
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
    await requireAdmin(ctx);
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
    const user = await requireAdmin(ctx);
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
    const user = await requireAdmin(ctx);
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
    await requireAdmin(ctx);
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
    const user = await requireAdmin(ctx);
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
    await requireAdmin(ctx);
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
    await requireAdmin(ctx);
    const item = await ctx.db.get(args.newsId);
    if (!item) {
      throw new ConvexError("Brève introuvable.");
    }
    await ctx.db.patch(item._id, { status: "archived" });
    return null;
  },
});
