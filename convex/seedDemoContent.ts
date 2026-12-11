import { internalMutation } from "./_generated/server";
import { v } from "convex/values";

const demoArticles = [
  {
    categorySlug: "business",
    stories: [
      [
        "Une coopérative teste un fonds commun pour les petites entreprises",
        "Scénario fictif autour d’un mécanisme collectif de financement des PME.",
        "Dans cette simulation, plusieurs petites entreprises mettent en commun une réserve destinée à financer leurs besoins de trésorerie.",
      ],
      [
        "Un atelier régional imagine une filière locale de transformation",
        "Exemple fictif d’une entreprise qui étudie la transformation locale de matières premières.",
        "Le cas hypothétique examine les étapes nécessaires pour transformer une ressource locale en produits à plus forte valeur ajoutée.",
      ],
      [
        "Une jeune pousse prépare une plateforme de commerce entre villes",
        "Maquette fictive sur les outils numériques au service des échanges régionaux.",
        "Une start-up imaginaire conçoit un service qui mettrait en relation producteurs, transporteurs et commerçants de plusieurs villes.",
      ],
      [
        "Un groupement de PME étudie des achats mutualisés",
        "Contenu fictif sur les économies possibles grâce aux achats groupés.",
        "Cette étude de cas inventée décrit comment des entreprises pourraient regrouper leurs commandes pour mieux négocier leurs coûts.",
      ],
      [
        "Une entreprise familiale prépare sa transmission à la relève",
        "Scénario fictif consacré à la gouvernance des entreprises familiales.",
        "Le récit met en scène une société familiale qui formalise progressivement ses règles de gouvernance et son plan de succession.",
      ],
      [
        "Des entrepreneurs imaginent un label pour les produits fabriqués localement",
        "Exemple fictif d’une initiative de valorisation des productions locales.",
        "Dans ce scénario, des fabricants définissent ensemble des critères de qualité et une identité commune pour leurs produits.",
      ],
      [
        "Une PME simule l’ouverture d’un second atelier",
        "Analyse fictive des choix d’investissement d’une petite entreprise.",
        "L’entreprise imaginaire compare plusieurs options d’expansion sans engager de dépenses ni annoncer de projet réel.",
      ],
      [
        "Un incubateur fictif accompagne des projets d’économie circulaire",
        "Dossier de démonstration sur l’accompagnement d’entreprises à impact.",
        "Le programme inventé aide des équipes à tester des idées de réemploi, de réparation et de réduction des déchets.",
      ],
      [
        "Une marque régionale travaille son accès aux marchés voisins",
        "Cas fictif sur la préparation commerciale d’une marque africaine.",
        "La marque imaginaire étudie les préférences des consommateurs et les contraintes de distribution avant toute expansion.",
      ],
      [
        "Un réseau d’entreprises construit un tableau de bord partagé",
        "Exemple fictif d’outils de pilotage pour un réseau de petites structures.",
        "Le tableau de bord hypothétique rassemble des indicateurs de gestion que chaque entreprise pourrait suivre à son rythme.",
      ],
    ],
  },
  {
    categorySlug: "banque-bourses-assurances",
    stories: [
      [
        "Une banque fictive simplifie l’ouverture de comptes professionnels",
        "Simulation sur un parcours bancaire plus accessible aux petites entreprises.",
        "Le prototype imaginaire réduit les étapes administratives et explique clairement les pièces nécessaires aux entrepreneurs.",
      ],
      [
        "Une coopérative d’épargne conçoit un produit saisonnier",
        "Contenu fictif sur une épargne adaptée aux revenus irréguliers.",
        "Le produit hypothétique permettrait à ses membres de déposer davantage pendant les périodes d’activité et de retirer selon des règles connues.",
      ],
      [
        "Un assureur imagine une couverture agricole modulable",
        "Étude de démonstration sur la protection financière des exploitations.",
        "Le scénario inventé explore plusieurs garanties possibles face aux aléas, sans proposer de contrat réel ni de tarif.",
      ],
      [
        "Une place financière fictive teste un parcours d’éducation boursière",
        "Dossier fictif sur la pédagogie autour de l’investissement en actions.",
        "Un programme imaginaire présente les notions de risque, de diversification et d’horizon de placement à de nouveaux investisseurs.",
      ],
      [
        "Des commerçants explorent une assurance collective",
        "Exemple fictif de protection mutualisée pour les petits commerces.",
        "Le projet de démonstration étudie les garanties qu’un groupe de commerçants pourrait négocier ensemble.",
      ],
      [
        "Une application bancaire repense l’épargne des jeunes actifs",
        "Scénario fictif d’expérience mobile autour de l’épargne régulière.",
        "L’interface imaginaire propose des objectifs simples et des rappels configurables, sans déplacer de fonds réels.",
      ],
      [
        "Un fonds fictif explique les obligations aux épargnants",
        "Article pédagogique inventé sur le fonctionnement des titres de dette.",
        "Le cas de démonstration détaille la relation entre émetteur, échéance, coupon et risque de crédit.",
      ],
      [
        "Une mutuelle conçoit une couverture santé pour indépendants",
        "Simulation d’une offre collective adaptée aux travailleurs indépendants.",
        "La formule hypothétique compare plusieurs niveaux de garanties, sans valeur contractuelle ni prix réel.",
      ],
      [
        "Un service de paiement imagine des outils anti-fraude",
        "Contenu fictif autour de la prévention des opérations frauduleuses.",
        "Le prototype décrit des alertes et des contrôles que les utilisateurs pourraient personnaliser pour sécuriser leurs opérations.",
      ],
      [
        "Un club d’investisseurs fictif apprend à lire un rapport financier",
        "Exercice de démonstration pour mieux comprendre les états financiers.",
        "Les membres du club imaginaire s’entraînent à distinguer chiffre d’affaires, marge, dette et trésorerie.",
      ],
    ],
  },
  {
    categorySlug: "politiques-publiques",
    stories: [
      [
        "Une commune fictive prépare un budget participatif",
        "Simulation d’une démarche locale de consultation sur les investissements.",
        "Les habitants d’une ville imaginaire proposent des projets puis les classent selon des critères publiés à l’avance.",
      ],
      [
        "Un portail public expérimental rassemble les appels d’offres",
        "Contenu fictif sur la simplification de l’accès aux marchés publics.",
        "La maquette de démonstration regroupe les avis, les échéances et les documents utiles dans un espace unique.",
      ],
      [
        "Une agence imagine un accompagnement pour les petites entreprises",
        "Scénario fictif sur les services publics de soutien aux entrepreneurs.",
        "Le parcours inventé oriente les porteurs de projet vers des informations administratives et des interlocuteurs adaptés.",
      ],
      [
        "Des chercheurs fictifs évaluent un programme de formation",
        "Exemple de démonstration sur l’évaluation d’une politique d’emploi.",
        "L’étude hypothétique compare les objectifs annoncés, les publics visés et les méthodes d’évaluation possibles.",
      ],
      [
        "Une ville teste un calendrier transparent de ses travaux",
        "Simulation d’un outil public pour mieux suivre les chantiers urbains.",
        "Le tableau fictif présente les étapes, les responsables et les dates prévisionnelles des projets municipaux.",
      ],
      [
        "Un service public repense l’accueil des entrepreneurs",
        "Article fictif consacré à la simplification des démarches administratives.",
        "Le scénario décrit un guichet qui regrouperait les formalités courantes et suivrait les demandes de bout en bout.",
      ],
      [
        "Un observatoire imaginaire publie des données budgétaires lisibles",
        "Maquette fictive autour de la transparence et des données ouvertes.",
        "L’observatoire de démonstration transforme des tableaux budgétaires en repères compréhensibles pour le grand public.",
      ],
      [
        "Une politique de transport local fait l’objet d’une consultation fictive",
        "Exercice de démonstration sur la concertation autour de la mobilité.",
        "Les propositions imaginaires portent sur les horaires, les correspondances et l’accès des quartiers périphériques.",
      ],
      [
        "Un programme fictif accompagne la rénovation des marchés",
        "Scénario sur les investissements publics dans les espaces commerciaux.",
        "La collectivité inventée examine l’entretien, l’accès à l’eau, la gestion des déchets et la sécurité des marchés.",
      ],
      [
        "Un tableau de bord simule le suivi de projets publics",
        "Dossier fictif sur le pilotage et le suivi de l’action publique.",
        "L’outil hypothétique montre comment publier l’avancement, les dépenses prévues et les prochaines étapes d’un projet.",
      ],
    ],
  },
  {
    categorySlug: "transports-et-logistique",
    stories: [
      [
        "Des transporteurs fictifs mutualisent leurs trajets de retour",
        "Simulation de logistique collaborative pour limiter les trajets à vide.",
        "Le groupement imaginaire partage ses disponibilités afin de rapprocher les cargaisons des véhicules disponibles.",
      ],
      [
        "Un entrepôt régional teste un suivi numérique des stocks",
        "Contenu fictif sur la visibilité des marchandises dans une chaîne logistique.",
        "Le système de démonstration enregistre les entrées, les sorties et les mouvements de stock en temps quasi réel.",
      ],
      [
        "Une coopérative agricole imagine un calendrier de collecte commun",
        "Scénario fictif sur l’organisation de la collecte de productions agricoles.",
        "Les producteurs d’une zone imaginaire coordonnent leurs besoins de transport selon les périodes de récolte.",
      ],
      [
        "Une ville fictive repense les correspondances de bus",
        "Étude de démonstration sur la mobilité et l’interconnexion des lignes.",
        "Le plan hypothétique cherche à réduire les ruptures de trajet et à rendre les horaires plus prévisibles.",
      ],
      [
        "Un port imaginaire améliore la circulation des documents",
        "Exemple fictif de dématérialisation des formalités logistiques.",
        "La plateforme de démonstration centralise les étapes documentaires entre opérateurs, clients et services de contrôle.",
      ],
      [
        "Des commerçants testent une livraison groupée en centre-ville",
        "Simulation d’un service partagé pour les livraisons du dernier kilomètre.",
        "Le projet fictif regroupe plusieurs commandes dans des tournées planifiées selon les zones de livraison.",
      ],
      [
        "Une société inventée suit l’entretien de sa flotte",
        "Maquette sur la maintenance préventive des véhicules de transport.",
        "Le tableau de bord hypothétique rappelle les contrôles et les opérations d’entretien à partir des données saisies.",
      ],
      [
        "Un corridor fictif adopte un tableau de suivi des délais",
        "Contenu de démonstration sur la coordination du transport régional.",
        "Les opérateurs imaginaires partagent des jalons de parcours pour mieux anticiper les retards et les points de congestion.",
      ],
      [
        "Un marché de gros réorganise ses horaires de livraison",
        "Scénario fictif sur l’accès des marchandises aux zones commerciales.",
        "La proposition hypothétique répartit les créneaux de livraison afin de limiter les encombrements aux heures de pointe.",
      ],
      [
        "Une start-up fictive compare plusieurs options de suivi colis",
        "Exercice de démonstration sur la traçabilité des envois.",
        "Le prototype confronte des méthodes simples de notification, de preuve de livraison et de gestion des incidents.",
      ],
    ],
  },
  {
    categorySlug: "mines-et-energies",
    stories: [
      [
        "Un village fictif étudie une mini-installation solaire partagée",
        "Simulation sur l’organisation collective d’un service énergétique local.",
        "Le cas hypothétique examine la gouvernance, l’entretien et les besoins prioritaires d’une installation partagée.",
      ],
      [
        "Une PME imagine récupérer la chaleur de son atelier",
        "Exemple fictif d’efficacité énergétique dans une activité industrielle.",
        "L’entreprise inventée repère les équipements qui pourraient réutiliser une partie de la chaleur produite.",
      ],
      [
        "Un laboratoire fictif compare des modèles de stockage d’énergie",
        "Dossier de démonstration sur la flexibilité des systèmes électriques.",
        "L’exercice présente les compromis entre durée de stockage, coûts d’exploitation et usages possibles.",
      ],
      [
        "Une coopérative minière dessine un plan de dialogue local",
        "Scénario inventé autour de la concertation dans un projet minier.",
        "Le plan hypothétique prévoit des rencontres régulières, des comptes rendus accessibles et un mécanisme de suivi des questions.",
      ],
      [
        "Un réseau électrique fictif teste des alertes de consommation",
        "Simulation pédagogique sur la gestion de la demande d’électricité.",
        "Les alertes de démonstration invitent les participants à décaler certains usages lorsque le réseau est sollicité.",
      ],
      [
        "Des techniciens imaginent une filière de recyclage des batteries",
        "Contenu fictif sur la seconde vie et le recyclage des équipements énergétiques.",
        "Le scénario décrit des étapes de collecte, de diagnostic et d’orientation vers des opérateurs spécialisés.",
      ],
      [
        "Une mine fictive cartographie ses besoins en eau",
        "Exercice de démonstration sur le suivi des ressources dans un site industriel.",
        "La cartographie hypothétique recense les usages, les circuits de réutilisation et les points de contrôle.",
      ],
      [
        "Une entreprise solaire propose un contrat de maintenance partagé",
        "Simulation d’un modèle de service pour les installations solaires.",
        "Le projet inventé mutualise les visites de maintenance pour des installations proches et de petite taille.",
      ],
      [
        "Un atelier fictif imagine fabriquer des équipements de réseau",
        "Scénario sur le développement de compétences industrielles locales.",
        "L’étude hypothétique identifie des composants, des qualifications et des exigences de qualité à examiner.",
      ],
      [
        "Un comité fictif formalise des indicateurs de suivi environnemental",
        "Maquette de suivi des impacts pour un projet d’énergie ou de ressources.",
        "Les indicateurs de démonstration couvrent les mesures, leur fréquence, leur validation et leur publication.",
      ],
    ],
  },
  {
    categorySlug: "telecoms",
    stories: [
      [
        "Un opérateur fictif imagine un forfait mobile pour les zones rurales",
        "Simulation sur l’adaptation des services télécoms aux usages locaux.",
        "Le scénario hypothétique compare des options de tarification et de distribution adaptées à des usages variés.",
      ],
      [
        "Une plateforme de paiement teste un parcours simplifié",
        "Contenu fictif sur l’ergonomie des services financiers mobiles.",
        "Le prototype inventé réduit les écrans et rend les étapes de confirmation plus faciles à comprendre.",
      ],
      [
        "Un réseau communautaire étudie une connexion partagée",
        "Exemple de démonstration sur l’accès collectif à Internet.",
        "Les habitants d’une localité imaginaire évaluent les règles de partage et l’entretien d’un point de connexion commun.",
      ],
      [
        "Une entreprise fictive forme ses équipes à la cybersécurité",
        "Simulation d’un programme de sensibilisation aux risques numériques.",
        "Les ateliers de démonstration portent sur les mots de passe, les messages frauduleux et le signalement des incidents.",
      ],
      [
        "Un service numérique imagine un mode hors connexion",
        "Dossier fictif sur l’accessibilité des applications en connectivité limitée.",
        "Le prototype permettrait de consulter certaines informations enregistrées avant une période sans réseau.",
      ],
      [
        "Des développeurs fictifs créent un annuaire de services locaux",
        "Exercice de démonstration autour de l’information numérique de proximité.",
        "L’annuaire imaginaire rassemble des services vérifiés par leurs responsables et consultables sur téléphone.",
      ],
      [
        "Un opérateur teste des outils de mesure de la qualité réseau",
        "Contenu fictif sur l’expérience utilisateur et la couverture télécom.",
        "La maquette collecte des retours volontaires et présente des indicateurs compréhensibles par zone.",
      ],
      [
        "Une start-up inventée automatise la gestion des rendez-vous",
        "Simulation d’un service de réservation par messagerie mobile.",
        "Le service hypothétique aide les petites structures à confirmer, déplacer et rappeler les rendez-vous.",
      ],
      [
        "Une école fictive lance un atelier de compétences numériques",
        "Scénario de démonstration sur la formation aux usages numériques.",
        "Le programme imaginaire aborde les outils bureautiques, la recherche d’information et la protection des comptes.",
      ],
      [
        "Un studio numérique imagine des contenus éducatifs mobiles",
        "Exemple fictif de création de ressources courtes pour téléphone.",
        "Les modules de démonstration privilégient des formats accessibles et des exercices adaptés à une lecture mobile.",
      ],
    ],
  },
] as const;

const demoMagazines = [
  {
    type: "special",
    title: "Panorama des économies africaines",
    summary: "Maquette fictive consacrée aux grandes tendances économiques du continent.",
  },
  {
    type: "biweekly",
    title: "Entreprendre en Afrique centrale",
    summary: "Numéro de démonstration sur les parcours et outils des entrepreneurs.",
  },
  {
    type: "special",
    title: "Banques, finance et inclusion",
    summary: "Dossier fictif sur les services financiers et l’accès au financement.",
  },
  {
    type: "biweekly",
    title: "Énergies et transitions",
    summary: "Maquette éditoriale autour des scénarios énergétiques de demain.",
  },
  {
    type: "special",
    title: "Mines, ressources et territoires",
    summary: "Numéro fictif sur la gouvernance et la transformation des ressources.",
  },
  {
    type: "biweekly",
    title: "Transports et nouvelles routes",
    summary: "Dossier de démonstration sur la logistique et les échanges régionaux.",
  },
  {
    type: "special",
    title: "Assurance et gestion des risques",
    summary: "Maquette fictive présentant des enjeux de protection des ménages et des entreprises.",
  },
  {
    type: "biweekly",
    title: "Télécoms et économie numérique",
    summary: "Numéro de démonstration consacré aux usages et services numériques.",
  },
  {
    type: "special",
    title: "Politiques publiques en pratique",
    summary: "Dossier fictif sur les budgets, les services publics et l’évaluation.",
  },
  {
    type: "biweekly",
    title: "PME, marchés et innovation",
    summary: "Maquette éditoriale sur les stratégies de croissance des petites entreprises.",
  },
] as const;

const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const seed = internalMutation({
  args: {},
  returns: v.object({
    articlesCreated: v.number(),
    articlesSkipped: v.number(),
    magazinesCreated: v.number(),
    magazinesSkipped: v.number(),
  }),
  handler: async (ctx) => {
    const now = Date.now();
    let articlesCreated = 0;
    let articlesSkipped = 0;
    let articleIndex = 0;
    for (const group of demoArticles) {
      const category = await ctx.db
        .query("categories")
        .withIndex("by_slug", (q) => q.eq("slug", group.categorySlug))
        .unique();
      if (!category || category.status !== "published") {
        throw new Error(`Missing published category: ${group.categorySlug}`);
      }

      for (const [index, [title, excerpt, angle]] of group.stories.entries()) {
        const fullTitle = `Fiction — ${title}`;
        const slug = slugify(fullTitle);
        const existing = await ctx.db
          .query("articles")
          .withIndex("by_slug", (q) => q.eq("slug", slug))
          .unique();
        if (existing) {
          articlesSkipped += 1;
          continue;
        }

        const fictionalExcerpt = `CONTENU FICTIF — ${excerpt}`;
        const content = [
          "Note de démonstration : cet article est entièrement fictif et ne décrit aucun événement réel.",
          angle,
          "Cette hypothèse permet d’illustrer les questions économiques et les choix de gestion qui pourraient se poser dans un tel contexte. Les éléments présentés ne correspondent à aucune entreprise, décision ni donnée réelle.",
          "Ce contenu sert uniquement à tester l’affichage éditorial Axe Capital. Il ne constitue ni une information d’actualité, ni une prévision, ni un conseil en investissement.",
        ].join("\n\n");
        const publishedAt = now - articleIndex * 60 * 60 * 1000;

        await ctx.db.insert("articles", {
          title: fullTitle,
          searchText: `${fullTitle} ${fictionalExcerpt} ${angle}`,
          slug,
          excerpt: fictionalExcerpt,
          content,
          categoryId: category._id,
          authorId: "Axe Capital-demo",
          status: "published",
          isPremium: index % 2 === 1,
          isFeatured: false,
          isPinned: false,
          publishedAt,
          readingTime: 2,
          views: 0,
          createdAt: now,
          updatedAt: now,
        });
        articlesCreated += 1;
        articleIndex += 1;
      }
    }

    let magazinesCreated = 0;
    let magazinesSkipped = 0;
    for (const [index, magazine] of demoMagazines.entries()) {
      const slug = slugify(magazine.title);
      const existing = await ctx.db
        .query("magazines")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique();
      if (existing) {
        magazinesSkipped += 1;
        continue;
      }

      await ctx.db.insert("magazines", {
        type: magazine.type,
        issueNumber: `DEMO-${String(index + 1).padStart(2, "0")}`,
        title: magazine.title,
        slug,
        issueDate: Date.UTC(2026, 11 - index, 1),
        summary: `MAQUETTE FICTIVE — ${magazine.summary} Aucun PDF réel n’est disponible.`,
        status: "published",
        createdAt: now,
      });
      magazinesCreated += 1;
    }

    return {
      articlesCreated,
      articlesSkipped,
      magazinesCreated,
      magazinesSkipped,
    };
  },
});
