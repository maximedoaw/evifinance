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
      <Container className="flex min-h-[4.25rem] items-center justify-between gap-4">
        <Link aria-label="EviFinance, accueil" className="inline-flex shrink-0" href="/">
          <Image
            alt="EviFinance — L’information économique et financière de la Zone Franc africaine"
            className="h-auto w-[145px] sm:w-[165px]"
            height={346}
            priority
            sizes="(max-width: 640px) 145px, 165px"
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
              variant="accent"
            >
              Je m’abonne
            </Button>
            <AccountMenu />
            <SearchDialog />
          </div>

          <div className="flex items-center gap-2 xl:hidden">
            <AccountMenu compact />
            <SearchDialog compact />
            <MobileNavigation />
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
