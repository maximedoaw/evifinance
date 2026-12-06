"use client";

import { ConvexBetterAuthProvider } from "@convex-dev/better-auth/react";
import { ConvexReactClient } from "convex/react";
import { authClient } from "@/lib/auth-client";
import { ProfileSync } from "@/components/public/profile-sync";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function ConvexClientProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <ConvexBetterAuthProvider client={convex} authClient={authClient}>
      <ProfileSync />
      {children}
    </ConvexBetterAuthProvider>
  );
}
