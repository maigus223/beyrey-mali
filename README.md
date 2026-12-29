# Beyrey - le Mali en données

*Beyrey* veut dire « connaissance, savoir » en songhay, langue nationale du Mali.

Site navigable (PWA, utilisable sans connexion) qui rassemble des données publiques sur le Mali, chacune avec sa source. Ce n'est pas un site de l'État. Il compte pour l'instant dix-sept parties, rangées en cinq domaines sur l'accueil et dans le menu (Territoire et population, Santé et secours, État et institutions, Éducation, Économie et société). Chaque partie donne son domaine dans son propre fichier (`domaine: "..."`) : une nouvelle partie se range toute seule.

Les parties :

| Partie | Contenu | Source |
|---|---|---|
| **Découpage 2023** | régions, cercles, communes, villages, fractions et quartiers, avec leur code administratif | lois n°2023-005, 2023-006 et 2023-007 du 13 mars 2023 |
| **Population** | population de chaque localité : hommes, femmes, total, urbain ou rural | INSTAT, Répertoire des localités du Mali en 2023 (RGPH5), publié en janvier 2026 |
| **Codes postaux** | code postal de chaque localité, selon l'ancien découpage (avant 2023) | fichier de Mahamadou Issiaka MAIGA, d'après codepostalmonde.com |
| **Numéros d'urgence** | Protection civile, Police, Gendarmerie, Gestion des crises, Garde nationale, Numéro vert Santé et autres contacts utiles | Ministère de la Santé et du Développement Social, page « Numéros d'urgence » publiée le 29 juin 2026 |
| **Structures de santé** | hôpitaux, cliniques, centres de santé et services du Ministère, région par région | Ministère de la Santé et du Développement Social, annuaire sanitaire relevé le 12 décembre 2026 |
| **Pharmacies** | pharmacies, dépôts de médicaments, pharmacopées et pharmacies vétérinaires, par région, cercle et commune | Ministère de la Santé et du Développement Social, annuaire sanitaire relevé le 12 décembre 2026 ; OpenStreetMap (© les contributeurs d'OpenStreetMap, licence ODbL), relevé le 14 décembre 2026 |
| **Banques** | la BCEAO, les banques et les établissements financiers : siège, agences, téléphones, horaires | BCEAO, annuaire des banques et établissements financiers 2025 |
| **Écoles** | nombre d'écoles par académie d'enseignement, par ordre et par statut | Ministère de l'Éducation nationale, portail porteduc.ml, relevé le 13 décembre 2026 (année non précisée) |
| **Langues officielles** | article 31 de la Constitution et les 13 langues nationales | Constitution du 22 juillet 2023 ; Journal officiel n°39 du 29 septembre 2017 |
| **Jours fériés** | les 11 fêtes légales (7 à date fixe, 4 à date variable) | loi n°05-040 du 22 juillet 2005, Journal officiel n°25 du 10 septembre 2005 |
| **Tribunaux** | cours d'appel, cours administratives d'appel et tribunaux (grande instance, instance, commerce, travail, administratifs), avec les communes que couvre chacun (communes d'avant 2023) | décret n°2011-580/P-RM du 13 septembre 2011, version consolidée du SGG au 20 avril 2019 |
| **Enseignement supérieur** | universités publiques, grandes écoles et instituts publics, établissements privés avec leur lieu et leurs actes de création et d'ouverture | DGESRS (Ministère de l'Enseignement Supérieur), site relevé le 20 décembre 2026 |
| **Ambassades** | les postes diplomatiques et consulaires du Mali à l'étranger, avec les pays et les organisations internationales que couvre chacun | décret n°2012-070/P-RM du 2 février 2012, Journal officiel n°08 du 24 février 2012 ; modification : décret n°2012-477/P-RM du 20 août 2012 |
| **Médias** | les radios, télévisions et distributeurs autorisés, et les autorisations de juillet 2025 | Haute Autorité de la Communication (HAC) : répertoires des médias (relevés le 26 décembre 2026) et décision n°2025-0102/P-HAC du 3 juillet 2025 |
| **Dirigeants** | les Chefs d'État, Premiers ministres et présidents de l'Assemblée nationale (puis du CNT) depuis 1960 | pages officielles de la Présidence, de la Primature et de l'Assemblée nationale, Journal officiel ; cinq dates venant de la presse, signalées |
| **ONG, associations et fondations** | les organisations publiées par six sources, une fiche par organisation, chaque information avec sa source ; une rubrique pour les organismes publics et internationaux | PADEV-MALI, FONGIM, MaliAtlas, base pS-Eau, Journal officiel (récépissés), Nations unies au Mali |
| **Sites officiels de l'État** | les sites web de la Présidence, de la Primature, des institutions, des 27 ministères et du ministre délégué, et des autorités indépendantes, avec sous chacun les services qui en dépendent ; chaque adresse ouverte le jour du relevé (vérifié, non vérifié ou site non trouvé) | décret n°2026-0062/PT-RM du 12 février 2026 (modifié le 4 mai 2026), décret n°2026-0469/PM-RM du 4 août 2026, Constitution du 22 juillet 2023 (art. 36), sites officiels ; relevé le 29 décembre 2026 |

Sur la fiche d'une localité, les informations des autres parties s'affichent seulement quand le lien est sûr. Une seule recherche cherche dans toutes les parties.

Pour l'ouvrir sur un ordinateur : double-cliquer sur `index.html`.

## Contenu

| Dossier | Contenu |
|---|---|
| `index.html`, `style.css` | la page et son apparence |
| `parties/noyau.js` | ce qui est commun : accueil, recherche, sources, téléchargements |
| `parties/decoupage.js`, `parties/population.js`, `parties/codes-postaux.js`, `parties/urgences.js`, `parties/jours-feries.js`, `parties/sante.js`, `parties/pharmacies.js`, `parties/banques.js`, `parties/ecoles.js`, `parties/langues.js`, `parties/tribunaux.js`, `parties/enseignement-superieur.js`, `parties/ambassades.js`, `parties/medias.js`, `parties/dirigeants.js`, `parties/ong-associations-fondations.js`, `parties/sites-officiels.js` | les pages de chaque partie |
| `data/` | les données de chaque partie (JSON, CSV) et les liens sûrs entre parties (`liens.json`) |
| `docs/` | les PDF d'où viennent les données : lois de 2023, Journaux officiels (fêtes légales, langues nationales, Constitution), répertoire des localités RGPH5, annuaire de la BCEAO, documents de santé et décret n°2011-580 sur le ressort des juridictions, Journal officiel n°08 de 2012 (postes diplomatiques et consulaires), décision de la HAC de 2025 (médias) |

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
