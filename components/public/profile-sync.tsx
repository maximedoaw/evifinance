"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { authClient } from "@/lib/auth-client";

export function ProfileSync() {
  const { data: session, isPending } = authClient.useSession();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const ensureCurrentUser = useMutation(api.profiles.ensureCurrentUser);
  const syncedUserId = useRef<string | null>(null);
  const [syncErrorUserId, setSyncErrorUserId] = useState<string | null>(null);
  const userId = session?.user.id;

  useEffect(() => {
    if (isPending || isLoading) {
      return;
    }

    if (!isAuthenticated || !userId) {
      syncedUserId.current = null;
      return;
    }

    if (syncedUserId.current === userId) {
      return;
    }

    syncedUserId.current = userId;
    void ensureCurrentUser({}).catch((error: unknown) => {
      syncedUserId.current = null;
      setSyncErrorUserId(userId);
      console.error("Unable to synchronize the authenticated user's profile.", error);
    });
  }, [
    ensureCurrentUser,
    isAuthenticated,
    isLoading,
    isPending,
    userId,
  ]);

  if (!userId || syncErrorUserId !== userId) {
    return null;
  }

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] max-w-sm rounded-lg border border-editorial-red/30 bg-white px-4 py-3 text-sm text-ink shadow-xl"
      role="alert"
    >
      Le profil du compte n’a pas pu être synchronisé. Rechargez la page ou reconnectez-vous.
    </div>
  );
}
