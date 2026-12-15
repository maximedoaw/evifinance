"use client";

import Link from "next/link";
import { useQuery } from "convex/react";

import { Container } from "@/components/public/container";
import { api } from "@/convex/_generated/api";

const tickerStories = [
  {
    category: "Banque / Bourses / Assurances",
    description:
      "Le juge estime que le compte utilisé pour les activités diplomatiques de l’État camerounais bénéficie de l’immunité d’exécution.",
    href: "/affaire-garoube-justice-francaise",
  },
  {
    category: "Business",
    description:
      "La fortune d’Aliko Dangote bondit après l’introduction en Bourse de sa raffinerie.",
    href: "/la-fortune-daliko-dangote-bondit-de-75-a-683-milliards-usd-apres-lintroduction-en-bourse-de-sa-raffinerie",
  },
  {
    category: "Business",
    description:
      "Tiger Brands sollicite Yaoundé et Pretoria pour débloquer la vente de Chococam.",
    href: "/tiger-brands-chococam",
  },
  {
    category: "Business",
    description:
      "Canal+ ambitionne d’abonner un ménage africain sur deux à ses chaînes.",
    href: "/canal-plus-afrique",
  },
];

function BreakingTicker() {
  const featuredArticles = useQuery(api.search.getFeaturedArticles, {});
  const stories =
    featuredArticles && featuredArticles.length > 0
      ? featuredArticles.map((article) => ({
          category: article.category,
          description: article.excerpt.trim() || article.title,
          href: `/${article.slug}`,
        }))
      : tickerStories;

  return (
    <div className="hidden border-b border-border bg-white md:block">
      <Container className="flex h-11 items-center gap-4 overflow-hidden">
        <span className="shrink-0 rounded-md bg-breaking-news px-3 py-1.5 text-xs font-extrabold uppercase text-white">
          Breaking news
        </span>
        <div className="relative min-w-0 flex-1 overflow-hidden">
          <div className="news-ticker-track flex w-max items-center">
            {[...stories, ...stories].map((story, index) => (
              <Link
                className="flex items-center gap-2 whitespace-nowrap px-4 text-xs text-ink transition-colors hover:text-editorial-accent"
                href={story.href}
                key={`${story.href}-${index}`}
                tabIndex={index >= stories.length ? -1 : undefined}
              >
                <span className="shrink-0 font-bold">{story.category}</span>
                <span className="max-w-[24rem] truncate">
                  {story.description}
                </span>
                <span aria-hidden="true" className="ml-3 h-4 w-px bg-border" />
              </Link>
            ))}
          </div>
        </div>
        <Link
          className="shrink-0 rounded-md bg-cyan px-3 py-2 text-[11px] font-extrabold uppercase tracking-wide text-white transition-colors hover:bg-cyan/90"
          href="/finance-week"
        >
          Finance Week 2026
        </Link>
      </Container>
    </div>
  );
}

export { BreakingTicker };
