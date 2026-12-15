"use client";

import Image from "next/image";
import Link from "next/link";
import { BookOpen, LockKeyhole } from "lucide-react";
import { useQuery } from "convex/react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";

export function HomeMagazineShowcase() {
  const magazines = useQuery(api.search.listPublicMagazines, {});
  const latest = magazines?.[0];

  return (
    <section
      aria-labelledby="magazine-title"
      className="my-4 rounded-2xl bg-secondary px-5 py-8 sm:my-8 sm:px-9 sm:py-10 lg:px-14"
    >
      <div className="mx-auto grid max-w-5xl items-center gap-8 sm:grid-cols-[minmax(210px,0.7fr)_minmax(0,1.3fr)] sm:gap-12">
        <div className="relative mx-auto aspect-[0.72] w-full max-w-[250px] overflow-hidden rounded-md bg-[linear-gradient(160deg,#7dd3fc_0%,#0369a1_42%,#0b1f3a_68%,#FF6B00_100%)] text-white shadow-xl ring-1 ring-black/10">
          {latest?.coverUrl ? (
            <Image
              alt={latest.coverAlt || latest.title}
              className="object-cover"
              fill
              priority={false}
              sizes="(max-width: 640px) 70vw, 250px"
              src={latest.coverUrl}
              unoptimized
            />
          ) : (
            <div className="absolute inset-0 flex flex-col justify-end p-4">
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em]">
                EviFinance · Magazine
              </p>
              <p className="mt-3 text-2xl font-extrabold leading-tight">
                Le kiosque
              </p>
            </div>
          )}
          {latest?.isPremium && (
            <Badge className="absolute right-3 top-3 gap-1 bg-brand/90 text-white">
              <LockKeyhole aria-hidden="true" className="size-3" />
              Premium
            </Badge>
          )}
        </div>

        <div className="space-y-5">
          <Badge className="px-3 py-1 text-xs" variant="category">
            <BookOpen aria-hidden="true" className="mr-1.5 size-3.5" />
            Magazine
          </Badge>
          <div>
            <h2
              className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
              id="magazine-title"
            >
              Le kiosque EviFinance
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-meta">
              Des dossiers pour explorer les enjeux économiques, financiers et
              entrepreneuriaux de la région.
            </p>
          </div>

          {latest ? (
            <div className="rounded-lg border border-border bg-white p-4 shadow-sm sm:p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-editorial-accent">
                {latest.issueNumber} · {formatIssueDate(latest.issueDate)}
              </p>
              <h3 className="mt-2 text-lg font-extrabold text-ink">
                {latest.title}
              </h3>
              {latest.summary && (
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-meta">
                  {removeDemoPrefix(latest.summary)}
                </p>
              )}
              <Link
                className="mt-4 inline-flex min-h-10 items-center rounded-md bg-brand px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-brand/90"
                href={`/catalog/magazines/${latest.slug}`}
              >
                Lire ce numéro
              </Link>
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-border bg-white p-5 text-sm text-meta">
              Les prochains numéros seront bientôt disponibles.
            </p>
          )}

          <Link
            className={buttonVariants({
              variant: "link",
              className: "font-bold text-editorial-accent",
            })}
            href="/catalog/magazines"
          >
            Découvrir tout le catalogue
          </Link>
        </div>
      </div>
    </section>
  );
}

export function HomeMagazineSidebarCard() {
  const magazines = useQuery(api.search.listPublicMagazines, {});
  const latest = magazines?.[0];

  return (
    <section className="editorial-card overflow-hidden p-3.5">
      <h2 className="rounded-lg bg-editorial-accent px-4 py-3 text-center text-sm font-extrabold uppercase leading-snug text-brand">
        Actuellement en kiosque
      </h2>
      <Link
        aria-label={
          latest
            ? `Lire ${latest.title}`
            : "Découvrir le catalogue des magazines"
        }
        className="mx-auto mt-3 block w-[76%] transition-transform hover:-translate-y-1"
        href={
          latest
            ? `/catalog/magazines/${latest.slug}`
            : "/catalog/magazines"
        }
      >
        <div className="relative aspect-[0.72] overflow-hidden rounded-md bg-[linear-gradient(160deg,#7dd3fc_0%,#0369a1_42%,#0b1f3a_68%,#FF6B00_100%)] shadow-lg">
          {latest?.coverUrl ? (
            <Image
              alt={latest.coverAlt || latest.title}
              className="object-cover"
              fill
              sizes="(max-width: 1024px) 60vw, 180px"
              src={latest.coverUrl}
              unoptimized
            />
          ) : (
            <div className="absolute inset-0 flex flex-col justify-end p-3 text-white">
              <span className="text-[9px] font-bold uppercase tracking-wider">
                EviFinance · Magazine
              </span>
              <span className="mt-2 text-xl font-extrabold">Le kiosque</span>
            </div>
          )}
        </div>
      </Link>
      <p className="px-2 pb-1 pt-3 text-center text-xs font-semibold leading-relaxed text-ink">
        {latest?.title ?? "Découvrez les numéros du kiosque EviFinance"}
      </p>
    </section>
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
