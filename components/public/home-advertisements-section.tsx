"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useQuery } from "convex/react";
import { ArrowUpRight } from "lucide-react";

import { api } from "@/convex/_generated/api";

export function HomeAdvertisementsSection() {
  const [now, setNow] = useState<number | null>(null);
  const advertisements = useQuery(
    api.advertisements.listForHome,
    now === null ? "skip" : { now },
  );

  useEffect(() => {
    const initialUpdate = window.setTimeout(() => setNow(Date.now()), 0);
    const interval = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => {
      window.clearTimeout(initialUpdate);
      window.clearInterval(interval);
    };
  }, []);

  if (now === null || !advertisements?.length) return null;

  return (
    <section
      aria-labelledby="home-advertisements-heading"
      className="my-4 space-y-3 sm:my-6"
    >
      <div className="flex items-center gap-3">
        <h2
          className="shrink-0 text-[10px] font-bold uppercase tracking-[0.18em] text-meta"
          id="home-advertisements-heading"
        >
          Publicité
        </h2>
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>

      <ul className="grid gap-3 md:grid-cols-2">
        {advertisements.map((advertisement) => {
          const isExternal = /^https?:\/\//i.test(advertisement.destinationUrl);

          return (
            <li key={advertisement._id}>
              <a
                className="group flex min-h-24 items-center gap-3 rounded-xl border border-border bg-white p-2.5 shadow-sm transition hover:border-editorial-accent/50 hover:shadow-md sm:gap-4 sm:p-3"
                href={advertisement.destinationUrl}
                rel={
                  isExternal
                    ? "nofollow noreferrer sponsored"
                    : "sponsored"
                }
                target={isExternal ? "_blank" : undefined}
              >
                <span className="relative block h-[72px] w-[100px] shrink-0 overflow-hidden rounded-lg bg-brand sm:h-20 sm:w-28">
                  {advertisement.imageUrl ? (
                    <Image
                      alt=""
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      fill
                      sizes="(min-width: 640px) 112px, 100px"
                      src={advertisement.imageUrl}
                      unoptimized
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center bg-gradient-to-br from-brand to-cyan text-xs font-extrabold text-white">
                      Axe Capital
                    </span>
                  )}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-sm font-bold leading-snug text-ink transition-colors group-hover:text-editorial-accent">
                    {advertisement.title}
                  </span>
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-editorial-accent">
                    Découvrir
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
