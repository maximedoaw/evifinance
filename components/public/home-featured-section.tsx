"use client";

import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";

import { ArticleCard } from "@/components/public/article-card";
import { api } from "@/convex/_generated/api";

type FeaturedArticle = FunctionReturnType<
  typeof api.search.getFeaturedArticles
>[number];

type FallbackCard = {
  date: string;
  excerpt?: string;
  href: string;
  isPremium?: boolean;
  title: string;
  visual:
    | "business"
    | "finance"
    | "government"
    | "technology"
    | "energy"
    | "ranking";
};

export function HomeFeaturedSection({
  fallbackLead,
  fallbackBriefs,
}: {
  fallbackLead: FallbackCard & { excerpt: string };
  fallbackBriefs: FallbackCard[];
}) {
  const featuredArticles = useQuery(api.search.getFeaturedArticles, {});
  const featured = featuredArticles ?? [];
  const leadArticle = featured[0];
  const lead = leadArticle ? toArticleCardProps(leadArticle) : fallbackLead;
  const briefs = leadArticle
    ? featured.slice(1).map((article) => ({
        ...toArticleCardProps(article),
        excerpt: "",
        excerptContent: null,
      }))
    : fallbackBriefs;

  return (
    <div
      className={`grid gap-6 lg:gap-7 ${
        briefs.length > 0
          ? "lg:grid-cols-[minmax(0,2.1fr)_minmax(270px,1fr)]"
          : "lg:grid-cols-1"
      }`}
    >
      <ArticleCard {...lead} variant="feature" />
      {briefs.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          {briefs.map((story) => (
            <ArticleCard {...story} key={story.href} variant="list" />
          ))}
        </div>
      )}
    </div>
  );
}

function toArticleCardProps(article: FeaturedArticle) {
  return {
    date: formatRelativeDate(article.publishedAt),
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

function formatRelativeDate(timestamp: number | null) {
  if (timestamp === null) {
    return "Publication récente";
  }

  const elapsedHours = Math.floor((Date.now() - timestamp) / 3_600_000);
  if (elapsedHours < 1) {
    return "À l’instant";
  }
  if (elapsedHours < 24) {
    return `Il y a ${elapsedHours} ${
      elapsedHours === 1 ? "heure" : "heures"
    }`;
  }

  const elapsedDays = Math.floor(elapsedHours / 24);
  if (elapsedDays < 7) {
    return `Il y a ${elapsedDays} ${
      elapsedDays === 1 ? "jour" : "jours"
    }`;
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
  }).format(timestamp);
}
