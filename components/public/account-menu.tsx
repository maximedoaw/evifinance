"use client";

import { useState } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  LogOut,
  Settings,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useQuery } from "convex/react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { api } from "@/convex/_generated/api";

export function AccountMenu({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const { isLoaded, user } = useUser();
  const { signOut } = useClerk();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const isAdmin = useQuery(
    api.admin.isCurrentUserAdmin,
    isLoaded && user ? {} : "skip",
  );

  if (!isLoaded || !user) {
    return (
      <Button
        aria-label={compact ? "Je me connecte" : undefined}
        className={`h-9 rounded-md bg-cyan px-3 text-[11px] font-extrabold uppercase text-white hover:bg-cyan/90 ${
          compact ? "w-9 px-0" : ""
        }`}
        nativeButton={false}
        render={<Link href="/login" />}
      >
        {compact ? <UserRound aria-hidden="true" className="size-4" /> : "Je me connecte"}
      </Button>
    );
  }

  const email = user.primaryEmailAddress?.emailAddress ?? "";
  const displayName =
    user.fullName?.trim() || user.username?.trim() || email || "Mon compte";
  const initial = (displayName !== "Mon compte" ? displayName : email)
    .trim()
    .charAt(0)
    .toUpperCase();

  async function handleSignOut() {
    setIsSigningOut(true);
    setSignOutError(null);

    try {
      await signOut();
      router.replace("/");
      router.refresh();
    } catch (error) {
      setSignOutError(
        error instanceof Error
          ? error.message
          : "La déconnexion n’a pas pu aboutir.",
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className="relative">
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Ouvrir le menu du compte"
          className={`flex shrink-0 items-center border border-border bg-white text-sm font-semibold text-ink shadow-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
            compact
              ? "size-10 min-w-10 justify-center rounded-full p-0"
              : "h-9 gap-2 rounded-md px-2.5"
          }`}
        >
          <Avatar className="size-7 min-w-7 shrink-0 rounded-full">
            {user.imageUrl && (
              <AvatarImage alt="" src={user.imageUrl} />
            )}
            <AvatarFallback className="aspect-square bg-brand text-[11px] font-bold leading-none text-white">
              {initial}
            </AvatarFallback>
          </Avatar>
          {!compact && (
            <span className="max-w-28 truncate">
              {displayName}
            </span>
          )}
          {!compact && (
            <ChevronDown aria-hidden="true" className="size-3.5 text-meta" />
          )}
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-64">
          <div className="px-3 py-2">
            <span className="block truncate text-sm font-semibold text-ink">
              {displayName}
            </span>
            <span className="mt-0.5 block truncate text-xs font-normal text-meta">
              {email}
            </span>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="px-3 py-2"
            render={<Link href="/settings" />}
          >
            <Settings aria-hidden="true" className="size-4" />
            Paramètres du rédacteur
          </DropdownMenuItem>
          {isAdmin === true && (
            <DropdownMenuItem
              className="px-3 py-2"
              render={<Link href="/admin" />}
            >
              <ShieldCheck aria-hidden="true" className="size-4" />
              Administration
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            className="px-3 py-2 text-editorial-red focus:text-editorial-red"
            disabled={isSigningOut}
            onClick={handleSignOut}
          >
            <LogOut aria-hidden="true" className="size-4" />
            {isSigningOut ? "Déconnexion…" : "Se déconnecter"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {signOutError && (
        <p
          aria-live="polite"
          className="absolute right-0 top-full z-50 mt-2 w-64 rounded-md border border-editorial-red/30 bg-white p-3 text-xs text-editorial-red shadow-lg"
          role="alert"
        >
          {signOutError}
        </p>
      )}
    </div>
  );
}
