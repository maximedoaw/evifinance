import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  Clock3,
  Mail,
} from "lucide-react";

import {
  ArticleArtwork,
  ArticleCard,
} from "@/components/public/article-card";
import { Container } from "@/components/public/container";
import { SectionTitle } from "@/components/public/section-title";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { slugify } from "@/lib/category-content";

const categories = [
  "À la une",
  "Business et entreprises",
  "Banques et finance",
  "Politiques publiques",
  "Nos classements",
  "Mine et énergie",
  "Conjoncture",
  "Opinions",
];

const heroLead = {
  category: "Banques et finance",
  date: "Il y a 9 heures",
  excerpt:
    "Le juge a estimé que ce compte, utilisé pour financer les activités diplomatiques du Cameroun en France, bénéficiait de l’immunité d’exécution.",
  href: "/affaire-garoube-justice-francaise",
  isPremium: true,
  title:
    "Affaire Garoubé : la justice française ordonne la levée de deux saisies sur un compte bancaire de l’État camerounais",
  visual: "government" as const,
};

const heroBriefs = [
  {
    category: "Business et entreprises",
    date: "Il y a 13 heures",
    href: "/la-fortune-daliko-dangote-bondit-de-75-a-683-milliards-usd-apres-lintroduction-en-bourse-de-sa-raffinerie",
    isPremium: true,
    title:
      "La fortune d’Aliko Dangote bondit de 75 % à 68,3 milliards USD",
    visual: "business" as const,
  },
  {
    category: "Agro-industrie",
    date: "Il y a 13 heures",
    href: "/tiger-brands-chococam",
    isPremium: true,
    title:
      "Cameroun : Tiger Brands sollicite Yaoundé et Pretoria pour débloquer la vente de Chococam",
    visual: "business" as const,
  },
  {
    category: "Business et entreprises",
    date: "Il y a 14 heures",
    href: "/canal-plus-afrique",
    title:
      "Canal+ ambitionne d’abonner un ménage africain sur deux à ses chaînes",
    visual: "finance" as const,
  },
];

const homeSections = [
  {
    title: "Business et entreprises",
    lead: {
      category: "Business et entreprises",
      date: "Il y a 13 heures",
      excerpt:
        "La progression de sa fortune s’accélère après l’introduction en Bourse de sa raffinerie, l’une des plus importantes du continent.",
      href: "/la-fortune-daliko-dangote-bondit-de-75-a-683-milliards-usd-apres-lintroduction-en-bourse-de-sa-raffinerie",
      isPremium: true,
      title:
        "La fortune d’Aliko Dangote bondit de 75 % à 68,3 milliards USD après l’introduction en Bourse de sa raffinerie",
      visual: "business" as const,
    },
    articles: [
      {
        category: "Agro-industrie",
        date: "Il y a 13 heures",
        excerpt:
          "L’opération, dont le financement bénéficie d’un prêt syndiqué de 46,7 milliards de FCFA...",
        href: "/tiger-brands-chococam",
        isPremium: true,
        title:
          "Cameroun : Tiger Brands sollicite Yaoundé et Pretoria pour débloquer la vente de Chococam",
        visual: "business" as const,
      },
      {
        category: "Business et entreprises",
        date: "Il y a 14 heures",
        excerpt:
          "Le groupe veut accélérer sa croissance et renforcer sa présence auprès des familles africaines.",
        href: "/canal-plus-afrique",
        title:
          "Canal+ ambitionne d’abonner un ménage africain sur deux à ses chaînes",
        visual: "finance" as const,
      },
      {
        category: "Mines et énergie",
        date: "Il y a 1 jour",
        excerpt:
          "Le marché salue les perspectives de croissance du groupe minier français.",
        href: "/eramet-actionnariat",
        title:
          "L’État français devient le premier actionnaire du groupe minier Eramet",
        visual: "energy" as const,
      },
    ],
  },
  {
    title: "Banques et finance",
    lead: {
      category: "Banques et finance",
      date: "Il y a 9 heures",
      excerpt:
        "Le juge a estimé que ce compte, utilisé pour financer les activités diplomatiques du Cameroun en France, bénéficiait de l’immunité d’exécution.",
      href: heroLead.href,
      isPremium: true,
      title:
        "Affaire Garoubé : la justice française ordonne la levée de deux saisies sur un compte bancaire de l’État camerounais",
      visual: "government" as const,
    },
    articles: [
      {
        category: "Mobile money",
        date: "Il y a 14 heures",
        excerpt:
          "Cinq ans après son instauration, la taxe sur les transferts d’argent devrait disparaître.",
        href: "/mobile-money-tchad",
        title:
          "Mobile Money : le Tchad veut supprimer la taxe de 0,2 % sur les transferts d’argent",
        visual: "finance" as const,
      },
      {
        category: "Bourse",
        date: "Il y a 1 jour",
        excerpt:
          "Pour ses premiers pas à la Bourse des valeurs mobilières de l’Afrique centrale...",
        href: "/renaprov-bvmac",
        title:
          "Cameroun : l’action Renaprov s’apprécie de 2,38 % lors de sa première cotation à la BVMAC",
        visual: "business" as const,
      },
      {
        category: "Microfinance",
        date: "Il y a 1 jour",
        excerpt:
          "Manquements aux règles prudentielles, défaillances dans la gouvernance et...",
        href: "/cobac-amende-banque",
        title:
          "La COBAC inflige une amende de 195 millions FCFA à une banque",
        visual: "finance" as const,
      },
    ],
  },
  {
    title: "Politiques publiques",
    lead: {
      category: "Politiques publiques",
      date: "Il y a 9 heures",
      excerpt:
        "N’Djamena prévoit de porter de 50 à 100 FCFA la taxe spécifique par paquet de cigarettes. Une mesure qui pourrait renchérir les prix.",
      href: "/taxation-cigarettes-tchad-2027",
      isPremium: true,
      title:
        "Fiscalité : le Tchad va doubler la taxation par paquet de cigarettes en 2027",
      visual: "government" as const,
    },
    articles: [
      {
        category: "Innovation",
        date: "Il y a 14 heures",
        excerpt:
          "Serveurs, data centers, logiciels… le Tchad réduira dès 2027 le coût des...",
        href: "/tchad-investisseurs-ia",
        title:
          "Le Tchad veut attirer les investisseurs dans l’IA à coups d’exonérations fiscales",
        visual: "technology" as const,
      },
      {
        category: "Télécommunications",
        date: "Il y a 14 heures",
        excerpt:
          "À cela s’ajouterait une nouvelle taxe environnementale de 200 000 FCFA par...",
        href: "/taxes-telecoms-cameroun",
        title:
          "Cameroun : l’État veut porter de 2 % à 5 % les droits d’accises des opérateurs télécoms",
        visual: "energy" as const,
      },
      {
        category: "Fiscalité",
        date: "Il y a 1 jour",
        excerpt:
          "Les paiements importants en espèces seront bientôt soumis à une nouvelle taxe.",
        href: "/taxe-paiements-especes",
        title:
          "Cameroun : les paiements en espèces à partir de 100 000 FCFA bientôt taxés",
        visual: "finance" as const,
      },
    ],
  },
  {
    title: "Nos classements",
    lead: {
      category: "Nos classements",
      date: "Il y a 11 mois",
      excerpt:
        "Rentabilité, taille du bilan, crédits à l’économie, dépôts et maillage territorial : cinq indicateurs pour mesurer la performance des banques.",
      href: "/classement-banques-camerounaises-2024",
      title: "Classement 2024 des banques camerounaises",
      visual: "ranking" as const,
    },
    articles: [
      {
        category: "Banques",
        date: "Il y a 1 an",
        excerpt:
          "Notre classement repose sur une méthodologie quantitative attribuant une note à chaque établissement.",
        href: "/classement-banques-camerounaises-2023",
        title: "Classement 2023 des banques camerounaises",
        visual: "finance" as const,
      },
      {
        category: "Gestion d’actifs",
        date: "Il y a 1 an",
        excerpt:
          "La rédaction d’EviFinance vous propose une édition hors-série consacrée à son secteur.",
        href: "/classement-gestionnaires-actifs-cemac",
        title:
          "Classements 2024 des gestionnaires d’actifs en zone CEMAC",
        visual: "ranking" as const,
      },
      {
        category: "Entreprises",
        date: "Il y a 2 ans",
        excerpt:
          "Les principaux acteurs économiques de la sous-région passés au crible.",
        href: "/palmares-entreprises-cemac",
        title: "Les grandes entreprises qui façonnent l’Afrique centrale",
        visual: "business" as const,
      },
    ],
  },
];

const mostRead = [
  "Cameroun : les paiements en espèces à partir de 100 000 FCFA bientôt soumis à une taxe",
  "Tchad : deux anciens d’ExxonMobil veulent bâtir un groupe pétrolier",
  "Affiland First Bank mobilise 20 millions d’euros en Allemagne",
  "Or, fer, diamant : le Congo accorde dix autorisations de prospection",
  "Cameroun : bière, sodas, eau minérale… le détail des nouvelles taxes",
  "Pétrole contre infrastructures : le Congo va livrer jusqu’à 13 000 barils par jour",
  "Cameroun : l’État s’apprête à boucler un prêt syndiqué",
  "Fiscalité : le Tchad va doubler la taxation des cigarettes",
  "Le groupe Eramet annonce une nouvelle stratégie en Afrique",
  "Mobile Money : les opérateurs face aux nouvelles règles",
];

const footerColumns = [
  {
    title: "Accueil",
    links: categories,
  },
  {
    title: "Marché",
    links: ["Cotation", "Bourses", "Fonds", "Matières premières", "Convertisseur"],
  },
  {
    title: "Gestion financière",
    links: ["IMMO", "Énergie", "Consommation"],
  },
  {
    title: "Abonnements",
    links: ["Mon compte", "Mes abonnements", "Newsletters", "Articles achetés"],
  },
  {
    title: "Services",
    links: [
      "Conditions générales",
      "Confidentialité",
      "Politique cookies",
      "Contact & suggestions",
    ],
  },
  {
    title: "La rédaction",
    links: ["Qui sommes-nous ?", "Nous rejoindre", "Notre équipe", "Lettre du DP"],
  },
];

export default function Home() {
  return (
    <main id="top">
      <CategoryNavigation />

      <Container>
        <HeroSection />
        <MagazineShowcase />
        <RecentStories />

        <div className="grid gap-12 pb-16 lg:grid-cols-[minmax(0,3fr)_minmax(260px,1fr)] lg:gap-9">
          <div className="space-y-12">
            {homeSections.map((section) => (
              <HomeSection key={section.title} {...section} />
            ))}
          </div>
          <HomeSidebar />
        </div>
      </Container>

      <SiteFooter />
      <BackToTop />
    </main>
  );
}

function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      aria-label="EviFinance, accueil"
      className={`inline-flex items-center text-[1.8rem] font-extrabold leading-none tracking-[-0.09em] sm:text-[2rem] ${
        inverse ? "text-white" : "text-ink"
      }`}
      href="/"
    >
      {inverse ? (
        <span className="text-white">
          Evi<span className="text-gold">Finance</span>
        </span>
      ) : (
        <>
          <span className="text-brand">Evi</span>
          <span className="relative text-editorial-accent">
            Finance
            <span className="absolute -right-[0.03em] top-[0.02em] text-[0.33em] font-bold text-gold">
              ●
            </span>
          </span>
        </>
      )}
    </Link>
  );
}

function categoryHref(category: string) {
  if (category === "À la une") return "#top";
  return `/categories/${slugify(category)}`;
}

function CategoryNavigation() {
  return (
    <nav
      aria-label="Rubriques"
      className="border-b border-border bg-white"
    >
      <Container className="relative flex items-center gap-6 overflow-x-auto py-3 pr-9 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-8">
        {categories.map((category) => (
          <Link
            className={`shrink-0 whitespace-nowrap text-xs font-medium capitalize transition-colors hover:text-editorial-accent md:text-sm ${
              category === "À la une"
                ? "font-bold text-editorial-accent"
                : "text-ink"
            }`}
            href={categoryHref(category)}
            key={category}
          >
            {category}
          </Link>
        ))}
        <span className="pointer-events-none absolute right-0 top-0 flex h-full w-9 items-center justify-end bg-gradient-to-l from-white via-white to-transparent pr-1 text-meta">
          <ChevronRight className="h-5 w-5" />
        </span>
      </Container>
    </nav>
  );
}

function HeroSection() {
  return (
    <section aria-label="À la une" className="py-7 sm:py-9 lg:py-11">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2.1fr)_minmax(270px,1fr)] lg:gap-7">
        <ArticleCard {...heroLead} variant="feature" />
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          {heroBriefs.map((story) => (
            <HeroBrief key={story.title} {...story} />
          ))}
        </div>
      </div>
      <div className="mt-5 flex items-center justify-center gap-2" aria-hidden="true">
        <span className="h-2 w-8 rounded-full bg-editorial-accent" />
        <span className="h-2 w-2 rounded-full bg-border" />
        <span className="h-2 w-2 rounded-full bg-border" />
        <span className="ml-2 hidden items-center gap-1 text-xs font-semibold uppercase tracking-wide text-meta sm:inline-flex">
          Défiler
          <ArrowDown className="h-3.5 w-3.5" />
        </span>
      </div>
    </section>
  );
}

function HeroBrief({
  category,
  date,
  href,
  isPremium = false,
  title,
  visual = "business",
}: {
  category: string;
  date: string;
  href: string;
  isPremium?: boolean;
  title: string;
  visual?: "business" | "finance" | "government" | "technology" | "energy" | "ranking";
}) {
  return (
    <article className="group grid min-w-0 grid-cols-[36%_1fr] overflow-hidden rounded-lg border border-border bg-white shadow-sm transition-shadow hover:shadow-md sm:grid-cols-1 lg:grid-cols-[36%_1fr]">
      <div className="relative min-h-32 overflow-hidden sm:aspect-[1.8] sm:min-h-0 lg:aspect-auto">
        <ArticleArtwork feature={false} visual={visual} />
        {isPremium && (
          <span className="absolute left-2 top-2 z-10 rounded bg-editorial-accent px-1.5 py-0.5 text-[9px] font-extrabold text-white">
            E
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-col items-start p-3 sm:p-3.5">
        <Badge className="mb-2 max-w-full truncate text-[9px]" variant="category">
          {category}
        </Badge>
        <h2 className="line-clamp-3 text-sm font-bold leading-snug text-ink transition-colors group-hover:text-editorial-accent sm:text-[15px] lg:text-sm">
          <Link href={href}>{title}</Link>
        </h2>
        <p className="mt-auto flex items-center gap-1.5 pt-3 text-[10px] font-medium uppercase tracking-wide text-meta">
          <Clock3 className="h-3 w-3" />
          {date}
        </p>
      </div>
    </article>
  );
}

function MagazineShowcase() {
  return (
    <section
      aria-labelledby="magazine-title"
      className="my-4 rounded-2xl bg-[#f7f8fa] px-5 py-8 sm:my-8 sm:px-9 sm:py-10 lg:px-14"
    >
      <div className="mx-auto grid max-w-5xl items-center gap-8 sm:grid-cols-[minmax(210px,0.7fr)_minmax(0,1.3fr)] sm:gap-12">
        <div className="relative mx-auto w-full max-w-[250px]">
          <MagazineCover />
          <span className="absolute -right-4 top-4 rotate-12 rounded-md bg-editorial-accent px-3 py-1.5 text-[10px] font-extrabold uppercase text-white shadow-lg">
            Numéro double
          </span>
        </div>
        <div className="space-y-5">
          <Badge className="px-3 py-1 text-xs" variant="category">
            Magazine
          </Badge>
          <div className="rounded-lg border border-border bg-white p-4 shadow-sm sm:p-5">
            <p className="text-sm leading-relaxed text-foreground/80">
              Édité par EviFinance SRL, EviFinance Magazine est distribué en kiosque
              par France Messagerie dans les pays suivants :
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 border-b border-border pb-4 text-xs leading-relaxed sm:grid-cols-3">
              <p>
                <strong className="text-ink">Afrique de l’Ouest & Centrale</strong>
                <br />
                Burkina Faso, Cameroun, Congo-Brazzaville, Côte d’Ivoire, Gabon,
                Sénégal
              </p>
              <p>
                <strong className="text-ink">Afrique de l’Est & du Nord</strong>
                <br />
                Rwanda, Maroc, Tunisie, Égypte
              </p>
              <p className="col-span-2 sm:col-span-1">
                <strong className="text-ink">Europe & Amérique du Nord</strong>
                <br />
                Belgique, France, Luxembourg, Suisse, Canada
              </p>
            </div>
            <p className="mt-3 text-sm font-bold text-editorial-accent">
              Version papier en kiosque à partir du 10 octobre 2026
            </p>
            <p className="mt-2 text-xs leading-relaxed text-meta">
              Contact commercial : EviFinance SRL, 523 Avenue Louise, 1050
              Ixelles, Belgique ·{" "}
              <a
                className="font-semibold text-cyan hover:underline"
                href="mailto:contact@evifinance.net"
              >
                contact@evifinance.net
              </a>
            </p>
          </div>
          <p className="text-sm font-semibold text-ink">
            EviFinance Magazine international est disponible.{" "}
            <Link
              className="font-bold text-editorial-accent underline underline-offset-2"
              href="/catalog/magazines"
            >
              Découvrez ce numéro
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

function MagazineCover() {
  return (
    <div className="relative aspect-[0.72] overflow-hidden rounded-md bg-[linear-gradient(160deg,#d9e3ea_0%,#8fa2ad_42%,#263d52_68%,#9a721c_100%)] p-4 text-white shadow-xl ring-1 ring-black/10">
      <div className="absolute inset-x-0 top-0 h-2 bg-editorial-accent" />
      <p className="relative text-[8px] font-semibold uppercase tracking-[0.24em]">
        Le magazine
      </p>
      <p className="relative mt-2 text-3xl font-extrabold leading-none tracking-[-0.08em] sm:text-4xl">
        Evi<span className="text-gold">Finance</span>
      </p>
      <div className="absolute bottom-16 right-5 h-[43%] w-[37%] rounded-t-[45%] bg-gradient-to-b from-[#20252b] via-[#25282b] to-[#17191f] shadow-2xl" />
      <div className="absolute bottom-[18%] left-3 right-3 h-px bg-white/45" />
      <p className="absolute bottom-4 left-4 right-4 text-[clamp(1.05rem,3vw,1.75rem)] font-extrabold leading-[1.03] drop-shadow-md">
        L’Afrique
        <br />
        en mouvement
      </p>
      <p className="absolute bottom-1.5 right-3 text-[8px] font-semibold uppercase tracking-wider">
        Oct. · 2026
      </p>
    </div>
  );
}

function RecentStories() {
  const stories = [
    "Affaire Garoubé : la justice française ordonne la levée de deux saisies sur un compte bancaire de l’État camerounais",
    "Fiscalité : le Tchad va doubler la taxation par paquet de cigarettes en 2027",
    "L’État français devient le premier actionnaire du groupe minier Eramet",
    "Riz, maïs, blé : le Tchad veut taxer à 5 % les exportations de céréales",
  ];

  return (
    <section aria-labelledby="recent-title" className="py-9 sm:py-12">
      <SectionTitle id="recent-title">Articles récents</SectionTitle>
      <div className="grid gap-0 sm:grid-cols-2 lg:grid-cols-4">
        {stories.map((story, index) => (
          <Link
            className={`border-border py-3 text-sm font-bold leading-relaxed text-ink transition-colors hover:text-editorial-accent sm:px-5 sm:py-2 lg:first:pl-0 ${
              index > 0 ? "sm:border-l" : ""
            }`}
            href={index === 0 ? heroLead.href : "/categories"}
            key={story}
          >
            {story}
          </Link>
        ))}
      </div>
    </section>
  );
}

type HomeArticle = {
  category: string;
  date: string;
  excerpt?: string;
  href: string;
  isPremium?: boolean;
  title: string;
  visual: "business" | "finance" | "government" | "technology" | "energy" | "ranking";
};

function HomeSection({
  articles,
  lead,
  title,
}: {
  articles: HomeArticle[];
  lead: HomeArticle;
  title: string;
}) {
  return (
    <section aria-label={title} id={slugify(title)}>
      <SectionTitle>{title}</SectionTitle>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-6">
        <div className="lg:pr-5">
          <ArticleCard {...lead} variant="feature" />
        </div>
        <div className="space-y-3 border-border lg:border-l lg:pl-5">
          {articles.map((article) => (
            <ArticleCard
              {...article}
              key={article.title}
              variant="list"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function HomeSidebar() {
  return (
    <aside aria-label="À découvrir" className="space-y-7 lg:pt-1">
      <KioskCard />
      <MostRead />
      <SocialCard />
      <NewsletterCard />
    </aside>
  );
}

function KioskCard() {
  return (
    <section className="editorial-card overflow-hidden p-3.5">
      <h2 className="rounded-lg bg-editorial-accent px-4 py-3 text-center text-sm font-extrabold uppercase leading-snug text-white">
        Actuellement en kiosque
      </h2>
      <Link
        aria-label="Découvrir le dernier numéro du magazine EviFinance"
        className="mx-auto mt-3 block w-[76%] transition-transform hover:-translate-y-1"
        href="/catalog/magazines"
      >
        <MagazineCover />
      </Link>
      <p className="px-2 pb-1 pt-3 text-center text-xs font-semibold leading-relaxed text-ink">
        Le nouveau numéro d’EviFinance
      </p>
    </section>
  );
}

function MostRead() {
  return (
    <section className="editorial-card p-4 sm:p-5">
      <SectionTitle className="text-lg">Les plus lus</SectionTitle>
      <ol className="space-y-4">
        {mostRead.map((title, index) => (
          <li className="flex gap-3" key={title}>
            <span className="w-7 shrink-0 text-2xl font-medium leading-none text-cyan">
              {index + 1}
            </span>
            <div>
              <Link
                className="line-clamp-3 text-sm font-bold leading-snug text-ink transition-colors hover:text-editorial-accent"
                href={index === 0 ? "/paiements-especes-cameroun" : "/categories"}
              >
                {title}
              </Link>
              <p className="mt-1.5 text-[10px] font-medium uppercase tracking-wide text-meta">
                Il y a {index < 3 ? "1 jour" : "4 jours"}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function SocialCard({ inverse = false }: { inverse?: boolean }) {
  const socialLinks = [
    { label: "Facebook", mark: "f", href: "https://facebook.com" },
    { label: "X", mark: "𝕏", href: "https://x.com" },
    { label: "LinkedIn", mark: "in", href: "https://linkedin.com" },
    { label: "Instagram", mark: "◎", href: "https://instagram.com" },
  ];

  return (
    <nav
      aria-label="Réseaux sociaux"
      className={
        inverse
          ? "mt-5 flex items-center justify-start gap-2"
          : "editorial-card flex items-center justify-center gap-3 p-4"
      }
    >
      {socialLinks.map(({ href, label, mark }) => (
        <a
          aria-label={label}
          className={`flex h-10 w-10 items-center justify-center rounded-full transition-transform hover:-translate-y-1 ${
            inverse
              ? "border border-white/35 bg-white text-brand hover:bg-cyan hover:text-white"
              : "bg-cyan text-white hover:bg-brand"
          }`}
          href={href}
          key={label}
          rel="noreferrer"
          target="_blank"
        >
          <span className="text-lg font-extrabold">{mark}</span>
        </a>
      ))}
    </nav>
  );
}

function NewsletterCard() {
  return (
    <section className="editorial-card p-5 text-center sm:p-6">
      <Mail className="mx-auto h-7 w-7 text-editorial-accent" />
      <h2 className="mt-3 text-base font-bold text-ink">Newsletter EviFinance</h2>
      <p className="mt-2 text-sm leading-relaxed text-meta">
        Recevez notre briefing économique quotidien directement dans votre boîte
        mail.
      </p>
      <label className="sr-only" htmlFor="sidebar-newsletter">
        Votre adresse e-mail
      </label>
      <input
        className="mt-4 h-11 w-full rounded-md border border-input px-3 text-sm outline-none placeholder:text-meta focus-visible:ring-2 focus-visible:ring-cyan"
        id="sidebar-newsletter"
        placeholder="Votre e-mail"
        type="email"
      />
      <Button className="mt-2 h-10 w-full font-bold" type="button">
        S’inscrire
      </Button>
      <p className="mt-3 text-[11px] leading-relaxed text-meta">
        Analyses exclusives · Décisions économiques · Afrique centrale
      </p>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="bg-brand text-white">
      <Container className="py-10 sm:py-14">
        <div className="grid gap-9 xl:grid-cols-[minmax(180px,0.8fr)_minmax(0,4fr)]">
          <div>
            <Brand inverse />
            <SocialCard inverse />
            <Button
              className="mt-5 h-10 bg-editorial-accent px-5 font-extrabold uppercase text-white hover:bg-editorial-accent/90"
              nativeButton={false}
              render={<Link href="/offers" />}
            >
              Je m’abonne
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
            {footerColumns.map((column) => (
              <nav aria-label={column.title} key={column.title}>
                <h2 className="mb-4 text-xs font-extrabold uppercase tracking-wide text-white">
                  {column.title}
                </h2>
                <ul className="space-y-2.5">
                  {column.links.map((item) => (
                    <li key={item}>
                      <Link
                        className="text-xs leading-relaxed text-white/75 transition-colors hover:text-white"
                        href={footerHref(column.title, item)}
                      >
                        {item}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-12 rounded-xl bg-white p-4 text-ink sm:mt-16 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-center gap-2 text-center text-sm font-medium">
            <Mail className="h-4 w-4 text-editorial-accent" />
            Recevez notre briefing économique et financier tous les jours avant
            10 heures.
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="footer-newsletter">
              Votre adresse e-mail
            </label>
            <input
              className="h-11 min-w-0 flex-1 rounded-md border border-input px-3 text-sm outline-none placeholder:text-meta focus-visible:ring-2 focus-visible:ring-cyan"
              id="footer-newsletter"
              placeholder="Votre e-mail"
              type="email"
            />
            <Button className="h-11 px-5 font-bold" type="button">
              S’inscrire à la newsletter
            </Button>
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-white/60">
          © 2026 EviFinance. Tous droits réservés.
        </p>
      </Container>
    </footer>
  );
}

function footerHref(section: string, item: string) {
  const slug = slugify(item);

  if (section === "Accueil") return categoryHref(item);
  if (section === "Marché") return `/market/${slug}`;
  if (section === "Gestion financière") return `/finance-management/${slug}`;
  if (section === "Abonnements") {
    if (item === "Mon compte") return "/member";
    if (item === "Mes abonnements") return "/member/subscription";
    if (item === "Articles achetés") return "/member/purchases";
    return "/member/newsletters";
  }
  if (section === "Services") {
    if (item === "Contact & suggestions") return "/contact-us";
    if (item === "Confidentialité") return "/legal/privacy";
    if (item === "Politique cookies") return "/legal/cookies";
    return "/legal/terms";
  }
  if (item === "Lettre du DP") return "/ceo-letter";
  if (item === "Nous rejoindre") return "/about-us/join-us";
  if (item === "Notre équipe") return "/about-us/team";
  return "/about-us";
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
