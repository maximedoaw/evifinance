"use client";

import Image from "next/image";
import { useQuery } from "convex/react";

import { ArticleArtwork } from "@/components/public/article-card";
import { api } from "@/convex/_generated/api";

export function ArticleCover({
  slug,
  fallbackCaption,
}: {
  slug: string;
  fallbackCaption: string;
}) {
  const cover = useQuery(api.search.getPublishedArticleCover, { slug });

  return (
    <figure className="mt-7">
      <div className="relative aspect-[1.9] overflow-hidden rounded-xl">
        {cover?.url ? (
          <Image
            alt={cover.alt}
            className="object-cover"
            fill
            sizes="(max-width: 1024px) 100vw, 65vw"
            src={cover.url}
            unoptimized
          />
        ) : (
          <ArticleArtwork feature={false} visual="business" />
        )}
      </div>
      <figcaption className="mt-2 text-xs leading-relaxed text-meta">
        {cover?.caption || fallbackCaption}
      </figcaption>
    </figure>
  );
}
