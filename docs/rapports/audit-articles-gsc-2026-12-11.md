# Audit des articles planifiés et de la Search Console : 11 décembre 2026

Sources : Search Console (propriété `sc-domain:dodje.fr`, 28 jours du 12 novembre au 9 décembre 2026, et 90 jours pour la tendance),
rapport d'indexation du 7 décembre, et analyse des 24 articles JSON des routines (16 actus, 8 histoires).
Les priorités lues par les routines sont dans `data/seo-priorites.json`.

## 1. Chiffres clés

| 28 jours | Valeur |
|---|---|
| Clics | 244 |
| Impressions | 33 313 |
| CTR moyen | 0,7 % |
| Position moyenne | 13,3 |
| Pages indexées | 195 (55 non indexées) |

**Tendance sur 90 jours :** des pics liés aux événements, puis une retombée.
- Mi-septembre : 500 à 800 impressions par jour (barèmes SMIC et Livret A).
- Octobre : environ 120 par jour.
- Du 26 au 30 novembre (Black Friday) : 3 300 à 4 900 par jour.
- Depuis le 2 décembre : 700 à 800 par jour, avec 5 à 9 clics. C'est 6 fois le niveau d'octobre, mais cela reste porté par quelques pages.

**Concentration :** 6 pages Black Friday et Cyber Monday (blog de Baptiste) font 76 % des impressions. La seule requête « cyber monday » en fait 5 000.

## 2. Ce que font les articles des routines

| | Actus (16) | Histoires (8) |
|---|---|---|
| Cadence | 1 par jour, sans trou depuis le 27/11 | lun, mer, ven, sans trou |
| Longueur | 1 020 à 1 400 mots | 1 160 à 1 500 mots |
| Titres | 44 à 59 caractères, réponse dans le titre | 45 à 57 caractères |
| Sources officielles | 1 à 4 par article | 0 à 2 (Wikipedia, Hérodote...) |
| Position Google | 4,6 à 10 | 5,2 à 20 |
| CTR | 0 % à 2,8 % | 0 % à 2,9 % |

Ce qui marche :
- les actus avec une date ou une action dans le titre, publiées avant l'échéance :
  - Livret A 15 décembre : position 4,6, CTR 2,8 % ;
  - ticket restaurant : position 5,4, CTR 2,2 % ;
- les histoires cherchées par leur nom :
  - corralito : position 5,2, CTR 2,2 % ;
  - naissance du franc : CTR 2,9 %.

Ce qui ne marche pas :
1. **Maillage interne quasi nul.** 15 des 24 articles n'étaient liés que par leur hub. Google les découvre, mais leur donne peu de poids : la prime Macron est « explorée, actuellement non indexée » depuis le 8/12.
2. **Une page par mois sur des sujets récurrents.** Inflation, SMIC, prime de Noël : chaque nouvelle URL repart de zéro. Les 6 anciennes pages SMIC redirigées font encore environ 3 000 impressions en position 40 et plus. La redirection est un stub HTML (GitHub Pages ne fait pas de 301), donc la consolidation est lente.
3. **Position 10 et CTR quasi nul** sur les sujets à volume :
   - prime de Noël : 1 616 impressions, CTR 0,2 % ;
   - inflation novembre : 648 impressions, CTR 0,2 %.
   On est en bas de première page : le titre doit donner la réponse, et la page doit gagner des liens.
4. **Garde non respectée.** 5 articles publiés depuis le 8/12 comptaient 29 phrases de plus de 25 mots : la garde renforcée n'était pas encore sur `main`.

## 3. Ce qui a été changé (système)

| Changement | Fichier | Effet |
|---|---|---|
| Garde renforcée (phrases de 25 mots max, titres de 55 caractères max, fins de titre vagues refusées, `perimees`) et audit SEO/GEO hebdomadaire | `scripts/contenu.mjs`, `scripts/seo-hebdo.mjs`, workflow `seo-audit.yml` | Travail local du 8/12, jamais commité, intégré sur `main` |
| **Maillage automatique** : pages proches + précédent et suivant de la même rubrique ; tous les articles sont re-rendus à chaque publication et à chaque déploiement, sans changer leur fond ni leur `dateModified` | `scripts/contenu.mjs` (`relinkAll`, `sequenceNeighbours`) | Liens entrants par article : minimum 1 → 2, moyenne 1,6 → 3,6 |
| **Fil d'Ariane** BreadcrumbList sur chaque article | `scripts/contenu.mjs` | Google affiche « Dodje › Actualités » à la place de l'URL datée |
| **Séries récurrentes** : la garde refuse une nouvelle page sur un sujet de série et indique l'URL à mettre à jour | `scripts/contenu.mjs` (`seriesFor`), `data/seo-priorites.json` | Une URL par sujet qui revient : positions qui s'accumulent au lieu de repartir de zéro |
| Relevé Search Console du 11/12 : pages, quick wins, calendrier jusqu'à février 2027 | `data/seo-priorites.json` | Les routines actu, histoire et SEO hebdo travaillent sur des chiffres à jour |
| 5 articles remis aux normes (29 phrases coupées, faits et sources inchangés) | `content/…`, pages HTML | Tous les articles JSON passent la garde, la CI des branches aussi |
| Consignes des routines | `docs/routine-actu.md`, `docs/routine-histoire.md`, `docs/format-article.md` | Séries, ancienneté du relevé, sources institutionnelles pour les histoires |

## 4. Ce qui reste (toi)

1. **Brancher la Search Console à l'audit hebdo** :
   - crée un compte de service Google Cloud ;
   - ajoute-le en « Restreint » dans la Search Console ;
   - colle son JSON dans le secret GitHub `GSC_SERVICE_ACCOUNT`, et mets `sc-domain:dodje.fr` dans `GSC_SITE` (détail : `docs/plan-seo-geo.md`, 6.3).

   Sans ça, le relevé reste manuel et vieillit. C'est la cause principale des écarts entre ce que les routines croient et ce qui se passe.
2. **Demander l'indexation** de `/actualites/prime-macron-2026-exoneree-avant-31-decembre` : Inspection d'URL, puis « Demander une indexation ».
3. **Planifier la routine SEO hebdo** (`docs/routine-seo-hebdo.md`), le lundi vers 9 h, après l'audit de 6 h UTC. Elle n'existe pas encore dans les tâches planifiées.
4. **Décider pour « black friday 2027 date »** (environ 500 impressions, position 10) : ajouter la date 2027 sur la page de Baptiste (titre et meta seulement), ou rien.
5. **À moyen terme : de vraies 301.** Un CDN devant GitHub Pages (Cloudflare, gratuit) appliquerait `public/_redirects` et accélérerait la consolidation des anciennes URL.
6. Pages « détectées / explorées, non indexées » : 8 calculateurs `/outils` et une dizaine de guides minces (`/guides/top-5-outils-finance-2026`, `/guides/premiers-pas-crypto-france`…). À enrichir ou à fusionner (routine SEO hebdo pour l'enrichissement ; fusions à décider).
