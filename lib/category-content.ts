type CategoryStory = {
  category: string;
  date: string;
  excerpt: string;
  href: string;
  isPremium?: boolean;
  title: string;
  visual: "business" | "finance" | "government" | "technology" | "energy" | "ranking";
};

export type CategoryContent = {
  title: string;
  lead: CategoryStory;
  articles: CategoryStory[];
};

export const categoryContent: Record<string, CategoryContent> = {
  "business-et-entreprises": {
    title: "Business et entreprises",
    lead: {
      category: "Business et entreprises",
      date: "Il y a 13 heures",
      excerpt:
        "La progression de sa fortune s’accélère après l’introduction en Bourse de sa raffinerie, l’une des plus importantes du continent.",
      href: "/la-fortune-daliko-dangote-bondit-de-75-a-683-milliards-usd-apres-lintroduction-en-bourse-de-sa-raffinerie",
      isPremium: true,
      title:
        "La fortune d’Aliko Dangote bondit de 75 % à 68,3 milliards USD après l’introduction en Bourse de sa raffinerie",
      visual: "business",
    },
    articles: [
      {
        category: "Agro-industrie",
        date: "Il y a 13 heures",
        excerpt:
          "L’opération, dont le financement bénéficie d’un prêt syndiqué de 46,7 milliards de FCFA, pourrait se prolonger jusqu’en 2027.",
        href: "/tiger-brands-chococam",
        isPremium: true,
        title:
          "Cameroun : Tiger Brands sollicite Yaoundé et Pretoria pour débloquer la vente de Chococam",
        visual: "business",
      },
      {
        category: "Business et entreprises",
        date: "Il y a 14 heures",
        excerpt:
          "Le groupe veut accélérer sa croissance et renforcer sa présence auprès des familles africaines.",
        href: "/canal-plus-afrique",
        title:
          "Canal+ ambitionne d’abonner un ménage africain sur deux à ses chaînes",
        visual: "finance",
      },
      {
        category: "Mines et énergie",
        date: "Il y a 1 jour",
        excerpt:
          "Le marché salue les perspectives de croissance du groupe minier français.",
        href: "/eramet-actionnariat",
        title:
          "L’État français devient le premier actionnaire du groupe minier Eramet",
        visual: "energy",
      },
    ],
  },
  "banques-et-finance": {
    title: "Banques et finance",
    lead: {
      category: "Banques et finance",
      date: "Il y a 9 heures",
      excerpt:
        "Le juge a estimé que ce compte utilisé pour financer les activités diplomatiques du Cameroun en France bénéficiait de l’immunité d’exécution.",
      href: "/affaire-garoube-justice-francaise",
      isPremium: true,
      title:
        "Affaire Garoubé : la justice française ordonne la levée de deux saisies sur un compte bancaire de l’État camerounais",
      visual: "government",
    },
    articles: [
      {
        category: "Mobile money",
        date: "Il y a 14 heures",
        excerpt:
          "Cinq ans après son instauration, la taxe sur les transferts d’argent devrait disparaître.",
        href: "/mobile-money-tchad",
        title:
          "Mobile Money : le Tchad veut supprimer la taxe de 0,2 % sur les transferts d’argent",
        visual: "finance",
      },
      {
        category: "Bourse",
        date: "Il y a 1 jour",
        excerpt:
          "Pour ses premiers pas à la Bourse des valeurs mobilières de l’Afrique centrale, le titre a progressé.",
        href: "/renaprov-bvmac",
        title:
          "Cameroun : l’action Renaprov s’apprécie de 2,38 % lors de sa première cotation à la BVMAC",
        visual: "business",
      },
      {
        category: "Microfinance",
        date: "Il y a 1 jour",
        excerpt:
          "La Commission bancaire sanctionne des manquements aux règles prudentielles et de gouvernance.",
        href: "/cobac-amende-banque",
        title: "La COBAC inflige une amende de 195 millions FCFA à une banque",
        visual: "finance",
      },
    ],
  },
  "politiques-publiques": {
    title: "Politiques publiques",
    lead: {
      category: "Politiques publiques",
      date: "Il y a 9 heures",
      excerpt:
        "N’Djamena prévoit de porter de 50 à 100 FCFA la taxe spécifique par paquet de cigarettes.",
      href: "/taxation-cigarettes-tchad-2027",
      isPremium: true,
      title:
        "Fiscalité : le Tchad va doubler la taxation par paquet de cigarettes en 2027",
      visual: "government",
    },
    articles: [
      {
        category: "Innovation",
        date: "Il y a 14 heures",
        excerpt:
          "Le Tchad veut réduire dès 2027 le coût des équipements et services liés au numérique.",
        href: "/tchad-investisseurs-ia",
        title:
          "Le Tchad veut attirer les investisseurs dans l’IA à coups d’exonérations fiscales",
        visual: "technology",
      },
      {
        category: "Télécommunications",
        date: "Il y a 14 heures",
        excerpt:
          "Le gouvernement envisage de revoir les droits d’accises appliqués aux opérateurs télécoms.",
        href: "/taxes-telecoms-cameroun",
        title:
          "Cameroun : l’État veut porter de 2 % à 5 % les droits d’accises des opérateurs télécoms",
        visual: "energy",
      },
      {
        category: "Fiscalité",
        date: "Il y a 1 jour",
        excerpt:
          "Les paiements importants en espèces seront bientôt soumis à une nouvelle taxe.",
        href: "/taxe-paiements-especes",
        title:
          "Cameroun : les paiements en espèces à partir de 100 000 FCFA bientôt taxés",
        visual: "finance",
      },
    ],
  },
  "nos-classements": {
    title: "Nos classements",
    lead: {
      category: "Nos classements",
      date: "Il y a 11 mois",
      excerpt:
        "Rentabilité, taille du bilan, crédits, dépôts et maillage territorial : cinq indicateurs pour mesurer la performance des banques.",
      href: "/classement-banques-camerounaises-2024",
      title: "Classement 2024 des banques camerounaises",
      visual: "ranking",
    },
    articles: [
      {
        category: "Banques",
        date: "Il y a 1 an",
        excerpt:
          "Notre classement repose sur une méthodologie quantitative attribuant une note à chaque établissement.",
        href: "/classement-banques-camerounaises-2023",
        title: "Classement 2023 des banques camerounaises",
        visual: "finance",
      },
      {
        category: "Gestion d’actifs",
        date: "Il y a 1 an",
        excerpt:
          "Une édition hors-série consacrée aux acteurs du secteur dans la zone CEMAC.",
        href: "/classement-gestionnaires-actifs-cemac",
        title: "Classements 2024 des gestionnaires d’actifs en zone CEMAC",
        visual: "ranking",
      },
      {
        category: "Entreprises",
        date: "Il y a 2 ans",
        excerpt: "Les principaux acteurs économiques de la sous-région passés au crible.",
        href: "/palmares-entreprises-cemac",
        title: "Les grandes entreprises qui façonnent l’Afrique centrale",
        visual: "business",
      },
    ],
  },
  "mine-et-energie": {
    title: "Mine et énergie",
    lead: {
      category: "Mines et énergie",
      date: "Il y a 1 jour",
      excerpt:
        "Le groupe minier français renforce sa position sur les marchés stratégiques.",
      href: "/eramet-actionnariat",
      isPremium: true,
      title: "L’État français devient le premier actionnaire du groupe Eramet",
      visual: "energy",
    },
    articles: [
      {
        category: "Énergie",
        date: "Il y a 2 jours",
        excerpt:
          "Les investissements dans les infrastructures énergétiques régionales se poursuivent.",
        href: "/investissements-energie-afrique-centrale",
        title: "Les investissements énergétiques progressent en Afrique centrale",
        visual: "energy",
      },
      {
        category: "Mines",
        date: "Il y a 3 jours",
        excerpt:
          "De nouvelles autorisations ouvrent des perspectives d’exploration dans la sous-région.",
        href: "/autorisations-prospection-miniere-congo",
        title: "Le Congo accorde dix autorisations de prospection minière",
        visual: "business",
      },
      {
        category: "Hydrocarbures",
        date: "Il y a 4 jours",
        excerpt:
          "Le secteur attire de nouveaux investisseurs et accélère ses projets de développement.",
        href: "/hydrocarbures-afrique-centrale",
        title: "Les acteurs pétroliers renforcent leur présence régionale",
        visual: "finance",
      },
    ],
  },
  conjoncture: {
    title: "Conjoncture",
    lead: {
      category: "Conjoncture",
      date: "Il y a 1 jour",
      excerpt:
        "Les indicateurs récents confirment l’évolution des échanges et de l’activité dans la région.",
      href: "/conjoncture-afrique-centrale",
      isPremium: true,
      title: "Les économies d’Afrique centrale entre croissance et ajustements",
      visual: "ranking",
    },
    articles: [
      {
        category: "Commerce",
        date: "Il y a 2 jours",
        excerpt:
          "Les autorités cherchent à consolider les échanges et la production régionale.",
        href: "/echanges-commerciaux-afrique-centrale",
        title: "Les échanges commerciaux régionaux poursuivent leur progression",
        visual: "business",
      },
      {
        category: "Marchés",
        date: "Il y a 3 jours",
        excerpt:
          "Les marchés financiers restent attentifs aux nouvelles perspectives économiques.",
        href: "/marches-financiers-afrique-centrale",
        title: "Les marchés financiers d’Afrique centrale en mouvement",
        visual: "finance",
      },
      {
        category: "Économie",
        date: "Il y a 4 jours",
        excerpt:
          "Les entreprises adaptent leurs stratégies à un environnement en évolution.",
        href: "/entreprises-perspectives-economiques",
        title: "Les entreprises ajustent leurs perspectives pour l’année",
        visual: "technology",
      },
    ],
  },
  opinions: {
    title: "Opinions",
    lead: {
      category: "Opinions",
      date: "Il y a 1 jour",
      excerpt:
        "Regards et analyses de spécialistes sur les transformations économiques du continent.",
      href: "/opinion-transformation-economique",
      isPremium: true,
      title: "Afrique centrale : les leviers d’une transformation économique durable",
      visual: "government",
    },
    articles: [
      {
        category: "Analyse",
        date: "Il y a 2 jours",
        excerpt:
          "Une meilleure mobilisation des ressources locales soutiendrait les investissements.",
        href: "/mobilisation-ressources-locales",
        title: "Mobiliser les ressources locales pour financer le développement",
        visual: "finance",
      },
      {
        category: "Tribune",
        date: "Il y a 3 jours",
        excerpt:
          "La compétitivité des entreprises passe aussi par la montée en compétences.",
        href: "/competitivite-entreprises-africaines",
        title: "Compétitivité : investir dans les compétences et l’innovation",
        visual: "technology",
      },
      {
        category: "Décryptage",
        date: "Il y a 4 jours",
        excerpt:
          "Les intégrations économiques régionales recèlent un potentiel encore sous-exploité.",
        href: "/integration-economique-regionale",
        title: "L’intégration régionale, un accélérateur de croissance",
        visual: "business",
      },
    ],
  },
};

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const categorySlugs = Object.keys(categoryContent);
