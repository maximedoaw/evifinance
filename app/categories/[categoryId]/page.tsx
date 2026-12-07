import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Mail } from "lucide-react";

import { CategoryPageContent } from "@/components/public/category-page-content";
import { Container } from "@/components/public/container";
import { SectionTitle } from "@/components/public/section-title";
import { Button } from "@/components/ui/button";
import { categorySlugs, DEFAULT_CATEGORIES } from "@/lib/categories";

type CategoryPageProps = {
  params: Promise<{ categoryId: string }>;
};

export function generateStaticParams() {
  return categorySlugs.map((categoryId) => ({ categoryId }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { categoryId } = await params;
  const category = DEFAULT_CATEGORIES.find(({ slug }) => slug === categoryId);
  const title = category?.name ?? "Rubrique";

  return {
    title,
    description: `Toute l’actualité ${title.toLocaleLowerCase("fr-FR")} sur EviFinance.`,
  };
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <Suspense fallback={<CategoryLoading />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: CategoryPageProps) {
  const { categoryId } = await params;

  return (
    <main className="min-h-screen pb-14">
      <Container className="pt-8 sm:pt-12">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(270px,0.9fr)] lg:gap-7">
          <CategoryPageContent slug={categoryId} />
          <CategorySidebar />
        </div>
      </Container>
    </main>
  );
}

function CategoryLoading() {
  return (
    <main className="min-h-screen pb-14">
      <Container className="space-y-5 pt-12">
        <div className="mx-auto h-9 w-64 animate-pulse rounded bg-muted" />
        <div className="aspect-[1.9] animate-pulse rounded-xl bg-muted" />
        <div className="h-28 animate-pulse rounded-xl bg-muted" />
      </Container>
    </main>
  );
}

function CategorySidebar() {
  const popularStories = [
    "La COBAC inflige une amende de 195 millions FCFA à une banque",
    "Les marchés financiers d’Afrique centrale en mouvement",
    "Les investissements en énergie progressent dans la sous-région",
    "Les entreprises accélèrent leur transformation numérique",
  ];

  return (
    <aside aria-label="À découvrir" className="space-y-7 lg:pt-24">
      <section className="editorial-card overflow-hidden p-3.5">
        <h2 className="rounded-lg bg-editorial-accent px-4 py-3 text-center text-sm font-extrabold uppercase text-white">
          Actuellement en kiosque
        </h2>
        <Link
          aria-label="Découvrir le magazine EviFinance"
          className="mx-auto mt-3 block w-[72%]"
          href="/catalog/magazines"
        >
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
        </Link>
      </section>

      <section className="editorial-card p-4 sm:p-5">
        <SectionTitle className="text-lg">Les plus lus</SectionTitle>
        <ol className="space-y-4">
          {popularStories.map((title, index) => (
            <li className="flex gap-3" key={title}>
              <span className="w-7 shrink-0 text-2xl font-medium leading-none text-cyan">
                {index + 1}
              </span>
              <Link
                className="line-clamp-3 text-sm font-bold leading-snug text-ink hover:text-editorial-accent"
                href="/"
              >
                {title}
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="editorial-card p-5 text-center sm:p-6">
        <Mail className="mx-auto size-7 text-editorial-accent" />
        <h2 className="mt-3 text-base font-bold text-ink">
          Newsletter EviFinance
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-meta">
          Recevez notre briefing économique quotidien directement dans votre
          boîte mail.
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
