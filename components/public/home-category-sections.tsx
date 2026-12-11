"use client";

import Link from "next/link";
import { useQuery } from "convex/react";

import { ArticleCard } from "@/components/public/article-card";
import { SectionTitle } from "@/components/public/section-title";
import { api } from "@/convex/_generated/api";
import { categoryThemes, getCategoryTheme } from "@/lib/categories";

export function HomeCategorySections() {
  const sections = useQuery(api.search.getHomeCategorySections, {});

  if (sections === undefined) {
    return (
      <div aria-label="Rubriques" className="space-y-12" aria-busy="true">
        {Array.from({ length: 3 }, (_, index) => (
          <div className="space-y-5" key={index}>
            <div className="h-8 w-56 animate-pulse rounded bg-muted" />
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="aspect-[1.25] animate-pulse rounded-xl bg-muted" />
              <div className="aspect-[1.25] animate-pulse rounded-xl bg-muted" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {sections.map(({ category, articles }) => (
        <section
          aria-label={category.name}
          className={`rounded-2xl border border-border/70 px-4 py-6 sm:px-6 sm:py-7 ${
            categoryThemes[getCategoryTheme(category.name)].surface
          }`}
          id={category.slug}
          key={category._id}
        >
          <div className="mb-5 flex items-center justify-between gap-4">
            <SectionTitle category={category.name}>{category.name}</SectionTitle>
            <Link
              className="shrink-0 text-xs font-bold text-editorial-accent hover:underline"
              href={`/categories/${category.slug}`}
            >
              Toute la rubrique
            </Link>
          </div>
          {articles.length > 0 ? (
            <div className="grid gap-5 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-6">
              <ArticleCard
                {...toArticleCardProps(articles[0])}
                variant="feature"
              />
              <div className="space-y-3 border-border lg:border-l lg:pl-5">
                {articles.slice(1).map((article) => (
                  <ArticleCard
                    {...toArticleCardProps(article)}
                    key={article.slug}
                    variant="list"
                  />
                ))}
              </div>
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-border px-5 py-8 text-center text-sm text-meta">
              Aucun article publié dans cette rubrique pour le moment.
            </p>
          )}
        </section>
      ))}
    </div>
  );
}

function toArticleCardProps(article: {
  title: string;
  excerpt: string;
  slug: string;
  category: string;
  publishedAt: number | null;
  isPremium: boolean;
  coverUrl: string | null;
  coverAlt: string | null;
}) {
  return {
    category: article.category,
    date: article.publishedAt
      ? new Intl.DateTimeFormat("fr-FR", {
          day: "numeric",
          month: "short",
        }).format(article.publishedAt)
      : "Publication récente",
    excerpt: article.excerpt,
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
