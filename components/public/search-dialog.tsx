"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePaginatedQuery } from "convex/react";
import {
  CalendarDays,
  ChevronDown,
  LoaderCircle,
  Search,
  X,
} from "lucide-react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";

const INITIAL_RESULTS = 8;

export function SearchDialog({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const { results, status, loadMore } = usePaginatedQuery(
    api.search.searchPublishedArticles,
    { searchTerm: debouncedSearchTerm },
    { initialNumItems: INITIAL_RESULTS },
  );
  const normalizedTerm = searchTerm.trim();
  const hasMinimumSearchLength = normalizedTerm.length >= 2;
  const isWaitingForSearch = normalizedTerm !== debouncedSearchTerm.trim();

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearchTerm(searchTerm.trim());
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [searchTerm]);

  function closeDialog() {
    setOpen(false);
    setSearchTerm("");
    setDebouncedSearchTerm("");
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          setSearchTerm("");
          setDebouncedSearchTerm("");
        }
      }}
    >
      <DialogTrigger
        aria-label="Rechercher un article"
        className={`flex h-9 w-9 items-center justify-center rounded-full text-editorial-accent transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
          compact ? "border border-border text-ink" : ""
        }`}
      >
        <Search aria-hidden="true" className="size-5" />
      </DialogTrigger>

      <DialogContent
        className="flex max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] max-w-[76rem] flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-white p-0 shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100vw-2rem)] sm:max-w-[76rem] sm:rounded-3xl"
        showCloseButton={false}
      >
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-border px-4 py-4 sm:px-7 sm:py-5">
          <div className="flex min-w-0 items-center gap-3 sm:gap-5">
            <Image
              alt="AxeCapital — L’information économique et financière de la Zone Franc africaine"
              className="h-auto w-28 shrink-0 rounded-sm sm:w-36"
              height={426}
              src="/logo.png?v=20261211"
              unoptimized
              width={1280}
            />
            <div className="min-w-0 border-l border-border pl-3 sm:pl-4">
              <DialogTitle className="truncate text-base font-extrabold tracking-tight text-ink sm:text-2xl">
                Recherche
              </DialogTitle>
              <p className="mt-1 hidden text-xs text-meta sm:block">
                Toute l’actualité économique et financière
              </p>
            </div>
          </div>
          <DialogClose
            aria-label="Fermer la recherche"
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border text-ink transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            onClick={closeDialog}
          >
            <X aria-hidden="true" className="size-4" />
          </DialogClose>
        </header>

        <div className="shrink-0 px-4 pb-4 pt-4 sm:px-7 sm:pb-5">
          <label className="sr-only" htmlFor="article-search">
            Rechercher parmi les articles publiés
          </label>
          <div className="flex h-12 items-center gap-3 rounded-lg border border-input bg-white px-3 transition focus-within:border-cyan focus-within:ring-2 focus-within:ring-cyan/20 sm:h-14 sm:px-4">
            <Search aria-hidden="true" className="size-5 shrink-0 text-meta" />
            <Input
              autoComplete="off"
              autoFocus
              className="h-full border-0 bg-transparent px-0 text-sm shadow-none focus-visible:border-0 focus-visible:ring-0 sm:text-base"
              id="article-search"
              maxLength={100}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Que recherchez-vous ?"
              inputMode="search"
              type="text"
              value={searchTerm}
            />
            {searchTerm && (
              <Button
                aria-label="Effacer la recherche"
                className="size-8 shrink-0 text-meta"
                onClick={() => setSearchTerm("")}
                size="icon"
                type="button"
                variant="ghost"
              >
                <X aria-hidden="true" className="size-4" />
              </Button>
            )}
          </div>
          <p aria-live="polite" className="mt-3 min-h-5 text-xs text-meta sm:text-sm">
            {hasMinimumSearchLength && !isWaitingForSearch
              ? `${results.length} résultat${results.length === 1 ? "" : "s"} affiché${results.length === 1 ? "" : "s"} pour « ${normalizedTerm} »`
              : "Saisissez au moins deux caractères pour lancer la recherche."}
          </p>
        </div>

        <div
          aria-busy={isWaitingForSearch || status === "LoadingFirstPage"}
          aria-label="Résultats de recherche"
          className="min-h-0 flex-1 overflow-y-auto border-y border-border bg-secondary/60 px-3 py-3 sm:px-7 sm:py-4"
          role="region"
        >
          {!hasMinimumSearchLength ? (
            <div className="flex min-h-48 flex-col items-center justify-center px-6 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-white text-brand shadow-sm">
                <Search aria-hidden="true" className="size-5" />
              </span>
              <p className="mt-4 text-sm font-semibold text-ink">
                Recherchez un article
              </p>
              <p className="mt-1 max-w-sm text-xs leading-5 text-meta">
                Les résultats incluent uniquement les articles publiés.
              </p>
            </div>
          ) : isWaitingForSearch || status === "LoadingFirstPage" ? (
            <div
              className="flex min-h-48 items-center justify-center gap-2 text-sm font-medium text-meta"
              role="status"
            >
              <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
              Recherche en cours…
            </div>
          ) : results.length === 0 ? (
            <div className="flex min-h-48 flex-col items-center justify-center px-6 text-center">
              <p className="text-sm font-semibold text-ink">
                Aucun article trouvé
              </p>
              <p className="mt-1 max-w-sm text-xs leading-5 text-meta">
                Essayez un autre mot-clé ou une recherche plus courte.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {results.map((article) => (
                <li key={article.slug}>
                  <Link
                    className="group flex min-h-28 overflow-hidden rounded-lg border border-border bg-white shadow-sm transition hover:border-gold/60 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:min-h-32"
                    href={`/${article.slug}`}
                    onClick={() => setOpen(false)}
                  >
                    <div className="relative min-h-full w-28 shrink-0 bg-brand/5 sm:w-52">
                      {article.coverUrl ? (
                        <Image
                          alt=""
                          className="object-cover"
                          fill
                          sizes="(max-width: 640px) 112px, 208px"
                          src={article.coverUrl}
                          unoptimized
                        />
                      ) : (
                        <div className="flex h-full min-h-28 items-center justify-center text-brand/40 sm:min-h-32">
                          <Search aria-hidden="true" className="size-6" />
                        </div>
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-center p-3 sm:p-4">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-editorial-accent sm:text-[11px]">
                        {article.category}
                      </span>
                      <h2 className="mt-1 line-clamp-2 text-sm font-bold leading-5 text-ink group-hover:text-editorial-accent sm:text-base sm:leading-6">
                        {article.title}
                      </h2>
                      <p className="mt-1 hidden line-clamp-2 text-xs leading-5 text-meta sm:block">
                        {article.excerpt}
                      </p>
                      <span className="mt-2 inline-flex items-center gap-1 text-[10px] text-meta sm:text-xs">
                        <CalendarDays aria-hidden="true" className="size-3" />
                        {formatPublicationDate(article.publishedAt)}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <footer className="flex shrink-0 justify-center px-4 py-3 sm:px-7 sm:py-4">
          {status === "CanLoadMore" && hasMinimumSearchLength && (
            <Button
              className="h-10 gap-2 rounded-md bg-cyan px-5 text-sm font-bold text-white hover:bg-cyan/90"
              onClick={() => loadMore(INITIAL_RESULTS)}
              type="button"
            >
              Charger plus
              <ChevronDown aria-hidden="true" className="size-4" />
            </Button>
          )}
          {status === "LoadingMore" && (
            <Button
              className="h-10 gap-2 rounded-md bg-cyan px-5 text-sm font-bold text-white"
              disabled
              type="button"
            >
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              Chargement…
            </Button>
          )}
          {status === "Exhausted" && results.length > INITIAL_RESULTS && (
            <p className="py-2 text-xs text-meta">Tous les résultats sont affichés.</p>
          )}
        </footer>
      </DialogContent>
    </Dialog>
  );
}

function formatPublicationDate(timestamp: number | null) {
  if (timestamp === null) {
    return "Date non renseignée";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(timestamp);
}
