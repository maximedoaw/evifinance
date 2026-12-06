import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowUp,
  ChevronRight,
  Clock3,
  Mail,
  UserRound,
} from "lucide-react";

import { ArticleArtwork } from "@/components/public/article-card";
import { Container } from "@/components/public/container";
import { SectionTitle } from "@/components/public/section-title";
import { Button } from "@/components/ui/button";

type ArticlePageProps = {
  params: Promise<{ id: string }>;
};

const dangoteSlug =
  "la-fortune-daliko-dangote-bondit-de-75-a-683-milliards-usd-apres-lintroduction-en-bourse-de-sa-raffinerie";

const articleDetails = {
  title:
    "La fortune d’Aliko Dangote bondit de 75 % à 68,3 milliards USD après l’introduction en Bourse de sa raffinerie",
  category: "Business et entreprises",
  excerpt:
    "L’introduction en Bourse de la raffinerie marque une nouvelle étape pour le groupe industriel nigérian et attire l’attention des marchés.",
};

function formatSlugAsTitle(slug: string) {
  const words = slug
    .replace(/\.html?$/i, "")
    .split("-")
    .filter(Boolean);

  if (words.length === 0) return "Article";

  return words
    .map((word, index) =>
      index === 0
        ? `${word.charAt(0).toLocaleUpperCase("fr-FR")}${word.slice(1)}`
        : word
    )
    .join(" ");
}

function getArticle(id: string) {
  if (id === dangoteSlug || id === "fortune-aliko-dangote") {
    return articleDetails;
  }

  return {
    title: formatSlugAsTitle(id),
    category: "Économie",
    excerpt:
      "Retrouvez les principaux éléments de cette actualité économique et financière ainsi que les perspectives pour la région.",
  };
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { id } = await params;
  const article = getArticle(id);

  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default function ArticlePage({ params }: ArticlePageProps) {
  return (
    <Suspense fallback={<ArticleLoading />}>
      <ArticleContent params={params} />
    </Suspense>
  );
}

async function ArticleContent({ params }: ArticlePageProps) {
  const { id } = await params;
  const article = getArticle(id);

  return (
    <>
      <main className="min-h-screen pb-16" id="top">
        <Container className="pt-8 sm:pt-12">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(260px,0.9fr)] lg:gap-8">
            <article>
              <nav
                aria-label="Fil d’Ariane"
                className="mb-6 flex flex-wrap items-center gap-2 text-xs text-meta"
              >
                <Link className="hover:text-editorial-accent" href="/">
                  Accueil
                </Link>
                <ChevronRight className="h-3.5 w-3.5" />
                <Link
                  className="hover:text-editorial-accent"
                  href="/categories/business-et-entreprises"
                >
                  {article.category}
                </Link>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="line-clamp-1 text-ink">{article.title}</span>
              </nav>

              <p className="mb-4 inline-flex rounded-md bg-editorial-accent px-3 py-2 text-xs font-extrabold uppercase text-white">
                {article.category}
              </p>
              <h1 className="text-3xl font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-4xl lg:text-[2.6rem]">
                {article.title}
              </h1>
              <p className="mt-5 max-w-4xl text-base leading-relaxed text-foreground/80 sm:text-lg">
                {article.excerpt}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-meta">
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-4 w-4" />
                  Publié le 3 décembre 2026 à 10:30
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-4 w-4" />
                  Temps de lecture : 3 min
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <UserRound className="h-4 w-4" />
                  Par la rédaction EviFinance
                </span>
              </div>

              <Button className="mt-6 h-10" type="button">
                Installer l’application mobile EviFinance
              </Button>

              <figure className="mt-7">
                <div className="relative aspect-[1.9] overflow-hidden rounded-xl">
                  <ArticleArtwork feature={false} visual="business" />
                </div>
                <figcaption className="mt-2 text-xs leading-relaxed text-meta">
                  Illustration de la dynamique économique et des investissements
                  en Afrique centrale.
                </figcaption>
              </figure>

              <div className="mt-8 space-y-5 text-[15px] leading-7 text-ink sm:text-base sm:leading-8">
                <p>
                  Les évolutions récentes du secteur illustrent l’ampleur des
                  transformations à l’œuvre sur les marchés africains. Les
                  investisseurs suivent avec attention les nouvelles capacités
                  de production et leur effet sur les échanges régionaux.
                </p>
                <p>
                  Au-delà des chiffres annoncés, cette actualité met en lumière
                  les enjeux de financement, de logistique et d’accès aux
                  infrastructures. Plusieurs acteurs économiques cherchent à
                  renforcer les chaînes de valeur locales et à répondre à une
                  demande en croissance.
                </p>
                <p>
                  Les prochaines étapes dépendront notamment de la concrétisation
                  des investissements et de l’évolution de l’environnement
                  économique. EviFinance suivra ces développements et leurs
                  répercussions pour les entreprises et les ménages.
                </p>
              </div>

              <div className="mt-8 border-y border-border py-5">
                <p className="text-sm font-bold text-ink">
                  Lire aussi :{" "}
                  <Link
                    className="font-semibold text-cyan underline underline-offset-2"
                    href="/"
                  >
                    Toute l’actualité économique et financière
                  </Link>
                </p>
              </div>

              <nav aria-label="Tags de l’article" className="mt-6 flex flex-wrap gap-2">
                {["Économie africaine", "Investissement", "Entreprises"].map(
                  (tag) => (
                    <Link
                      className="rounded-md bg-[#f4ecd8] px-3 py-2 text-xs font-bold text-ink transition-colors hover:bg-[#eadbb4]"
                      href="/"
                      key={tag}
                    >
                      {tag}
                    </Link>
                  )
                )}
              </nav>
            </article>

            <ArticleSidebar />
          </div>
        </Container>
      </main>
      <BackToTop />
    </>
  );
}

function ArticleLoading() {
  return (
      <main className="min-h-screen pb-16">
        <Container className="grid gap-10 pt-8 sm:pt-12 lg:grid-cols-[minmax(0,3fr)_minmax(260px,0.9fr)] lg:gap-8">
          <div className="space-y-5">
            <div className="h-4 w-40 animate-pulse rounded bg-muted" />
            <div className="h-10 w-full animate-pulse rounded bg-muted" />
            <div className="h-24 w-full animate-pulse rounded bg-muted" />
            <div className="aspect-[1.9] animate-pulse rounded-xl bg-muted" />
          </div>
          <div className="h-96 animate-pulse rounded-xl bg-muted" />
        </Container>
      </main>
  );
}

function ArticleSidebar() {
  const popularStories = [
    "La COBAC inflige une amende de 195 millions FCFA à une banque",
    "Or, fer, diamant : le Congo accorde dix autorisations de prospection minière",
    "Cameroun : les paiements en espèces bientôt soumis à une nouvelle taxe",
    "Tchad : deux anciens cadres du secteur pétrolier lancent un nouveau groupe",
    "Cameroun : l’État prépare un nouveau financement syndiqué",
    "Les marchés financiers d’Afrique centrale en mouvement",
    "Les investissements en énergie progressent dans la sous-région",
    "Les banques renforcent leur présence sur le marché",
    "Les nouvelles tendances du commerce régional",
    "Les entreprises accélèrent leur transformation numérique",
  ];

  return (
    <aside aria-label="À découvrir" className="space-y-7 lg:pt-24">
      <section className="editorial-card overflow-hidden p-3.5">
        <h2 className="rounded-lg bg-editorial-accent px-4 py-3 text-center text-sm font-extrabold uppercase text-white">
          Actuellement en kiosque
        </h2>
        <div className="mx-auto mt-3 w-[72%]">
          <div className="relative aspect-[0.72] overflow-hidden rounded-md bg-[linear-gradient(160deg,#d9e3ea_0%,#8fa2ad_42%,#263d52_68%,#9a721c_100%)] p-4 text-white shadow-xl">
            <p className="text-[8px] font-semibold uppercase tracking-[0.24em]">
              Le magazine
            </p>
            <p className="mt-2 text-3xl font-extrabold tracking-[-0.08em]">
              Evi<span className="text-editorial-accent">Finance</span>
            </p>
            <p className="absolute bottom-4 left-4 right-4 text-xl font-extrabold leading-tight">
              L’Afrique
              <br />
              en mouvement
            </p>
          </div>
        </div>
      </section>

      <section className="editorial-card p-4 sm:p-5">
        <SectionTitle className="text-lg">Les plus lus</SectionTitle>
        <ol className="space-y-4">
          {popularStories.map((title, index) => (
            <li className="flex gap-3" key={title}>
              <span className="w-7 shrink-0 text-2xl font-medium leading-none text-cyan">
                {index + 1}
              </span>
              <div>
                <Link
                  className="line-clamp-3 text-sm font-bold leading-snug text-ink hover:text-editorial-accent"
                  href="/"
                >
                  {title}
                </Link>
                <p className="mt-1.5 text-[10px] font-medium uppercase text-meta">
                  Il y a {index < 3 ? "1 jour" : "4 jours"}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="editorial-card p-5 text-center sm:p-6">
        <Mail className="mx-auto h-7 w-7 text-editorial-accent" />
        <h2 className="mt-3 text-base font-bold text-ink">Newsletter EviFinance</h2>
        <p className="mt-2 text-sm leading-relaxed text-meta">
          Recevez notre briefing économique quotidien directement dans votre
          boîte mail.
        </p>
        <label className="sr-only" htmlFor="article-newsletter">
          Votre adresse e-mail
        </label>
        <input
          className="mt-4 h-11 w-full rounded-md border border-input px-3 text-sm outline-none placeholder:text-meta focus-visible:ring-2 focus-visible:ring-cyan"
          id="article-newsletter"
          placeholder="Votre e-mail"
          type="email"
        />
        <Button className="mt-2 h-10 w-full font-bold" type="button">
          S’inscrire
        </Button>
      </section>
    </aside>
  );
}

function BackToTop() {
  return (
    <a
      aria-label="Retour en haut de page"
      className="fixed bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-xl bg-editorial-accent text-white shadow-lg transition-transform hover:-translate-y-1 hover:bg-brand sm:bottom-7 sm:right-7"
      href="#top"
    >
      <ArrowUp className="h-6 w-6" />
    </a>
  );
}
