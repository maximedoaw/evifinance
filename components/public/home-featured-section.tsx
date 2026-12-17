"use client";

import { useState } from "react";
import { ArrowDown } from "lucide-react";
import { usePaginatedQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";

import { ArticleCard } from "@/components/public/article-card";
import { api } from "@/convex/_generated/api";

type FeaturedArticle = FunctionReturnType<
  typeof api.search.listFeaturedArticles
>["page"][number];

const FEATURED_GROUP_SIZE = 3;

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
  const {
    results: featured,
    status,
    loadMore,
  } = usePaginatedQuery(
    api.search.listFeaturedArticles,
    {},
    { initialNumItems: FEATURED_GROUP_SIZE },
  );
  const fallbackSlides = [fallbackLead, ...fallbackBriefs];
  const isUsingFallback = featured.length === 0;
  const slides = isUsingFallback
    ? fallbackSlides
    : featured.map(toArticleCardProps);
  const groups = Array.from(
    { length: Math.ceil(slides.length / FEATURED_GROUP_SIZE) },
    (_, index) =>
      slides.slice(
        index * FEATURED_GROUP_SIZE,
        (index + 1) * FEATURED_GROUP_SIZE,
      ),
  );
  const [requestedGroup, setRequestedGroup] = useState(0);
  const activeGroup = Math.min(requestedGroup, Math.max(groups.length - 1, 0));
  const activeArticles = groups[activeGroup] ?? [];
  const lead = activeArticles[0];
  const briefs = activeArticles.slice(1).map((article) =>
    isUsingFallback
      ? article
      : { ...article, excerpt: "", excerptContent: null },
  );
  const hasLoadedNextGroup = activeGroup + 1 < groups.length;
  const canLoadNextGroup = !isUsingFallback && status === "CanLoadMore";
  const canAdvance = hasLoadedNextGroup || canLoadNextGroup;

  function showNextGroup() {
    if (hasLoadedNextGroup) {
      setRequestedGroup(activeGroup + 1);
      return;
    }
    if (canLoadNextGroup) {
      setRequestedGroup(activeGroup + 1);
      loadMore(FEATURED_GROUP_SIZE);
    }
  }

  return (
    <>
      <div
        className={`grid gap-6 lg:gap-7 ${
          briefs.length > 0
            ? "lg:grid-cols-[minmax(0,2.1fr)_minmax(270px,1fr)]"
            : "lg:grid-cols-1"
        }`}
      >
        {lead && <ArticleCard {...lead} variant="feature" />}
        {briefs.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {briefs.map((story) => (
              <ArticleCard {...story} key={story.href} variant="list" />
            ))}
          </div>
        )}
      </div>
      {(groups.length > 1 || canLoadNextGroup || status === "LoadingMore") && (
        <div
          aria-label="Parcourir les articles à la une"
          className="mt-5 flex flex-wrap items-center justify-center gap-2"
          role="group"
        >
          {groups.map((group, index) => (
            <button
              aria-current={index === activeGroup ? "true" : undefined}
              aria-label={`Afficher le groupe ${index + 1}, à partir de ${group[0]?.title ?? "un article à la une"}`}
              className="-mx-2 inline-flex h-8 items-center justify-center rounded-full px-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-editorial-accent"
              key={group[0]?.href ?? index}
              onClick={() => setRequestedGroup(index)}
              type="button"
            >
              <span
                aria-hidden="true"
                className={`h-2 rounded-full transition-[width,background-color] ${
                  index === activeGroup
                    ? "w-8 bg-editorial-accent"
                    : "w-2 bg-border hover:bg-meta/60"
                }`}
              />
            </button>
          ))}
          <button
            aria-label="Défiler vers le groupe suivant d’articles à la une"
            className="ml-2 inline-flex items-center gap-1 rounded-full text-xs font-semibold uppercase tracking-wide text-meta transition-colors hover:text-editorial-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-editorial-accent disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!canAdvance || status === "LoadingMore"}
            onClick={showNextGroup}
            type="button"
          >
            Défiler
            <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </>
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
