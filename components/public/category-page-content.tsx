"use client";

import Link from "next/link";
import { usePaginatedQuery, useQuery } from "convex/react";

import { ArticleCard } from "@/components/public/article-card";
import { HomeVideosSection } from "@/components/public/home-videos-section";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { categoryThemes, getCategoryTheme } from "@/lib/categories";

const PAGE_SIZE = 8;

export function CategoryPageContent({ slug }: { slug: string }) {
  const category = useQuery(api.search.getPublicCategoryBySlug, { slug });
  const articlesPage = usePaginatedQuery(
    api.search.listPublishedArticlesByCategory,
    category ? { categoryId: category._id } : "skip",
    { initialNumItems: PAGE_SIZE },
  );

  if (slug === "axecapital-tv") {
    return (
      <section aria-labelledby="category-videos-heading">
        <header className="mb-8 text-center sm:mb-10">
          <h1
            className="text-2xl font-extrabold tracking-[-0.035em] text-ink sm:text-3xl"
            id="category-videos-heading"
          >
            AxeCapital TV
          </h1>
          <span
            aria-hidden="true"
            className={`mx-auto mt-4 block h-1.5 w-20 rounded-full ${
              categoryThemes[getCategoryTheme("AxeCapital TV")].marker
            }`}
          />
        </header>
        <HomeVideosSection categoryPage showTitle={false} />
      </section>
    );
  }

  if (category === null) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-2xl font-extrabold text-ink">
          Rubrique introuvable
        </h1>
        <Link
          className="mt-4 inline-block text-sm font-bold text-editorial-accent hover:underline"
          href="/"
        >
          Retour à l’accueil
        </Link>
      </div>
    );
  }

  if (category === undefined || articlesPage.status === "LoadingFirstPage") {
    return (
      <div aria-busy="true" className="space-y-5">
        <div className="mx-auto h-9 w-64 animate-pulse rounded bg-muted" />
        <div className="aspect-[1.9] animate-pulse rounded-xl bg-muted" />
        <div className="h-28 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  const { results, status, loadMore } = articlesPage;
  const [featuredArticle, ...otherArticles] = results;

  return (
    <section aria-label={category.name}>
      <header className="mb-8 text-center sm:mb-10">
        <h1 className="text-2xl font-extrabold tracking-[-0.035em] text-ink sm:text-3xl">
          {category.name}
        </h1>
        <span
          aria-hidden="true"
          className={`mx-auto mt-4 block h-1.5 w-20 rounded-full ${
            categoryThemes[getCategoryTheme(category.name)].marker
          }`}
        />
      </header>

      {featuredArticle ? (
        <div className="space-y-8">
          <ArticleCard
            {...toArticleCardProps(featuredArticle)}
            variant="feature"
          />
          <section aria-labelledby="category-latest-heading">
            <h2
              className="mb-5 text-lg font-extrabold uppercase text-ink"
              id="category-latest-heading"
            >
              Dernières actualités
            </h2>
            <div className="space-y-4">
              {otherArticles.map((article) => (
                <ArticleCard
                  {...toArticleCardProps(article)}
                  key={article.slug}
                  variant="list"
                />
              ))}
            </div>
          </section>
          {status === "CanLoadMore" || status === "LoadingMore" ? (
            <div className="flex justify-center">
              <Button
                disabled={status === "LoadingMore"}
                onClick={() => loadMore(PAGE_SIZE)}
                type="button"
                variant="outline"
              >
                {status === "LoadingMore" ? "Chargement…" : "Charger plus"}
              </Button>
            </div>
          ) : null}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-border px-5 py-10 text-center text-sm text-meta">
          Aucun article publié dans cette rubrique pour le moment.
        </p>
      )}
    </section>
  );
}

function toArticleCardProps(article: {
  title: string;
  excerpt: string;
  excerptContent: unknown;
  slug: string;
  publishedAt: number | null;
  isPremium: boolean;
  coverUrl: string | null;
  coverAlt: string | null;
}) {
  return {
    date: article.publishedAt
      ? new Intl.DateTimeFormat("fr-FR", {
          day: "numeric",
          month: "short",
        }).format(article.publishedAt)
      : "Publication récente",
    excerpt: article.excerpt,
    excerptContent: article.excerptContent,
    href: `/${article.slug}`,
    image: article.coverUrl
      ? {
          alt: article.coverAlt || article.title,
          src: article.coverUrl,
        }
      : undefined,
    isPremium: article.isPremium,
    title: article.title,
    visual: "business" as const,
  };
}
