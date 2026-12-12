"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import YouTube, { type YouTubeProps } from "react-youtube";
import { usePaginatedQuery } from "convex/react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Play,
} from "lucide-react";

import { Container } from "@/components/public/container";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";

const VIDEO_PAGE_SIZE = 6;

const playerOptions: YouTubeProps["opts"] = {
  width: "100%",
  height: "100%",
  playerVars: {
    playsinline: 1,
    rel: 0,
  },
};

type HomeVideosSectionProps = {
  embedded?: boolean;
  categoryPage?: boolean;
  showTitle?: boolean;
  className?: string;
  titleClassName?: string;
};

export function HomeVideosSection({
  embedded = false,
  categoryPage = false,
  showTitle = true,
  className,
  titleClassName,
}: HomeVideosSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const { results, status, loadMore } = usePaginatedQuery(
    api.videos.listPublished,
    {},
    { initialNumItems: VIDEO_PAGE_SIZE },
  );

  if (status === "LoadingFirstPage") {
    return (
      <VideoSectionNotice
        className={className}
        categoryPage={categoryPage}
        embedded={embedded}
        message="Chargement des vidéos…"
        showTitle={showTitle}
        titleClassName={titleClassName}
      />
    );
  }

  if (results.length === 0) {
    return (
      <VideoSectionNotice
        className={className}
        categoryPage={categoryPage}
        embedded={embedded}
        message="Les prochaines vidéos de la rédaction apparaîtront ici."
        showTitle={showTitle}
        titleClassName={titleClassName}
      />
    );
  }

  const lightSurface = embedded || categoryPage;
  const sectionClassName = embedded
    ? `rounded-2xl border border-border/70 px-4 py-6 sm:px-6 sm:py-7 ${className ?? "bg-[#dfe8f1]"}`
    : categoryPage
      ? "bg-transparent py-0"
      : `bg-brand py-9 text-white sm:py-14 ${className ?? ""}`;
  const headingClassName =
    titleClassName ?? (lightSurface ? "text-ink" : "text-white");
  const currentIndex = Math.min(activeIndex, results.length - 1);
  const video = results[currentIndex];
  const nextIsDisabled =
    status === "LoadingMore" ||
    (status === "Exhausted" && currentIndex >= results.length - 1);

  function showNextVideo() {
    if (currentIndex + 1 < results.length) {
      setActiveIndex(currentIndex + 1);
    } else if (status === "CanLoadMore") {
      setActiveIndex(currentIndex + 1);
      loadMore(VIDEO_PAGE_SIZE);
    }
  }

  return (
    <section
      aria-labelledby="axecapital-tv-heading"
      className={sectionClassName}
    >
      <Container className={lightSurface ? "mx-0 w-full max-w-none px-0" : undefined}>
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {showTitle ? (
              <>
                <p
                  className={`text-xs font-bold uppercase tracking-[0.18em] ${
                    lightSurface ? "text-editorial-accent" : "text-cyan"
                  }`}
                >
                  YouTube
                </p>
                <h2
                  className={`mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl ${headingClassName}`}
                  id="axecapital-tv-heading"
                >
                  AxeCapital TV
                </h2>
              </>
            ) : (
              <h2 className="sr-only" id="axecapital-tv-heading">
                Vidéos AxeCapital TV
              </h2>
            )}
            <p
              className={`mt-2 max-w-2xl text-sm leading-relaxed ${
                lightSurface ? "text-meta" : "text-white/70"
              }`}
            >
              Interviews, reportages et décryptages pour suivre les grandes
              actualités économiques du continent.
            </p>
          </div>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            {embedded && (
              <Link
                className="shrink-0 text-xs font-bold text-editorial-accent hover:underline"
                href="/categories/axecapital-tv"
              >
                Toute la rubrique
              </Link>
            )}
            <nav
              aria-label="Navigation dans les vidéos"
              className="flex items-center gap-2"
            >
              <span
                aria-live="polite"
                className={`mr-1 text-xs ${
                  lightSurface ? "text-meta" : "text-white/70"
                }`}
              >
                Vidéo {currentIndex + 1}
              </span>
              <Button
                aria-label="Vidéo précédente"
                className={`size-10 ${
                  lightSurface
                    ? "border-brand/15 bg-white text-brand hover:bg-brand/5 hover:text-brand"
                    : "border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                }`}
                disabled={currentIndex === 0 || status === "LoadingMore"}
                onClick={() => setActiveIndex(Math.max(0, currentIndex - 1))}
                size="icon"
                variant="outline"
              >
                <ChevronLeft aria-hidden="true" />
              </Button>
              <Button
                aria-label="Vidéo suivante"
                className={`size-10 ${
                  lightSurface
                    ? "border-brand/15 bg-white text-brand hover:bg-brand/5 hover:text-brand"
                    : "border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                }`}
                disabled={nextIsDisabled}
                onClick={showNextVideo}
                size="icon"
                variant="outline"
              >
                {status === "LoadingMore" ? (
                  <LoaderCircle aria-hidden="true" className="animate-spin" />
                ) : (
                  <ChevronRight aria-hidden="true" />
                )}
              </Button>
            </nav>
          </div>
        </div>

        <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(16rem,0.8fr)] lg:items-center">
          <div className="relative aspect-video min-h-[200px] w-full min-w-0 max-w-full overflow-hidden rounded-xl bg-black shadow-xl">
            <YouTube
              className="absolute inset-0 h-full w-full"
              iframeClassName="h-full w-full"
              key={video._id}
              loading="lazy"
              opts={playerOptions}
              title={video.title}
              videoId={video.videoId}
            />
          </div>

          <div className="flex min-w-0 flex-col items-start">
            <h3 className="text-xl font-bold leading-snug sm:text-2xl">
              {video.title}
            </h3>
            {video.description && (
              <p
                className={`mt-3 whitespace-pre-line text-sm leading-relaxed ${
                  lightSurface ? "text-meta" : "text-white/75"
                }`}
              >
                {video.description}
              </p>
            )}
            <a
              className={`mt-5 inline-flex items-center gap-2 text-sm font-bold transition-colors ${
                lightSurface
                  ? "text-editorial-accent hover:text-brand"
                  : "text-gold hover:text-white"
              }`}
              href={video.youtubeUrl}
              rel="noreferrer"
              target="_blank"
            >
              Voir sur YouTube
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </div>
        </div>

        <div className="mt-7 border-t border-border/70 pt-5">
          <h3 className="mb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-brand">
            À la une de la chaîne
          </h3>
          <ul
            aria-label="Vidéos récentes d’AxeCapital TV"
            className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-3"
          >
            {results.map((item, index) => (
              <li className="w-40 shrink-0 snap-start sm:w-44 lg:w-48" key={item._id}>
                <button
                  aria-label={`Lire la vidéo : ${item.title}`}
                  aria-pressed={index === currentIndex}
                  className={`group w-full overflow-hidden rounded-xl border bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-editorial-accent ${
                    index === currentIndex
                      ? "border-editorial-accent ring-2 ring-editorial-accent/30"
                      : "border-border"
                  }`}
                  onClick={() => setActiveIndex(index)}
                  type="button"
                >
                  <span className="relative block aspect-video overflow-hidden bg-brand">
                    <Image
                      alt=""
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      fill
                      sizes="(min-width: 1024px) 192px, (min-width: 640px) 176px, 160px"
                      src={`https://img.youtube.com/vi/${item.videoId}/hqdefault.jpg`}
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-brand/20">
                      <span className="flex size-9 items-center justify-center rounded-full border border-white/80 bg-brand/75 text-white">
                        <Play aria-hidden="true" className="size-4 fill-current" />
                      </span>
                    </span>
                  </span>
                  <span className="line-clamp-2 min-h-11 px-3 py-2 text-xs font-bold leading-snug text-ink">
                    {item.title}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}

function VideoSectionNotice({
  className,
  categoryPage = false,
  embedded = false,
  message,
  showTitle = true,
  titleClassName,
}: HomeVideosSectionProps & { message: string }) {
  const lightSurface = embedded || categoryPage;
  const sectionClassName = embedded
    ? `rounded-2xl border border-border/70 px-4 py-6 sm:px-6 sm:py-7 ${className ?? "bg-[#dfe8f1]"}`
    : categoryPage
      ? "bg-transparent py-0"
      : `bg-brand py-9 text-white sm:py-14 ${className ?? ""}`;
  const headingClassName =
    titleClassName ?? (lightSurface ? "text-ink" : "text-white");

  return (
    <section
      aria-labelledby="axecapital-tv-heading"
      className={sectionClassName}
    >
      <Container className={lightSurface ? "mx-0 w-full max-w-none px-0" : undefined}>
        <div className="flex items-start justify-between gap-4">
          <div>
            {showTitle ? (
              <>
                <p
                  className={`text-xs font-bold uppercase tracking-[0.18em] ${
                    lightSurface ? "text-editorial-accent" : "text-cyan"
                  }`}
                >
                  YouTube
                </p>
                <h2
                  className={`mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl ${headingClassName}`}
                  id="axecapital-tv-heading"
                >
                  AxeCapital TV
                </h2>
              </>
            ) : (
              <h2 className="sr-only" id="axecapital-tv-heading">
                Vidéos AxeCapital TV
              </h2>
            )}
          </div>
          {embedded && (
            <Link
              className="shrink-0 pt-1 text-xs font-bold text-editorial-accent hover:underline"
              href="/categories/axecapital-tv"
            >
              Toute la rubrique
            </Link>
          )}
        </div>
        <p
          className={`mt-3 text-sm ${
            lightSurface ? "text-meta" : "text-white/70"
          }`}
          role="status"
        >
          {message}
        </p>
      </Container>
    </section>
  );
}
