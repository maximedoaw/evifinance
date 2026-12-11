"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { ChevronRight, Clock3, UserRound } from "lucide-react";

import { ArticleCover } from "@/components/public/article-cover";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";

const fallbackParagraphs = [
  "Les évolutions récentes du secteur illustrent l’ampleur des transformations à l’œuvre sur les marchés africains. Les investisseurs suivent avec attention les nouvelles capacités de production et leur effet sur les échanges régionaux.",
  "Au-delà des chiffres annoncés, cette actualité met en lumière les enjeux de financement, de logistique et d’accès aux infrastructures. Plusieurs acteurs économiques cherchent à renforcer les chaînes de valeur locales et à répondre à une demande en croissance.",
  "Les prochaines étapes dépendront notamment de la concrétisation des investissements et de l’évolution de l’environnement économique. Axe Capital suivra ces développements et leurs répercussions pour les entreprises et les ménages.",
];

export function ArticleReader({
  slug,
  fallback,
}: {
  slug: string;
  fallback: { title: string; category: string; excerpt: string };
}) {
  const article = useQuery(api.search.getPublishedArticleForReader, { slug });

  if (article === undefined) {
    return (
      <div aria-busy="true" className="space-y-5">
        <div className="h-4 w-40 animate-pulse rounded bg-muted" />
        <div className="h-10 w-full animate-pulse rounded bg-muted" />
        <div className="h-24 w-full animate-pulse rounded bg-muted" />
        <div className="aspect-[1.9] animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  const isLiveArticle = article !== null;
  const title = article?.title ?? fallback.title;
  const category = article?.category ?? fallback.category;
  const excerpt = article?.excerpt ?? fallback.excerpt;
  const categoryHref = article?.categorySlug
    ? `/categories/${article.categorySlug}`
    : "/";
  const paragraphs = isLiveArticle
    ? article.hasAccess
      ? extractParagraphs(article.content)
      : []
    : fallbackParagraphs;

  return (
    <>
      <nav
        aria-label="Fil d’Ariane"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs text-meta"
      >
        <Link className="hover:text-editorial-accent" href="/">
          Accueil
        </Link>
        <ChevronRight className="size-3.5" />
        <Link className="hover:text-editorial-accent" href={categoryHref}>
          {category}
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="line-clamp-1 text-ink">{title}</span>
      </nav>

      <p className="mb-4 inline-flex rounded-md bg-editorial-accent px-3 py-2 text-xs font-extrabold uppercase text-brand">
        {category}
      </p>
      {article?.isPremium && (
        <span className="ml-2 inline-flex rounded-full bg-gold/20 px-3 py-2 text-xs font-extrabold uppercase text-brand">
          Premium
        </span>
      )}
      <h1 className="text-3xl font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-4xl lg:text-[2.6rem]">
        {title}
      </h1>
      <p className="mt-5 max-w-4xl text-base leading-relaxed text-foreground/80 sm:text-lg">
        {excerpt}
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-meta">
        <span className="inline-flex items-center gap-1.5">
          <Clock3 className="size-4" />
          {article?.publishedAt
            ? `Publié le ${formatDate(article.publishedAt)}`
            : "Publication récente"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock3 className="size-4" />
          Temps de lecture : {article?.readingTime ?? 3} min
        </span>
        <span className="inline-flex items-center gap-1.5">
          <UserRound className="size-4" />
          Par la rédaction Axe Capital
        </span>
      </div>

      <Button className="mt-6 h-10" type="button">
        Installer l’application mobile Axe Capital
      </Button>

      <ArticleCover
        fallbackCaption="Illustration de la dynamique économique et des investissements en Afrique centrale."
        slug={slug}
      />

      {isLiveArticle && !article.hasAccess ? (
        <PremiumCallout slug={slug} />
      ) : (
        <div className="mt-8 space-y-5 text-[15px] leading-7 text-ink sm:text-base sm:leading-8">
          {paragraphs.length > 0 ? (
            paragraphs.map((paragraph, index) => (
              <p key={`${index}-${paragraph}`}>{paragraph}</p>
            ))
          ) : (
            <p>Le contenu de cet article sera bientôt disponible.</p>
          )}
        </div>
      )}
    </>
  );
}

function PremiumCallout({ slug }: { slug: string }) {
  const loginHref = `/login?redirectTo=${encodeURIComponent(`/${slug}`)}`;

  return (
    <section
      aria-labelledby="premium-callout-title"
      className="my-9 rounded-2xl border border-gold/30 bg-brand px-5 py-8 text-center text-white shadow-xl sm:px-10 sm:py-12 lg:px-14"
    >
      <p className="text-sm leading-6 text-white/85 sm:text-base">
        Cet article est réservé aux abonnés Axe Capital. Déjà abonné ?{" "}
        <Link
          className="font-bold text-gold underline underline-offset-4 hover:text-white"
          href={loginHref}
        >
          Connectez-vous
        </Link>
      </p>
      <span
        aria-hidden="true"
        className="mx-auto my-5 block h-1 w-20 rounded-full bg-gold"
      />
      <h2
        className="mx-auto max-w-xl text-lg font-bold leading-relaxed sm:text-2xl"
        id="premium-callout-title"
      >
        Cet article nécessite un abonnement Premium Axe Capital.
      </h2>
      <Link
        className="mt-8 flex min-h-12 w-full items-center justify-center rounded-full bg-gold px-6 py-3 text-sm font-extrabold text-brand transition-colors hover:bg-white sm:mx-auto sm:max-w-lg sm:text-base"
        href="/offers?offer=premium"
      >
        S’abonner
      </Link>
      <Link
        className="mt-5 inline-block text-sm font-semibold text-white underline underline-offset-4 hover:text-gold"
        href="/offers?offer=premium"
      >
        Pourquoi s’abonner ?
      </Link>
    </section>
  );
}

function extractParagraphs(content: unknown): string[] {
  if (typeof content === "string") {
    return content
      .split(/\r?\n\s*\r?\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean);
  }
  if (Array.isArray(content)) {
    return content.flatMap(extractParagraphs);
  }
  if (typeof content === "object" && content !== null) {
    const node = content as Record<string, unknown>;
    if (typeof node.text === "string") {
      return [node.text];
    }
    if ("content" in node) {
      return extractParagraphs(node.content);
    }
    return Object.values(node).flatMap(extractParagraphs);
  }
  return [];
}

function formatDate(timestamp: number) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(timestamp);
}
