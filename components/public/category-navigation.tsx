"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useQuery } from "convex/react";

import { Container } from "@/components/public/container";
import { api } from "@/convex/_generated/api";

const VIDEO_CATEGORY = {
  name: "AxeCapital TV",
  slug: "axecapital-tv",
};

export function CategoryNavigation() {
  const categories = useQuery(api.search.listPublicCategories, {});
  const navigationCategories = [
    ...(categories?.filter(({ slug }) => slug !== VIDEO_CATEGORY.slug) ?? []),
    VIDEO_CATEGORY,
  ];

  return (
    <nav aria-label="Rubriques" className="border-b border-border bg-white">
      <Container className="relative flex items-center gap-6 overflow-x-auto py-3 pr-9 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-8">
        <Link
          className="shrink-0 whitespace-nowrap text-xs font-bold text-editorial-accent md:text-sm"
          href="#top"
        >
          À la une
        </Link>
        {navigationCategories.map((category) => (
          <Link
            className="shrink-0 whitespace-nowrap text-xs font-medium text-ink transition-colors hover:text-editorial-accent md:text-sm"
            href={`/categories/${category.slug}`}
            key={category.slug}
          >
            {category.name}
          </Link>
        ))}
        <span className="pointer-events-none absolute right-0 top-0 flex h-full w-9 items-center justify-end bg-gradient-to-l from-white via-white to-transparent pr-1 text-meta">
          <ChevronRight className="h-5 w-5" />
        </span>
      </Container>
    </nav>
  );
}

export function MobileCategoryLinks({
  onNavigate,
}: {
  onNavigate: () => void;
}) {
  const categories = useQuery(api.search.listPublicCategories, {});
  const navigationCategories = [
    ...(categories?.filter(({ slug }) => slug !== VIDEO_CATEGORY.slug) ?? []),
    VIDEO_CATEGORY,
  ];

  return navigationCategories.map((category) => (
    <Link
      className="block border-b border-border px-3 py-3 text-sm font-semibold text-ink last:border-0"
      href={`/categories/${category.slug}`}
      key={category.slug}
      onClick={onNavigate}
    >
      {category.name}
    </Link>
  ));
}
