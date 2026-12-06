import Image from "next/image";
import Link from "next/link";
import {
  ChevronDown,
  MapPin,
  Menu,
  Newspaper,
  Search,
} from "lucide-react";

import { AccountMenu } from "@/components/public/account-menu";
import { Container } from "@/components/public/container";
import { Button } from "@/components/ui/button";

function SiteHeader() {
  return (
    <header
      className="sticky top-0 z-40 border-b border-border bg-white/95 shadow-sm backdrop-blur"
      data-site-header
    >
      <Container className="flex min-h-[4.25rem] items-center justify-between gap-4">
        <Link aria-label="EviFinance, accueil" className="inline-flex shrink-0" href="/">
          <Image
            alt="EviFinance — L’information économique et financière de la Zone Franc africaine"
            className="h-auto w-[145px] sm:w-[165px]"
            height={346}
            priority
            src="/logo.jpg"
            width={1080}
          />
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-7 lg:flex">
          <Link
            className="relative flex h-[4.25rem] items-center text-xs font-bold uppercase text-ink after:absolute after:inset-x-0 after:top-0 after:h-[3px] after:bg-editorial-accent"
            href="/"
          >
            Accueil
          </Link>
          <details className="group relative">
            <summary className="flex h-[4.25rem] cursor-pointer list-none items-center gap-1 text-xs font-bold uppercase text-ink hover:text-editorial-accent">
              Gestion financière
              <ChevronDown className="h-3.5 w-3.5" />
            </summary>
            <div className="absolute left-0 top-full z-50 min-w-48 rounded-lg border border-border bg-white p-2 shadow-xl">
              {["IMMO", "Énergie", "Consommation"].map((item) => (
                <Link
                  className="block rounded-md px-3 py-2.5 text-sm font-medium text-ink hover:bg-muted hover:text-editorial-accent"
                  href="/finance-management"
                  key={item}
                >
                  {item}
                </Link>
              ))}
            </div>
          </details>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 xl:flex">
            <HeaderPill href="/countries">
              <MapPin className="h-3.5 w-3.5" />
              Pays
            </HeaderPill>
            <HeaderPill href="/catalog/magazines">
              <Newspaper className="h-3.5 w-3.5" />
              Magazine
            </HeaderPill>
            <Button
              className="h-9 rounded-md px-3 text-[11px] font-extrabold uppercase"
              nativeButton={false}
              render={<Link href="/offers" />}
            >
              Je m’abonne
            </Button>
            <AccountMenu />
            <details className="group relative">
              <summary
                aria-label="Rechercher"
                className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-full text-editorial-accent hover:bg-muted"
              >
                <Search className="h-5 w-5" />
              </summary>
              <form
                action="/search"
                className="absolute right-0 top-full mt-2 flex w-[min(90vw,22rem)] gap-2 rounded-lg border border-border bg-white p-3 shadow-xl"
                role="search"
              >
                <input
                  aria-label="Rechercher un article"
                  className="h-10 min-w-0 flex-1 rounded-md border border-input px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                  name="q"
                  placeholder="Rechercher un article…"
                  type="search"
                />
                <Button aria-label="Lancer la recherche" className="h-10 w-10" size="icon">
                  <Search />
                </Button>
              </form>
            </details>
          </div>

          <div className="flex items-center gap-2 xl:hidden">
            <AccountMenu compact />
            <details className="group relative">
              <summary
                aria-label="Ouvrir le menu"
                className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-full border border-border text-ink"
              >
                <Menu className="h-5 w-5" />
              </summary>
              <nav
                aria-label="Navigation mobile"
                className="absolute right-0 top-full mt-3 max-h-[calc(100dvh-5rem)] w-[min(88vw,24rem)] overflow-y-auto rounded-xl border border-border bg-white p-3 shadow-2xl"
              >
                <Link
                  className="mb-2 block rounded-lg bg-editorial-accent px-4 py-3 text-sm font-bold uppercase text-white"
                  href="/offers"
                >
                  Je m’abonne
                </Link>
                {[
                  ["À la une", "/"],
                  ["Business et entreprises", "/categories/business-et-entreprises"],
                  ["Banques et finance", "/categories/banques-et-finance"],
                  ["Politiques publiques", "/categories/politiques-publiques"],
                  ["Nos classements", "/categories/nos-classements"],
                  ["Magazine", "/catalog/magazines"],
                  ["Gestion financière", "/finance-management"],
                  ["Pays", "/countries"],
                ].map(([label, href]) => (
                  <Link
                    className="block border-b border-border px-3 py-3 text-sm font-semibold text-ink last:border-0"
                    href={href}
                    key={label}
                  >
                    {label}
                  </Link>
                ))}
                <form action="/search" className="mt-3 flex gap-2" role="search">
                  <input
                    aria-label="Rechercher"
                    className="h-10 min-w-0 flex-1 rounded-md border border-input px-3 text-sm"
                    name="q"
                    placeholder="Rechercher…"
                    type="search"
                  />
                  <Button aria-label="Lancer la recherche" className="h-10 w-10" size="icon">
                    <Search />
                  </Button>
                </form>
              </nav>
            </details>
          </div>

        </div>
      </Container>
    </header>
  );
}

function HeaderPill({
  children,
  href,
}: {
  children: React.ReactNode;
  href: string;
}) {
  return (
    <Link
      className="inline-flex h-8 items-center gap-1.5 rounded-md bg-muted px-3 text-[11px] font-bold uppercase text-ink transition-colors hover:bg-border"
      href={href}
    >
      {children}
    </Link>
  );
}

export { SiteHeader };
