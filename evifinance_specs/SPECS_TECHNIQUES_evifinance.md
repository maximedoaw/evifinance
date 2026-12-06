# Spécifications techniques : EviFinance

Stack : **Next.js (App Router) · TypeScript · Tailwind CSS · Convex · Better Auth**
Durée : 10 jours ouvrés · Budget socle : 200 000 FCFA HT

> **Changement par rapport au PDF :** l'authentification et les rôles passent de *Convex Auth* à **Better Auth** (via le composant communautaire `@convex-dev/better-auth`). Mettre à jour les sections 5, 8 et 9 du cahier des charges.
> Les API de Better Auth et du composant Convex évoluent vite : vérifier la doc officielle avant chaque étape qui les touche.

---

## Décisions d'architecture

| Sujet | Décision |
|---|---|
| Identité et sessions | Better Auth (e-mail + mot de passe, lien magique), données stockées dans le composant Convex |
| Rôles | Clé de rôle sur l'utilisateur Better Auth (`user.role`), **permissions détaillées dans la table Convex `roles`** (source de vérité unique, rôles personnalisables depuis le back-office) |
| Contrôle d'accès | Vérifié **dans chaque query/mutation/action Convex** via `requirePermission()`. Le middleware Next.js et l'UI ne servent qu'à l'ergonomie |
| Contenu premium | Texte complet renvoyé par Convex uniquement si abonnement actif |
| Paiement | pawaPay (deposit), appelé uniquement depuis des actions Convex, rappel via HTTP action |
| Éditeur | Tiptap, contenu stocké en JSON |
| UI back-office | shadcn/ui + Tailwind |

### Permissions (clés)

```
article:create  article:edit_own  article:edit_any  article:publish  article:delete
home:manage     category:manage   media:upload
catalog:manage  (magazines + formules)
billing:read    billing:manage
newsletter:read contact:read
user:manage     role:manage       settings:manage
```

### Rôles par défaut

| Rôle | Permissions |
|---|---|
| `super_admin` | toutes |
| `admin` | toutes sauf `role:manage` et `settings:manage` |
| `editor_in_chief` | article:*, home:manage, category:manage, media:upload, newsletter:read, contact:read |
| `editor` | article:create, edit_own, edit_any, publish, home:manage, media:upload |
| `journalist` | article:create, article:edit_own, media:upload |
| `contributor` | article:create, article:edit_own, media:upload (articles soumis en relecture uniquement) |

Les lecteurs n'ont pas de rôle back-office : leur droit de lecture premium vient de la table `subscriptions`.

---

## Référence visuelle : captures 1 à 8

Captures de la page d'accueil de la référence (dossier `ref/`). La capture 7 est identique à la 6.

| N° | Fichier | Contenu |
|---|---|---|
| 1 | `ref/1-entete-heros.jpg` | Fil d'actualité, en-tête, barre de rubriques, héros |
| 2 | `ref/2-magazine.jpg` | Bloc Magazine |
| 3 | `ref/3-articles-recents-business.jpg` | Articles récents, section Business et entreprises, kiosque |
| 4 | `ref/4-banques-finance.jpg` | Section Banques et finance, « Les plus lus » |
| 5 | `ref/5-politiques-publiques.jpg` | Section Politiques publiques, réseaux sociaux, newsletter |
| 6 | `ref/6-nos-classements.jpg` | Section Nos classements, carte newsletter |
| 8 | `ref/8-pied-de-page.jpg` | Pied de page, bouton retour en haut |

### Tokens (à confirmer par inspection DevTools au jour 1)

- Police : géométrique type **Poppins** (`next/font/google`), titres en gras, titres de section en majuscules extra-gras.
- Nouvelle charte EviFinance : bleu nuit `#102A43` dominant, ocre `#8B6412` et jaune doux `#D8B85A` en accents, rouge éditorial `#A53E43` réservé aux alertes, bleu secondaire `#557B96`, texte anthracite et dates grises.
- Dates : « Il y a 13 heures », initiales en capitales (`capitalize`).
- Conteneur : environ 1775 px utiles sur écran 1920 px (marges ≈ 63 px) ; colonne latérale droite ≈ 420 px.
- Cartes : coins arrondis, ombre légère, séparateurs verticaux fins.

### Blocs, de haut en bas (capture 1 à 8)

1. **Fil d'actualité** (cap. 1) : pastille rouge éditorial « BREAKING NEWS », ticker horizontal (rubrique en gras + titre, séparateurs verticaux, fondu à gauche), bouton jaune doux « FINANCE WEEK 2026 » à droite. Masqué au défilement.
2. **En-tête** (cap. 1) : logo ; ACCUEIL (barre ocre au-dessus quand actif) ; GESTION FINANCIÈRE (sous-menu IMMO, Énergie, Consommation) ; à droite pastilles grises PAYS et MAGAZINE (icônes), bouton bleu nuit JE M'ABONNE, bouton bleu secondaire JE ME CONNECTE (icône utilisateur), icône recherche ocre.
3. **Barre de rubriques** (cap. 1) : liens horizontaux défilants avec flèche ; « À la une » en ocre ; masquée au défilement.
4. **En-tête compact fixe** (cap. 2 à 7) : logo + navigation + boutons, sans fil ni barre de rubriques, avec **barre de progression ocre** sous l'en-tête qui s'allonge avec le défilement.
5. **Héros** (cap. 1) : grand article à gauche (≈ 60 %) en image plein cadre, dégradé sombre, pastille blanche PREMIUM, rubrique en bandeau ocre, titre blanc, auteur + heure ; à droite liste verticale défilante (3 visibles) : vignette, pastille de rubrique, titre gras, icône horloge + heure ; flèche haut et points verticaux de navigation ; badge « E » sur les vignettes premium.
6. **Bloc Magazine** (cap. 2) : pastille « MAGAZINE », couverture avec ombre et bandeau « Numéro double » éventuel, encadré gris clair (distribution par pays en 3 colonnes, ligne ocre « Version papier en kiosque à partir du… », contact commercial), puis « EviFinance Magazine international est disponible » + lien « cliquez ici ».
7. **ARTICLES RÉCENTS** (cap. 3) : titre ocre, filet, 4 titres de texte séparés par des filets verticaux.
8. **Sections par rubrique** (cap. 3 à 6) : titre ocre en majuscules ; à gauche grande carte (image, pastille PREMIUM éventuelle, titre, chapô, heure) ; filet vertical ; à droite 3 cartes horizontales ombrées (image à gauche, titre, extrait tronqué, heure). Rubriques vues : Business et entreprises, Banques et finance, Politiques publiques, Nos classements.
9. **Colonne latérale** (cap. 3 à 6), dans l'ordre : carte « ACTUELLEMENT EN KIOSQUE » (bandeau ocre + couverture) ; « Les plus lus » 1 à 10 (chiffres bleu secondaire, titre gras tronqué, date) ; carte réseaux (4 icônes rondes : Facebook, X, LinkedIn, Instagram) ; carte newsletter (enveloppe, « Newsletter EviFinance », champ e-mail, bouton « S'inscrire », « Analyses exclusives • Décisions économiques • Afrique centrale »).
10. **Pied de page** (cap. 8) : fond gris foncé ; colonne 1 logo blanc + 4 icônes rondes blanches + bouton JE M'ABONNE ; 6 colonnes (ACCUEIL, MARCHÉ, GESTION FINANCIÈRE, ABONNEMENTS, SERVICES, LA RÉDACTION, liens listés à l'étape 6) ; carte blanche arrondie avec champ e-mail et bouton « S'inscrire à la newsletter ».
11. **Bouton retour en haut** (cap. 1 à 8) : carré ocre arrondi, fixe en bas à droite.

> Écart avec la lecture textuelle : sur les captures du 3 décembre, la navigation n'affiche plus **Marché** ni **Dossiers** (Marché reste dans le pied de page). À confirmer avec le client.

---

## Arborescence cible (URL identiques à la référence)

```
/
├─ app/
│  ├─ (public)/
│  │  ├─ page.tsx                        # accueil
│  │  ├─ [slug]/page.tsx                 # article (URL à la racine)
│  │  ├─ categories/[slug]/page.tsx      # rubrique (?page=N)
│  │  ├─ tag/[slug]/  author/[slug]/     # tag, auteur (?page=N)
│  │  ├─ catalog/magazines/ (+ [id])     # magazines
│  │  ├─ folders/ (+ [slug])             # dossiers
│  │  ├─ offers/  why-subscribe/
│  │  ├─ market/  finance-management/    # Marché : « Bientôt disponible » dans le socle
│  │  ├─ member/board  subscription  purchases
│  │  ├─ about-us/  ceo-letter/  contact-us/
│  │  └─ legal/terms  privacy  cookies
│  ├─ (auth)/login  register  forgot-password
│  ├─ admin/                             # back-office protégé
│  └─ api/auth/[...all]/route.ts
├─ components/  (ui/, public/, admin/)
├─ convex/
│  ├─ convex.config.ts  auth.ts  auth.config.ts  http.ts  schema.ts
│  ├─ lib/permissions.ts
│  ├─ articles.ts categories.ts folders.ts magazines.ts media.ts home.ts
│  ├─ subscriptions.ts payments.ts pawapay.ts crons.ts contact.ts
│  └─ ...
├─ lib/  (auth-client.ts, auth-server.ts, permissions.ts)
└─ middleware.ts
```

> Pagination des listes : numérotée « 1 / N » avec `?page=N` (pas de « charger plus »), comme la référence.

---

## Étape 1 : Initialisation du projet (J1)

- [ ] `npx create-next-app@latest` (TypeScript, Tailwind, App Router, ESLint, alias `@/*`)
- [ ] `npm i convex` puis `npx convex dev` (création du projet Convex)
- [ ] Installer : `better-auth @convex-dev/better-auth zod date-fns lucide-react`
- [ ] Installer shadcn/ui : `npx shadcn@latest init`
- [ ] Activer `"strict": true` dans `tsconfig.json`, configurer ESLint + Prettier
- [ ] Créer le dépôt Git privé, deux environnements Convex (dev / prod), projet Vercel relié
- [ ] Fichier `.env.example` : `NEXT_PUBLIC_CONVEX_URL`, `NEXT_PUBLIC_SITE_URL`, `BETTER_AUTH_SECRET`, `SITE_URL`, `RESEND_API_KEY`, `PAWAPAY_API_TOKEN`, `PAWAPAY_BASE_URL`

**Terminé quand :** `npm run dev` + `npx convex dev` tournent et une page d'accueil vide s'affiche.

---

## Étape 2 : Design system Tailwind (J1)

- [ ] Relever les captures de référence (375 / 768 / 1440 px) et inspecter le site (DevTools) pour extraire polices, tailles, espacements, rayons et couleurs réels : le relevé textuel des pages ne les donne pas
- [x] Définir les tokens dans `globals.css` / config Tailwind :
  - `--brand: #102A43`, `--accent: #8B6412`, jaune doux `#D8B85A`, rouge éditorial `#A53E43`, anthracite pour le texte et gris pour les métadonnées
  - Police Poppins via `next/font/google`, échelle typographique, tokens de la section « Référence visuelle »
- [x] Composants de base : `Button`, `Badge` (rubrique, premium), `ArticleCard` (variantes À la une / grille / liste / compacte), `Container`, `SectionTitle`, `Skeleton`
- [x] Page `/styleguide` interne pour valider avec le client

**Terminé quand :** les composants rendent correctement sur 3 largeurs.

---

## Étape 3 : Schéma Convex (J2)

Créer `convex/schema.ts`. Les tables utilisateur / session / compte sont gérées par le composant Better Auth ; on ne les redéfinit pas.

- [ ] `profiles` (lié à l'id utilisateur Better Auth) : `userId`, `name`, `phone`, `avatarId`, `bio`, `socials`, `status`
- [ ] `roles` : `key`, `name`, `description`, `permissions: string[]`, `isSystem`
- [ ] `articles` : titre, slug, chapô, contenu JSON, `coverImageId`, légende, `categoryId`, `categoryIds[]`, `tagIds[]`, `folderIds[]`, `countryIds[]`, `authorId`, `status` (draft | review | scheduled | published | archived), `isPremium`, `isFeatured`, `isPinned`, `publishedAt`, `scheduledAt`, `readingTime`, `views`, `seo`
- [ ] `categories` (+ `parentId`, `order`, `color`, `showInMenu`, `showOnHome`), `tags`, `countries`
- [ ] `media`, `homeLayout`, `breakingNews`, `pages`, `settings`
- [ ] `magazines` : `type` (biweekly | special), numéro, titre, date, couverture, PDF, sommaire, prix
- [ ] `folders` : titre, slug, vignette, description, `articleIds[]` ordonnés, publié
- [ ] `contactPeople` (liste des responsables de la page Contact)
- [ ] `plans` (prix FCFA, `interval`: month | year, `durationDays`, avantages)
- [ ] `subscriptions` : `userId`, `planId`, `status` (active | grace | expired | canceled), `start`, `end`, `graceEnd`, `source`
- [ ] `payments` : `depositId` (UUID), `userId`, `planId`, `amount`, `currency`, `provider`, `phoneMasked`, `status`, `failureCode`, `raw`, dates
- [ ] `userSessions` (appareils) : `userId`, `sessionId`, `device`, `lastSeen`
- [ ] `newsletterSubscribers`, `contactMessages` (catégorie, e-mail, téléphone, numéro d'abonnement, sujet, message, traité)
- [ ] Seed des rubriques : À la une, Business et entreprises, Banques et finance, Politiques publiques, Nos classements, Mine et énergie, Conjoncture, Opinions, Personnalité EviFinance de l'année, Cameroun présidentielle, Agro-industrie, IMMO, Énergie, Consommation
- [ ] Index : `by_slug`, `by_status_publishedAt`, `by_category`, `by_author`, `by_depositId`, `by_user`, `by_status_end`, `search_title` (search index sur titre + chapô)

**Terminé quand :** `convex dev` pousse le schéma sans erreur.

---

## Étape 4 : Better Auth + Convex (J2)

- [ ] `convex/convex.config.ts` : enregistrer le composant Better Auth (`app.use(betterAuth)`)
- [ ] `convex/auth.config.ts` : fournisseur d'authentification du composant
- [ ] `convex/auth.ts` : créer l'instance Better Auth
  - `emailAndPassword` activé (vérification d'e-mail recommandée)
  - plugin **magic link** (envoi via Resend)
  - plugin **admin** (champ `role`, ban / suspension, liste des utilisateurs) avec `defaultRole` vide pour les lecteurs
  - plugin Convex du composant
  - limitation de sessions simultanées (voir étape 10)
- [ ] `convex/http.ts` : enregistrer les routes d'authentification
- [ ] `app/api/auth/[...all]/route.ts` : proxy vers Convex (helper fourni par le composant)
- [ ] `lib/auth-client.ts` : `createAuthClient` avec les plugins client correspondants
- [ ] `lib/auth-server.ts` : helpers serveur Next.js (récupérer la session / le token dans les Server Components et actions)
- [ ] Provider Convex côté client branché sur l'auth Better Auth
- [ ] Pages `/login`, `/register`, `/forgot-password` (formulaires Zod)
- [ ] Script de seed : créer le premier `super_admin` (variable d'environnement `SEED_ADMIN_EMAIL`)

**Terminé quand :** inscription, connexion, déconnexion, mot de passe oublié fonctionnent et `ctx.auth` est renseigné dans une query Convex.

---

## Étape 5 : Rôles et permissions (J2)

- [ ] `lib/permissions.ts` : constante `PERMISSIONS` partagée (liste ci-dessus) et type `Permission`
- [ ] `convex/lib/permissions.ts` :
  ```ts
  getViewer(ctx)                       // utilisateur Better Auth + profil + rôle
  requireUser(ctx)                     // lève si non connecté
  requirePermission(ctx, "article:publish")  // charge le rôle dans `roles`, lève si absent
  hasPermission(viewer, perm)          // pour filtrer les données renvoyées
  ```
- [ ] Seed des 6 rôles par défaut (`isSystem: true`, non supprimables)
- [ ] Mutation `setUserRole` : réservée à `user:manage`, impossible d'attribuer `super_admin` sans l'être, impossible de retirer le dernier `super_admin`
- [ ] CRUD des rôles personnalisés : réservé à `role:manage`, validation des clés de permission
- [ ] Hook React `useCan("article:publish")` pour masquer boutons et menus
- [ ] `middleware.ts` : rediriger `/admin/*` vers `/login` si aucune session (contrôle fin laissé à Convex)
- [ ] Layout `/admin` : charge le viewer, refuse l'accès si le rôle n'a aucune permission back-office

**Terminé quand :** un `journalist` obtient une erreur serveur en appelant `publishArticle`, même en forçant la requête.

---

## Étape 6 : Gabarit public (J3)

Reproduire les blocs 1 à 4, 9, 10 et 11 de la section « Référence visuelle » (captures 1, 2 à 7 et 8).

- [ ] Fil d'actualité : pastille « BREAKING NEWS », ticker (query `breakingNews`), bouton événement configurable (« FINANCE WEEK 2026 »)
- [ ] En-tête : logo, ACCUEIL, GESTION FINANCIÈRE (sous-menu IMMO / Énergie / Consommation), pastilles PAYS et MAGAZINE, JE M'ABONNE, **JE ME CONNECTE** (devient « Mon compte » une fois connecté), icône recherche
- [ ] Barre de rubriques défilante (rubriques `showInMenu`, depuis `categories`)
- [ ] En-tête compact fixe au défilement + **barre de progression ocre** (hook `useScrollProgress`)
- [ ] Menu mobile plein écran
- [ ] Pied de page : logo blanc, 4 icônes sociales, bouton « Je m'abonne », **6 colonnes** :
  - Accueil : rubriques (liste dynamique)
  - Marché : Cotation, Bourses, Fonds, Matières premières, Convertisseur
  - Gestion financière : IMMO, Énergie, Consommation
  - Abonnements : Mon compte, Mes abonnements, Newsletters, Articles achetés
  - Services : Conditions générales, Politique de confidentialité, Politique en matière de cookies, Contact & Suggestions
  - La rédaction : Qui sommes-nous ?, Nous rejoindre, Notre équipe, Lettre du DP
- [ ] Carte newsletter pleine largeur « Recevez notre briefing économique et financier tous les jours avant 10 heures » (champ + « S'inscrire à la newsletter »)
- [ ] Colonne latérale réutilisable : kiosque, plus lus, réseaux, carte newsletter
- [ ] Bouton retour en haut, mutation `subscribeNewsletter` (validation, anti-doublon, anti-spam), bandeau cookies, page 404

**Terminé quand :** la navigation et le pied de page sont identiques aux captures 1 et 8 sur 3 largeurs.

---

## Étape 7 : Pages de contenu (J3 et J4)

- [ ] **Accueil** (captures 1 à 7) : héros (grand article + liste verticale défilante), bloc Magazine, « ARTICLES RÉCENTS » (4 titres), une section par rubrique (grande carte + 3 cartes horizontales), colonne latérale. Query `home.get`, ISR. Dates relatives (« Il y a 2 jours »)
- [ ] **Article** : bouton « Installer l'application mobile », dates et heures de publication / modification, temps de lecture, auteur cliquable, image + légende, corps rendu depuis le JSON Tiptap, fil d'Ariane, tags, partage, encart newsletter, « Dans la même catégorie » (6 cartes avec chapô), « Articles similaires » (5 cartes), barre latérale
- [ ] **Rubrique** : H1, 2 articles en vedette pleine largeur, liste de 23 articles (vignette, titre, chapô, date), pagination `1 / N` (`?page=N`), barre latérale
- [ ] **Auteur** : nom en H1 (sans photo ni bio dans l'en-tête), même gabarit que la rubrique ; **Tag** et **Pays** : même gabarit
- [ ] **Magazines** : filtres Bihebdomadaires / Hors-séries, bloc de présentation, « Explorez nos autres magazines », page d'un numéro
- [ ] **Dossiers** : liste de cartes (vignette, étiquette « Dossier », titre, date relative, nombre d'articles), pagination, page d'un dossier
- [ ] **Offres** (cartes de formules, étiquette « le plus populaire », carte Entreprise) et **Pourquoi s'abonner ?** (4 avantages, « Et ce n'est pas tout ! », appel à l'action)
- [ ] **Recherche** plein texte (`withSearchIndex`) avec filtres rubrique et date
- [ ] Compteur de vues anti-doublon + tâche planifiée « Les plus lus » (7 jours glissants)
- [ ] `generateMetadata`, JSON-LD `NewsArticle` et `BreadcrumbList`
- [ ] Composants cartes : variantes vedette, liste, grille, compacte, avec pastille premium

**Terminé quand :** chaque page affiche des données Convex et correspond à la référence sur 3 largeurs.

---

## Étape 8 : Paywall et protection anti-copie (J5)

- [ ] Query `articles.getBySlug` : si `isPremium` et pas d'abonnement actif, renvoyer **seulement** chapô + premiers paragraphes (jamais le texte complet)
- [ ] Composant `Paywall` (fondu, formules, « Déjà abonné ? Se connecter »)
- [ ] Anti-copie sur le corps des articles : `user-select: none`, interception de `copy` (extrait + lien), blocage clic droit et raccourcis (Ctrl/Cmd + C, A, S, P, U), `@media print` masquant le corps, images non glissables
- [ ] Balise `isAccessibleForFree: false` dans le JSON-LD des articles payants
- [ ] Désactiver ces protections dans `/admin`

**Terminé quand :** en inspectant la réponse réseau d'un visiteur non abonné, le texte complet est absent.

---

## Étape 9 : Abonnements et paiement pawaPay (J6 et J7)

- [ ] Page `/offers` : formules lues dans `plans`
- [ ] Action Convex `payments.start` : vérifie la connexion, calcule le montant **côté serveur**, génère un UUID `depositId`, enregistre le paiement en `pending` **avant** l'appel, puis appelle pawaPay (`POST /v2/deposits`)
- [ ] Écran d'attente en temps réel (`useQuery` sur le paiement) avec bouton « Réessayer »
- [ ] HTTP action `/pawapay/callback` : ne jamais se fier au corps du rappel, **interroger pawaPay** (check deposit status) avant de marquer `completed`
- [ ] Mutation interne `activateSubscription` : crée ou prolonge (`fin = max(fin actuelle, maintenant) + durée`)
- [ ] Cron toutes les 15 min : réconcilier les paiements `pending` anciens (`NOT_FOUND` clair seulement → `failed`)
- [ ] Cron quotidien : rappels J-7 / J-3 / J0 (Resend), passage en `grace` puis `expired` (grâce 48 h)
- [ ] Page `/member/subscription` : formule, échéance, renouvellement, reçus
- [ ] Sandbox pawaPay en dev, bascule prod via variables d'environnement
- [ ] Vérifier avec pawaPay les opérateurs et le pays réellement activés sur le compte marchand

**Terminé quand :** un paiement de test sandbox active l'abonnement et débloque un article premium sans rechargement manuel.

---

## Étape 10 : Limitation des sessions (J5 à J7)

- [ ] À chaque connexion, enregistrer l'appareil dans `userSessions`
- [ ] Au-delà de N sessions (réglage `settings.maxSessions`, défaut 2), révoquer la plus ancienne via l'API Better Auth (`revokeSession`)
- [ ] Liste des appareils dans `/member` avec bouton « Déconnecter »

---

## Étape 11 : Back-office, articles et médias (J7)

- [ ] Layout admin (sidebar, en-tête, notifications) et tableau de bord
- [ ] Liste des articles : filtres statut / rubrique / auteur / premium, recherche
- [ ] Éditeur Tiptap : intertitres, gras, liens, citations, images, YouTube, encart « Lire aussi »
- [ ] Formulaire article : slug auto, champs SEO, aperçu, programmation (`scheduler.runAt` pour publier à l'heure)
- [ ] Circuit : brouillon → relecture → programmé → publié → archivé, transitions soumises aux permissions
- [ ] Un journaliste ne voit et ne modifie que ses articles (`article:edit_own`)
- [ ] Médiathèque : upload Convex Storage, redimensionnement WebP, alt obligatoire
- [ ] Après publication : revalidation ISR (`revalidatePath` via route sécurisée)

---

## Étape 12 : Back-office, autres modules (J8)

- [ ] Rubriques (arbre, glisser-déposer, suppression protégée), tags, pays, **dossiers** (articles ordonnés)
- [ ] Accueil : choix de l'À la une, épinglés, ordre des blocs ; menus
- [ ] Breaking news, magazines (PDF en stockage privé, URL signée)
- [ ] Formules, abonnés, transactions pawaPay, activation manuelle, export CSV
- [ ] Utilisateurs : invitation, suspension, changement de rôle ; éditeur de rôles personnalisés (cases à cocher de permissions)
- [ ] Newsletter (liste, export CSV), messages de contact, paramètres du site (dont clés et réglages anti-copie)

---

## Étape 13 : Pages restantes (J8)

- [ ] Kiosque magazine : liseuse en ligne sans téléchargement
- [ ] Qui sommes-nous ? (présentation, vision, valeurs, objectifs, stratégie, conclusion), Lettre du DP (photo, signature, P.S.), Notre équipe, Nous rejoindre, CGU, confidentialité, cookies : depuis la table `pages`
- [ ] Contact & Suggestions : liste des responsables + formulaire « Laisser un message » (catégorie, e-mail, téléphone, numéro d'abonnement, sujet, description)
- [ ] Espace membre : Mon compte, Mes abonnements, Newsletters (Articles achetés avec l'option achat à l'article). Pages `/member/*` non consultables sur la référence : maquette à valider au cadrage
- [ ] Marché et Gestion financière : pages « Bientôt disponible » (versions complètes en option)
- [ ] Sitemap, sitemap Google News, flux RSS, `robots.txt`

---

## Étape 14 : Qualité, SEO, performance (J9)

- [ ] Lighthouse mobile ≥ 90 sur accueil et article
- [ ] Images `next/image`, polices optimisées, pas de CLS sur le bandeau breaking news
- [ ] Accessibilité : contrastes AA, clavier, alt
- [ ] Tests manuels : Chrome, Safari iOS, Android, 360 px à 1920 px
- [ ] Tests des permissions : un test par rôle sur chaque mutation sensible
- [ ] Tests de paiement sandbox : succès, refus, délai dépassé, doublon, rappel perdu
- [ ] Sentry + Google Analytics 4
- [ ] Comparaison visuelle côte à côte avec la référence (captures 375 / 768 / 1440 px)

---

## Étape 15 : Recette et mise en production (J10)

- [ ] Déploiement Vercel prod + Convex prod, variables d'environnement, domaine, HTTPS
- [ ] Clés pawaPay de production (si le compte marchand est validé)
- [ ] Création des comptes réels, seed des rôles, premier `super_admin`
- [ ] Recette avec le client et procès-verbal
- [ ] Formation (2 h) et remise du README + guide du back-office

---

## Points de vigilance

1. **Ne jamais faire confiance à l'UI** pour les droits : `requirePermission` dans chaque fonction Convex.
2. **Ne jamais envoyer le texte premium** à un non-abonné, ni dans le HTML, ni dans le JSON.
3. **Montants de paiement calculés côté serveur** ; statut pawaPay revérifié avant activation.
4. Aucun renouvellement automatique avec Mobile Money (PIN à chaque paiement) : rappels par e-mail.
5. Vérification (KYC) du compte pawaPay à lancer dès le jour 1.
6. Better Auth et son composant Convex évoluent : figer les versions dans `package.json` après l'étape 4.
