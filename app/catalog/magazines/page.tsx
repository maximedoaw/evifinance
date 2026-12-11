import type { Metadata } from "next";

import { MagazineCatalog } from "@/components/public/magazine-catalog";

export const metadata: Metadata = {
  title: "Catalogue des magazines",
  description:
    "Découvrez les maquettes éditoriales et les dossiers magazines Axe Capital.",
};

export default function MagazineCatalogPage() {
  return <MagazineCatalog />;
}
