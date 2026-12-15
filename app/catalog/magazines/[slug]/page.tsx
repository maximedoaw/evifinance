import type { Metadata } from "next";
import { Suspense } from "react";

import { Container } from "@/components/public/container";
import { MagazineReader } from "@/components/public/magazine-reader";

export const metadata: Metadata = {
  title: "Lecture d’un magazine",
  description: "Consultez un numéro du kiosque EviFinance.",
};

export default async function MagazineReaderPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-[65vh]">
          <Container className="py-16">
            <p className="text-center text-sm text-meta" role="status">
              Chargement du magazine…
            </p>
          </Container>
        </main>
      }
    >
      <MagazineReaderPageContent params={params} />
    </Suspense>
  );
}

async function MagazineReaderPageContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <MagazineReader slug={slug} />;
}
