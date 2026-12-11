import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  CreditCard,
  FileImage,
  FileText,
  Globe2,
  Mail,
  Newspaper,
  Tags,
  UsersRound,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";

const modules = [
  {
    title: "Éditorial",
    description:
      "Créez et gérez articles, catégories, tags, pages et brèves d’actualité.",
    icon: FileText,
    href: "/admin/editorial/articles",
    status: "Disponible",
  },
  {
    title: "Publications & médias",
    description: "Magazines, dossiers et bibliothèque des médias.",
    icon: FileImage,
    status: "À venir",
  },
  {
    title: "Audience & comptes",
    description: "Profils, rôles, statuts de comptes et abonnements.",
    icon: UsersRound,
    href: "/admin/accounts",
    status: "Disponible",
  },
  {
    title: "Paiements",
    description: "Suivi de l’historique des paiements.",
    icon: CreditCard,
    status: "À venir",
  },
  {
    title: "Référentiels",
    description: "Pays, tags éditoriaux et contacts de l’équipe.",
    icon: Globe2,
    status: "À venir",
  },
  {
    title: "Pages & configuration",
    description: "Pages institutionnelles, accueil et paramètres du site.",
    icon: BookOpen,
    status: "À venir",
  },
  {
    title: "Newsletter & contacts",
    description: "Messages reçus et préférences de communication.",
    icon: Mail,
    status: "À venir",
  },
  {
    title: "Magazine",
    description: "Gestion des éditions et de leur publication.",
    icon: Newspaper,
    status: "À venir",
  },
  {
    title: "Taxonomies",
    description: "Catégories et mots-clés partagés entre les contenus.",
    icon: Tags,
    href: "/admin/editorial/categories",
    status: "Disponible",
  },
];

export function AdminDashboard() {
  return (
    <section aria-labelledby="admin-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-editorial-accent">
            Axe Capital · Back-office
          </p>
          <h1
            className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl"
            id="admin-title"
          >
            Administration
          </h1>
        </div>
        <Badge className="gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-3 py-1.5 text-brand">
          <span className="size-2 rounded-full bg-gold" />
          Espace sécurisé
        </Badge>
      </div>

      <section className="mt-6 rounded-xl bg-brand p-5 text-white sm:p-7">
        <p className="text-sm font-semibold text-gold">Centre de gestion</p>
        <h2 className="mt-2 max-w-2xl text-2xl font-extrabold sm:text-3xl">
          Pilotez les contenus et données Axe Capital.
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75">
          Choisissez un domaine pour consulter ses données en temps réel,
          rechercher un élément et effectuer les actions autorisées.
        </p>
      </section>

      <div className="mt-6 flex items-end justify-between gap-3">
        <h2 className="text-lg font-bold text-ink">Domaines de gestion</h2>
        <span className="text-xs text-meta">Accès organisés sous /admin</span>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
        {modules.map(({ title, description, icon: Icon, href, status }) => {
          const content = (
            <>
              <div className="flex items-start justify-between gap-3">
                <span className="rounded-lg bg-secondary p-2 text-brand">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                    status === "Disponible"
                      ? "bg-emerald-50 text-emerald-800"
                      : "bg-secondary text-meta"
                  }`}
                >
                  {status}
                </span>
              </div>
              <h3 className="mt-4 font-bold text-ink">{title}</h3>
              <p className="mt-1 min-h-10 text-sm leading-5 text-meta">
                {description}
              </p>
              {href && (
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-editorial-accent">
                  Ouvrir le module
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </span>
              )}
            </>
          );

          return href ? (
            <Link
              className="rounded-xl border border-border bg-white p-4 shadow-sm transition hover:border-gold/60 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              href={href}
              key={title}
            >
              {content}
            </Link>
          ) : (
            <article
              className="rounded-xl border border-border bg-white p-4"
              key={title}
            >
              {content}
            </article>
          );
        })}
      </div>
    </section>
  );
}
