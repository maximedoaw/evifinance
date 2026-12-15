"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "convex/react";
import { Bell, X } from "lucide-react";

import { api } from "@/convex/_generated/api";

const reminderInterval = 14 * 24 * 60 * 60 * 1000;
const lastPromptKey = "axe-capital-notification-prompt-last-shown";
const notifiedEventsKey = "axe-capital-notified-events";
const maxRememberedEvents = 100;
const maxTimeout = 2_147_000_000;

function claimNotification(eventId: string) {
  try {
    const stored: unknown = JSON.parse(
      window.localStorage.getItem(notifiedEventsKey) ?? "[]",
    );
    const notifiedIds = Array.isArray(stored)
      ? stored.filter((value): value is string => typeof value === "string")
      : [];
    if (notifiedIds.includes(eventId)) {
      return false;
    }

    window.localStorage.setItem(
      notifiedEventsKey,
      JSON.stringify([...notifiedIds.slice(-(maxRememberedEvents - 1)), eventId]),
    );
  } catch (error) {
    console.error("Could not remember a browser notification.", error);
  }
  return true;
}

function showBrowserNotification(
  eventId: string,
  title: string,
  body: string,
  path: string,
) {
  if (
    !("Notification" in window) ||
    Notification.permission !== "granted" ||
    !claimNotification(eventId)
  ) {
    return;
  }

  try {
    const notification = new Notification(title, {
      body: body.trim().slice(0, 180),
      tag: eventId,
    });
    notification.onclick = () => {
      notification.close();
      window.focus();
      const target = new URL(path, window.location.origin);
      if (target.origin === window.location.origin) {
        window.location.assign(target.href);
      }
    };
  } catch (error) {
    console.error("Could not display a browser notification.", error);
  }
}

export function BrowserNotificationPrompt() {
  const [isPromptVisible, setIsPromptVisible] = useState(false);
  const [isRequestingPermission, setIsRequestingPermission] = useState(false);
  const [isNotificationEnabled, setIsNotificationEnabled] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const hasInitializedEvents = useRef(false);
  const seenEventIds = useRef(new Set<string>());
  const breakingNewsTimers = useRef(
    new Map<string, { timeoutId: number; startsAt: number }>(),
  );
  const breakingNewsById = useRef(
    new Map<
      string,
      {
        _id: string;
        title: string;
        url: string;
        startsAt: number;
        endsAt: number | null;
      }
    >(),
  );

  const latestArticles = useQuery(
    api.notifications.getLatestPublishedArticles,
    isNotificationEnabled ? {} : "skip",
  );
  const activeBreakingNews = useQuery(
    api.notifications.getActiveBreakingNews,
    isNotificationEnabled ? {} : "skip",
  );

  useEffect(() => {
    if (!window.isSecureContext || !("Notification" in window)) {
      return;
    }

    if (Notification.permission === "granted") {
      const permissionTimeout = window.setTimeout(
        () => setIsNotificationEnabled(true),
        0,
      );
      return () => window.clearTimeout(permissionTimeout);
    }
    if (Notification.permission === "denied") {
      return;
    }

    let lastPromptedAt = 0;
    try {
      lastPromptedAt = Number(
        window.localStorage.getItem(lastPromptKey) ?? 0,
      );
    } catch (error) {
      console.error("Could not read notification reminder timing.", error);
    }
    if (lastPromptedAt && Date.now() - lastPromptedAt < reminderInterval) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      if (Notification.permission === "granted") {
        setIsNotificationEnabled(true);
        return;
      }
      if (Notification.permission !== "default") {
        return;
      }

      try {
        const lastShown = Number(
          window.localStorage.getItem(lastPromptKey) ?? 0,
        );
        if (lastShown && Date.now() - lastShown < reminderInterval) {
          return;
        }
        window.localStorage.setItem(lastPromptKey, String(Date.now()));
      } catch (error) {
        console.error("Could not save notification reminder timing.", error);
      }
      setIsPromptVisible(true);
    }, 20_000);

    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (
      !isNotificationEnabled ||
      latestArticles === undefined ||
      activeBreakingNews === undefined
    ) {
      return;
    }

    const currentBreakingNews = new Map(
      activeBreakingNews.map((item) => [String(item._id), item] as const),
    );
    breakingNewsById.current = currentBreakingNews;

    for (const [id, timer] of breakingNewsTimers.current) {
      if (!currentBreakingNews.has(id)) {
        window.clearTimeout(timer.timeoutId);
        breakingNewsTimers.current.delete(id);
      }
    }

    const rememberEvent = (eventId: string) => {
      seenEventIds.current.add(eventId);
      if (seenEventIds.current.size > maxRememberedEvents) {
        const oldestEventId = seenEventIds.current.values().next().value;
        if (oldestEventId !== undefined) {
          seenEventIds.current.delete(oldestEventId);
        }
      }
    };

    const scheduleBreakingNews = (newsId: string) => {
      const news = breakingNewsById.current.get(newsId);
      if (!news) {
        return;
      }
      const existingTimer = breakingNewsTimers.current.get(newsId);
      if (existingTimer?.startsAt === news.startsAt) {
        return;
      }
      if (existingTimer) {
        window.clearTimeout(existingTimer.timeoutId);
      }

      const checkStartTime = () => {
        const currentNews = breakingNewsById.current.get(newsId);
        const now = Date.now();
        if (
          !currentNews ||
          (currentNews.endsAt !== null && currentNews.endsAt <= now)
        ) {
          breakingNewsTimers.current.delete(newsId);
          rememberEvent(`breaking:${newsId}`);
          return;
        }

        const remainingTime = currentNews.startsAt - now;
        if (remainingTime > 0) {
          const timeoutId = window.setTimeout(
            checkStartTime,
            Math.min(remainingTime, maxTimeout),
          );
          breakingNewsTimers.current.set(newsId, {
            timeoutId,
            startsAt: currentNews.startsAt,
          });
          return;
        }

        breakingNewsTimers.current.delete(newsId);
        const eventId = `breaking:${newsId}`;
        if (seenEventIds.current.has(eventId)) {
          return;
        }
        rememberEvent(eventId);
        showBrowserNotification(
          eventId,
          "Alerte Axe Capital",
          currentNews.title,
          currentNews.url,
        );
      };

      const timeoutId = window.setTimeout(
        checkStartTime,
        Math.min(Math.max(0, news.startsAt - Date.now()), maxTimeout),
      );
      breakingNewsTimers.current.set(newsId, {
        timeoutId,
        startsAt: news.startsAt,
      });
    };

    if (!hasInitializedEvents.current) {
      latestArticles.forEach((article) =>
        rememberEvent(`article:${article._id}`),
      );
      for (const news of activeBreakingNews) {
        const eventId = `breaking:${news._id}`;
        if (news.startsAt > Date.now()) {
          scheduleBreakingNews(news._id);
        } else {
          rememberEvent(eventId);
        }
      }
      hasInitializedEvents.current = true;
      return;
    }

    for (const article of latestArticles) {
      const eventId = `article:${article._id}`;
      if (seenEventIds.current.has(eventId)) {
        continue;
      }
      rememberEvent(eventId);
      showBrowserNotification(
        eventId,
        article.title,
        article.excerpt || "Un nouvel article est disponible.",
        `/${article.slug}`,
      );
    }

    for (const news of activeBreakingNews) {
      const eventId = `breaking:${news._id}`;
      if (seenEventIds.current.has(eventId)) {
        continue;
      }
      if (news.endsAt !== null && news.endsAt <= Date.now()) {
        rememberEvent(eventId);
      } else if (news.startsAt > Date.now()) {
        scheduleBreakingNews(news._id);
      } else {
        rememberEvent(eventId);
        showBrowserNotification(
          eventId,
          "Alerte Axe Capital",
          news.title,
          news.url,
        );
      }
    }
  }, [activeBreakingNews, isNotificationEnabled, latestArticles]);

  useEffect(
    () => () => {
      for (const timer of breakingNewsTimers.current.values()) {
        window.clearTimeout(timer.timeoutId);
      }
      breakingNewsTimers.current.clear();
    },
    [],
  );

  async function handleActivate() {
    if (!("Notification" in window)) {
      return;
    }
    setIsRequestingPermission(true);
    setErrorMessage(null);

    try {
      const permission = await Notification.requestPermission();
      setIsPromptVisible(false);
      if (permission === "granted") {
        setIsNotificationEnabled(true);
      }
    } catch (error) {
      console.error("Could not request browser notification permission.", error);
      setErrorMessage(
        "La demande d’autorisation a échoué. Réessayez depuis votre navigateur.",
      );
    } finally {
      setIsRequestingPermission(false);
    }
  }

  if (!isPromptVisible) {
    return null;
  }

  return (
    <aside
      aria-describedby="browser-notification-description"
      aria-labelledby="browser-notification-title"
      aria-live="polite"
      className="fixed bottom-20 right-4 z-40 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-border bg-white p-4 text-ink shadow-xl sm:bottom-6 sm:right-6"
      role="status"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-editorial-accent/15 text-editorial-accent">
          <Bell aria-hidden="true" className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h2
            className="pr-6 text-sm font-bold"
            id="browser-notification-title"
          >
            Suivez l’actualité Axe Capital
          </h2>
          <p
            className="mt-1 text-xs leading-5 text-meta"
            id="browser-notification-description"
          >
            Recevez les nouveaux articles et les alertes importantes pendant
            votre visite.
          </p>
        </div>
        <button
          aria-label="Rappeler plus tard"
          className="absolute right-3 top-3 rounded-md p-1 text-meta transition-colors hover:bg-secondary hover:text-ink"
          onClick={() => setIsPromptVisible(false)}
          type="button"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>
      {errorMessage && (
        <p className="mt-3 text-xs leading-5 text-red-700" role="alert">
          {errorMessage}
        </p>
      )}
      <div className="mt-4 flex items-center justify-end gap-2">
        <button
          className="rounded-lg px-3 py-2 text-xs font-semibold text-meta transition-colors hover:bg-secondary hover:text-ink"
          disabled={isRequestingPermission}
          onClick={() => setIsPromptVisible(false)}
          type="button"
        >
          Plus tard
        </button>
        <button
          className="inline-flex min-h-9 items-center rounded-lg bg-editorial-accent px-3 py-2 text-xs font-bold text-brand transition-colors hover:bg-editorial-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isRequestingPermission}
          onClick={handleActivate}
          type="button"
        >
          Activer
        </button>
      </div>
    </aside>
  );
}
