"use client";

import { useAuth } from "@clerk/nextjs";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { ConvexReactClient } from "convex/react";
import { ProfileSync } from "@/components/auth/profile-sync";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
if (!convexUrl) {
  throw new Error("Missing NEXT_PUBLIC_CONVEX_URL.");
}

const convex = new ConvexReactClient(convexUrl);

export function ConvexClientProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
      <ProfileSync />
      {children}
    </ConvexProviderWithClerk>
  );
}
