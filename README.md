# Beyrey - le Mali en données

*Beyrey* veut dire « connaissance, savoir » en songhay, langue nationale du Mali.

Site navigable (PWA, utilisable sans connexion) qui rassemble des données publiques sur le Mali, chacune avec sa source. Ce n'est pas un site de l'État. Il compte pour l'instant trois parties :

| Partie | Contenu | Source |
|---|---|---|
| **Découpage 2023** | régions, cercles, communes, villages, fractions et quartiers, avec leur code administratif | lois n°2023-005, 2023-006 et 2023-007 du 13 mars 2023 |
| **Population** | population de chaque localité : hommes, femmes, total, urbain ou rural | INSTAT, Répertoire des localités du Mali en 2023 (RGPH5), publié en janvier 2026 |
| **Codes postaux** | code postal de chaque localité, selon l'ancien découpage (avant 2023) | fichier de Mahamadou Issiaka MAIGA, d'après codepostalmonde.com |

Sur la fiche d'une localité, les informations des autres parties s'affichent seulement quand le lien est sûr. Une seule recherche cherche dans les trois parties.

Pour l'ouvrir sur un ordinateur : double-cliquer sur `index.html`.

## Contenu

| Dossier | Contenu |
|---|---|
| `index.html`, `style.css` | la page et son apparence |
| `parties/noyau.js` | ce qui est commun : accueil, recherche, sources, téléchargements |
| `parties/decoupage.js`, `parties/population.js`, `parties/codes-postaux.js` | les pages de chaque partie |
| `data/` | les données de chaque partie (JSON, CSV) et les liens sûrs entre parties (`liens.json`) |
| `docs/` | les textes officiels scannés des lois de 2023 |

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
