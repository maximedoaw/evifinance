"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

function HeaderScrollLogo({ className }: { className: string }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const siteLogo = document.querySelector<HTMLElement>("[data-site-logo]");
    if (!siteLogo) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setIsVisible(!entry.isIntersecting);
      },
      { rootMargin: "-64px 0px 0px 0px" },
    );

    observer.observe(siteLogo);
    return () => observer.disconnect();
  }, []);

  if (!isVisible) return null;

  return (
    <Link
      aria-label="Axe Eco, accueil"
      className={`${className} shrink-0 items-center rounded-md bg-brand px-2 py-1 shadow-sm transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none animate-in fade-in slide-in-from-left-3`}
      href="/"
    >
      <Image
        alt="Logo AxeCapital"
        className="h-auto w-[5.75rem] lg:w-24"
        height={426}
        sizes="96px"
        src="/logo.png?v=20261211"
        unoptimized
        width={1280}
      />
    </Link>
  );
}

export { HeaderScrollLogo };
