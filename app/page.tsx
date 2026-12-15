import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Mail,
  Phone,
} from "lucide-react";

import { CategoryNavigation } from "@/components/public/category-navigation";
import { Container } from "@/components/public/container";
import { HomeAdvertisementsSection } from "@/components/public/home-advertisements-section";
import { HomeCategorySections } from "@/components/public/home-category-sections";
import { HomeFeaturedSection } from "@/components/public/home-featured-section";
import {
  HomeMagazineShowcase,
  HomeMagazineSidebarCard,
} from "@/components/public/home-magazine-showcase";
import { HomeVideosSection } from "@/components/public/home-videos-section";
import { NewsletterForm } from "@/components/public/newsletter-form";
import { SectionTitle } from "@/components/public/section-title";
import { Button } from "@/components/ui/button";

const heroLead = {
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
    date: "Il y a 13 heures",
    href: "/la-fortune-daliko-dangote-bondit-de-75-a-683-milliards-usd-apres-lintroduction-en-bourse-de-sa-raffinerie",
    isPremium: true,
    title:
      "La fortune d’Aliko Dangote bondit de 75 % à 68,3 milliards USD",
    visual: "business" as const,
  },
  {
    date: "Il y a 13 heures",
    href: "/tiger-brands-chococam",
    isPremium: true,
    title:
      "Cameroun : Tiger Brands sollicite Yaoundé et Pretoria pour débloquer la vente de Chococam",
    visual: "business" as const,
  },
  {
    date: "Il y a 14 heures",
    href: "/canal-plus-afrique",
    title:
      "Canal+ ambitionne d’abonner un ménage africain sur deux à ses chaînes",
    visual: "finance" as const,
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

const editorialFooterLinks = [
  "Qui sommes-nous ?",
  "Nous rejoindre",
  "Notre équipe",
  "Lettre du DP",
];

export default function Home() {
  return (
    <main id="top">
      <CategoryNavigation />

      <Container>
        <HeroSection />
        <MagazineShowcase />
        <RecentStories />
        <HomeAdvertisementsSection />

        <div className="grid gap-12 pb-16 lg:grid-cols-[minmax(0,3fr)_minmax(260px,1fr)] lg:gap-9">
          <div className="space-y-12">
            <HomeCategorySections />
          </div>
          <HomeSidebar />
        </div>
      </Container>

      <HomeVideosSection className="bg-[#dfe8f1]" embedded />
      <SiteFooter />
      <BackToTop />
    </main>
  );
}

function HeroSection() {
  return (
    <section aria-label="À la une" className="py-7 sm:py-9 lg:py-11">
      <HomeFeaturedSection
        fallbackBriefs={heroBriefs}
        fallbackLead={heroLead}
      />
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

function MagazineShowcase() {
  return <HomeMagazineShowcase />;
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
  return <HomeMagazineSidebarCard />;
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
      <h2 className="mt-3 text-base font-bold text-ink">Newsletter Axe Eco</h2>
      <p className="mt-2 text-sm leading-relaxed text-meta">
        Recevez notre briefing économique quotidien directement dans votre boîte
        mail.
      </p>
      <div className="mt-4">
        <NewsletterForm id="sidebar-newsletter" />
      </div>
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
            <Link aria-label="Axe Eco, accueil" className="inline-flex" href="/">
              <Image
                alt="Axe Eco"
                className="h-auto w-40 sm:w-48"
                height={200}
                src="/logo.png"
                width={600}
              />
            </Link>
            <SocialCard inverse />
            <Button
              className="mt-5 h-10 bg-editorial-accent px-5 font-extrabold uppercase text-brand hover:bg-editorial-accent/90"
              nativeButton={false}
              render={<Link href="/offers" />}
            >
              Je m’abonne
            </Button>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 sm:gap-10">
            <nav aria-label="La rédaction">
              <h2 className="mb-4 text-xs font-extrabold uppercase tracking-wide text-white">
                La rédaction
              </h2>
              <ul className="space-y-2.5">
                {editorialFooterLinks.map((item) => (
                  <li key={item}>
                    <Link
                      className="text-xs leading-relaxed text-white/75 transition-colors hover:text-white"
                      href={footerHref(item)}
                    >
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <section aria-labelledby="footer-contact-title">
              <h2
                className="mb-4 text-xs font-extrabold uppercase tracking-wide text-white"
                id="footer-contact-title"
              >
                Nous contacter
              </h2>
              <p className="max-w-xs text-xs leading-relaxed text-white/75">
                Une question sur nos articles, nos offres ou le magazine ?
                Contactez notre équipe.
              </p>
              <a
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-white transition-colors hover:text-editorial-accent"
                href="tel:+237640994610"
              >
                <Phone aria-hidden="true" className="size-4" />
                +237 640 994 610
              </a>
              <a
                className="mt-2 block w-fit text-xs font-semibold text-white/75 underline underline-offset-4 transition-colors hover:text-white"
                href="https://wa.me/237640994610"
                rel="noreferrer"
                target="_blank"
              >
                Écrire sur WhatsApp
              </a>
            </section>
          </div>
        </div>
        <div className="mt-12 rounded-xl bg-white p-4 text-ink sm:mt-16 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-center gap-2 text-center text-sm font-medium">
            <Mail className="h-4 w-4 text-editorial-accent" />
            Recevez notre briefing économique et financier tous les jours avant
            10 heures.
          </div>
          <NewsletterForm
            buttonLabel="S’inscrire à la newsletter"
            id="footer-newsletter"
            layout="inline"
          />
        </div>
        <p className="mt-6 text-center text-xs text-white/60">
          © 2026 Axe Eco. Tous droits réservés.
        </p>
      </Container>
    </footer>
  );
}

function footerHref(item: string) {
  if (item === "Lettre du DP") return "/ceo-letter";
  if (item === "Nous rejoindre") return "/about-us/join-us";
  if (item === "Notre équipe") return "/about-us/team";
  return "/about-us";
}

function BackToTop() {
  return (
    <a
      aria-label="Retour en haut de page"
      className="fixed bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-xl bg-editorial-accent text-brand shadow-lg transition-transform hover:-translate-y-1 hover:bg-brand hover:text-white sm:bottom-7 sm:right-7"
      href="#top"
    >
      <ArrowUp className="h-6 w-6" />
    </a>
  );
}
