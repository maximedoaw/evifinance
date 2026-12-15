import type { Metadata } from "next";

import { MagazineCatalog } from "@/components/public/magazine-catalog";

export const metadata: Metadata = {
  title: "Catalogue des magazines",
  description:
    "Consultez le catalogue des magazines et des dossiers EviFinance.",
};

export default function MagazineCatalogPage() {
  return <MagazineCatalog />;
}
