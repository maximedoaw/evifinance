"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import {
  CalendarDays,
  CreditCard,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UsersRound,
} from "lucide-react";
import type { FunctionReturnType } from "convex/server";
import { addMonths, endOfDay, format } from "date-fns";
import { fr } from "date-fns/locale";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  AdminListViewToggle,
  useAdminListView,
} from "@/components/admin/list-view-toggle";

type AccountTab = "profiles" | "roles" | "subscriptions";
type ProfileRow = FunctionReturnType<
  typeof api.adminAccounts.listProfiles
>["page"][number];
type RoleRow = FunctionReturnType<
  typeof api.adminAccounts.listRoles
>["page"][number];
type SubscriptionRow = FunctionReturnType<
  typeof api.adminAccounts.listSubscriptions
>["page"][number];
type RoleOption = FunctionReturnType<
  typeof api.adminAccounts.listRoleOptions
>[number];
type MembershipPeriod = "1" | "2" | "3" | "6" | "12" | "24" | "custom" | "";
type AdminPermission = ProfileRow["adminPermissions"][number];

const adminPermissionOptions: {
  id: AdminPermission;
  label: string;
}[] = [
  { id: "articles", label: "Articles" },
  { id: "categories", label: "Catégories" },
  { id: "tags", label: "Tags" },
  { id: "pages", label: "Pages" },
  { id: "breakingNews", label: "Brèves d’actualité" },
  { id: "videos", label: "Vidéos YouTube" },
  { id: "advertisements", label: "Publicités" },
  { id: "magazines", label: "Magazines" },
  { id: "profiles", label: "Profils" },
  { id: "roles", label: "Rôles" },
  { id: "subscriptions", label: "Abonnements" },
];

const tabs: { id: AccountTab; label: string; icon: typeof UsersRound }[] = [
  { id: "profiles", label: "Profils", icon: UsersRound },
  { id: "roles", label: "Rôles", icon: ShieldCheck },
  { id: "subscriptions", label: "Abonnements", icon: CreditCard },
];

const subscriptionStatuses = [
  ["active", "Actif"],
  ["grace", "Période de grâce"],
  ["expired", "Expiré"],
  ["canceled", "Résilié"],
] as const;

export function AccountsManager() {
  const access = useQuery(api.admin.getCurrentUserAccess, {});
  const isSuperAdmin = access?.isSuperAdmin === true;
  const canAccess = (permission: AdminPermission) =>
    isSuperAdmin || access?.permissions.includes(permission) === true;
  const visibleTabs = tabs.filter(({ id }) => canAccess(id));
  const [activeTab, setActiveTab] = useState<AccountTab>("profiles");
  const selectedTab = visibleTabs.some(({ id }) => id === activeTab)
    ? activeTab
    : visibleTabs[0]?.id ?? activeTab;
  const [viewMode, setViewMode] = useAdminListView();
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [profileEditor, setProfileEditor] = useState<{
    profile: ProfileRow;
    status: ProfileRow["status"];
    membershipTier: ProfileRow["membershipTier"];
    membershipTierExpiresAt: number | null;
    membershipPeriod: MembershipPeriod;
    isAdmin: boolean;
    adminPermissions: AdminPermission[];
    roleIds: Id<"roles">[];
  } | null>(null);
  const [roleEditor, setRoleEditor] = useState<RoleRow | null | undefined>(
    undefined,
  );
  const [subscriptionEditor, setSubscriptionEditor] =
    useState<SubscriptionRow | null>(null);
  const [selectedSubscriptionStatus, setSelectedSubscriptionStatus] =
    useState<SubscriptionRow["status"]>("active");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const profilesPage = usePaginatedQuery(
    api.adminAccounts.listProfiles,
    selectedTab === "profiles" && canAccess("profiles")
      ? { searchTerm: debouncedSearchTerm }
      : "skip",
    { initialNumItems: 20 },
  );
  const rolesPage = usePaginatedQuery(
    api.adminAccounts.listRoles,
    selectedTab === "roles" && canAccess("roles")
      ? { searchTerm: debouncedSearchTerm }
      : "skip",
    { initialNumItems: 20 },
  );
  const subscriptionsPage = usePaginatedQuery(
    api.adminAccounts.listSubscriptions,
    selectedTab === "subscriptions" && canAccess("subscriptions")
      ? {}
      : "skip",
    { initialNumItems: 20 },
  );
  const roleOptions = useQuery(
    api.adminAccounts.listRoleOptions,
    selectedTab === "profiles" && canAccess("roles") ? {} : "skip",
  );

  const updateProfileAccess = useMutation(
    api.adminAccounts.updateProfileAccess,
  );
  const createRole = useMutation(api.adminAccounts.createRole);
  const updateRole = useMutation(api.adminAccounts.updateRole);
  const deleteRole = useMutation(api.adminAccounts.deleteRole);
  const updateSubscriptionStatus = useMutation(
    api.adminAccounts.updateSubscriptionStatus,
  );

  useEffect(() => {
    const timeout = window.setTimeout(
      () => setDebouncedSearchTerm(searchTerm.trim()),
      250,
    );
    return () => window.clearTimeout(timeout);
  }, [searchTerm]);

  const search = debouncedSearchTerm.toLocaleLowerCase();
  const profiles = profilesPage.results.filter((profile) => {
    if (!search) return true;
    return (
      profile.name.toLocaleLowerCase().includes(search) ||
      profile.email?.toLocaleLowerCase().includes(search) === true ||
      profile.roles.some((role) =>
        role.name.toLocaleLowerCase().includes(search),
      )
    );
  });
  const roles = rolesPage.results.filter((role) => {
    if (!search) return true;
    return (
      role.name.toLocaleLowerCase().includes(search) ||
      role.key.toLocaleLowerCase().includes(search) ||
      role.permissions.some((permission) =>
        permission.toLocaleLowerCase().includes(search),
      )
    );
  });
  const subscriptions = subscriptionsPage.results.filter((subscription) => {
    if (!search) return true;
    return [
      subscription.name,
      subscription.email ?? "",
      subscription.planName ?? "",
      subscription.status,
      subscription.userId,
    ].some((value) => value.toLocaleLowerCase().includes(search));
  });

  const activePageStatus =
    selectedTab === "profiles"
      ? profilesPage.status
      : selectedTab === "roles"
        ? rolesPage.status
        : subscriptionsPage.status;

  function loadMore() {
    if (selectedTab === "profiles") profilesPage.loadMore(20);
    if (selectedTab === "roles") rolesPage.loadMore(20);
    if (selectedTab === "subscriptions") subscriptionsPage.loadMore(20);
  }

  function openProfileEditor(profile: ProfileRow) {
    setErrorMessage(null);
    const membershipTier = profile.membershipTier;
    const membershipTierExpiresAt =
      profile.membershipTierExpiresAt ??
      (membershipTier === "free" ? getMembershipEndDate(1) : null);
    setProfileEditor({
      profile,
      status: profile.status,
      membershipTier,
      membershipTierExpiresAt,
      membershipPeriod: profile.membershipTierExpiresAt
        ? "custom"
        : membershipTier === "free"
          ? "1"
          : "",
      isAdmin: profile.adminPermissions.length > 0,
      adminPermissions: profile.adminPermissions,
      roleIds: profile.roles.map((role) => role._id),
    });
  }

  function openRoleEditor(role: RoleRow | null) {
    setErrorMessage(null);
    setRoleEditor(role);
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profileEditor) return;
    if (
      profileEditor.membershipTier === "premium" &&
      profileEditor.membershipTierExpiresAt === null
    ) {
      setErrorMessage("Choisissez une durée ou une date de fin pour l’offre Premium.");
      return;
    }
    if (
      isSuperAdmin &&
      profileEditor.isAdmin &&
      profileEditor.adminPermissions.length === 0
    ) {
      setErrorMessage("Sélectionnez au moins un contenu à gérer pour cet administrateur.");
      return;
    }
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await updateProfileAccess({
        profileId: profileEditor.profile._id,
        status: profileEditor.status,
        membershipTier: profileEditor.membershipTier,
        membershipTierExpiresAt:
          profileEditor.membershipTier === "premium"
            ? profileEditor.membershipTierExpiresAt
            : null,
        ...(isSuperAdmin
          ? { adminPermissions: profileEditor.adminPermissions }
          : {}),
        ...(canAccess("roles") ? { roleIds: profileEditor.roleIds } : {}),
      });
      setProfileEditor(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Impossible d’enregistrer le profil.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function saveRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage(null);
    const formData = new FormData(event.currentTarget);
    const value = (name: string) => String(formData.get(name) ?? "");
    const roleData = {
      key: value("key"),
      name: value("name"),
      description: value("description"),
      permissions: value("permissions")
        .split(/\r?\n/)
        .map((permission) => permission.trim())
        .filter(Boolean),
    };

    try {
      if (roleEditor) {
        await updateRole({ roleId: roleEditor._id, ...roleData });
      } else {
        await createRole(roleData);
      }
      setRoleEditor(undefined);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Impossible d’enregistrer le rôle.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function removeRole(role: RoleRow) {
    if (!window.confirm(`Supprimer le rôle « ${role.name} » ?`)) return;
    setErrorMessage(null);
    try {
      await deleteRole({ roleId: role._id });
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Impossible de supprimer ce rôle.",
      );
    }
  }

  async function saveSubscription(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!subscriptionEditor) return;
    setIsSaving(true);
    setErrorMessage(null);
    try {
      await updateSubscriptionStatus({
        subscriptionId: subscriptionEditor._id,
        status: selectedSubscriptionStatus,
      });
      setSubscriptionEditor(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible de modifier l’abonnement.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (access === undefined) {
    return (
      <p className="py-12 text-center text-sm text-meta" role="status">
        Vérification des accès aux comptes…
      </p>
    );
  }

  if (visibleTabs.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-meta">
        Aucun accès aux modules de gestion des comptes.
      </p>
    );
  }
  return (
    <section aria-labelledby="accounts-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-editorial-accent">
            Axe Eco · Administration
          </p>
          <h1
            className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
            id="accounts-title"
          >
            Profils, rôles & abonnements
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-meta">
            Consultez les profils, attribuez des rôles et gérez les statuts
            d’abonnement. Les informations personnelles restent en lecture seule.
          </p>
        </div>
        <Badge className="gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-emerald-800">
          <span className="size-2 rounded-full bg-emerald-500" />
          Temps réel
        </Badge>
      </div>

      <div className="mt-6 flex gap-1 overflow-x-auto border-b border-border">
        {visibleTabs.map(({ id, label, icon: Icon }) => (
          <button
            aria-pressed={selectedTab === id}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors ${
              selectedTab === id
                ? "border-editorial-accent text-editorial-accent"
                : "border-transparent text-meta hover:text-ink"
            }`}
            key={id}
            onClick={() => {
              setActiveTab(id);
              setSearchTerm("");
              setDebouncedSearchTerm("");
              setErrorMessage(null);
            }}
            type="button"
          >
            <Icon aria-hidden="true" className="size-4" />
            {label}
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">
            Rechercher dans {tabs.find((tab) => tab.id === selectedTab)?.label}
          </span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-meta"
          />
          <Input
            className="h-11 bg-white pl-10"
            maxLength={100}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder={`Rechercher ${
              selectedTab === "profiles"
                ? "un profil"
                : selectedTab === "roles"
                  ? "un rôle"
                  : "un abonnement"
            }…`}
            type="search"
            value={searchTerm}
          />
        </label>
        {selectedTab === "roles" && (
          <Button
            className="h-11 shrink-0 gap-2 bg-brand px-4 text-white hover:bg-brand/90"
            onClick={() => openRoleEditor(null)}
            type="button"
          >
            <Plus aria-hidden="true" className="size-4" />
            Créer un rôle
          </Button>
        )}
        <AdminListViewToggle onChange={setViewMode} view={viewMode} />
      </div>

      {selectedTab === "roles" && (
        <p className="mt-3 rounded-lg bg-secondary px-3 py-2 text-xs leading-5 text-meta">
          Les rôles peuvent être attribués à plusieurs profils. L’accès au
          back-office reste contrôlé par l’adresse administrateur configurée.
        </p>
      )}

      <p className="mt-3 text-xs text-meta" aria-live="polite">
        {selectedTab === "profiles"
          ? profiles.length
          : selectedTab === "roles"
            ? roles.length
            : subscriptions.length}{" "}
        élément{(selectedTab === "profiles" ? profiles.length : selectedTab === "roles" ? roles.length : subscriptions.length) === 1 ? "" : "s"} chargé
        {(selectedTab === "profiles" ? profiles.length : selectedTab === "roles" ? roles.length : subscriptions.length) === 1 ? "" : "s"}
        {debouncedSearchTerm ? ` pour « ${debouncedSearchTerm} »` : ""}
      </p>

      {errorMessage && (
        <p
          className="mt-3 rounded-lg border border-editorial-red/25 bg-editorial-red/5 px-4 py-3 text-sm text-editorial-red"
          role="alert"
        >
          {errorMessage}
        </p>
      )}

      {activePageStatus === "LoadingFirstPage" ? (
        <div className="flex min-h-52 items-center justify-center gap-2 text-sm text-meta">
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          Chargement des données…
        </div>
      ) : (
        <div className="mt-4">
          {viewMode === "table" ? (
            <div className="overflow-x-auto rounded-xl border border-border bg-white">
              {selectedTab === "profiles" && (
                <table
                  aria-label="Profils utilisateurs"
                  className="w-full min-w-[760px] text-left text-sm"
                >
                  <thead className="bg-secondary/70 text-xs uppercase tracking-wide text-meta">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Profil</th>
                      <th className="px-4 py-3 font-semibold">Rôles</th>
                      <th className="px-4 py-3 font-semibold">Offre</th>
                      <th className="px-4 py-3 font-semibold">Statut</th>
                      <th className="px-4 py-3 text-right font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {profiles.map((profile) => (
                      <tr className="align-middle" key={profile._id}>
                        <td className="max-w-72 px-4 py-3">
                          <p className="truncate font-semibold text-ink">
                            {profile.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-meta">
                            {profile.email ?? "Adresse e-mail indisponible"}
                          </p>
                        </td>
                        <td className="max-w-64 px-4 py-3 text-xs text-meta">
                          {profile.roles.map((role) => role.name).join(", ") ||
                            "Aucun rôle attribué"}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            className={`rounded-full ${
                              profile.membershipTier === "premium"
                                ? "bg-gold/20 text-brand"
                                : "bg-secondary text-meta"
                            }`}
                          >
                            {profile.membershipTier === "premium"
                              ? "Premium"
                              : "Free"}
                          </Badge>
                          {profile.membershipTierExpiresAt !== null && (
                            <p className="mt-1 text-[10px] text-meta">
                              Jusqu’au {formatDate(profile.membershipTierExpiresAt)}
                            </p>
                          )}
                          {profile.adminPermissions.length > 0 && (
                            <Badge className="mt-1 rounded-full bg-cyan/15 text-brand">
                              Admin · {profile.adminPermissions.length} droits
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={profile.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            className="gap-2 text-brand"
                            onClick={() => openProfileEditor(profile)}
                            type="button"
                            variant="outline"
                          >
                            <Pencil aria-hidden="true" className="size-3.5" />
                            Gérer
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {selectedTab === "roles" && (
                <table
                  aria-label="Rôles"
                  className="w-full min-w-[680px] text-left text-sm"
                >
                  <thead className="bg-secondary/70 text-xs uppercase tracking-wide text-meta">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Rôle</th>
                      <th className="px-4 py-3 font-semibold">Permissions</th>
                      <th className="px-4 py-3 font-semibold">Type</th>
                      <th className="px-4 py-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {roles.map((role) => (
                      <tr className="align-middle" key={role._id}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-ink">{role.name}</p>
                          <p className="mt-0.5 font-mono text-xs text-meta">
                            {role.key}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-meta">
                          {role.permissions.length} permission
                          {role.permissions.length === 1 ? "" : "s"}
                        </td>
                        <td className="px-4 py-3">
                          {role.isSystem ? (
                            <Badge className="rounded-full bg-gold/20 text-brand">
                              Système
                            </Badge>
                          ) : (
                            <span className="text-xs text-meta">Personnalisé</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              aria-label={`Modifier le rôle ${role.name}`}
                              className="size-8 text-brand"
                              onClick={() => openRoleEditor(role)}
                              size="icon"
                              type="button"
                              variant="ghost"
                            >
                              <Pencil aria-hidden="true" className="size-4" />
                            </Button>
                            <Button
                              aria-label={`Supprimer le rôle ${role.name}`}
                              className="size-8 text-editorial-red"
                              disabled={role.isSystem}
                              onClick={() => void removeRole(role)}
                              size="icon"
                              type="button"
                              variant="ghost"
                            >
                              <Trash2 aria-hidden="true" className="size-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {selectedTab === "subscriptions" && (
                <table
                  aria-label="Abonnements"
                  className="w-full min-w-[900px] text-left text-sm"
                >
                  <thead className="bg-secondary/70 text-xs uppercase tracking-wide text-meta">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Abonné</th>
                      <th className="px-4 py-3 font-semibold">Offre</th>
                      <th className="px-4 py-3 font-semibold">Période</th>
                      <th className="px-4 py-3 font-semibold">Source</th>
                      <th className="px-4 py-3 font-semibold">Statut</th>
                      <th className="px-4 py-3 text-right font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {subscriptions.map((subscription) => (
                      <tr className="align-middle" key={subscription._id}>
                        <td className="max-w-64 px-4 py-3">
                          <p className="truncate font-semibold text-ink">
                            {subscription.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-meta">
                            {subscription.email ?? "Adresse e-mail indisponible"}
                          </p>
                        </td>
                        <td className="px-4 py-3 font-medium text-brand">
                          {subscription.planName ?? "Offre introuvable"}
                        </td>
                        <td className="px-4 py-3 text-xs text-meta">
                          {formatDate(subscription.startsAt)} –{" "}
                          {formatDate(subscription.endsAt)}
                        </td>
                        <td className="px-4 py-3 text-xs text-meta">
                          {subscriptionSourceLabel(subscription.source)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={subscription.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            className="text-brand"
                            onClick={() => {
                              setErrorMessage(null);
                              setSubscriptionEditor(subscription);
                              setSelectedSubscriptionStatus(subscription.status);
                            }}
                            type="button"
                            variant="outline"
                          >
                            Modifier
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ) : (
            <div className="grid gap-3 xl:grid-cols-2">
          {selectedTab === "profiles" &&
            profiles.map((profile) => (
              <article
                className="min-w-0 rounded-xl border border-border bg-white p-4"
                key={profile._id}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-bold text-ink">
                      {profile.name}
                    </h2>
                    <p className="mt-1 truncate text-sm text-meta">
                      {profile.email ?? "Adresse e-mail indisponible"}
                    </p>
                    <p className="mt-1 truncate font-mono text-[10px] text-meta">
                      {profile.userId}
                    </p>
                  </div>
                  <StatusBadge status={profile.status} />
                </div>
                <Badge
                  className={`mt-3 rounded-full ${
                    profile.membershipTier === "premium"
                      ? "bg-gold/20 text-brand"
                      : "bg-secondary text-meta"
                  }`}
                >
                  {profile.membershipTier === "premium" ? "Premium" : "Free"}
                </Badge>
                {profile.membershipTierExpiresAt !== null && (
                  <p className="mt-1 text-xs text-meta">
                    Premium jusqu’au {formatDate(profile.membershipTierExpiresAt)}
                  </p>
                )}
                {profile.adminPermissions.length > 0 && (
                  <Badge className="mt-2 rounded-full bg-cyan/15 text-brand">
                    Administrateur · {profile.adminPermissions.length} droits
                  </Badge>
                )}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {profile.roles.length ? (
                    profile.roles.map((role) => (
                      <Badge
                        className="rounded-full bg-secondary text-brand"
                        key={role._id}
                      >
                        {role.name}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-meta">Aucun rôle attribué</span>
                  )}
                </div>
                <div className="mt-4 flex justify-end border-t border-border pt-3">
                  <Button
                    className="gap-2 text-brand"
                    onClick={() => openProfileEditor(profile)}
                    type="button"
                    variant="outline"
                  >
                    <Pencil aria-hidden="true" className="size-3.5" />
                    Gérer le profil
                  </Button>
                </div>
              </article>
            ))}

          {selectedTab === "roles" &&
            roles.map((role) => (
              <article
                className="min-w-0 rounded-xl border border-border bg-white p-4"
                key={role._id}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-bold text-ink">{role.name}</h2>
                    <p className="mt-1 font-mono text-xs text-meta">
                      {role.key}
                    </p>
                  </div>
                  {role.isSystem && (
                    <Badge className="shrink-0 rounded-full bg-gold/20 text-brand">
                      Système
                    </Badge>
                  )}
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-meta">
                  {role.description || "Aucune description"}
                </p>
                <p className="mt-2 text-xs text-meta">
                  {role.permissions.length} permission
                  {role.permissions.length === 1 ? "" : "s"}
                </p>
                <div className="mt-4 flex justify-end gap-2 border-t border-border pt-3">
                  <Button
                    aria-label={`Modifier le rôle ${role.name}`}
                    className="size-8 text-brand"
                    onClick={() => openRoleEditor(role)}
                    size="icon"
                    type="button"
                    variant="ghost"
                  >
                    <Pencil aria-hidden="true" className="size-4" />
                  </Button>
                  <Button
                    aria-label={`Supprimer le rôle ${role.name}`}
                    className="size-8 text-editorial-red"
                    disabled={role.isSystem}
                    onClick={() => void removeRole(role)}
                    size="icon"
                    type="button"
                    variant="ghost"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                  </Button>
                </div>
              </article>
            ))}

          {selectedTab === "subscriptions" &&
            subscriptions.map((subscription) => (
              <article
                className="min-w-0 rounded-xl border border-border bg-white p-4"
                key={subscription._id}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-bold text-ink">
                      {subscription.name}
                    </h2>
                    <p className="mt-1 truncate text-sm text-meta">
                      {subscription.email ?? "Adresse e-mail indisponible"}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-brand">
                      {subscription.planName ?? "Offre introuvable"}
                    </p>
                  </div>
                  <StatusBadge status={subscription.status} />
                </div>
                <p className="mt-2 text-xs leading-5 text-meta">
                  Du {formatDate(subscription.startsAt)} au{" "}
                  {formatDate(subscription.endsAt)} ·{" "}
                  {subscriptionSourceLabel(subscription.source)}
                </p>
                <div className="mt-4 flex justify-end border-t border-border pt-3">
                  <Button
                    className="text-brand"
                    onClick={() => {
                      setErrorMessage(null);
                      setSubscriptionEditor(subscription);
                      setSelectedSubscriptionStatus(subscription.status);
                    }}
                    type="button"
                    variant="outline"
                  >
                    Modifier le statut
                  </Button>
                </div>
              </article>
            ))}
            </div>
          )}
        </div>
      )}

      {activePageStatus === "Exhausted" &&
        ((selectedTab === "profiles" && profiles.length === 0) ||
          (selectedTab === "roles" && roles.length === 0) ||
          (selectedTab === "subscriptions" && subscriptions.length === 0)) && (
          <div className="mt-5 rounded-xl border border-dashed border-border bg-secondary/60 px-5 py-12 text-center">
            <p className="font-semibold text-ink">
              {debouncedSearchTerm
                ? "Aucun résultat correspondant"
                : "Aucune donnée pour le moment"}
            </p>
            <p className="mt-1 text-sm text-meta">
              {debouncedSearchTerm
                ? "Essayez une autre recherche."
                : "Les données disponibles apparaîtront ici."}
            </p>
          </div>
        )}

      {(activePageStatus === "CanLoadMore" ||
        activePageStatus === "LoadingMore") && (
        <div className="mt-5 flex justify-center">
          <Button
            className="gap-2 border-brand text-brand hover:bg-brand/5"
            disabled={activePageStatus === "LoadingMore"}
            onClick={loadMore}
            type="button"
            variant="outline"
          >
            {activePageStatus === "LoadingMore" && (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            )}
            {activePageStatus === "LoadingMore"
              ? "Chargement…"
              : "Charger plus"}
          </Button>
        </div>
      )}

      <Dialog
        open={profileEditor !== null}
        onOpenChange={(open) => {
          if (!open) setProfileEditor(null);
        }}
      >
        <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-xl overflow-y-auto rounded-2xl bg-white p-5 sm:max-w-xl sm:p-7">
          <DialogTitle className="pr-10 text-xl font-extrabold text-ink">
            Gérer le profil
          </DialogTitle>
          {profileEditor && (
            <form className="mt-5 space-y-4" onSubmit={saveProfile}>
              <div className="rounded-lg bg-secondary p-3">
                <p className="font-semibold text-ink">
                  {profileEditor.profile.name}
                </p>
                <p className="mt-1 break-all text-sm text-meta">
                  {profileEditor.profile.email ?? "Adresse e-mail indisponible"}
                </p>
                <p className="mt-2 text-xs leading-5 text-meta">
                  Les données personnelles sont en lecture seule. Le niveau
                  Free/Premium contrôle l’accès aux articles réservés.
                </p>
              </div>
              <label className="block space-y-1.5">
                <span className="text-sm font-semibold text-ink">
                  Statut du profil
                </span>
                <select
                  className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  onChange={(event) =>
                    setProfileEditor({
                      ...profileEditor,
                      status: event.target.value as ProfileRow["status"],
                    })
                  }
                  value={profileEditor.status}
                >
                  <option value="active">Actif</option>
                  <option value="suspended">Suspendu</option>
                  <option value="deleted">Marqué supprimé (conservé)</option>
                </select>
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm font-semibold text-ink">
                  Offre du profil
                </span>
                <select
                  className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  onChange={(event) =>
                    setProfileEditor((current) => {
                      if (!current) return current;
                      const membershipTier = event.target.value as
                        | "free"
                        | "premium";
                      return {
                        ...current,
                        membershipTier,
                        membershipTierExpiresAt:
                          membershipTier === "free"
                            ? null
                            : current.membershipTier === "premium"
                              ? current.membershipTierExpiresAt
                              : getMembershipEndDate(1),
                        membershipPeriod:
                          membershipTier === "free"
                            ? ""
                            : current.membershipTier === "premium"
                              ? current.membershipPeriod
                              : "1",
                      };
                    })
                  }
                  value={profileEditor.membershipTier}
                >
                  <option value="free">Free</option>
                  <option value="premium">Premium</option>
                </select>
              </label>
              {profileEditor.membershipTier === "premium" && (
                <div className="space-y-2 rounded-lg border border-border p-3">
                  <label className="block space-y-1.5">
                    <span className="text-sm font-semibold text-ink">
                      Durée de l’offre Premium
                    </span>
                    <select
                      className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-gold"
                      onChange={(event) => {
                        const period = event.target.value as MembershipPeriod;
                        setProfileEditor((current) => {
                          if (!current) return current;
                          return {
                            ...current,
                            membershipPeriod: period,
                            membershipTierExpiresAt:
                              period === "custom"
                                ? current.membershipTierExpiresAt
                                : period
                                  ? getMembershipEndDate(Number(period))
                                  : null,
                          };
                        });
                      }}
                      value={profileEditor.membershipPeriod}
                    >
                      <option value="">Choisir une durée</option>
                      <option value="1">1 mois</option>
                      <option value="2">2 mois</option>
                      <option value="3">3 mois</option>
                      <option value="6">6 mois</option>
                      <option value="12">12 mois</option>
                      <option value="24">24 mois</option>
                      <option value="custom">Choisir une date personnalisée</option>
                    </select>
                  </label>
                  {profileEditor.membershipPeriod === "custom" && (
                    <div className="space-y-1.5">
                      <span className="text-sm font-semibold text-ink">
                        Date de fin
                      </span>
                      <Popover>
                        <PopoverTrigger
                          render={
                            <Button
                              className="w-full justify-start gap-2 text-left font-normal"
                              type="button"
                              variant="outline"
                            />
                          }
                        >
                          <CalendarDays aria-hidden="true" className="size-4" />
                          {profileEditor.membershipTierExpiresAt
                            ? format(
                                new Date(profileEditor.membershipTierExpiresAt),
                                "PPP",
                                { locale: fr },
                              )
                            : "Sélectionner une date"}
                        </PopoverTrigger>
                        <PopoverContent align="start" className="w-auto p-0">
                          <Calendar
                            disabled={{ before: new Date() }}
                            locale={fr}
                            mode="single"
                            onSelect={(date) =>
                              setProfileEditor((current) =>
                                current && date
                                  ? {
                                      ...current,
                                      membershipTierExpiresAt:
                                        endOfDay(date).getTime(),
                                    }
                                  : current,
                              )
                            }
                            selected={
                              profileEditor.membershipTierExpiresAt
                                ? new Date(profileEditor.membershipTierExpiresAt)
                                : undefined
                            }
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  )}
                  {profileEditor.membershipTierExpiresAt !== null && (
                    <p className="text-xs leading-5 text-meta">
                      L’offre repassera automatiquement en Free le{" "}
                      {formatDate(profileEditor.membershipTierExpiresAt)}.
                    </p>
                  )}
                </div>
              )}
              {isSuperAdmin && (
                <section className="space-y-3 rounded-lg border border-border p-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-ink">
                      Administrateur
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-meta">
                      Autoriser l’accès à une sélection des outils du back-office.
                    </p>
                  </div>
                  <Switch
                    aria-label="Administrateur"
                    checked={profileEditor.isAdmin}
                    onCheckedChange={(checked) =>
                      setProfileEditor((current) =>
                        current
                          ? {
                              ...current,
                              isAdmin: checked,
                              adminPermissions: checked
                                ? current.adminPermissions
                                : [],
                            }
                          : current,
                      )
                    }
                  />
                </div>
                {profileEditor.isAdmin && (
                  <fieldset className="space-y-2 border-t border-border pt-3">
                    <legend className="text-sm font-semibold text-ink">
                      Accès autorisés
                    </legend>
                    <p className="text-xs leading-5 text-meta">
                      Choisissez les rubriques et modules auxquels il aura accès.
                      Le super-administrateur reste défini par ADMIN_EMAIL.
                    </p>
                    <div className="grid gap-2 pt-1 sm:grid-cols-2">
                      {adminPermissionOptions.map(({ id, label }) => (
                        <label
                          className="flex min-h-10 items-center gap-2 rounded-md bg-secondary/60 px-3 py-2 text-sm text-ink"
                          key={id}
                        >
                          <input
                            checked={profileEditor.adminPermissions.includes(id)}
                            className="size-4 accent-brand"
                            onChange={(event) =>
                              setProfileEditor((current) =>
                                current
                                  ? {
                                      ...current,
                                      adminPermissions: event.target.checked
                                        ? [...current.adminPermissions, id]
                                        : current.adminPermissions.filter(
                                            (permission) => permission !== id,
                                          ),
                                    }
                                  : current,
                              )
                            }
                            type="checkbox"
                          />
                          {label}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}
                </section>
              )}
              {canAccess("roles") && (
                <fieldset className="space-y-2">
                <legend className="text-sm font-semibold text-ink">
                  Rôles attribués
                </legend>
                <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
                  {roleOptions?.map((role: RoleOption) => (
                    <label
                      className="flex items-center gap-2 text-sm text-ink"
                      key={role._id}
                    >
                      <input
                        checked={profileEditor.roleIds.includes(role._id)}
                        className="size-4 accent-brand"
                        onChange={(event) =>
                          setProfileEditor({
                            ...profileEditor,
                            roleIds: event.target.checked
                              ? [...profileEditor.roleIds, role._id]
                              : profileEditor.roleIds.filter(
                                  (roleId) => roleId !== role._id,
                                ),
                          })
                        }
                        type="checkbox"
                      />
                      <span>
                        {role.name}{" "}
                        <span className="font-mono text-xs text-meta">
                          ({role.key})
                        </span>
                      </span>
                    </label>
                  ))}
                  {roleOptions === undefined && (
                    <p className="text-xs text-meta">Chargement des rôles…</p>
                  )}
                  {roleOptions?.length === 0 && (
                      <p className="text-xs text-meta">
                        Créez d’abord un rôle pour pouvoir l’attribuer.
                      </p>
                    )}
                </div>
                </fieldset>
              )}
              <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                <Button
                  onClick={() => setProfileEditor(null)}
                  type="button"
                  variant="outline"
                >
                  Annuler
                </Button>
                <Button
                  className="bg-brand text-white hover:bg-brand/90"
                  disabled={isSaving}
                  type="submit"
                >
                  {isSaving ? "Enregistrement…" : "Enregistrer"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={roleEditor !== undefined}
        onOpenChange={(open) => {
          if (!open) setRoleEditor(undefined);
        }}
      >
        <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-xl overflow-y-auto rounded-2xl bg-white p-5 sm:max-w-xl sm:p-7">
          <DialogTitle className="pr-10 text-xl font-extrabold text-ink">
            {roleEditor ? "Modifier le rôle" : "Créer un rôle"}
          </DialogTitle>
          {roleEditor !== undefined && (
            <form className="mt-5 space-y-4" onSubmit={saveRole}>
              <AccountField
                label="Nom"
                name="name"
                defaultValue={roleEditor?.name}
                required
              />
              <AccountField
                label="Clé"
                name="key"
                defaultValue={roleEditor?.key}
                required
              />
              <AccountField
                label="Description"
                name="description"
                defaultValue={roleEditor?.description ?? ""}
              />
              <label className="block space-y-1.5">
                <span className="text-sm font-semibold text-ink">
                  Permissions (une par ligne)
                </span>
                <textarea
                  className="min-h-32 w-full rounded-md border border-input bg-white px-3 py-2 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  defaultValue={roleEditor?.permissions.join("\n") ?? ""}
                  name="permissions"
                />
              </label>
              {errorMessage && (
                <p className="text-sm text-editorial-red" role="alert">
                  {errorMessage}
                </p>
              )}
              <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                <Button
                  onClick={() => setRoleEditor(undefined)}
                  type="button"
                  variant="outline"
                >
                  Annuler
                </Button>
                <Button
                  className="bg-brand text-white hover:bg-brand/90"
                  disabled={isSaving}
                  type="submit"
                >
                  {isSaving ? "Enregistrement…" : "Enregistrer"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={subscriptionEditor !== null}
        onOpenChange={(open) => {
          if (!open) setSubscriptionEditor(null);
        }}
      >
        <DialogContent className="w-[calc(100vw-2rem)] max-w-lg rounded-2xl bg-white p-5 sm:max-w-lg sm:p-7">
          <DialogTitle className="pr-10 text-xl font-extrabold text-ink">
            Modifier le statut d’abonnement
          </DialogTitle>
          {subscriptionEditor && (
            <form className="mt-5 space-y-4" onSubmit={saveSubscription}>
              <p className="text-sm leading-6 text-meta">
                {subscriptionEditor.name} ·{" "}
                {subscriptionEditor.planName ?? "Offre introuvable"}
              </p>
              <label className="block space-y-1.5">
                <span className="text-sm font-semibold text-ink">Statut</span>
                <select
                  className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  onChange={(event) =>
                    setSelectedSubscriptionStatus(
                      event.target.value as SubscriptionRow["status"],
                    )
                  }
                  value={selectedSubscriptionStatus}
                >
                  {subscriptionStatuses.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <p className="text-xs leading-5 text-meta">
                Les abonnements et paiements ne sont jamais supprimés depuis
                cet écran.
              </p>
              {errorMessage && (
                <p className="text-sm text-editorial-red" role="alert">
                  {errorMessage}
                </p>
              )}
              <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                <Button
                  onClick={() => setSubscriptionEditor(null)}
                  type="button"
                  variant="outline"
                >
                  Annuler
                </Button>
                <Button
                  className="bg-brand text-white hover:bg-brand/90"
                  disabled={isSaving}
                  type="submit"
                >
                  {isSaving ? "Enregistrement…" : "Enregistrer"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function AccountField({
  label,
  name,
  defaultValue,
  required = false,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <Input
        className="h-10 bg-white"
        defaultValue={defaultValue}
        name={name}
        required={required}
      />
    </label>
  );
}

function StatusBadge({ status }: { status: string }) {
  const labels: Record<string, string> = {
    active: "Actif",
    canceled: "Résilié",
    deleted: "Supprimé",
    expired: "Expiré",
    grace: "Grâce",
    suspended: "Suspendu",
  };
  const positive = status === "active";
  return (
    <Badge
      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
        positive
          ? "bg-emerald-50 text-emerald-800"
          : status === "suspended" || status === "deleted" || status === "canceled"
            ? "bg-editorial-red/10 text-editorial-red"
            : "bg-gold/20 text-brand"
      }`}
    >
      {labels[status] ?? status}
    </Badge>
  );
}

function formatDate(timestamp: number) {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(
    new Date(timestamp),
  );
}

function getMembershipEndDate(months: number) {
  return endOfDay(addMonths(new Date(), months)).getTime();
}

function subscriptionSourceLabel(source: SubscriptionRow["source"]) {
  if (source === "pawapay") return "PawaPay";
  if (source === "complimentary") return "Offert";
  return "Manuel";
}
