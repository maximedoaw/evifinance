import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/public/container";

export const metadata: Metadata = {
  title: "Qui sommes-nous ?",
  description:
    "Découvrez Axe Eco, média d’information économique et financière consacré à l’Afrique centrale et à la zone franc africaine.",
};

const editorialFocus = [
  {
    title: "L’actualité économique",
    description:
      "Les décisions publiques, les entreprises et les évolutions qui façonnent l’économie de la région.",
  },
  {
    title: "Les marchés et la finance",
    description:
      "Banques, bourses, investissements et tendances financières expliqués avec leur contexte.",
  },
  {
    title: "Les secteurs qui transforment la région",
    description:
      "Énergie, mines, télécommunications, transports, agriculture et autres leviers de développement.",
  },
];

export default function AboutUsPage() {
  return (
    <main className="min-h-screen bg-background pb-16">
      <Container className="pt-8 sm:pt-12">
        <nav
          aria-label="Fil d’Ariane"
          className="mb-6 flex items-center gap-2 text-xs text-meta"
        >
          <Link className="transition-colors hover:text-editorial-accent" href="/">
            Accueil
          </Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page" className="text-ink">
            Qui sommes-nous ?
          </span>
        </nav>

        <header className="overflow-hidden rounded-3xl bg-brand px-6 py-10 text-white sm:px-10 sm:py-14 lg:px-14">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-editorial-accent">
            La rédaction
          </p>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Qui sommes-nous ?
          </h1>
          <p className="mt-5 max-w-3xl text-sm leading-7 text-white/80 sm:text-base sm:leading-8">
            Axe Eco est un média d’information économique et financière
            consacré à l’Afrique centrale et à la zone franc africaine. Nous
            suivons les actualités, les marchés et les entreprises pour aider
            chacun à mieux comprendre les évolutions de la région.
          </p>
        </header>

        <section
          aria-labelledby="mission-heading"
          className="grid gap-5 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-editorial-accent">
              Notre mission
            </p>
            <h2
              className="mt-3 text-2xl font-extrabold leading-tight text-ink sm:text-3xl"
              id="mission-heading"
            >
              Donner des repères pour comprendre l’économie.
            </h2>
          </div>
          <p className="text-sm leading-7 text-foreground/75 sm:text-base sm:leading-8">
            Au-delà des annonces et des chiffres, notre rédaction met en
            perspective les décisions économiques, leurs acteurs et leurs
            conséquences. Articles, analyses et magazine donnent accès à une
            information structurée sur les enjeux qui comptent pour les
            entreprises, les investisseurs et les citoyens.
          </p>
        </section>

        <section aria-labelledby="coverage-heading" className="pb-10 sm:pb-14">
          <h2
            className="text-xl font-extrabold text-ink sm:text-2xl"
            id="coverage-heading"
          >
            Ce que nous couvrons
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {editorialFocus.map((item, index) => (
              <article
                className="rounded-2xl border border-border bg-white p-5 sm:p-6"
                key={item.title}
              >
                <span className="text-xs font-extrabold text-editorial-accent">
                  0{index + 1}
                </span>
                <h3 className="mt-3 text-base font-bold text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-meta">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-5 rounded-2xl bg-secondary p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="text-lg font-extrabold text-ink sm:text-xl">
              Explorez l’actualité et nos publications
            </h2>
            <p className="mt-2 text-sm leading-6 text-meta">
              Retrouvez les dernières informations ou découvrez les formules
              proposées par Axe Eco.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-editorial-accent px-4 py-2 text-sm font-bold text-brand transition-colors hover:bg-editorial-accent/90"
              href="/"
            >
              Lire les actualités
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              className="inline-flex min-h-11 items-center rounded-lg border border-border bg-white px-4 py-2 text-sm font-bold text-ink transition-colors hover:bg-background"
              href="/offers"
            >
              Nos formules
            </Link>
          </div>
        </section>
      </Container>
    </main>
  );
}
