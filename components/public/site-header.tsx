import Image from "next/image";
import Link from "next/link";
import {
  ChevronDown,
  MapPin,
  Newspaper,
} from "lucide-react";

import { AccountMenu } from "@/components/public/account-menu";
import { Container } from "@/components/public/container";
import { MobileNavigation } from "@/components/public/mobile-navigation";
import { SearchDialog } from "@/components/public/search-dialog";
import { Button } from "@/components/ui/button";

function SiteHeader() {
  return (
    <header
      className="sticky top-0 z-40 border-b border-border bg-white/95 shadow-sm backdrop-blur"
      data-site-header
    >
      <div className="bg-brand">
        <Container className="flex min-h-[6rem] items-center justify-center py-2 sm:min-h-[7rem]">
          <Link aria-label="Axe Capital, accueil" className="inline-flex shrink-0" href="/">
            <Image
              alt="Logo AxeCapital — L’information économique et financière de la Zone Franc africaine"
              className="h-auto w-[min(74vw,240px)] sm:w-[320px]"
              height={426}
              priority
              sizes="(max-width: 640px) 74vw, 320px"
              src="/logo.png?v=20261211"
              unoptimized
              width={1280}
            />
          </Link>
        </Container>
      </div>

      <Container className="grid min-h-[3.5rem] grid-cols-1 items-center border-t border-border/70 py-1 lg:grid-cols-[1fr_auto] xl:grid-cols-[1fr_auto_1fr]">
        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-7 lg:flex"
        >
          <Link
            className="relative flex h-[3.5rem] items-center text-xs font-bold uppercase text-ink after:absolute after:inset-x-0 after:top-0 after:h-[3px] after:bg-editorial-accent"
            href="/"
          >
            Accueil
          </Link>
          <details className="group relative">
            <summary className="flex h-[3.5rem] cursor-pointer list-none items-center gap-1 text-xs font-bold uppercase text-ink hover:text-editorial-accent">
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

        <div className="hidden items-center gap-2 xl:col-start-3 xl:col-end-4 xl:flex xl:justify-self-end">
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
            variant="accent"
          >
            Je m’abonne
          </Button>
          <AccountMenu />
          <SearchDialog />
        </div>

        <div className="col-start-1 col-end-2 flex items-center justify-self-end gap-2 lg:col-start-2 lg:col-end-3 xl:hidden">
          <AccountMenu compact />
          <SearchDialog compact />
          <MobileNavigation />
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
