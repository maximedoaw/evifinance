"use client";

import Link from "next/link";
import { usePaginatedQuery, useQuery } from "convex/react";
import {
  ArrowUpRight,
  BookOpen,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  Megaphone,
  Tags,
  UsersRound,
  Video,
} from "lucide-react";
import { Children, type ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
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

const shortcuts: {
  title: string;
  href: string;
  icon: typeof FileText;
  permission?: AdminPermission;
  permissions?: AdminPermission[];
}[] = [
  { title: "Articles", href: "/admin/editorial/articles", icon: FileText, permission: "articles" },
  { title: "Catégories", href: "/admin/editorial/categories", icon: LayoutDashboard, permission: "categories" },
  { title: "Tags", href: "/admin/editorial/tags", icon: Tags, permission: "tags" },
  { title: "Pages", href: "/admin/editorial/pages", icon: BookOpen, permission: "pages" },
  { title: "Brèves", href: "/admin/editorial/breaking-news", icon: Megaphone, permission: "breakingNews" },
  { title: "Vidéos YouTube", href: "/admin/videos", icon: Video, permission: "videos" },
  { title: "Publicités", href: "/admin/advertisements", icon: ImageIcon, permission: "advertisements" },
  { title: "Magazines", href: "/admin/magazines", icon: BookOpen, permission: "magazines" },
  {
    title: "Profils, rôles & abonnements",
    href: "/admin/accounts",
    icon: UsersRound,
    permissions: ["profiles", "roles", "subscriptions"],
  },
];

export function AdminDashboard() {
  const access = useQuery(api.admin.getCurrentUserAccess, {});
  const isSuperAdmin = access?.isSuperAdmin === true;
  const canAccess = (permission: AdminPermission) =>
    isSuperAdmin || access?.permissions.includes(permission) === true;
  const articles = usePaginatedQuery(
    api.adminEditorial.listArticles,
    canAccess("articles")
      ? {
          searchTerm: "",
          categoryId: null,
          featuredOnly: false,
          sortDirection: "desc",
        }
      : "skip",
    { initialNumItems: 5 },
  );
  const profiles = usePaginatedQuery(
    api.adminAccounts.listProfiles,
    canAccess("profiles") ? { searchTerm: "" } : "skip",
    { initialNumItems: 5 },
  );
  const roles = usePaginatedQuery(
    api.adminAccounts.listRoles,
    canAccess("roles") ? { searchTerm: "" } : "skip",
    { initialNumItems: 5 },
  );
  const subscriptions = usePaginatedQuery(
    api.adminAccounts.listSubscriptions,
    canAccess("subscriptions") ? {} : "skip",
    { initialNumItems: 5 },
  );
  const videos = usePaginatedQuery(
    api.videos.listForAdmin,
    canAccess("videos") ? { searchTerm: "" } : "skip",
    { initialNumItems: 5 },
  );
  const advertisements = usePaginatedQuery(
    api.advertisements.listForAdmin,
    canAccess("advertisements")
      ? { searchTerm: "", statusFilter: "all" as const }
      : "skip",
    { initialNumItems: 5 },
  );

  if (access === undefined) {
    return (
      <p className="py-12 text-center text-sm text-meta" role="status">
        Chargement du tableau de bord…
      </p>
    );
  }

  return (
    <section aria-labelledby="admin-title" className="space-y-7">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-editorial-accent">
            Axe Eco · Back-office
          </p>
          <h1
            className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
            id="admin-title"
          >
            Vue d’ensemble
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-meta">
            Retrouvez les dernières activités et accédez directement aux outils
            de gestion.
          </p>
        </div>
        <Badge className="gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-3 py-1.5 text-brand">
          <span className="size-2 rounded-full bg-gold" />
          Données en temps réel
        </Badge>
      </header>

      <section aria-labelledby="shortcuts-title">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-lg font-bold text-ink" id="shortcuts-title">
            Accès rapides
          </h2>
          <span className="text-xs text-meta">Tous les modules disponibles</span>
        </div>
        <nav
          aria-label="Accès rapides aux outils d’administration"
          className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4"
        >
          {shortcuts
            .filter(
              ({ permission, permissions }) =>
                isSuperAdmin ||
                (permission !== undefined && canAccess(permission)) ||
                (permissions?.some((item) => canAccess(item)) ?? false),
            )
            .map(({ title, href, icon: Icon }) => (
            <Link
              className="group flex min-h-16 min-w-0 items-center gap-2.5 rounded-xl border border-border bg-white px-3 py-3 text-sm font-semibold text-ink shadow-sm transition hover:border-gold/60 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:gap-3 sm:px-4"
              href={href}
              key={href}
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-brand transition-colors group-hover:bg-gold/20">
                <Icon aria-hidden="true" className="size-4" />
              </span>
              <span className="min-w-0 leading-snug">{title}</span>
              <ArrowUpRight
                aria-hidden="true"
                className="ml-auto size-4 shrink-0 text-meta transition-colors group-hover:text-editorial-accent"
              />
            </Link>
            ))}
        </nav>
      </section>

      <section aria-labelledby="activity-title">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-ink" id="activity-title">
              Activité récente
            </h2>
            <p className="mt-1 text-xs text-meta">
              Les cinq dernières entrées de chaque module.
            </p>
          </div>
        </div>

        <div className="mt-3 grid min-w-0 gap-4 xl:grid-cols-2">
          {canAccess("articles") && (
            <ActivityPanel
              href="/admin/editorial/articles"
              loading={articles.status === "LoadingFirstPage"}
              title="Articles"
            >
              {articles.results.map((article) => (
                <ActivityRow
                  detail={article.categoryName}
                  key={article._id}
                  status={article.status}
                  title={article.title}
                />
              ))}
            </ActivityPanel>
          )}

          {canAccess("profiles") && (
            <ActivityPanel
              href="/admin/accounts"
              loading={profiles.status === "LoadingFirstPage"}
              title="Profils"
            >
              {profiles.results.map((profile) => (
                <ActivityRow
                  detail={
                    profile.membershipTierExpiresAt
                      ? `${profile.membershipTier === "premium" ? "Premium jusqu’au" : "Free · échéance"} ${formatDate(profile.membershipTierExpiresAt)}`
                      : profile.membershipTier === "premium"
                        ? "Premium sans échéance"
                        : "Offre Free"
                  }
                  key={profile._id}
                  status={profile.status}
                  title={profile.name}
                />
              ))}
            </ActivityPanel>
          )}

          {canAccess("roles") && (
            <ActivityPanel
              href="/admin/accounts"
              loading={roles.status === "LoadingFirstPage"}
              title="Rôles"
            >
              {roles.results.map((role) => (
                <ActivityRow
                  detail={`${role.permissions.length} permission${role.permissions.length === 1 ? "" : "s"}`}
                  key={role._id}
                  status={role.isSystem ? "active" : "draft"}
                  title={role.name}
                />
              ))}
            </ActivityPanel>
          )}

          {canAccess("subscriptions") && (
            <ActivityPanel
              href="/admin/accounts"
              loading={subscriptions.status === "LoadingFirstPage"}
              title="Abonnements"
            >
              {subscriptions.results.map((subscription) => (
                <ActivityRow
                  detail={`${subscription.planName ?? "Offre indisponible"} · jusqu’au ${formatDate(subscription.endsAt)}`}
                  key={subscription._id}
                  status={subscription.status}
                  title={subscription.name}
                />
              ))}
            </ActivityPanel>
          )}

          {canAccess("videos") && (
            <ActivityPanel
              href="/admin/videos"
              loading={videos.status === "LoadingFirstPage"}
              title="Vidéos YouTube"
            >
              {videos.results.map((video) => (
                <ActivityRow
                  detail={`Modifiée le ${formatDate(video.updatedAt)}`}
                  key={video._id}
                  status={video.status}
                  title={video.title}
                />
              ))}
            </ActivityPanel>
          )}

          {canAccess("advertisements") && (
            <ActivityPanel
              href="/admin/advertisements"
              loading={advertisements.status === "LoadingFirstPage"}
              title="Publicités"
            >
              {advertisements.results.map((advertisement) => (
                <ActivityRow
                  detail={`Modifiée le ${formatDate(advertisement.updatedAt)}`}
                  key={advertisement._id}
                  status={advertisement.status}
                  title={advertisement.title}
                />
              ))}
            </ActivityPanel>
          )}
        </div>
      </section>
    </section>
  );
}

function ActivityPanel({
  children,
  href,
  loading,
  title,
}: {
  children: ReactNode;
  href: string;
  loading: boolean;
  title: string;
}) {
  const hasItems = Children.count(children) > 0;

  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-border bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <h3 className="font-bold text-ink">{title}</h3>
        <Link
          className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-editorial-accent hover:underline"
          href={href}
        >
          Tout voir
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>
      <div aria-busy={loading} className="divide-y divide-border/70 px-4">
        {loading ? (
          <p className="py-5 text-sm text-meta" role="status">
            Chargement…
          </p>
        ) : hasItems ? (
          children
        ) : (
          <p className="py-5 text-sm text-meta">Aucune donnée pour le moment.</p>
        )}
      </div>
    </section>
  );
}

function ActivityRow({
  detail,
  status,
  title,
}: {
  detail: string;
  status: string;
  title: string;
}) {
  return (
    <div className="flex min-w-0 items-start justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-ink">{title}</p>
        <p className="mt-1 truncate text-xs text-meta">{detail}</p>
      </div>
      <StatusBadge status={status} />
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const labels: Record<string, string> = {
    active: "Actif",
    archived: "Archivé",
    canceled: "Résilié",
    draft: "Brouillon",
    deleted: "Supprimé",
    expired: "Expiré",
    free: "Free",
    grace: "Grâce",
    paused: "En pause",
    premium: "Premium",
    published: "Publié",
    review: "À réviser",
    scheduled: "Programmé",
    suspended: "Suspendu",
  };
  const className =
    status === "active" ||
    status === "published" ||
    status === "premium"
      ? "bg-emerald-50 text-emerald-800"
      : status === "review" || status === "scheduled" || status === "grace"
        ? "bg-gold/20 text-brand"
        : status === "suspended" || status === "expired" || status === "canceled"
          ? "bg-editorial-red/10 text-editorial-red"
          : status === "deleted"
            ? "bg-editorial-red/10 text-editorial-red"
          : "bg-secondary text-meta";

  return (
    <Badge className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] ${className}`}>
      {labels[status] ?? status}
    </Badge>
  );
}

function formatDate(timestamp: number) {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(
    new Date(timestamp),
  );
}
