import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowUp, Mail } from "lucide-react";
import { ConvexHttpClient } from "convex/browser";

import { ArticleReader } from "@/components/public/article-reader";
import { Container } from "@/components/public/container";
import { NewsletterForm } from "@/components/public/newsletter-form";
import { SectionTitle } from "@/components/public/section-title";
import { api } from "@/convex/_generated/api";

type ArticlePageProps = {
  params: Promise<{ id: string }>;
};

const dangoteSlug =
  "la-fortune-daliko-dangote-bondit-de-75-a-683-milliards-usd-apres-lintroduction-en-bourse-de-sa-raffinerie";

const articleDetails = {
  title:
    "La fortune d’Aliko Dangote bondit de 75 % à 68,3 milliards USD après l’introduction en Bourse de sa raffinerie",
  category: "Business",
  excerpt:
    "L’introduction en Bourse de la raffinerie marque une nouvelle étape pour le groupe industriel nigérian et attire l’attention des marchés.",
};

export function generateStaticParams() {
  return [
    dangoteSlug,
    "fortune-aliko-dangote",
    "affaire-garoube-justice-francaise",
    "tiger-brands-chococam",
    "canal-plus-afrique",
    "taxation-cigarettes-tchad-2027",
    "eramet-actionnariat",
  ].map((id) => ({ id }));
}

function formatSlugAsTitle(slug: string) {
  const words = slug
    .replace(/\.html?$/i, "")
    .split("-")
    .filter(Boolean);

  if (words.length === 0) return "Article";

  return words
    .map((word, index) =>
      index === 0
        ? `${word.charAt(0).toLocaleUpperCase("fr-FR")}${word.slice(1)}`
        : word
    )
    .join(" ");
}

function getArticle(id: string) {
  if (id === dangoteSlug || id === "fortune-aliko-dangote") {
    return articleDetails;
  }

  return {
    title: formatSlugAsTitle(id),
    category: "Économie",
    excerpt:
      "Retrouvez les principaux éléments de cette actualité économique et financière ainsi que les perspectives pour la région.",
  };
}

async function getPublishedArticleMetadata(slug: string) {
  "use cache";
  cacheLife("minutes");

  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!convexUrl) {
    throw new Error("Missing NEXT_PUBLIC_CONVEX_URL.");
  }
  const convex = new ConvexHttpClient(convexUrl);
  return await convex.query(api.search.getPublicArticleMetadata, { slug });
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { id } = await params;
  const publishedArticle = await getPublishedArticleMetadata(id);
  if (publishedArticle) {
    return {
      title: publishedArticle.title,
      description: publishedArticle.description,
      keywords:
        publishedArticle.keywords.length > 0
          ? publishedArticle.keywords
          : undefined,
      alternates: publishedArticle.canonicalUrl
        ? { canonical: publishedArticle.canonicalUrl }
        : undefined,
      robots: publishedArticle.noIndex
        ? { index: false, follow: true }
        : undefined,
    };
  }

  const article = getArticle(id);

  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default function ArticlePage({ params }: ArticlePageProps) {
  return (
    <Suspense fallback={<ArticleLoading />}>
      <ArticleContent params={params} />
    </Suspense>
  );
}

async function ArticleContent({ params }: ArticlePageProps) {
  const { id } = await params;
  const article = getArticle(id);

  return (
    <>
      <main className="min-h-screen pb-16" id="top">
        <Container className="pt-8 sm:pt-12">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(260px,0.9fr)] lg:gap-8">
            <article>
              <ArticleReader
                fallback={article}
                slug={id}
              />

              <div className="mt-8 border-y border-border py-5">
                <p className="text-sm font-bold text-ink">
                  Lire aussi :{" "}
                  <Link
                    className="font-semibold text-cyan underline underline-offset-2"
                    href="/"
                  >
                    Toute l’actualité économique et financière
                  </Link>
                </p>
              </div>

            </article>

            <ArticleSidebar />
          </div>
        </Container>
      </main>
      <BackToTop />
    </>
  );
}

function ArticleLoading() {
  return (
      <main className="min-h-screen pb-16">
        <Container className="grid gap-10 pt-8 sm:pt-12 lg:grid-cols-[minmax(0,3fr)_minmax(260px,0.9fr)] lg:gap-8">
          <div className="space-y-5">
            <div className="h-4 w-40 animate-pulse rounded bg-muted" />
            <div className="h-10 w-full animate-pulse rounded bg-muted" />
            <div className="h-24 w-full animate-pulse rounded bg-muted" />
            <div className="aspect-[1.9] animate-pulse rounded-xl bg-muted" />
          </div>
          <div className="h-96 animate-pulse rounded-xl bg-muted" />
        </Container>
      </main>
  );
}

function ArticleSidebar() {
  const popularStories = [
    "La COBAC inflige une amende de 195 millions FCFA à une banque",
    "Or, fer, diamant : le Congo accorde dix autorisations de prospection minière",
    "Cameroun : les paiements en espèces bientôt soumis à une nouvelle taxe",
    "Tchad : deux anciens cadres du secteur pétrolier lancent un nouveau groupe",
    "Cameroun : l’État prépare un nouveau financement syndiqué",
    "Les marchés financiers d’Afrique centrale en mouvement",
    "Les investissements en énergie progressent dans la sous-région",
    "Les banques renforcent leur présence sur le marché",
    "Les nouvelles tendances du commerce régional",
    "Les entreprises accélèrent leur transformation numérique",
  ];

  return (
    <aside aria-label="À découvrir" className="space-y-7 lg:pt-24">
      <section className="editorial-card overflow-hidden p-3.5">
        <h2 className="rounded-lg bg-editorial-accent px-4 py-3 text-center text-sm font-extrabold uppercase text-brand">
          Actuellement en kiosque
        </h2>
        <div className="mx-auto mt-3 w-[72%]">
          <div className="relative aspect-[0.72] overflow-hidden rounded-md bg-[linear-gradient(160deg,#7dd3fc_0%,#0369a1_42%,#0b1f3a_68%,#FF6B00_100%)] p-4 text-white shadow-xl">
            <p className="text-[8px] font-semibold uppercase tracking-[0.24em]">
              Le magazine
            </p>
            <p className="mt-2 text-3xl font-extrabold tracking-[-0.08em]">
              Evi<span className="text-editorial-accent">Finance</span>
            </p>
            <p className="absolute bottom-4 left-4 right-4 text-xl font-extrabold leading-tight">
              L’Afrique
              <br />
              en mouvement
            </p>
          </div>
        </div>
      </section>

      <section className="editorial-card p-4 sm:p-5">
        <SectionTitle className="text-lg">Les plus lus</SectionTitle>
        <ol className="space-y-4">
          {popularStories.map((title, index) => (
            <li className="flex gap-3" key={title}>
              <span className="w-7 shrink-0 text-2xl font-medium leading-none text-cyan">
                {index + 1}
              </span>
              <div>
                <Link
                  className="line-clamp-3 text-sm font-bold leading-snug text-ink hover:text-editorial-accent"
                  href="/"
                >
                  {title}
                </Link>
                <p className="mt-1.5 text-[10px] font-medium uppercase text-meta">
                  Il y a {index < 3 ? "1 jour" : "4 jours"}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="editorial-card p-5 text-center sm:p-6">
        <Mail className="mx-auto h-7 w-7 text-editorial-accent" />
        <h2 className="mt-3 text-base font-bold text-ink">Newsletter Axe Eco</h2>
        <p className="mt-2 text-sm leading-relaxed text-meta">
          Recevez notre briefing économique quotidien directement dans votre
          boîte mail.
        </p>
        <div className="mt-4">
          <NewsletterForm id="article-newsletter" />
        </div>
      </section>
    </aside>
  );
}

function BackToTop() {
  return (
    <a
      aria-label="Retour en haut de page"
      className="fixed bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-xl bg-editorial-accent text-brand shadow-lg transition-transform hover:-translate-y-1 hover:bg-brand hover:text-white sm:bottom-7 sm:right-7"
      href="#top"
    >
      <ArrowUp className="h-6 w-6" />
    </a>
  );
}
