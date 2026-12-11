import type { Metadata } from "next";
import { Suspense } from "react";

import { OffersContent } from "@/components/public/offers-content";
import { Container } from "@/components/public/container";

export const metadata: Metadata = {
  title: "Abonnements",
  description:
    "Découvrez les formules EcoMembre, Premium, Digital + Papier, Entreprises et Kiosque d’Axe Capital.",
};

type OffersPageProps = {
  searchParams: Promise<{ offer?: string }>;
};

export default function OffersPage({ searchParams }: OffersPageProps) {
  return (
    <Suspense fallback={<OffersLoading />}>
      <OffersRouteContent searchParams={searchParams} />
    </Suspense>
  );
}

async function OffersRouteContent({ searchParams }: OffersPageProps) {
  const { offer } = await searchParams;
  return <OffersContent openInitially={offer === "premium"} />;
}

function OffersLoading() {
  return (
    <main className="min-h-screen pb-16">
      <Container className="pt-8 sm:pt-12">
        <div
          aria-busy="true"
          className="mx-auto h-72 max-w-5xl animate-pulse rounded-3xl bg-brand/10 sm:h-80"
        />
      </Container>
    </main>
  );
}
