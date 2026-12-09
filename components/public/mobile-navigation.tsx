"use client";

import { useRef } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

import { MobileCategoryLinks } from "@/components/public/category-navigation";

const navigationLinks = [
  ["Magazine", "/catalog/magazines"],
  ["Gestion financière", "/finance-management"],
  ["Pays", "/countries"],
];

export function MobileNavigation() {
  const menuRef = useRef<HTMLDetailsElement>(null);

  const closeMenu = () => menuRef.current?.removeAttribute("open");

  return (
    <details className="group relative" ref={menuRef}>
      <summary
        aria-controls="mobile-navigation-menu"
        aria-label="Navigation mobile"
        className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-full border border-border text-ink"
      >
        <Menu aria-hidden="true" className="h-5 w-5 group-open:hidden" />
        <X aria-hidden="true" className="hidden h-5 w-5 group-open:block" />
      </summary>
      <nav
        aria-label="Navigation mobile"
        className="absolute right-0 top-full z-50 mt-3 max-h-[calc(100dvh-5rem)] w-[min(88vw,24rem)] overflow-y-auto rounded-xl border border-border bg-white p-3 shadow-2xl"
        id="mobile-navigation-menu"
      >
        <Link
          className="mb-2 block rounded-lg bg-editorial-accent px-4 py-3 text-sm font-bold uppercase text-white"
          href="/offers"
          onClick={closeMenu}
        >
          Je m’abonne
        </Link>
        {navigationLinks.map(([label, href]) => (
          <Link
            className="block border-b border-border px-3 py-3 text-sm font-semibold text-ink last:border-0"
            href={href}
            key={label}
            onClick={closeMenu}
          >
            {label}
          </Link>
        ))}
        <MobileCategoryLinks onNavigate={closeMenu} />
      </nav>
    </details>
  );
}
