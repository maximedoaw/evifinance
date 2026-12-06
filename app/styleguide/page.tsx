import type { Metadata } from "next";

import { ArticleCard } from "@/components/public/article-card";
import { Container } from "@/components/public/container";
import { SectionTitle } from "@/components/public/section-title";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Styleguide",
  robots: {
    index: false,
    follow: false,
  },
};

const sampleArticle = {
  category: "Business et entreprises",
  date: "Il y a 13 heures",
  excerpt:
    "Le groupe poursuit son développement et annonce de nouveaux investissements dans la région.",
  href: "#article-exemple",
  isPremium: true,
  title:
    "La croissance des entreprises en Afrique centrale attire de nouveaux investisseurs",
};

const swatches = [
  { name: "Bleu nuit", value: "#102A43", className: "bg-brand" },
  { name: "Ocre", value: "#8B6412", className: "bg-editorial-accent" },
  { name: "Jaune doux", value: "#D8B85A", className: "bg-gold" },
  { name: "Rouge éditorial", value: "#A53E43", className: "bg-editorial-red" },
  { name: "Bleu secondaire", value: "#557B96", className: "bg-cyan" },
];

export default function StyleguidePage() {
  return (
    <main className="min-h-screen bg-background py-10 sm:py-14">
      <Container className="space-y-12">
        <header className="border-b border-border pb-8">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-editorial-accent">
            EviFinance · Design system
          </p>
          <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
            Styleguide — étape 2
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-meta">
            Tokens et composants éditoriaux de base, inspirés des captures de
            référence et adaptés aux écrans mobiles, tablettes et desktop.
          </p>
        </header>

        <section aria-labelledby="colors-heading">
          <SectionTitle id="colors-heading">Palette de couleurs</SectionTitle>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {swatches.map((swatch) => (
              <div
                className="rounded-lg border border-border bg-card p-3"
                key={swatch.name}
              >
                <div className={`h-20 rounded-md ${swatch.className}`} />
                <p className="mt-3 font-semibold text-ink">{swatch.name}</p>
                <p className="text-sm text-meta">{swatch.value}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="type-heading">
          <SectionTitle id="type-heading">Typographie</SectionTitle>
          <div className="space-y-5 rounded-lg border border-border p-5 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-meta">
              Poppins · Texte éditorial
            </p>
            <p className="text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-6xl">
              L’économie en mouvement
            </p>
            <p className="max-w-3xl text-base leading-relaxed text-ink sm:text-lg">
              EviFinance décrypte l’actualité économique et financière du
              Cameroun et de l’Afrique centrale.
            </p>
            <p className="text-sm font-medium uppercase tracking-wide text-meta">
              Il y a 13 heures · Par la rédaction
            </p>
          </div>
        </section>

        <section aria-labelledby="buttons-heading">
          <SectionTitle id="buttons-heading">Boutons et badges</SectionTitle>
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-5 sm:p-8">
            <Button>Je m’abonne</Button>
            <Button variant="brand">Brand</Button>
            <Button variant="cyan">Je me connecte</Button>
            <Button variant="outline">En savoir plus</Button>
            <Badge variant="category">Business et entreprises</Badge>
            <Badge variant="premium">E Premium</Badge>
            <Badge variant="cyan">Finance Week</Badge>
          </div>
        </section>

        <section aria-labelledby="cards-heading">
          <SectionTitle id="cards-heading">Cartes d’articles</SectionTitle>
          <div className="grid gap-5 sm:grid-cols-2">
            <ArticleCard {...sampleArticle} variant="feature" />
            <ArticleCard {...sampleArticle} variant="grid" />
            <ArticleCard {...sampleArticle} variant="list" />
            <ArticleCard
              {...sampleArticle}
              isPremium={false}
              title="Un nouveau cap pour les investissements régionaux"
              variant="compact"
            />
          </div>
        </section>

        <section aria-labelledby="loading-heading">
          <SectionTitle id="loading-heading">État de chargement</SectionTitle>
          <div className="grid gap-4 sm:grid-cols-3">
            <Skeleton className="aspect-[16/9] rounded-lg" />
            <div className="space-y-3">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-7 w-full" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <Skeleton className="h-36 rounded-lg" />
          </div>
        </section>
      </Container>
    </main>
  );
}
