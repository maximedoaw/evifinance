"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth, useUser } from "@clerk/nextjs";
import { useConvexAuth, useMutation } from "convex/react";
import { RotateCcw } from "lucide-react";

import { api } from "@/convex/_generated/api";

export function ProfileSync() {
  const { isLoaded, user } = useUser();
  const { isLoaded: isClerkAuthLoaded, isSignedIn } = useAuth();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const ensureCurrentUser = useMutation(api.profiles.ensureCurrentUser);
  const syncedUserId = useRef<string | null>(null);
  const syncingUserId = useRef<string | null>(null);
  const [syncErrorUserId, setSyncErrorUserId] = useState<string | null>(null);
  const [retryAttempt, setRetryAttempt] = useState(0);
  const userId = user?.id;
  const email = user?.primaryEmailAddress?.emailAddress?.trim() ?? "";
  const name = user?.fullName?.trim() || user?.username?.trim() || "";

  useEffect(() => {
    if (!isLoaded || isLoading) {
      return;
    }

    if (!isAuthenticated || !userId) {
      syncedUserId.current = null;
      return;
    }

    if (!email) {
      return;
    }

    if (
      syncedUserId.current === userId ||
      syncingUserId.current === userId
    ) {
      return;
    }

    syncingUserId.current = userId;
    setSyncErrorUserId(null);

    void ensureCurrentUser({ email, name })
      .then(() => {
        syncedUserId.current = userId;
      })
      .catch((error: unknown) => {
        setSyncErrorUserId(userId);
        console.error(
          "Unable to synchronize the authenticated user's profile.",
          error,
        );
      })
      .finally(() => {
        if (syncingUserId.current === userId) {
          syncingUserId.current = null;
        }
      });
  }, [
    email,
    ensureCurrentUser,
    isAuthenticated,
    isLoaded,
    isLoading,
    name,
    retryAttempt,
    userId,
  ]);

  const missingEmail = Boolean(
    userId && !email && isAuthenticated && !isLoading,
  );
  const convexAuthUnavailable = Boolean(
    userId &&
      isClerkAuthLoaded &&
      isSignedIn &&
      !isLoading &&
      !isAuthenticated,
  );
  const syncFailed = Boolean(userId && syncErrorUserId === userId);

  if (!userId || (!missingEmail && !convexAuthUnavailable && !syncFailed)) {
    return null;
  }

  const message = missingEmail
    ? "Aucune adresse e-mail principale n’a été trouvée pour ce compte Clerk."
    : convexAuthUnavailable
      ? "Clerk est connecté, mais Convex refuse le jeton. Active l’intégration Convex dans Clerk (ou configure un modèle JWT « convex » avec l’audience « convex ») et vérifie CLERK_JWT_ISSUER_DOMAIN sur ce déploiement."
      : "Le profil du compte n’a pas pu être synchronisé.";

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex max-w-sm items-center gap-3 rounded-lg border border-editorial-red/30 bg-white px-4 py-3 text-sm text-ink shadow-xl"
      role="alert"
    >
      <span>{message}</span>
      {syncFailed && (
        <button
          aria-label="Réessayer la synchronisation du profil"
          className="inline-flex shrink-0 items-center gap-1 font-semibold text-editorial-accent hover:underline"
          onClick={() => {
            setSyncErrorUserId(null);
            setRetryAttempt((attempt) => attempt + 1);
          }}
          type="button"
        >
          <RotateCcw aria-hidden="true" className="size-4" />
          Réessayer
        </button>
      )}
    </div>
  );
}
