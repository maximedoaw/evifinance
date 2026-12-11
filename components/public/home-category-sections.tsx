"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "convex/react";
import { ChevronDown } from "lucide-react";

import { ArticleCard } from "@/components/public/article-card";
import { HomeVideosSection } from "@/components/public/home-videos-section";
import { SectionTitle } from "@/components/public/section-title";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";

const INITIAL_SECTION_COUNT = 4;
const SECTIONS_PER_LOAD = 4;
const SECTION_PALETTES = [
  { background: "bg-[#ffe6d1]", title: "text-[#9b3d00]" },
  { background: "bg-[#ddeff8]", title: "text-[#145778]" },
  { background: "bg-[#dfe8f1]", title: "text-[#1f3b56]" },
  { background: "bg-[#fdebdd]", title: "text-[#9f4b0d]" },
  { background: "bg-[#e2f2f9]", title: "text-[#155c7c]" },
  { background: "bg-[#e5ebf2]", title: "text-[#294967]" },
] as const;

export function HomeCategorySections() {
  const [visibleSectionCount, setVisibleSectionCount] = useState(
    INITIAL_SECTION_COUNT,
  );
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

  const categorySections = sections.filter(
    ({ category }) => category.slug !== "axecapital-tv",
  );
  const visibleSections = categorySections.slice(0, visibleSectionCount);
  const hasMoreSections = visibleSectionCount < categorySections.length;

  return (
    <div className="space-y-12">
      {visibleSections.map(({ category, articles }, index) => {
        const palette = SECTION_PALETTES[index % SECTION_PALETTES.length];

        return (
          <section
            aria-label={category.name}
            className={`rounded-2xl border border-border/70 px-4 py-6 sm:px-6 sm:py-7 ${palette.background}`}
            id={category.slug}
            key={category._id}
          >
            <div className="mb-5 flex items-center justify-between gap-4">
              <SectionTitle
                category={category.name}
                className={palette.title}
              >
                {category.name}
              </SectionTitle>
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
        );
      })}
      {hasMoreSections && (
        <div className="flex justify-center">
          <Button
            className="h-10 gap-2 rounded-md bg-cyan px-5 text-sm font-bold text-white hover:bg-cyan/90"
            onClick={() =>
              setVisibleSectionCount((count) => count + SECTIONS_PER_LOAD)
            }
            type="button"
          >
            Charger plus
            <ChevronDown aria-hidden="true" className="size-4" />
          </Button>
        </div>
      )}
      <HomeVideosSection
        className={
          SECTION_PALETTES[visibleSections.length % SECTION_PALETTES.length]
            .background
        }
        embedded
        titleClassName={
          SECTION_PALETTES[visibleSections.length % SECTION_PALETTES.length]
            .title
        }
      />
    </div>
  );
}

function toArticleCardProps(article: {
  title: string;
  excerpt: string;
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
