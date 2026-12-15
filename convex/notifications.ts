import { query } from "./_generated/server";
import { v } from "convex/values";

const latestArticleResult = v.object({
  _id: v.id("articles"),
  title: v.string(),
  excerpt: v.string(),
  slug: v.string(),
});

const activeBreakingNewsResult = v.object({
  _id: v.id("breakingNews"),
  title: v.string(),
  url: v.string(),
  startsAt: v.number(),
  endsAt: v.union(v.number(), v.null()),
});

function getInternalPath(value: string | undefined) {
  if (!value) {
    return "/";
  }
  try {
    const url = new URL(value, "https://axecapital.invalid");
    if (url.origin !== "https://axecapital.invalid") {
      return "/";
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/";
  }
}

export const getLatestPublishedArticles = query({
  args: {},
  returns: v.array(latestArticleResult),
  handler: async (ctx) => {
    const articles = await ctx.db
      .query("articles")
      .withIndex("by_status_publishedAt", (q) =>
        q.eq("status", "published").gte("publishedAt", 0),
      )
      .order("desc")
      .take(10);
    return articles.map(({ _id, title, excerpt, slug }) => ({
      _id,
      title,
      excerpt,
      slug,
    }));
  },
});

export const getActiveBreakingNews = query({
  args: {},
  returns: v.array(activeBreakingNewsResult),
  handler: async (ctx) => {
    const items = await ctx.db
      .query("breakingNews")
      .withIndex("by_status_and_startsAt", (q) => q.eq("status", "active"))
      .order("desc")
      .take(20);

    return await Promise.all(
      items.map(async (item) => {
        const article = item.articleId
          ? await ctx.db.get(item.articleId)
          : null;
        return {
          _id: item._id,
          title: item.title,
          url: article ? `/${article.slug}` : getInternalPath(item.url),
          startsAt: item.startsAt,
          endsAt: item.endsAt ?? null,
        };
      }),
    );
  },
});
