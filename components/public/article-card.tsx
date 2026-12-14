import Image from "next/image";
import Link from "next/link";
import {
  Banknote,
  Building2,
  Cpu,
  Landmark,
  RadioTower,
  TrendingUp,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ArticleRichText } from "@/components/public/article-rich-text";
import { cn } from "@/lib/utils";

type ArticleCardProps = {
  date?: string;
  excerpt?: string;
  excerptContent?: unknown;
  href: string;
  image?: {
    alt: string;
    src: string;
  };
  isPremium?: boolean;
  title: string;
  visual?: "business" | "finance" | "government" | "technology" | "energy" | "ranking";
  variant?: "feature" | "grid" | "list" | "compact";
};

const artworkStyles = {
  business: {
    Icon: Building2,
    background:
      "bg-[radial-gradient(ellipse_at_72%_28%,rgba(255,107,0,0.42),transparent_32%),linear-gradient(135deg,#0b1f3a,#0369a1_58%,#FF6B00)]",
  },
  finance: {
    Icon: Banknote,
    background:
      "bg-[radial-gradient(ellipse_at_76%_24%,rgba(125,211,252,0.4),transparent_30%),linear-gradient(135deg,#0b1f3a,#0369a1_52%,#7dd3fc)]",
  },
  government: {
    Icon: Landmark,
    background:
      "bg-[radial-gradient(ellipse_at_74%_26%,rgba(255,107,0,0.42),transparent_31%),linear-gradient(135deg,#0b1f3a,#17324f_54%,#FF6B00)]",
  },
  technology: {
    Icon: Cpu,
    background:
      "bg-[radial-gradient(ellipse_at_72%_25%,rgba(125,211,252,0.45),transparent_30%),linear-gradient(135deg,#0b1f3a,#0369a1_55%,#7dd3fc)]",
  },
  energy: {
    Icon: RadioTower,
    background:
      "bg-[radial-gradient(ellipse_at_72%_24%,rgba(255,107,0,0.48),transparent_31%),linear-gradient(135deg,#0b1f3a,#0369a1_55%,#FF6B00)]",
  },
  ranking: {
    Icon: TrendingUp,
    background:
      "bg-[radial-gradient(ellipse_at_72%_25%,rgba(255,107,0,0.42),transparent_31%),linear-gradient(135deg,#0b1f3a,#17324f_54%,#FF6B00)]",
  },
} as const;

function ArticleCard({
  date,
  excerpt,
  excerptContent,
  href,
  image,
  isPremium = false,
  title,
  visual = "business",
  variant = "list",
}: ArticleCardProps) {
  const isFeature = variant === "feature";
  const isGrid = variant === "grid";
  const isList = variant === "list";
  const isCompact = variant === "compact";

  return (
    <article
      className={cn(
        "group overflow-hidden",
        !isFeature && !isCompact && "editorial-card",
        isFeature &&
          "relative isolate min-h-[390px] rounded-xl sm:min-h-[470px]",
        isList && "sm:flex sm:flex-row"
      )}
    >
      {!isCompact && (
        <Link
          aria-label={`Lire : ${title}`}
          className={cn(
            "relative block shrink-0 overflow-hidden bg-muted",
            isFeature
              ? "absolute inset-0 h-full"
              : isGrid
                ? "aspect-[1.45] w-full"
                : "aspect-[1.45] sm:aspect-auto sm:w-[42%]",
            isList && "sm:min-h-44"
          )}
          href={href}
          tabIndex={-1}
        >
          {image ? (
            <Image
              alt={image.alt}
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              fill
              sizes={isFeature ? "(max-width: 768px) 100vw, 42vw" : "42vw"}
              src={image.src}
              unoptimized
            />
          ) : (
            <ArticleArtwork feature={isFeature} visual={visual} />
          )}
          {isPremium && (
            <Badge
              className="absolute left-3 top-3 z-10 uppercase"
              variant="premium"
            >
              E&nbsp; Premium
            </Badge>
          )}
        </Link>
      )}

      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col items-start",
          isFeature
            ? "absolute inset-x-0 bottom-0 z-10 gap-3 bg-gradient-to-t from-black/95 via-black/70 to-transparent px-5 pb-6 pt-24 text-white sm:px-7 sm:pb-8"
            : "gap-2 p-4",
          isCompact && "p-0"
        )}
      >
        <h3
          className={cn(
            "font-bold leading-snug tracking-[-0.025em] text-ink",
            isFeature || isGrid
              ? "text-xl sm:text-2xl"
              : "text-base sm:text-lg",
            isFeature && "text-white",
            isCompact && "text-sm"
          )}
        >
          <Link
            className="transition-colors hover:text-editorial-accent"
            href={href}
          >
            {title}
          </Link>
        </h3>
        {excerptContent ? (
          <ArticleRichText
            className={cn(
              "max-w-full text-foreground/80",
              isFeature && "text-white/90",
              !isFeature && "line-clamp-2",
            )}
            compact
            content={excerptContent}
          />
        ) : excerpt ? (
          <p
            className={cn(
              "text-sm leading-relaxed text-foreground/80",
              !isFeature && "line-clamp-2",
              isFeature && "text-white/90",
            )}
          >
            {excerpt}
          </p>
        ) : null}
        {date && (
          <p
            className={cn(
              "mt-auto pt-1 text-xs font-medium uppercase tracking-wide text-meta",
              isFeature && "text-white/75"
            )}
          >
            {date}
          </p>
        )}
      </div>
    </article>
  );
}

export function ArticleArtwork({
  feature,
  visual,
}: {
  feature: boolean;
  visual: keyof typeof artworkStyles;
}) {
  const { Icon, background } = artworkStyles[visual];

  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-0 overflow-hidden",
        background,
        feature &&
          "after:absolute after:inset-0 after:bg-gradient-to-t after:from-black/80 after:via-black/15 after:to-black/5"
      )}
    >
      <div className="absolute -right-[8%] top-[8%] aspect-square w-[58%] rounded-full border border-white/35" />
      <div className="absolute -right-[1%] top-[15%] aspect-square w-[44%] rounded-full border border-white/25" />
      <Icon
        className={cn(
          "absolute right-[12%] top-[14%] h-[44%] w-[44%] stroke-[0.8] text-white/70 drop-shadow-lg",
          feature && "right-[10%] top-[11%] h-[52%] w-[52%] text-white/80"
        )}
      />
      {!feature && (
        <span className="absolute bottom-4 left-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/80">
          Axe Capital · Actualité
        </span>
      )}
    </div>
  );
}

export { ArticleCard };
