# Plan SEO / GEO de Dodje (décembre 2026)

Rédigé le 8 décembre 2026. Ce plan complète `docs/indexation-google.md` (audit du 25/11), `docs/seo-marque.md` (entité Dodje)
et `docs/plan-ctr-conversion.md` (titres et conversion). Il est tenu à jour par l'audit hebdomadaire
(`npm run seo:hebdo`, rapport dans `docs/rapports/seo-hebdo-AAAA-MM-JJ.md`).

**Règle qui ne bouge pas : le design de la page d'accueil ne change jamais.** On peut toucher à son `<head>`
(balises, données structurées), à ses attributs invisibles et au texte de la FAQ si c'est demandé, jamais à sa mise en page.

---

## 0. En une minute

1. **La technique est saine, le problème est la confiance.** Les 166 URL du sitemap répondent en 200, avec la bonne
   canonique, sans noindex (vérifié en ligne le 8/12). Quand Google laisse des pages « explorées, non indexées »,
   c'est un jugement de valeur sur le site, pas une erreur à corriger.
2. **Moins de pages, plus fortes.** Le site publie 1 actu par jour et 3 histoires par semaine sur un domaine jeune :
   Google rappelle que produire des pages en masse pour des variantes de requêtes peut relever du « scaled content abuse ».
   On garde la cadence seulement si chaque page apporte quelque chose de neuf, et on fusionne les doublons.
3. **Un mot-clé d'app : « jeu pour apprendre la finance ».** Puis « application pour apprendre la bourse » et
   « apprendre à investir (appli) », là où il y a de la demande réelle. Une seule page par intention.
4. **Faire exister l'entité Dodje.** Google corrige encore « dodje » en « dodge ». Ce qui fait disparaître la correction :
   des mentions externes cohérentes (presse, annuaires d'apps, YouTube, LinkedIn, Wikidata), et des gens qui cliquent
   sur Dodje après avoir tapé « dodje ».
5. **Mesurer enfin le funnel.** Aujourd'hui le site n'a aucune mesure d'audience, et l'attribution App Store est
   inopérante (identifiant fournisseur `pt` vide). Sans ça, impossible de savoir ce qui bloque.
6. **Un audit complet chaque lundi**, qui lit le site en ligne, la Search Console, PageSpeed et les articles,
   et produit une liste d'actions classées. Une routine Claude applique ensuite les actions sur le contenu.

---

## 1. Diagnostic au 8 décembre 2026

### Ce qui va bien
- Sitemap propre : 166 URL, toutes en 200, canonique identique, aucune en noindex ; hubs indexables (corrigé le 25/11).
- `www` et `http` redirigent en 301 vers `https://dodje.fr/`.
- robots.txt ouvre le site à Google, Bing et aux robots IA (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot...).
- Données structurées riches (Organization, MobileApplication + VideoGame, FAQPage, NewsArticle), Wikidata créé,
  IndexNow branché au déploiement, `validate:seo` bloque les régressions.
- Les articles des routines passent désormais une garde stricte (phrases de 25 mots maximum, titres de 55 caractères,
  pas de fin de titre vague, dates limites dépassées repérées).

### Ce qui freine l'indexation
| Problème | Constat | Effet |
|---|---|---|
| Domaine jeune, peu cité | Peu de liens externes, entité inconnue (« dodje » corrigé en « dodge ») | Google dose son exploration et indexe au compte-gouttes |
| Volume de contenu généré | 1 actu par jour, 3 histoires par semaine, + 70 pages d'outils et guides | Risque d'être lu comme du contenu à grande échelle |
| Pages minces | 45 pages sous 600 mots visibles (HTML entier), dont la plupart des calculateurs (220 à 420 mots) | « Explorée, non indexée » probable sur ces pages |
| Cannibalisation | 8 à 10 pages visent la même intention « appli / jeu pour apprendre la finance » (voir 2.3) | Google n'en garde qu'une et doute des autres |
| Actualités qui vieillissent | Une actu datée perd sa valeur en quelques jours ; la garde repère maintenant les dates limites passées | Pages zombies qui diluent le site |
| Doublons d'URL | `/page` et `/page.html` répondent tous deux en 200 (GitHub Pages), canonique correcte | Sans gravité, mais exploration gaspillée |
| Aucune mesure | Pas d'outil d'audience, `pt` App Store vide, accueil sans marqueurs de campagne | Impossible de relier SEO et téléchargements |

---

## 2. Mots-clés

Méthode : suggestions Google (France, 8/12/2026), Search Console (relevé du 4/12) et l'offre concurrente
(Capito, Mon Petit Capital, Scènes d'argent de la Banque de France, Trading Series). Les volumes exacts viendront
de la Search Console via l'audit hebdomadaire.

### 2.1 Le mot-clé de l'app

**« jeu pour apprendre la finance »** : c'est exactement ce qu'est Dodje, la concurrence est faible et Dodje est déjà
9e (guide « Meilleurs jeux »). Variantes : « jeu éducatif finance », « apprendre la finance en jouant »,
« jeu de finance en ligne », « jeu simulation finance ».

### 2.2 Les mots-clés où il y a de la demande

Les requêtes de catégorie (« application éducation financière », « application pour apprendre la finance ») n'ont
presque pas de suggestions : peu de gens les tapent. La demande est sur la bourse et l'investissement :

| Intention | Requêtes repérées | Page cible |
|---|---|---|
| Appli bourse | « application pour apprendre la bourse », « meilleure application pour apprendre la bourse », « apprendre la bourse application », « application pour apprendre à investir en bourse » | à créer en enrichissant `guides/apprendre-a-investir` ou `guides/comprendre-la-bourse` (une seule) |
| Débutant bourse | « apprendre la bourse pour débutant », « apprendre la bourse gratuitement », « apprendre à investir son argent » | `guides/investir-en-bourse-france-debutant` |
| Finance perso | « apprendre la finance personnelle », « apprendre la finance en autodidacte », « apprendre la finance en ligne » | `guides/apprendre-la-finance` |
| Jeunes | « éducation financière jeunes », « éducation financière enfant », « éducation financière collège » | `guides/etudiants-france-2026` ou nouvelle section du guide |
| Marque | « dodje », « dodje app », « dodje finance » | accueil, `faq`, `jeu` |

### 2.3 Une page par intention (cannibalisation à résoudre)

Pages qui se disputent « appli / jeu pour apprendre la finance » :
`guides/application-education-financiere`, `guides/meilleures-apps-education-financiere-2026`,
`guides/jeu-educatif-finance`, `guides/meilleurs-jeux-pour-apprendre-la-finance-2026`, `guides/duolingo-de-la-finance`,
`guides/apprendre-la-finance-en-jouant-etudes`, `guides/apprendre-la-finance`, `jeu`, `guides/dodje-vs-capito`.

Proposition (à valider avant de fusionner, c'est irréversible côté Google) :
- **« jeu pour apprendre la finance »** → `guides/meilleurs-jeux-pour-apprendre-la-finance-2026` (déjà 9e) ; y fusionner
  `jeu-educatif-finance` et `apprendre-la-finance-en-jouant-etudes` (301).
- **« application éducation financière »** → `guides/meilleures-apps-education-financiere-2026` ; y fusionner
  `application-education-financiere` et `duolingo-de-la-finance` (301).
- `apprendre-la-finance` reste sur l'intention « apprendre » (sans appli), `dodje-vs-capito` sur la comparaison de marque,
  `jeu` sur « comment on joue à Dodje ».

L'audit hebdomadaire liste à chaque passage les paires de pages trop proches (section « Cannibalisation »).

---

## 3. Ce qui marche en SEO et en GEO en 2026 (et ce qui ne sert à rien)

Sources principales : le guide officiel de Google « Optimizing your website for generative AI features on Google Search »
(15 mai 2026), la documentation des contrôles d'IA générative de Google, l'étude arXiv 2610.15033 sur les citations des
moteurs IA, et des synthèses de praticiens (à prendre avec prudence : beaucoup vendent des services GEO).

### 3.1 Ce que Google dit officiellement
- Les aperçus IA (AI Overviews) et le mode IA s'appuient sur l'index de recherche et sur les systèmes de classement habituels.
  Une page doit être **indexée et éligible à un extrait** pour être citée. Le « GEO » chez Google, c'est du SEO.
- Les réponses IA découpent la question en sous-questions (« query fan-out ») : une page peut être citée pour une
  sous-question précise sans être 1re sur la requête principale.
- Ce qui compte : contenu original et de première main, faits exacts et à jour, structure claire, bonnes images,
  bonne expérience de page, peu de doublons.
- **Mythes** selon Google : `llms.txt` « n'aide ni ne nuit » à la recherche Google, aucun balisage spécial n'est requis
  pour l'IA, inutile de découper le contenu en petits morceaux, inutile de réécrire pour l'IA,
  inutile de chercher des « mentions » artificielles.
- Contrôles : `nosnippet`, `max-snippet` et `data-nosnippet` limitent aussi l'usage dans les aperçus IA ; bloquer
  `Google-Extended` n'enlève pas des aperçus IA (ça touche Gemini et l'entraînement). Dodje ne doit rien bloquer.
- Mesure : rapport « performances de l'IA générative » et rapport « Insights » dans la Search Console.

### 3.2 Ce qui fait citer une page par les moteurs IA (ChatGPT, Perplexity, Gemini, Copilot)
- **Un paragraphe-réponse autonome** en tête de section (40 à 80 mots, chiffre + date + source) : effet mesuré, modeste
  mais réel. Dodje le fait déjà (chapô « En bref », première phrase en gras).
- **Des chiffres, des citations et des sources** dans le texte : c'est ce qui augmente le plus la part de réponse dans
  les études de laboratoire.
- **Le texte dans le HTML initial**, sans dépendre du JavaScript (pénalise surtout Gemini).
- **Le titre qui reprend la question** aide Gemini et Perplexity.
- **La présence hors du site** : les moteurs IA citent beaucoup Wikipédia, Reddit, YouTube et la presse.
  Chaque moteur a ses sources (peu de recouvrement entre ChatGPT et Perplexity) : il faut être présent à plusieurs endroits.
- **La fraîcheur** compte pour l'actualité ; pour le reste, une page de référence ancienne et souvent citée gagne.

### 3.3 Ce qu'on garde même si Google dit que ça ne compte pas
`llms.txt`, `ai/summary.json` et les données structurées détaillées ne coûtent rien et servent aux autres moteurs
(et aux résultats enrichis de Google). On les garde, sans en attendre de miracle.

---

## 4. Plan d'action

### 4.1 Indexation (semaines 1 à 6)
1. **Search Console** (toi) : vérifier que « Search generative AI features » est activé ; renvoyer `sitemap.xml` ;
   créer un compte de service et lui donner l'accès « lecture » à la propriété (détail en 6.3) pour que l'audit lise
   l'état d'indexation de chaque URL.
2. **Fusionner la cannibalisation** du cluster « appli / jeu » (2.3) après validation.
3. **Épaissir ou regrouper les calculateurs minces** : chaque calculateur gagne une explication de la formule, un exemple
   chiffré sourcé et une FAQ (300 à 500 mots utiles) ; les hubs d'outils (`outils/epargne`, `outils/crypto`...)
   reçoivent un vrai texte d'introduction. L'audit liste les pages sous le seuil.
4. **Cadence éditoriale** : garder 1 actu par jour seulement si elle répond à une recherche réelle (Search Console,
   calendrier de recherche). Sinon, mettre à jour une page existante. Pas de nouvelle page qui double un sujet.
5. **Cycle de vie des actus** : quand une actu est dépassée (date limite passée, chiffre remplacé), la mettre à jour
   (`update: true`) ou la rediriger vers la plus récente du même sujet. `contenu.mjs perimees` les repère.
6. **Maillage** : chaque article lié depuis son hub et depuis 2 à 3 pages proches ; l'audit repère les pages orphelines.
7. **Demander l'indexation** une seule fois par page corrigée (pas de rafale).

### 4.2 Aperçu IA de la marque (fait le 8/12)
- « Orléans » retiré de ce que Google lit sur l'accueil et la FAQ : texte de la réponse « Qu'est-ce que Dodje ? »,
  données structurées (adresse de fondation remplacée par le pays, description de l'éditeur), balise `ICBM`
  (coordonnées d'Orléans sur toutes les pages). Les pages légales gardent l'adresse du siège (obligation légale).
- Description d'entité harmonisée partout : « Dodje est une application mobile gratuite (iOS et Android) qui apprend
  la finance en jouant... ».
- **À faire par toi** : sur Wikidata (Q142282262 et Q142282261), retirer ou ne pas mettre Orléans en avant si tu ne veux
  pas qu'il ressorte ; ne pas créer de fiche d'établissement Google à Orléans (elle ferait remonter la ville).
  L'aperçu IA se met à jour quand Google réexplore l'accueil : demander une indexation de `/` et `/faq`.

### 4.3 Entité et présence hors site (en continu)
- Fiches cohérentes partout (même phrase de description, même logo, lien vers dodje.fr) : LinkedIn entreprise,
  chaîne YouTube (YouTube est très cité par les aperçus IA), Product Hunt, annuaires d'apps français,
  pages « apps éducation financière » de médias.
- Relations presse : 3 à 5 sujets par trimestre avec des **données propres** (résultats de quiz des joueurs,
  « ce que les 18-35 ans ne savent pas sur le Livret A ») : les données originales sont ce que la presse et les IA citent.
- Réponses utiles sur Reddit et forums français (r/vosfinances...), sans spam : présence réelle, lien quand il aide.
- Avis sur les stores (Google Play : 10 avis aujourd'hui) : relance in-app après une leçon réussie.

### 4.4 Contenu (chaque semaine, via la routine)
- Mettre à jour d'abord les pages qui ont des impressions (Search Console), avant d'en créer.
- Viser les sous-questions (« query fan-out ») : une section par question réelle, réponse en 40 à 80 mots en tête.
- Ajouter des éléments de première main : exemples tirés du jeu, données agrégées de joueurs, captures expliquées.
- Respecter la charte (phrases courtes, titres avec la réponse) : la garde le contrôle.

### 4.5 Performance et expérience
- L'audit interroge PageSpeed Insights (mêmes moteurs que Lighthouse, plus les données réelles Chrome UX si disponibles)
  sur l'accueil, les hubs et un échantillon d'articles : LCP, CLS, INP, scores performance, accessibilité,
  bonnes pratiques et SEO. Seuils : LCP < 2,5 s, CLS < 0,1, INP < 200 ms.

### 4.6 Funnel et mesure
- **Marqueurs de campagne** sur tous les liens des stores, accueil compris (fait le 8/12, sans changement visuel) :
  `ct=<rubrique>-<emplacement>` côté App Store, `referrer=utm_...` côté Google Play.
- **À fournir par toi** : l'identifiant fournisseur App Store (`pt`, App Store Connect > Analytics > Sources >
  Générer un lien de campagne). Sans lui, Apple ignore le marqueur `ct` et aucune campagne n'apparaît.
- **Mesure d'audience** (décision à prendre) : un outil sans cookie, configuré pour l'exemption de consentement CNIL
  (Matomo configuré CNIL, Plausible ou Umami), pour ne pas ajouter de bandeau sur l'accueil. Le site émet déjà
  des événements nommés (`store_click`, avec rubrique et emplacement) : il suffit de brancher l'outil choisi.
- Funnel suivi : impression Google → clic (Search Console) → vue de page → clic store (événement) → page store →
  installation (App Store Connect et Play Console, par campagne).

---

## 5. Indicateurs (relevés par l'audit hebdomadaire)

| Indicateur | Source | Aujourd'hui | Objectif à 12 semaines |
|---|---|---|---|
| URL du sitemap indexées | Search Console, inspection d'URL | à mesurer (accès API à donner) | > 80 % |
| Impressions / clics sur 28 jours | Search Console | 10 pages relevées le 4/12 : environ 18 700 impressions et 100 clics sur 28 jours | x2 hors saisonnalité |
| Apparitions dans les aperçus IA | Search Console, rapport IA générative | à mesurer | en hausse |
| Pages minces (< 600 mots) | audit | 45 | < 15 |
| Paires cannibalisées | audit | cluster « appli » | 0 |
| Score performance mobile (accueil) | PageSpeed Insights | à mesurer | ≥ 90 |
| Téléchargements attribués au site | App Store Connect, Play Console | 0 (pas de `pt`) | mesurés chaque semaine |

---

## 6. L'outil : audit SEO / GEO hebdomadaire

### 6.1 Ce qu'il fait (`scripts/seo-hebdo.mjs`, lancé chaque lundi par `.github/workflows/seo-audit.yml`)
1. **Exploration du site en ligne** : toutes les URL du sitemap ; statut, redirection, canonique, robots,
   titre (longueur, doublons), meta description, H1, mots visibles, liens internes entrants et sortants,
   images sans `alt`, données structurées (JSON valide, types), date de mise à jour, poids HTML.
2. **Indexabilité** : pages orphelines, liens internes vers des redirections ou des 404, doublons de titres,
   pages minces, cohérence sitemap / canonique, fichiers IA (`llms.txt`, `ai/summary.json`), robots IA autorisés.
3. **GEO** : réponse en tête (chapô de 25 à 80 mots), part de titres de section en forme de question, chiffres sourcés,
   liens vers des sources officielles, phrases trop longues, texte présent sans JavaScript, cohérence de l'entité
   (description identique, absence d'« Orléans » hors pages légales).
4. **Cannibalisation** : paires de pages au sujet trop proche (titre, slug, mot-clé).
5. **Contenu des routines** : garde éditoriale sur tous les articles JSON, actus à date limite dépassée,
   articles non mis à jour depuis longtemps parmi ceux qui ont des impressions.
6. **Performance** : PageSpeed Insights (Lighthouse mobile + données réelles) sur les pages clés.
7. **Search Console** (si l'accès est donné) : requêtes et pages sur 28 jours, quick wins (positions 5 à 20),
   état d'indexation de chaque URL du sitemap par l'API d'inspection (2 000 inspections par jour autorisées).
8. **Mots-clés** : suggestions Google autour des mots-clés suivis (`data/seo-mots-cles.json`), pour repérer de nouvelles requêtes.
9. **Funnel** : marqueurs de campagne présents sur toutes les pages, identifiant `pt` renseigné, script de marquage chargé.
10. **Rapport** : note sur 100 par thème, évolution depuis la semaine précédente, liste d'actions classées par impact,
    dans `docs/rapports/seo-hebdo-AAAA-MM-JJ.md` et l'historique dans `data/seo-hebdo.json`.

### 6.2 Qui applique les actions
- La **routine Claude hebdomadaire** (`docs/routine-seo-hebdo.md`) lit le rapport et traite les actions sur le contenu :
  mise à jour d'articles, titres, regroupements proposés, enrichissement des pages minces. Jamais de changement
  visuel sur l'accueil ; les fusions de pages et tout ce qui est irréversible sont proposés, pas exécutés.
- Les actions qui demandent un compte (Search Console, stores, Wikidata, réseaux) restent dans une liste « pour toi ».

### 6.3 Ce qu'il faut configurer (secrets GitHub du dépôt)
| Secret | Rôle | Sans lui |
|---|---|---|
| `GSC_SERVICE_ACCOUNT` | JSON du compte de service Google, ajouté en « lecture » dans la Search Console | pas de données d'indexation ni de requêtes |
| `GSC_SITE` | propriété Search Console (`sc-domain:dodje.fr` ou `https://dodje.fr/`) | `sc-domain:dodje.fr` par défaut |
| `PSI_API_KEY` | clé API PageSpeed Insights (gratuite) | quota réduit, certaines pages sautées |
| `RESEND_API_KEY`, `AUDIT_EMAIL` | envoi du résumé par mail (déjà en place) | pas de mail |

Créer le compte de service : console Google Cloud > nouveau projet > activer « Google Search Console API » >
Identifiants > compte de service > clé JSON ; puis Search Console > Paramètres > Utilisateurs > ajouter l'adresse du
compte de service en « Restreint ». Coller le JSON entier dans le secret `GSC_SERVICE_ACCOUNT`.

---

## 7. Calendrier

| Semaine | Actions |
|---|---|
| S1 (8/12) | Aperçu IA de l'accueil sans Orléans, marquage funnel sur l'accueil, audit hebdomadaire en place, articles des routines corrigés |
| S1 (toi) | `pt` App Store, compte de service Search Console, clé PageSpeed, choix de l'outil d'audience, validation des fusions (2.3) |
| S2 | Fusion du cluster « appli / jeu », page cible « application pour apprendre la bourse » |
| S3-S4 | Calculateurs minces enrichis (10 par semaine), hubs d'outils rédigés |
| S4-S6 | LinkedIn, YouTube, Product Hunt, 3 annuaires d'apps ; premier sujet presse avec données de joueurs |
| Chaque lundi | Audit, rapport, routine qui applique les actions de contenu |
| S12 | Bilan : indexation, impressions, aperçus IA, téléchargements attribués |

---

## Sources
- Google Search Central, [Optimizing your website for generative AI features on Google Search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) et [annonce du 15 mai 2026](https://developers.google.com/search/blog/2026/05/a-new-resource-for-optimizing)
- Google Search Central, [contrôles de l'IA générative](https://developers.google.com/search/docs/fundamentals/gen-ai-controls)
- Google, [limites d'utilisation de l'API Search Console](https://developers.google.com/webmaster-tools/limits?hl=fr)
- arXiv, [What Drives AI Citations? (2610.15033)](https://arxiv.org/html/2610.15033v1)
- Patrick Stox, [Crawled – currently not indexed](https://patrickstox.com/technical-seo/how-search-works/indexing/gsc-page-indexing/crawled-currently-not-indexed/)
- LLM Pulse, [How to rank in Google AI Overviews](https://llmpulse.ai/blog/how-to-rank-in-google-ai-overviews/) (synthèse de praticien)
- Peec AI, [GEO statistics](https://peec.ai/ai-search-geo-statistics) (chiffres de vendeur, indicatifs)
- CNIL, [solutions pour la mesure d'audience](https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience)
- Apple, [liens de campagne App Store Connect](https://developer.apple.com/help/app-store-connect-analytics/acquisition/campaign-links/)
