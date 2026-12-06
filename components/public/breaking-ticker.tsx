import Link from "next/link";

import { Container } from "@/components/public/container";

const tickerStories = [
  {
    category: "Banques et finance",
    title:
      "Affaire Garoubé : la justice française ordonne la levée de deux saisies",
    href: "/affaire-garoube-justice-francaise",
  },
  {
    category: "Politiques publiques",
    title: "Le Tchad va doubler la taxation par paquet de cigarettes en 2027",
    href: "/taxation-cigarettes-tchad-2027",
  },
  {
    category: "Mines et énergie",
    title: "L’État français devient le premier actionnaire du groupe Eramet",
    href: "/eramet-actionnariat",
  },
  {
    category: "Business et entreprises",
    title: "La fortune d’Aliko Dangote bondit après l’introduction en Bourse",
    href: "/la-fortune-daliko-dangote-bondit-de-75-a-683-milliards-usd-apres-lintroduction-en-bourse-de-sa-raffinerie",
  },
];

function BreakingTicker() {
  return (
    <div className="hidden border-b border-border bg-white md:block">
      <Container className="flex h-11 items-center gap-4 overflow-hidden">
        <span className="shrink-0 rounded-md bg-editorial-red px-3 py-1.5 text-xs font-extrabold uppercase text-white">
          Breaking news
        </span>
        <div className="relative min-w-0 flex-1 overflow-hidden">
          <div className="news-ticker-track flex w-max items-center">
            {[...tickerStories, ...tickerStories].map((story, index) => (
              <Link
                className="flex items-center gap-2 whitespace-nowrap px-4 text-xs text-ink transition-colors hover:text-editorial-accent"
                href={story.href}
                key={`${story.title}-${index}`}
                tabIndex={index >= tickerStories.length ? -1 : undefined}
              >
                <span className="font-bold">{story.category}</span>
                <span>{story.title}</span>
                <span aria-hidden="true" className="ml-3 h-4 w-px bg-border" />
              </Link>
            ))}
          </div>
        </div>
        <Link
          className="shrink-0 rounded-md bg-cyan px-3 py-2 text-[11px] font-extrabold uppercase tracking-wide text-white transition-colors hover:bg-cyan/90"
          href="/finance-week"
        >
          Finance Week 2026
        </Link>
      </Container>
    </div>
  );
}

export { BreakingTicker };
