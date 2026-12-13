# Beyrey - le Mali en données

*Beyrey* veut dire « connaissance, savoir » en songhay, langue nationale du Mali.

Site navigable (PWA, utilisable sans connexion) qui rassemble des données publiques sur le Mali, chacune avec sa source. Ce n'est pas un site de l'État. Il compte pour l'instant neuf parties :

| Partie | Contenu | Source |
|---|---|---|
| **Découpage 2023** | régions, cercles, communes, villages, fractions et quartiers, avec leur code administratif | lois n°2023-005, 2023-006 et 2023-007 du 13 mars 2023 |
| **Population** | population de chaque localité : hommes, femmes, total, urbain ou rural | INSTAT, Répertoire des localités du Mali en 2023 (RGPH5), publié en janvier 2026 |
| **Codes postaux** | code postal de chaque localité, selon l'ancien découpage (avant 2023) | fichier de Mahamadou Issiaka MAIGA, d'après codepostalmonde.com |
| **Numéros d'urgence** | Protection civile, Police, Gendarmerie, Gestion des crises, Garde nationale, Numéro vert Santé et autres contacts utiles | Ministère de la Santé et du Développement Social, page « Numéros d'urgence » publiée le 29 juin 2026 |
| **Structures de santé** | hôpitaux, cliniques, centres de santé et services du Ministère, région par région | Ministère de la Santé et du Développement Social, annuaire sanitaire relevé le 12 décembre 2026 |
| **Pharmacies** | les pharmacies de l'annuaire, par ordre alphabétique | Ministère de la Santé et du Développement Social, annuaire sanitaire relevé le 12 décembre 2026 |
| **Écoles** | nombre d'écoles par académie d'enseignement, par ordre et par statut | Ministère de l'Éducation nationale, portail porteduc.ml, relevé le 13 décembre 2026 (année non précisée) |
| **Langues officielles** | article 31 de la Constitution et les 13 langues nationales | Constitution du 22 juillet 2023 ; Journal officiel n°39 du 29 septembre 2017 |
| **Jours fériés** | les 11 fêtes légales (7 à date fixe, 4 à date variable) | loi n°05-040 du 22 juillet 2005, Journal officiel n°25 du 10 septembre 2005 |

Sur la fiche d'une localité, les informations des autres parties s'affichent seulement quand le lien est sûr. Une seule recherche cherche dans toutes les parties.

Pour l'ouvrir sur un ordinateur : double-cliquer sur `index.html`.

## Contenu

| Dossier | Contenu |
|---|---|
| `index.html`, `style.css` | la page et son apparence |
| `parties/noyau.js` | ce qui est commun : accueil, recherche, sources, téléchargements |
| `parties/decoupage.js`, `parties/population.js`, `parties/codes-postaux.js`, `parties/urgences.js`, `parties/jours-feries.js`, `parties/sante.js`, `parties/pharmacies.js`, `parties/ecoles.js`, `parties/langues.js` | les pages de chaque partie |
| `data/` | les données de chaque partie (JSON, CSV) et les liens sûrs entre parties (`liens.json`) |
| `docs/` | les textes officiels des lois de 2023 et les Journaux officiels n°25 de 2005 (fêtes légales) et n°39 de 2017 (langues nationales) |

## Ajouter une partie

1. Mettre ses données dans `data/`.
2. Écrire son fichier dans `parties/`, sur le modèle des autres (il s'inscrit avec `Site.ajouter`).
3. Ajouter ses deux lignes `<script>` dans `index.html`, et ses fichiers dans `sw.js`.

L'accueil, la recherche, la page Sources et la page Télécharger la prennent en compte toutes seules.

## Règles suivies

- Noms et chiffres recopiés exactement comme dans leur source, sans correction ni ajout.
- Quand deux sources ne disent pas la même chose, les deux informations sont données avec leur source.
- Aucune donnée inventée : ce qui manque est indiqué comme manquant.

## Signaler une erreur

Écrire à gwokmt2q@duck.com en donnant le nom de la localité, sa commune et la partie du site.

Réalisé par Mahamadou Issiaka MAIGA (MAIGUS) - [ayneha.org](https://ayneha.org)

Police : Atkinson Hyperlegible, sous licence SIL OFL 1.1 (`fonts/OFL.txt`).

## Bas de page : « Du même auteur » et « Partenaires »

Les sites affichés à droite du bas de page sont dans `data/partenaires.js`. Pour en ajouter un, il suffit d'y ajouter une ligne (nom, adresse, couleur), sans toucher au code. Règle : uniquement des produits commerciaux de personnes connues personnellement de l'auteur, rien d'idéologique, de politique ou de religieux, et jamais au milieu des données.
