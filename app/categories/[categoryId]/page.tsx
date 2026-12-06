import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight, Mail } from "lucide-react";

import { ArticleCard } from "@/components/public/article-card";
import { Container } from "@/components/public/container";
import { SectionTitle } from "@/components/public/section-title";
import { Button } from "@/components/ui/button";
import { categoryContent, categorySlugs } from "@/lib/category-content";

type CategoryPageProps = {
  params: Promise<{ categoryId: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

const pageSize = 2;

export function generateStaticParams() {
  return categorySlugs.map((categoryId) => ({ categoryId }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { categoryId } = await params;
  const category = categoryContent[categoryId];

  return {
    title: category?.title ?? "Rubrique",
    description: category
      ? `Toute l’actualité ${category.title.toLocaleLowerCase("fr-FR")} sur EviFinance.`
      : "Retrouvez l’actualité économique et financière sur EviFinance.",
  };
}

export default function CategoryPage(props: CategoryPageProps) {
  return (
    <Suspense fallback={<CategoryLoading />}>
      <CategoryContentPage {...props} />
    </Suspense>
  );
}

async function CategoryContentPage({ params, searchParams }: CategoryPageProps) {
  const [{ categoryId }, query] = await Promise.all([params, searchParams]);
  const category = categoryContent[categoryId];

  if (!category) notFound();

  const pageCount = Math.max(1, Math.ceil(category.articles.length / pageSize));
  const queryPage = Array.isArray(query.page) ? query.page[0] : query.page;
  const requestedPage = Number(queryPage);
  const currentPage = Number.isInteger(requestedPage) && requestedPage > 0
    ? Math.min(requestedPage, pageCount)
    : 1;
  const start = (currentPage - 1) * pageSize;
  const pageArticles = category.articles.slice(start, start + pageSize);
  const featuredArticle = category.articles[0] ?? category.lead;

  return (
    <main className="min-h-screen pb-14">
      <Container className="pt-8 sm:pt-12">
        <header className="mb-9 text-center sm:mb-12">
          <h1 className="text-2xl font-extrabold tracking-[-0.035em] text-ink sm:text-3xl">
            {category.title}
          </h1>
          <span
            aria-hidden="true"
            className="mx-auto mt-4 block h-2.5 w-28 rounded-full bg-editorial-accent"
          />
        </header>

        <section
          aria-label={`À la une : ${category.title}`}
          className="mb-10 grid gap-5 lg:grid-cols-2 lg:gap-6"
        >
          <ArticleCard {...category.lead} variant="feature" />
          <ArticleCard {...featuredArticle} variant="feature" />
        </section>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(270px,0.9fr)] lg:gap-7">
          <section aria-labelledby="category-latest-heading">
            <SectionTitle className="text-xl" id="category-latest-heading">
              Dernières actualités
            </SectionTitle>
            <div className="space-y-4">
              {pageArticles.map((article) => (
                <ArticleCard
                  {...article}
                  key={article.href}
                  variant="list"
                />
              ))}
            </div>

            <nav
              aria-label="Pagination des articles"
              className="mt-7 flex items-center justify-center gap-5"
            >
              {currentPage > 1 ? (
                <Link
                  aria-label="Page précédente"
                  className="flex size-11 items-center justify-center rounded-md bg-muted text-ink transition-colors hover:bg-border"
                  href={`?page=${currentPage - 1}`}
                >
                  <ChevronLeft className="size-5" />
                </Link>
              ) : (
                <span
                  aria-hidden="true"
                  className="flex size-11 items-center justify-center rounded-md bg-muted/60 text-meta"
                >
                  <ChevronLeft className="size-5" />
                </span>
              )}
              <span className="min-w-16 text-center text-sm font-bold text-ink" aria-live="polite">
                {currentPage} <span className="px-1 text-meta">/</span> {pageCount}
              </span>
              {currentPage < pageCount ? (
                <Link
                  aria-label="Page suivante"
                  className="flex size-11 items-center justify-center rounded-md bg-muted text-ink transition-colors hover:bg-border"
                  href={`?page=${currentPage + 1}`}
                >
                  <ChevronRight className="size-5" />
                </Link>
              ) : (
                <span
                  aria-hidden="true"
                  className="flex size-11 items-center justify-center rounded-md bg-muted/60 text-meta"
                >
                  <ChevronRight className="size-5" />
                </span>
              )}
            </nav>
          </section>

          <CategorySidebar />
        </div>
      </Container>
    </main>
  );
}

function CategoryLoading() {
  return (
    <main className="min-h-screen pb-14">
      <Container className="pt-12">
        <div className="mx-auto mb-12 h-10 w-64 animate-pulse rounded bg-muted" />
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="aspect-[1.25] animate-pulse rounded-xl bg-muted" />
          <div className="aspect-[1.25] animate-pulse rounded-xl bg-muted" />
        </div>
      </Container>
    </main>
  );
}

function CategorySidebar() {
  const mostRead = [
    {
      href: "/cobac-amende-banque",
      title: "La COBAC inflige une amende de 195 millions FCFA à une banque",
    },
    {
      href: "/marches-financiers-afrique-centrale",
      title: "Les marchés financiers d’Afrique centrale en mouvement",
    },
    {
      href: "/investissements-energie-afrique-centrale",
      title: "Les investissements en énergie progressent dans la sous-région",
    },
    {
      href: "/entreprises-perspectives-economiques",
      title: "Les entreprises accélèrent leur transformation numérique",
    },
  ];

  return (
    <aside aria-label="À découvrir" className="space-y-7">
      <section className="editorial-card overflow-hidden p-3.5">
        <h2 className="rounded-lg bg-editorial-accent px-4 py-3 text-center text-sm font-extrabold uppercase text-white">
          Actuellement en kiosque
        </h2>
        <div className="mx-auto mt-3 w-[72%]">
          <div className="relative aspect-[0.72] overflow-hidden rounded-md bg-[linear-gradient(160deg,#d9e3ea_0%,#8fa2ad_42%,#263d52_68%,#9a721c_100%)] p-4 text-white shadow-xl">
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
        <h2 className="mb-5 text-lg font-extrabold uppercase text-editorial-accent">
          Les plus lus
        </h2>
        <ol className="space-y-4">
          {mostRead.map(({ href, title }, index) => (
            <li className="flex gap-3" key={title}>
              <span className="w-7 shrink-0 text-2xl font-medium leading-none text-cyan">
                {index + 1}
              </span>
              <Link
                className="line-clamp-3 text-sm font-bold leading-snug text-ink hover:text-editorial-accent"
                href={href}
              >
                {title}
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="editorial-card p-5 text-center sm:p-6">
        <Mail className="mx-auto size-7 text-editorial-accent" />
        <h2 className="mt-3 text-base font-bold text-ink">Newsletter EviFinance</h2>
        <p className="mt-2 text-sm leading-relaxed text-meta">
          Recevez notre briefing économique quotidien directement dans votre boîte mail.
        </p>
        <label className="sr-only" htmlFor="category-newsletter">
          Votre adresse e-mail
        </label>
        <input
          className="mt-4 h-11 w-full rounded-md border border-input px-3 text-sm outline-none placeholder:text-meta focus-visible:ring-2 focus-visible:ring-cyan"
          id="category-newsletter"
          placeholder="Votre e-mail"
          type="email"
        />
        <Button className="mt-2 h-10 w-full font-bold" type="button">
          S’inscrire
        </Button>
      </section>
    </aside>
  );
}
