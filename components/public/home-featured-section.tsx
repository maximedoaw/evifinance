"use client";

import { useState } from "react";
import { ArrowDown } from "lucide-react";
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
  const fallbackSlides = [fallbackLead, ...fallbackBriefs];
  const slides = featured.length > 0
    ? featured.map(toArticleCardProps)
    : fallbackSlides;
  const [selectedSlide, setSelectedSlide] = useState(0);
  const activeSlide = Math.min(selectedSlide, slides.length - 1);
  const lead = slides[activeSlide];
  const briefs = slides
    .filter((_, index) => index !== activeSlide)
    .map((article) =>
      featured.length > 0
        ? { ...article, excerpt: "", excerptContent: null }
        : article,
    );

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
      {slides.length > 1 && (
        <div
          aria-label="Parcourir les articles à la une"
          className="mt-5 flex flex-wrap items-center justify-center gap-2"
          role="group"
        >
          {slides.map((article, index) => (
            <button
              aria-current={index === activeSlide ? "true" : undefined}
              aria-label={`Afficher l’article ${index + 1} : ${article.title}`}
              className="-mx-2 inline-flex h-8 items-center justify-center rounded-full px-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-editorial-accent"
              key={article.href}
              onClick={() => setSelectedSlide(index)}
              type="button"
            >
              <span
                aria-hidden="true"
                className={`h-2 rounded-full transition-[width,background-color] ${
                  index === activeSlide
                    ? "w-8 bg-editorial-accent"
                    : "w-2 bg-border hover:bg-meta/60"
                }`}
              />
            </button>
          ))}
          <button
            aria-label="Défiler vers l’article à la une suivant"
            className="ml-2 hidden items-center gap-1 rounded-full text-xs font-semibold uppercase tracking-wide text-meta transition-colors hover:text-editorial-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-editorial-accent sm:inline-flex"
            onClick={() =>
              setSelectedSlide((activeSlide + 1) % slides.length)
            }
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
