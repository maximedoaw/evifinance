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
  { name: "AxeCapital TV", slug: "axecapital-tv" },
] as const;

export const categorySlugs = DEFAULT_CATEGORIES.map(({ slug }) => slug);

export const categoryThemes = {
  economy: {
    badge: "bg-category-economy-bg text-category-economy-text",
    divider: "bg-category-economy/30",
    marker: "bg-category-economy",
    surface: "bg-category-economy-bg/60",
  },
  agriculture: {
    badge: "bg-category-agriculture-bg text-category-agriculture-text",
    divider: "bg-category-agriculture/30",
    marker: "bg-category-agriculture",
    surface: "bg-category-agriculture-bg/60",
  },
  technology: {
    badge: "bg-category-technology-bg text-category-technology-text",
    divider: "bg-category-technology/30",
    marker: "bg-category-technology",
    surface: "bg-category-technology-bg/60",
  },
  politics: {
    badge: "bg-category-politics-bg text-category-politics-text",
    divider: "bg-category-politics/30",
    marker: "bg-category-politics",
    surface: "bg-category-politics-bg/60",
  },
  business: {
    badge: "bg-category-business-bg text-category-business-text",
    divider: "bg-category-business/30",
    marker: "bg-category-business",
    surface: "bg-category-business-bg/60",
  },
  finance: {
    badge: "bg-category-finance-bg text-category-finance-text",
    divider: "bg-category-finance/30",
    marker: "bg-category-finance",
    surface: "bg-category-finance-bg/60",
  },
} as const;

export type CategoryTheme = keyof typeof categoryThemes;

export function getCategoryTheme(category: string): CategoryTheme {
  const normalized = category
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (/(banque|bourse|assurance|finance)/.test(normalized)) return "finance";
  if (/(politique|institution|gouvernement)/.test(normalized)) return "politics";
  if (/(telecom|technolog|innovation)/.test(normalized)) return "technology";
  if (/(agro|agricultur|mine|energie)/.test(normalized)) return "agriculture";
  if (/(business|entreprise)/.test(normalized)) return "business";
  return "economy";
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
