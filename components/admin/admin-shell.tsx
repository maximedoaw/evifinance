"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import {
  ArrowLeft,
  BookOpen,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  Megaphone,
  Tags,
  UsersRound,
  Video,
} from "lucide-react";
import { useQuery } from "convex/react";

import { Container } from "@/components/public/container";
import { api } from "@/convex/_generated/api";

type AdminPermission =
  | "articles"
  | "categories"
  | "tags"
  | "pages"
  | "breakingNews"
  | "videos"
  | "advertisements"
  | "magazines"
  | "profiles"
  | "roles"
  | "subscriptions";

type EditorialLink = {
  label: string;
  href: string;
  icon: typeof FileText;
  permission?: AdminPermission;
  permissions?: AdminPermission[];
};

const editorialLinks: EditorialLink[] = [
  { label: "Articles", href: "/admin/editorial/articles", icon: FileText, permission: "articles" },
  { label: "Catégories", href: "/admin/editorial/categories", icon: LayoutDashboard, permission: "categories" },
  { label: "Tags", href: "/admin/editorial/tags", icon: Tags, permission: "tags" },
  { label: "Pages", href: "/admin/editorial/pages", icon: BookOpen, permission: "pages" },
  { label: "Brèves", href: "/admin/editorial/breaking-news", icon: Megaphone, permission: "breakingNews" },
  { label: "Vidéos YouTube", href: "/admin/videos", icon: Video, permission: "videos" },
  { label: "Publicités", href: "/admin/advertisements", icon: ImageIcon, permission: "advertisements" },
  { label: "Magazines", href: "/admin/magazines", icon: BookOpen, permission: "magazines" },
  {
    label: "Profils, rôles & abonnements",
    href: "/admin/accounts",
    icon: UsersRound,
    permissions: ["profiles", "roles", "subscriptions"],
  },
];

const futureModules = [
  "Publications & médias",
  "Paiements",
  "Configuration du site",
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isLoaded, user } = useUser();
  const access = useQuery(
    api.admin.getCurrentUserAccess,
    isLoaded && user ? {} : "skip",
  );
  const sessionUserId = user?.id;

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    if (!sessionUserId) {
      router.replace("/login");
    } else if (access?.isAdmin === false) {
      router.replace("/");
    } else if (
      access?.isAdmin &&
      !access.isSuperAdmin &&
      pathname !== "/admin" &&
      !editorialLinks.some(({ href, permission, permissions }) => {
        const requiredPermissions = [
          ...(permission ? [permission] : []),
          ...(permissions ?? []),
        ];
        return (
          pathname.startsWith(href) &&
          (access.isSuperAdmin ||
            requiredPermissions.some((item) =>
              access.permissions.includes(item),
            ))
        );
      })
    ) {
      router.replace("/admin");
    }
  }, [access, isLoaded, pathname, router, sessionUserId]);

  if (!isLoaded || access === undefined || !access.isAdmin || !user) {
    return (
      <main className="flex min-h-[55vh] items-center justify-center bg-secondary px-5">
        <p className="text-sm font-medium text-meta" role="status">
          Vérification de l’accès administrateur…
        </p>
      </main>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4.25rem)] bg-secondary py-5 sm:py-8">
      <Container className="grid gap-4 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-6">
        <aside className="h-fit rounded-xl bg-brand p-4 text-white shadow-lg lg:sticky lg:top-24">
          <div className="border-b border-white/15 px-2 pb-4">
            <Link
              className="inline-flex items-center gap-2 text-sm font-bold text-white"
              href="/admin"
            >
              <LayoutDashboard aria-hidden="true" className="size-4 text-gold" />
              Centre de gestion
            </Link>
            <p className="mt-1 truncate text-xs text-white/65">
              {user.primaryEmailAddress?.emailAddress}
            </p>
          </div>
          <nav aria-label="Navigation du back-office" className="mt-4">
            <p className="px-2 text-[10px] font-bold tracking-[0.14em] text-gold">
              PILOTAGE
            </p>
            <Link
              aria-current={pathname === "/admin" ? "page" : undefined}
              className={`mt-2 flex items-center gap-2 rounded-md px-2.5 py-2 text-sm font-semibold transition-colors ${
                pathname === "/admin"
                  ? "bg-white/10 text-white"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
              }`}
              href="/admin"
            >
              <LayoutDashboard aria-hidden="true" className="size-4" />
              Vue d’ensemble
            </Link>

            <p className="mt-5 px-2 text-[10px] font-bold tracking-[0.14em] text-gold">
              ÉDITORIAL
            </p>
            <ul className="mt-2 space-y-1">
              {editorialLinks
                .filter(
                  ({ permission, permissions }) =>
                    access.isSuperAdmin ||
                    (permission !== undefined &&
                      access.permissions.includes(permission)) ||
                    (permissions?.some((item) =>
                      access.permissions.includes(item),
                    ) ??
                      false),
                )
                .map(({ label, href, icon: Icon }) => {
                  const isActive = pathname === href;
                  return (
                    <li key={href}>
                      <Link
                        aria-current={isActive ? "page" : undefined}
                        className={`flex items-center gap-2 rounded-md px-2.5 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-white/10 text-white"
                            : "text-white/75 hover:bg-white/10 hover:text-white"
                        }`}
                        href={href}
                      >
                        <Icon aria-hidden="true" className="size-4" />
                        {label}
                      </Link>
                    </li>
                  );
              })}
            </ul>

            <p className="mt-5 px-2 text-[10px] font-bold tracking-[0.14em] text-gold">
              AUTRES DOMAINES
            </p>
            <ul className="mt-2 space-y-1">
              {futureModules.map((label) => (
                <li
                  className="rounded-md px-2.5 py-2 text-sm text-white/45"
                  key={label}
                  title="Ce module sera livré dans une prochaine étape."
                >
                  {label}
                  <span className="ml-2 text-[9px] uppercase tracking-wide">
                    À venir
                  </span>
                </li>
              ))}
            </ul>
          </nav>
          <Link
            className="mt-5 inline-flex items-center gap-2 border-t border-white/15 px-2 pt-4 text-xs font-semibold text-white/70 hover:text-white"
            href="/"
          >
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            Retour au site
          </Link>
        </aside>

        <div className="min-w-0 rounded-xl border border-border bg-white p-4 shadow-sm sm:p-6 lg:p-7">
          {children}
        </div>
      </Container>
    </div>
  );
}
