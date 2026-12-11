# Recommandations UI/UX --- Refonte chromatique d'Axe Capital

> **Objectif :** enrichir l'identité visuelle du site Axe Capital sans
> dégrader sa crédibilité de média financier. Cette proposition sert de
> document de travail modifiable par une autre IA ou par l'équipe
> produit.

------------------------------------------------------------------------

## 1. Diagnostic de l'interface actuelle

À partir de la capture d'écran fournie, l'interface possède déjà une
structure éditoriale compréhensible : navigation claire, grand article
principal, articles secondaires et hiérarchie de contenu identifiable.

Le principal problème est la monotonie chromatique :

-   Le bleu foncé, le noir et le blanc dominent presque toute
    l'interface.
-   L'orange est utilisé comme accent, mais il revient trop souvent sur
    les badges et certains éléments.
-   Les rubriques ne possèdent pas de signatures visuelles suffisamment
    distinctes.
-   Les titres et séparateurs de sections manquent de variations
    chromatiques.
-   Les surfaces blanches successives donnent peu de rythme à la page.

**Diagnostic :** il ne faut pas simplement ajouter des couleurs. Il faut
construire un système chromatique cohérent, avec une couleur de marque
et des couleurs secondaires attribuées aux univers éditoriaux.

## 2. Direction artistique proposée

### Concept : Modern African Financial Media

Créer une identité qui combine :

-   La crédibilité et la rigueur d'un média économique.
-   Une présentation éditoriale dynamique et contemporaine.
-   Une personnalité visuelle distinctive, adaptée à un média qui traite
    de l'économie africaine.
-   Une interface lisible, élégante et agréable à parcourir.

### Principes directeurs

1.  Le bleu marine reste la couleur institutionnelle d'Axe Capital.
2.  L'orange reste la couleur distinctive de la marque et l'accent
    principal.
3.  Les autres couleurs servent à différencier les rubriques.
4.  Les fonds colorés doivent rester subtils.
5.  Les couleurs ne doivent jamais nuire à la lisibilité des titres ou
    des articles.

L'objectif n'est pas de rendre chaque composant coloré. Il est de donner
à chaque rubrique une identité reconnaissable.

## 3. Palette chromatique recommandée

### 3.1 Couleurs institutionnelles

  -----------------------------------------------------------------------
  Rôle              Nom               Code HEX          Utilisation
  ----------------- ----------------- ----------------- -----------------
  Couleur           Bleu              `#102A43`         Navigation,
  principale        institutionnel                      titres
                                                        structurants,
                                                        éléments de
                                                        marque

  Accent de marque  Orange Axe Capital `#E85D04`         CTA, éléments
                                                        actifs, accents
                                                        éditoriaux
  -----------------------------------------------------------------------

### 3.2 Couleurs secondaires par rubrique

  -----------------------------------------------------------------------
  Rubrique          Couleur           Code HEX          Utilisation
  ----------------- ----------------- ----------------- -----------------
  Économie          Bleu cyan         `#168AAD`         Titres de
                                                        rubrique, badges,
                                                        indicateurs

  Agro-industrie    Vert              `#18805C`         Titres de
                                                        rubrique, badges,
                                                        indicateurs

  Technologie &     Violet            `#7654B8`         Titres de
  innovation                                            rubrique, badges,
                                                        indicateurs

  Politique &       Rouge framboise   `#C04450`         Titres de
  institutions                                          rubrique, badges,
                                                        indicateurs

  Business          Ocre              `#B7791F`         Titres de
                                                        rubrique, badges,
                                                        indicateurs

  Banque / Finance  Bleu              `#2474B5`         Titres de
                                                        rubrique, badges,
                                                        indicateurs
  -----------------------------------------------------------------------

**Règle importante :** ces couleurs doivent être attribuées de manière
stable. Une rubrique ne doit pas changer de couleur d'une page à
l'autre.

### 3.3 Couleurs de surface

  -----------------------------------------------------------------------
  Rôle                    Code HEX                Utilisation
  ----------------------- ----------------------- -----------------------
  Fond général            `#FFFFFF`               Fond principal

  Surface neutre          `#F4F7FA`               Alternance entre
                                                  sections

  Surface bleutée         `#EAF2F8`               Blocs d'information ou
                                                  sections secondaires

  Bordure subtile         `#E2E8F0`               Séparateurs et contours

  Texte principal         `#102A43`               Titres et textes
                                                  importants

  Texte secondaire        `#64748B`               Métadonnées, dates,
                                                  descriptions

  Texte inversé           `#FFFFFF`               Texte sur fonds foncés
  -----------------------------------------------------------------------

### 3.4 Déclinaisons pastel suggérées

Les couleurs principales des rubriques peuvent être utilisées pour les
textes et indicateurs. Pour les fonds de badges et de sections, créer
des variantes très claires :

  Rubrique           Fond pastel suggéré   Texte / accent
  ------------------ --------------------- ----------------
  Économie           `#E8F5F9`             `#168AAD`
  Agro-industrie     `#EFF8F3`             `#18805C`
  Technologie        `#F3EFFA`             `#7654B8`
  Politique          `#FBEFF0`             `#C04450`
  Business           `#FBF4E8`             `#946015`
  Banque / Finance   `#EDF4FB`             `#2474B5`

Vérifier le contraste réel des couples texte/fond avant intégration,
notamment pour les petits textes.

## 4. Application aux composants de l'interface

### 4.1 Barre de navigation

Conserver une navigation principalement blanche et sobre.

  Élément                     Traitement recommandé
  --------------------------- -----------------------
  Fond de navigation          Blanc
  Texte des menus             Bleu institutionnel
  Menu actif                  Orange Axe Capital
  Indicateur du menu actif    Petit trait orange
  Bouton « Je m'abonne »      Orange Axe Capital
  Bouton « Je me connecte »   Bleu institutionnel
  Icône de recherche          Orange Axe Capital
  Bordure inférieure          `#E2E8F0`

Ne pas attribuer une couleur différente à chaque élément du menu. La
navigation doit rester stable et discrète.

### 4.2 Titres et en-têtes des sections

Chaque rubrique doit disposer d'une signature visuelle simple :

-   Un petit trait vertical ou un indicateur coloré.
-   Un titre en bleu institutionnel ou dans la couleur de la rubrique.
-   Une ligne de séparation reprenant la couleur de la rubrique,
    éventuellement avec une faible opacité.
-   Un lien « Voir tout » discret.

Exemple de correspondance :

  Section                    Indicateur
  -------------------------- ------------
  Économie                   `#168AAD`
  Agro-industrie             `#18805C`
  Technologie & innovation   `#7654B8`
  Politique & institutions   `#C04450`
  Business                   `#B7791F`
  Banque / Finance           `#2474B5`

Le titre peut rester bleu marine si l'on souhaite un rendu plus sobre.
La couleur de la rubrique peut alors être portée par le trait, la
bordure ou le lien secondaire.

### 4.3 Badges de catégories

Ne plus utiliser systématiquement l'orange pour toutes les catégories.

Utiliser des badges avec : - Un fond pastel associé à la rubrique. - Un
texte dans une teinte suffisamment foncée de cette même couleur. - Une
typographie compacte et lisible. - Un rayon de bordure cohérent sur tout
le site.

Exemples :

  Catégorie          Fond        Texte
  ------------------ ----------- -----------
  Économie           `#E8F5F9`   `#126D86`
  Agro-industrie     `#EFF8F3`   `#176B4D`
  Technologie        `#F3EFFA`   `#62439F`
  Politique          `#FBEFF0`   `#A63743`
  Business           `#FBF4E8`   `#946015`
  Banque / Finance   `#EDF4FB`   `#205F98`

Réserver l'orange aux éléments réellement liés à la marque, aux actions
importantes et à certains indicateurs éditoriaux.

### 4.4 Grand article principal

Conserver la structure actuelle du grand article : elle offre une bonne
hiérarchie entre image, catégorie, titre, résumé et date.

Améliorations recommandées :

1.  Adapter subtilement le dégradé de fond à la rubrique de l'article.
2.  Utiliser le badge de catégorie correspondant à la couleur de la
    rubrique.
3.  Garder le titre en blanc sur les fonds foncés.
4.  Préserver un contraste fort derrière le texte, avec un dégradé
    sombre si nécessaire.
5.  Éviter les décorations graphiques trop nombreuses.

Exemples de directions chromatiques : - Business : bleu marine + orange
doux. - Technologie : bleu nuit + violet. - Agro-industrie : vert
profond + doré. - Politique : bleu nuit + rouge framboise. - Banque /
Finance : bleu marine + bleu vif.

Ces dégradés sont des accents contextuels, pas des fonds obligatoires
pour tous les articles. Si une photographie est disponible, elle doit
rester prioritaire.

### 4.5 Cartes d'articles secondaires

-   Conserver les cartes blanches.
-   Utiliser la couleur de rubrique sur le badge et certains petits
    indicateurs.
-   Garder les titres en bleu institutionnel.
-   Utiliser les métadonnées en gris bleuté.
-   Employer une bordure légère et une ombre discrète.
-   Éviter de colorer intégralement chaque carte.

### 4.6 Alternance des arrière-plans de sections

Créer un rythme vertical grâce à une alternance maîtrisée :

  Type de section            Fond recommandé
  -------------------------- --------------------
  À la une                   Blanc
  Économie & marchés         `#F4F7FA`
  Agro-industrie             `#EFF8F3`
  Technologie & innovation   `#F3EFFA`
  Politique & institutions   Blanc ou `#FBEFF0`
  Banque / Finance           `#EDF4FB`

Les fonds pastel doivent rester très légers. Ne pas transformer chaque
rubrique en grand bloc saturé. L'alternance doit aider à distinguer les
sections sans fragmenter l'expérience de lecture.

## 5. Règles de cohérence visuelle

  Élément                         Règle
  ------------------------------- --------------------------------------------------
  Couleur institutionnelle        Bleu marine
  Couleur distinctive de marque   Orange
  Couleurs de rubriques           Une couleur stable par rubrique
  Titres d'articles               Bleu marine sur fond clair, blanc sur fond foncé
  Paragraphes                     Couleur neutre, jamais multicolore
  Fonds de sections               Blanc ou pastel léger
  Boutons principaux              Orange ou bleu marine
  Cartes                          Principalement blanches
  Dégradés                        Réservés aux éléments éditoriaux importants
  Bordures                        Gris clair et discret

### À éviter absolument

-   Colorer les paragraphes entiers.
-   Utiliser plusieurs couleurs saturées dans une même carte.
-   Changer la couleur d'une rubrique selon la page.
-   Utiliser des fonds très vifs derrière de longs textes.
-   Multiplier les dégradés sans logique.
-   Transformer tous les composants en blocs colorés.
-   Sacrifier le contraste au profit de l'esthétique.

## 6. Base technique CSS

Centraliser les couleurs dans des variables CSS afin d'éviter de
disperser les codes HEX dans les composants.

``` css
:root {
  /* Brand */
  --brand-primary: #102A43;
  --brand-accent: #E85D04;

  /* Editorial categories */
  --category-economy: #168AAD;
  --category-agriculture: #18805C;
  --category-technology: #7654B8;
  --category-politics: #C04450;
  --category-business: #B7791F;
  --category-finance: #2474B5;

  /* Backgrounds */
  --background: #FFFFFF;
  --surface: #F4F7FA;
  --surface-blue: #EAF2F8;

  /* Typography */
  --text-primary: #102A43;
  --text-secondary: #64748B;
  --text-inverse: #FFFFFF;

  /* Borders */
  --border-subtle: #E2E8F0;
}
```

### Exemple de tokens complémentaires pour les badges

``` css
:root {
  --category-economy-bg: #E8F5F9;
  --category-economy-text: #126D86;

  --category-agriculture-bg: #EFF8F3;
  --category-agriculture-text: #176B4D;

  --category-technology-bg: #F3EFFA;
  --category-technology-text: #62439F;

  --category-politics-bg: #FBEFF0;
  --category-politics-text: #A63743;

  --category-business-bg: #FBF4E8;
  --category-business-text: #946015;

  --category-finance-bg: #EDF4FB;
  --category-finance-text: #205F98;
}
```

Adapter les noms des tokens aux conventions déjà utilisées dans le
projet. Ne pas créer une deuxième source de vérité si un design system
existe déjà.

## 7. Ordre de priorité de la refonte

### Priorité 1 --- Identité des rubriques

Attribuer une couleur stable à chaque rubrique et l'utiliser dans les
titres de sections, badges et indicateurs.

### Priorité 2 --- Hiérarchie des sections

Améliorer les titres, séparateurs, liens « Voir tout » et marqueurs
visuels.

### Priorité 3 --- Badges

Remplacer les badges orange systématiques par des badges contextuels à
fond pastel.

### Priorité 4 --- Rythme de la page

Introduire une alternance subtile des fonds de sections.

### Priorité 5 --- Articles mis en avant

Adapter les accents et dégradés des grands articles à leur rubrique,
sans compromettre la lisibilité.

## 8. Brief d'implémentation destiné à une autre IA

Tu peux utiliser le texte suivant comme consigne de travail :

> Agis comme un Senior UI/UX Designer et un Senior Frontend Developer
> spécialisé dans les médias numériques et les plateformes éditoriales.
>
> Analyse l'interface Axe Capital existante et applique progressivement
> le système chromatique défini dans ce document.
>
> **Contraintes impératives :** - Préserve la structure, les
> fonctionnalités, les routes et les interactions existantes. - Ne
> réalise pas une refonte arbitraire de la mise en page. - Ne supprime
> aucun contenu ou composant fonctionnel. - Centralise les couleurs dans
> les tokens du design system. - Assure une correspondance stable entre
> chaque rubrique et sa couleur. - Respecte les contrastes et
> l'accessibilité. - Maintiens une esthétique de média financier
> professionnel, pas celle d'un tableau de bord générique. - Vérifie les
> états responsive, hover, focus et active. - Réutilise les composants
> existants lorsque c'est pertinent.
>
> Commence par examiner l'architecture et les composants déjà présents
> dans le projet. Identifie les endroits où les couleurs sont définies,
> puis propose et applique les changements de manière cohérente. Ne
> remplace pas des composants fonctionnels uniquement pour modifier leur
> apparence.
>
> Le résultat attendu est une interface plus vivante, plus identifiable
> et plus riche visuellement, tout en conservant la crédibilité et la
> lisibilité d'Axe Capital.

## 9. Vision finale

Axe Capital doit conserver son sérieux financier tout en devenant
visuellement plus vivant.

La logique fondamentale du système est la suivante :

-   **Le bleu** représente la marque et sa crédibilité.
-   **L'orange** représente son identité distinctive.
-   **Les couleurs secondaires** représentent les différents univers
    éditoriaux.
-   **Les fonds pastel** structurent la lecture et donnent du rythme.
-   **Le blanc et les tons neutres** préservent la lisibilité et
    l'élégance.

Le but n'est pas d'accumuler les couleurs, mais de créer un langage
visuel cohérent que le lecteur reconnaît naturellement en parcourant le
site.
