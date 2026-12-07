export const DEFAULT_CATEGORIES = [
  { name: "Business", slug: "business" },
  {
    name: "Banque / Bourses / Assurances",
    slug: "banque-bourses-assurances",
  },
  { name: "Politiques publiques", slug: "politiques-publiques" },
  {
    name: "Transports et Logistique",
    slug: "transports-et-logistique",
  },
  { name: "Mines et Énergies", slug: "mines-et-energies" },
  { name: "Télécoms", slug: "telecoms" },
] as const;

export const categorySlugs = DEFAULT_CATEGORIES.map(({ slug }) => slug);

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
