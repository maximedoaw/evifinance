"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import {
  ArrowUpRight,
  BookOpen,
  CreditCard,
  FileImage,
  FileText,
  Globe2,
  LayoutDashboard,
  Mail,
  Newspaper,
  ShieldCheck,
  Settings2,
  Tags,
  UsersRound,
} from "lucide-react";

import { Container } from "@/components/public/container";
import { Badge } from "@/components/ui/badge";
import { api } from "@/convex/_generated/api";
import { authClient } from "@/lib/auth-client";

const navigationGroups = [
  {
    title: "ÉDITORIAL",
    items: [
      { label: "Articles", icon: FileText },
      { label: "Catégories & tags", icon: Tags },
      { label: "Pages", icon: BookOpen },
      { label: "Magazine & dossiers", icon: Newspaper },
    ],
  },
  {
    title: "AUDIENCE",
    items: [
      { label: "Utilisateurs", icon: UsersRound },
      { label: "Newsletter & contacts", icon: Mail },
    ],
  },
  {
    title: "ACTIVITÉ",
    items: [
      { label: "Offres & abonnements", icon: CreditCard },
      { label: "Médiathèque", icon: FileImage },
      { label: "Pays & configuration", icon: Settings2 },
    ],
  },
];

const dashboardModules = [
  {
    title: "Contenus éditoriaux",
    description: "Articles, pages, catégories, tags et informations à la une.",
    icon: FileText,
    tables: "Articles · catégories · pages · tags",
  },
  {
    title: "Comptes & audience",
    description: "Profils, inscriptions à la newsletter et messages reçus.",
    icon: UsersRound,
    tables: "Profils · newsletter · contacts",
  },
  {
    title: "Offres & revenus",
    description: "Plans, abonnements et suivi des paiements.",
    icon: CreditCard,
    tables: "Plans · abonnements · paiements",
  },
  {
    title: "Médias & publications",
    description: "Fichiers, magazines, dossiers et contenu de la page d’accueil.",
    icon: FileImage,
    tables: "Médias · magazines · dossiers",
  },
  {
    title: "Référentiels",
    description: "Pays, rôles, contacts éditoriaux et paramètres du site.",
    icon: Globe2,
    tables: "Pays · rôles · contacts · paramètres",
  },
  {
    title: "Structure du site",
    description: "Organisation des rubriques et des contenus mis en avant.",
    icon: LayoutDashboard,
    tables: "Mise en page · brèves · relations éditoriales",
  },
];

export function AdminDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const isAdmin = useQuery(
    api.admin.isCurrentUserAdmin,
    !isPending && session?.user ? {} : "skip",
  );
  const sessionUserId = session?.user.id;

  useEffect(() => {
    if (isPending) {
      return;
    }

    if (!sessionUserId) {
      router.replace("/login");
    } else if (isAdmin === false) {
      router.replace("/");
    }
  }, [isAdmin, isPending, router, sessionUserId]);

  if (isPending || isAdmin === undefined || !isAdmin || !session?.user) {
    return (
      <main className="flex min-h-[55vh] items-center justify-center bg-secondary px-5">
        <p className="text-sm font-medium text-meta" role="status">
          Vérification de l’accès administrateur…
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-4.25rem)] bg-secondary py-7 sm:py-10">
      <Container>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-editorial-accent">
              EviFinance · Back-office
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Administration
            </h1>
          </div>
          <Badge className="gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-3 py-1.5 text-brand">
            <ShieldCheckIcon />
            Accès vérifié
          </Badge>
        </div>

        <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
          <aside className="h-fit rounded-xl bg-brand p-4 text-white shadow-lg lg:sticky lg:top-24">
            <div className="border-b border-white/15 px-2 pb-4">
              <p className="text-sm font-bold">Centre de gestion</p>
              <p className="mt-1 truncate text-xs text-white/65">
                {session.user.email}
              </p>
            </div>
            <nav aria-label="Navigation du back-office" className="mt-4 space-y-5">
              <div>
                <p className="px-2 text-[10px] font-bold tracking-[0.14em] text-gold">
                  PILOTAGE
                </p>
                <Link
                  aria-current="page"
                  className="mt-2 flex items-center gap-2 rounded-md bg-white/10 px-2.5 py-2 text-sm font-semibold text-white"
                  href="/admin"
                >
                  <LayoutDashboard aria-hidden="true" className="size-4" />
                  Vue d’ensemble
                </Link>
              </div>
              {navigationGroups.map((group) => (
                <div key={group.title}>
                  <p className="px-2 text-[10px] font-bold tracking-[0.14em] text-gold">
                    {group.title}
                  </p>
                  <ul className="mt-2 space-y-1">
                    {group.items.map(({ label, icon: Icon }) => (
                      <li key={label}>
                        <span
                          aria-disabled="true"
                          className="flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-white/60"
                          title="Ce module sera raccordé aux données dans une prochaine étape."
                        >
                          <Icon aria-hidden="true" className="size-4" />
                          {label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </aside>

          <div className="min-w-0 space-y-6">
            <section className="rounded-xl border border-border bg-white p-5 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-editorial-accent">
                    Bonjour {session.user.name?.trim() || "administrateur"},
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-ink sm:text-2xl">
                    Vos données, au même endroit.
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-meta">
                    Le socle du back-office est prêt. Les modules ci-dessous reflètent
                    les données prévues dans Convex et seront activés au fur et à
                    mesure de la création de leurs outils de gestion.
                  </p>
                </div>
                <div className="rounded-lg bg-secondary p-3 text-brand">
                  <Settings2 aria-hidden="true" className="size-5" />
                </div>
              </div>
            </section>

            <section aria-labelledby="admin-modules-title">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-ink" id="admin-modules-title">
                  Modules de gestion
                </h2>
                <span className="text-xs font-medium text-meta">
                  {dashboardModules.length} domaines
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                {dashboardModules.map(({ title, description, icon: Icon, tables }) => (
                  <article
                    className="rounded-xl border border-border bg-white p-4 shadow-sm"
                    key={title}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="rounded-lg bg-secondary p-2 text-brand">
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-meta">
                        À connecter
                      </span>
                    </div>
                    <h3 className="mt-4 font-bold text-ink">{title}</h3>
                    <p className="mt-1 min-h-10 text-sm leading-5 text-meta">
                      {description}
                    </p>
                    <p className="mt-3 border-t border-border pt-3 text-[11px] font-medium text-meta">
                      {tables}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-gold/35 bg-gold/10 p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <ArrowUpRight
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-editorial-accent"
                />
                <div>
                  <h2 className="font-bold text-ink">Prochaine étape</h2>
                  <p className="mt-1 text-sm leading-6 text-meta">
                    Les comptes Better Auth sont conservés dans le composant
                    d’authentification Convex. Le profil applicatif est créé
                    séparément dans la table <code>profiles</code> lors de la
                    connexion. Les écrans de consultation et de modification des
                    articles, utilisateurs et abonnements restent à raccorder.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </Container>
    </main>
  );
}

function ShieldCheckIcon() {
  return <ShieldCheck className="size-3.5" aria-hidden="true" />;
}
