"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "convex/react";
import { ArrowLeft, BookOpen, LockKeyhole } from "lucide-react";

import { Container } from "@/components/public/container";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api } from "@/convex/_generated/api";

export function MagazineReader({ slug }: { slug: string }) {
  const magazine = useQuery(api.magazines.getForReading, { slug });

  if (magazine === undefined) {
    return (
      <main className="min-h-[65vh]">
        <Container className="py-16">
          <p className="text-center text-sm text-meta" role="status">
            Chargement du magazine…
          </p>
        </Container>
      </main>
    );
  }

  if (magazine === null) {
    return (
      <main className="min-h-[65vh]">
        <Container className="py-16">
          <h1 className="text-2xl font-extrabold text-ink">
            Magazine introuvable
          </h1>
          <Link
            className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-editorial-accent"
            href="/catalog/magazines"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Retour au catalogue
          </Link>
        </Container>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-secondary pb-12">
      <Container className="pt-6 sm:pt-9">
        <Link
          className="inline-flex items-center gap-2 text-sm font-semibold text-meta transition-colors hover:text-editorial-accent"
          href="/catalog/magazines"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Retour au kiosque
        </Link>

        <header className="mt-5 flex flex-col gap-5 rounded-2xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:p-6">
          {magazine.coverUrl && (
            <Image
              alt={magazine.coverAlt || magazine.title}
              className="aspect-[0.72] w-28 rounded-lg object-cover shadow-md sm:w-32"
              height={400}
              src={magazine.coverUrl}
              unoptimized
              width={280}
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-secondary text-brand">
                {magazine.issueNumber} · {formatIssueDate(magazine.issueDate)}
              </Badge>
              <Badge
                className={`gap-1 ${
                  magazine.isPremium
                    ? "bg-gold/20 text-brand"
                    : "bg-emerald-50 text-emerald-800"
                }`}
              >
                {magazine.isPremium ? (
                  <>
                    <LockKeyhole aria-hidden="true" className="size-3" />
                    Premium
                  </>
                ) : (
                  "Free"
                )}
              </Badge>
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              {magazine.title}
            </h1>
            {magazine.summary && (
              <p className="mt-2 max-w-3xl text-sm leading-6 text-meta">
                {removeDemoPrefix(magazine.summary)}
              </p>
            )}
          </div>
        </header>

        {!magazine.hasAccess ? (
          <section
            aria-labelledby="magazine-access-title"
            className="mt-6 rounded-2xl border border-gold/40 bg-white p-6 text-center sm:p-10"
          >
            <LockKeyhole
              aria-hidden="true"
              className="mx-auto size-9 text-editorial-accent"
            />
            <h2
              className="mt-4 text-xl font-extrabold text-ink"
              id="magazine-access-title"
            >
              Ce numéro est réservé aux abonnés Premium
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-meta">
              Choisissez une formule Premium pour consulter ce magazine dans le
              lecteur sécurisé.
            </p>
            <Link
              className={buttonVariants({
                className: "mt-5 bg-brand text-white hover:bg-brand/90",
              })}
              href="/offers"
            >
              Découvrir les offres
            </Link>
          </section>
        ) : magazine.hasPdf ? (
          <section
            aria-label={`Lecteur PDF : ${magazine.title}`}
            className="mt-6 overflow-hidden rounded-xl border border-border bg-white shadow-sm"
          >
            <iframe
              className="h-[75dvh] min-h-[480px] w-full bg-white sm:min-h-[640px]"
              src={`/api/magazines/${encodeURIComponent(magazine.slug)}/pdf#toolbar=0&navpanes=0&scrollbar=0`}
              title={`Lecture du magazine ${magazine.title}`}
            />
          </section>
        ) : (
          <p className="mt-6 rounded-xl border border-dashed border-border bg-white p-8 text-center text-sm text-meta">
            Le PDF de ce numéro n’est pas encore disponible.
          </p>
        )}

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-meta">
          <BookOpen aria-hidden="true" className="size-3.5" />
          Lecture intégrée, sans lien de téléchargement.
        </div>
      </Container>
    </main>
  );
}

function formatIssueDate(timestamp: number) {
  return new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(timestamp);
}

function removeDemoPrefix(summary: string) {
  return summary.replace(/^MAQUETTE FICTIVE — /, "");
}
