"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import {
  BookOpen,
  CalendarDays,
  LockKeyhole,
  Search
} from "lucide-react";

import { Container } from "@/components/public/container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";

const filters = [
  { id: "all", label: "Tous les numéros" },
  { id: "biweekly", label: "Éditions régulières" },
  { id: "special", label: "Hors-séries" },
] as const;

const coverThemes = [
  "from-[#0b1f3a] via-[#0369a1] to-[#FF6B00]",
  "from-[#0b1f3a] via-[#FF6B00] to-[#FF6B00]",
  "from-[#0369a1] via-[#0b1f3a] to-[#7dd3fc]",
  "from-[#0b1f3a] via-[#17324f] to-[#FF6B00]",
  "from-[#0b1f3a] via-[#0369a1] to-[#7dd3fc]",
];

type MagazineFilter = (typeof filters)[number]["id"];

export function MagazineCatalog() {
  const magazines = useQuery(api.search.listPublicMagazines, {});
  const [filter, setFilter] = useState<MagazineFilter>("all");
  const [search, setSearch] = useState("");

  const visibleMagazines = useMemo(() => {
    if (!magazines) return [];
    const term = search.trim().toLocaleLowerCase("fr");

    return magazines.filter((magazine) => {
      const matchesType = filter === "all" || magazine.type === filter;
      const matchesSearch =
        !term ||
        `${magazine.title} ${magazine.summary ?? ""}`
          .toLocaleLowerCase("fr")
          .includes(term);
      return matchesType && matchesSearch;
    });
  }, [filter, magazines, search]);

  return (
    <main className="min-h-screen pb-16">
      <Container className="pt-8 sm:pt-12">
        <section className="relative overflow-hidden rounded-3xl bg-brand px-5 py-9 text-white sm:px-9 sm:py-12 lg:px-14">
          <div
            aria-hidden="true"
            className="absolute -right-16 -top-20 size-64 rounded-full border-[30px] border-white/5"
          />
          <div className="relative max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-white/5 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-gold">
              <BookOpen aria-hidden="true" className="size-4" />
              Le kiosque Axe Eco
            </p>
            <h1 className="mt-5 text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl lg:text-5xl">
              Le catalogue des magazines
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/80 sm:text-base">
              Des dossiers thématiques pour explorer les enjeux économiques,
              financiers et entrepreneuriaux de la région.
            </p>
          </div>
        </section>

        <section aria-label="Recherche et filtres du catalogue" className="mt-7">
          <label className="relative block max-w-xl">
            <span className="sr-only">Rechercher un magazine</span>
            <Search
              aria-hidden="true"
              className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-meta"
            />
            <Input
              className="h-12 rounded-full border-border bg-white pl-11 pr-4 text-sm"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher un dossier…"
              type="search"
              value={search}
            />
          </label>
          <div aria-label="Filtrer par type" className="mt-4 flex flex-wrap gap-2">
            {filters.map((item) => (
              <Button
                aria-pressed={filter === item.id}
                className="min-h-9 rounded-full px-4"
                key={item.id}
                onClick={() => setFilter(item.id)}
                type="button"
                variant={filter === item.id ? "brand" : "outline"}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </section>

        {magazines === undefined ? (
          <div
            aria-busy="true"
            aria-label="Chargement du catalogue"
            className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
          >
            {Array.from({ length: 10 }, (_, index) => (
              <div className="animate-pulse" key={index}>
                <div className="aspect-[0.72] rounded-xl bg-muted" />
                <div className="mt-3 h-5 w-4/5 rounded bg-muted" />
                <div className="mt-2 h-4 w-full rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : visibleMagazines.length > 0 ? (
          <section
            aria-label="Numéros du catalogue"
            className="mt-8 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
          >
            {visibleMagazines.map((magazine, index) => (
              <article className="group min-w-0" key={magazine.slug}>
                <div
                  className={`relative isolate flex aspect-[0.72] flex-col overflow-hidden rounded-xl bg-gradient-to-br p-4 text-white shadow-lg ring-1 ring-black/10 transition-transform duration-200 group-hover:-translate-y-1 ${
                    coverThemes[index % coverThemes.length]
                  }`}
                >
                  {magazine.coverUrl && (
                    <Image
                      alt={magazine.coverAlt || magazine.title}
                      className="absolute inset-0 -z-20 object-cover"
                      fill
                      sizes="(max-width: 640px) 90vw, (max-width: 1280px) 30vw, 220px"
                      src={magazine.coverUrl}
                      unoptimized
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 -z-10 ${
                      magazine.coverUrl
                        ? "bg-gradient-to-t from-black/75 via-black/10 to-black/20"
                        : "bg-[radial-gradient(ellipse_at_75%_25%,rgb(255_255_255_/_25%),transparent_42%)]"
                    }`}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[9px] font-extrabold uppercase tracking-[0.18em]">
                      Axe Eco
                    </span>
                    <div className="flex items-center gap-1">
                      {magazine.summary?.startsWith("MAQUETTE FICTIVE") && (
                        <span className="rounded-full bg-black/35 px-2 py-1 text-[8px] font-bold uppercase tracking-wider">
                          Démo
                        </span>
                      )}
                      {magazine.isPremium && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand/90 px-2 py-1 text-[8px] font-bold uppercase tracking-wider">
                          <LockKeyhole aria-hidden="true" className="size-2.5" />
                          Premium
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 h-px bg-white/45" />
                  <p className="mt-3 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/80">
                    {magazine.type === "special"
                      ? "Hors-série"
                      : "Édition régulière"}
                  </p>
                  <h2 className="mt-auto max-w-[14rem] text-[clamp(1.2rem,2.2vw,1.8rem)] font-extrabold leading-[1.05] tracking-[-0.04em] drop-shadow-md">
                    {magazine.title}
                  </h2>
                  <div className="mt-4 flex items-center justify-between border-t border-white/40 pt-2 text-[9px] font-semibold uppercase tracking-wider">
                    <span>{magazine.issueNumber}</span>
                    <span>{formatIssueDate(magazine.issueDate)}</span>
                  </div>
                </div>
                <div className="pt-4">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-editorial-accent">
                    <CalendarDays aria-hidden="true" className="size-3.5" />
                    {magazine.type === "special"
                      ? "Hors-série"
                      : "Édition régulière"}
                  </p>
                  <h3 className="mt-2 text-base font-extrabold leading-snug text-ink">
                    {magazine.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-5 text-meta">
                    {removeDemoPrefix(magazine.summary)}
                  </p>
                  {magazine.hasPdf ? (
                    <Link
                      className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-md bg-brand px-3 py-2 text-xs font-bold text-white hover:bg-brand/90"
                      href={`/catalog/magazines/${magazine.slug}`}
                    >
                      <BookOpen aria-hidden="true" className="size-3.5" />
                      Lire le PDF
                    </Link>
                  ) : (
                    <p className="mt-3 text-xs font-semibold text-meta">
                      PDF bientôt disponible
                    </p>
                  )}
                </div>
              </article>
            ))}
          </section>
        ) : (
          <p className="mt-8 rounded-2xl border border-dashed border-border px-5 py-12 text-center text-sm text-meta">
            Aucun magazine ne correspond à cette recherche.
          </p>
        )}
      </Container>
    </main>
  );
}

function formatIssueDate(timestamp: number) {
  return new Intl.DateTimeFormat("fr-FR", {
    month: "short",
    year: "numeric",
  }).format(timestamp);
}

function removeDemoPrefix(summary: string | null) {
  return summary?.replace(/^(MAQUETTE FICTIVE|Numéro de démonstration|Dossier fictif|Dossier de démonstration|Maquette éditoriale|Exercice de démonstration) — /, "") ??
    "Numéro de démonstration fictif.";
}
