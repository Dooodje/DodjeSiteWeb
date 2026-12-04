# Audit et plan : faire cliquer, puis faire télécharger

Audit du 4 décembre 2026. Sources : Search Console (données au 2/12, voir `docs/seo-marque.md` section 4),
rendu réel de dodje.fr en mobile (375 px) et ordinateur, code de rendu (`scripts/contenu.mjs`, `scripts/site-chrome.mjs`,
`vite-seo.mjs`, `editorial.css`, `public/site-dlbar.js`).

Deux problèmes, dans l'ordre du parcours : **Google montre nos pages mais on ne clique pas**, puis **on lit mais on ne télécharge pas**.

---

## Partie 1. Les titres : beaucoup d'impressions, peu de clics

### 1.1 Constat chiffré (28 jours)

| | Impressions | Clics | CTR | Position |
|---|---|---|---|---|
| Site | 30 400 | 224 | 0,7 % | 13,8 |
| /blog/ | 17 700 | 105 | 0,59 % | 8,7 |
| /actualites/ | 6 800 | 26 | 0,38 % | 20 |
| Requêtes formulées en question | 608 | 2 | 0,33 % | |
| Requêtes avec une date ou une année | 3 696 | 13 | 0,35 % | |

À la position 8 ou 9, un CTR de 0,6 % est bas. Deux causes se cumulent :
1. **La position** : beaucoup de pages sont en bas de première page (positions 8 à 12), où l'on clique peu quel que soit le titre.
2. **Le résultat affiché (titre + description)** ne donne pas envie de cliquer. C'est la partie qu'on peut corriger tout de suite.

### 1.2 Ce qui ne va pas dans les titres (71 articles relus)

| Défaut | Exemples actuels | Pourquoi ça coûte des clics |
|---|---|---|
| Fin vague, sans info | « Cyber Monday 2026 : le 30 novembre, ce qui change vraiment », « Inflation novembre 2026 : 2,9 %, ce que ça change pour toi », « BCE : … ce que ça change pour toi », « Bitcoin … que se passe-t-il ? » | Les 20 derniers caractères n'apportent rien et sont souvent coupés. |
| Titre trop long | 62 caractères + « \| Dodje » = 70 | Google mobile coupe vers 55 à 60 caractères : « les montants » de la prime de Noël disparaît. |
| La réponse n'est pas dans le titre | « Black Friday 2026 : dates et calendrier complet des promos » (la date n'y est pas), « Acheter des actions Anthropic depuis la France : le guide » | Les gens cherchent une date ou un montant : s'ils ne le voient pas, ils cliquent sur le concurrent qui l'affiche. |
| Mystère qui n'aide pas | « Acompte sur salaire : comment faire avant Noël (+30 %) » | « +30 % » sans contexte ressemble à un piège à clic. |
| Ancien format | « Dispositif Jeanbrun 2026 \| Statut bailleur privé France », « DPE 2026 : passoires thermiques et location \| France » | Deux barres verticales, mots-clés empilés : ça fait spam. |
| Description = liste de faits | « Black Friday le 27 novembre ou soldes d'hiver dès le 6 janvier 2027 : règles, différences et quels achats… » | Elle répète le titre au lieu de donner une raison de cliquer (un exemple, un piège, une économie). |

Ce qui marche déjà (à copier) :
- **Enron : « de 90 dollars à 26 cents en 15 mois »** : un contraste chiffré, on a envie de savoir.
- **« Dons 2026 : 75 % de réduction d'impôt jusqu'à 2 000 € »** : la réponse et le gain dans le titre.
- **« Impôts : 6 choses à faire avant le 31 décembre 2026 »** : liste chiffrée et date limite.

À savoir aussi :
- **La FAQ n'apparaît plus dans Google** pour un site comme le nôtre (Google limite depuis 2023 l'affichage des FAQ aux sites officiels et de santé).
  Elle reste utile pour les moteurs IA et la lecture, mais ne fait pas cliquer.
- **L'image** compte pour Discover et les vignettes mobiles. Aujourd'hui, c'est une carte générée qui répète le titre en texte. Une illustration
  (Boky, le bâtiment du thème) se remarque plus. La page autorise déjà les grandes images (`max-image-preview:large`).

### 1.3 Les modèles de titre (à appliquer partout)

Règles : **la réponse dans les 45 premiers caractères**, 55 caractères maximum hors « | Dodje », l'année pour tout sujet daté,
aucun « ce qui change » sans le changement.

| Intention de recherche | Modèle | Exemple |
|---|---|---|
| Date | `[Événement] [année] : [jour date]` + bonus | « Soldes d'hiver 2027 : du 6 janvier au 2 février » |
| Montant | `[Sujet] [année] : [montant] [net/brut] ([variation])` | « Prime de Noël 2026 : 152,45 €, versée le 15/12 » |
| Date limite | `[Action] avant le [date] : [gain]` | « PER : verse avant le 31/12 pour baisser ton impôt » |
| Problème | `[Problème] : que faire ? [N] étapes` | « Carte bancaire piratée : les étapes du remboursement » |
| Comparatif | `[A] ou [B] : [verdict court]` | « Black Friday ou soldes 2027 : quand acheter quoi » |
| Histoire | `[Nom cherché] : [contraste chiffré]` | « Enron : de 90 dollars à 26 cents en 15 mois » |

**Description (meta)** : phrase 1 = la réponse (date, montant). Phrase 2 = ce qu'on gagne à cliquer : un exemple chiffré,
le piège à éviter, la démarche. 120 à 150 caractères.

**H1 et sous-titres** : le H1 peut être plus long et plus parlant que le title (il n'est pas coupé). Les H2 restent des questions
telles qu'on les tape (« C'est quand, le Cyber Monday 2026 ? ») : Google les reprend en extraits.

### 1.4 Réécritures proposées (pages qui ont des impressions)

Title et meta seulement, sans toucher au fond (règle Baptiste respectée). Chaque chiffre est déjà dans la page.

| Page (28 j) | Title actuel | Title proposé |
|---|---|---|
| /blog/black-friday-ou-soldes-janvier-quand-acheter (3 213 imp., pos. 7,2, CTR 1,1 %) | Black Friday ou soldes de janvier : quand acheter quoi ? | Soldes d'hiver 2027 dès le 6 janvier ou Black Friday ? |
| /blog/retour-remboursement-black-friday-droits (1 063 imp., pos. 5,6, 0,7 %) | Retour et remboursement après le Black Friday : tes droits | Retour Black Friday : 14 jours pour être remboursé |
| /blog/paiement-plusieurs-fois-black-friday-nouvelles-regles (639, pos. 7,9, 0,5 %) | Payer en 3 ou 4 fois : ce qui change le 20 novembre 2026 | Paiement en 3 ou 4 fois : un crédit depuis le 20/11 |
| /actualites/inflation-novembre-2026-2-9-livret-a (550, pos. 8,4, 0,2 %) | Inflation novembre 2026 : 2,9 %, ce que ça change pour toi | Inflation novembre 2026 : 2,9 % sur un an selon l'Insee |
| /actualites/mutuelle-hausse-2027-resilier (422, pos. 5,8, 1,2 %) | Mutuelle 2027 : hausse de 5 à 10,8 % attendue, comment réagir | Mutuelle 2027 : +8,3 % en moyenne, comment payer moins |
| /blog/carte-bancaire-piratee-achat-en-ligne-que-faire (261, pos. 8, 0,4 %) | Carte piratée après un achat en ligne : que faire en 2026 ? | Carte bancaire piratée : les étapes du remboursement |
| /blog/acheter-action-anthropic-depuis-la-france (133, pos. 5,7, 0 %) | Acheter des actions Anthropic depuis la France : le guide | Action Anthropic (ANT) : l'acheter depuis la France |
| /blog/per-versement-avant-31-decembre-2026 (98, pos. 8,1, 0 %) | PER : verser avant le 31 décembre 2026 pour payer moins d'impôt | PER avant le 31/12/2026 : jusqu'à 37 680 € déductibles |
| /blog/acompte-sur-salaire-comment-faire (83, pos. 6,5, 0 %) | Acompte sur salaire : comment faire avant Noël (+30 %) | Acompte sur salaire : le demander avant Noël |
| /actualites/smic-decembre-2026-hausse-1-6-montant-net | SMIC décembre 2026 : environ 1 502 € net après +1,6 % | À refaire dès le montant officiel publié : « SMIC net 2027 : X € par mois » |

Les pages Black Friday et Cyber Monday 2026 sont passées : ne pas les réécrire en 2027 tant que le fond ne parle pas de 2027.

### 1.5 Ce qu'on change dans la fabrication

- `scripts/contenu.mjs verifier` : avertir quand la partie visible du titre dépasse 55 caractères, quand il n'y a ni chiffre ni date (déjà fait
  le 4/12 pour les actus) et quand la description ne commence pas par un chiffre ou une date.
- Routines : écrire 3 titres candidats selon les modèles ci-dessus, garder celui qui a la réponse le plus tôt, et le noter dans le compte rendu.
- Image de partage : remplacer la carte texte par une illustration du thème (bâtiment de l'île ou Boky) avec le chiffre clé en gros.

---

## Partie 2. Les articles ne font pas télécharger l'appli

### 2.1 Ce qu'on voit sur mobile (article Cyber Monday, 1 250 mots)

**La page fait 9 000 px de haut, soit 11 écrans.** Dans l'ordre :

| Hauteur | Bloc | Problème |
|---|---|---|
| 0 | En-tête : logo + « Télécharger » | Pas de lien explicite vers l'accueil (seul le logo y mène). |
| 100 à 600 | Rubrique, H1, En bref, auteur | Correct. |
| 606 | Image de une (188 px) | Carte générée qui **répète le titre en texte**. |
| 827 | Encadré « Rappel : contenu éducatif… » (152 px) | Avertissement juridique avant même le premier paragraphe. |
| 1 003 | « À retenir » (560 px) | Redit l'En bref. |
| 1 667 | « Les mots à connaître » (439 px) | Lexique avant le texte. |
| **≈ 2 100** | **Premier vrai paragraphe** | Le lecteur a fait 2,5 écrans d'encadrés. |
| 2 800 | Tableau (657 px) | Utile, mais un style de plus. |
| 6 874 | Liste « À lire aussi » (texte brut) | |
| **7 094** | **Seul bloc appli** (« Apprends ça en jouant dans Dodje ») | **À 79 % de la page** : la plupart des lecteurs venus de Google ne vont pas si loin. Bloc noir, texte seul, ni Boky, ni capture, ni animation. |
| 7 474 | Pastilles de liens (5) | Deuxième bloc de liens, autre style, choix sans rapport clair. |
| 7 733 | Sources (452 px) | Troisième encadré de fin. |
| 8 322 | Pied de page | |

**8 styles de blocs différents** (note, à retenir, lexique, tableau, liste, appli, pastilles, sources), chacun avec son fond et sa bordure :
c'est l'effet « brouillon » que tu décris.

**Ce qui pousse vers l'appli aujourd'hui :**
- le bouton « Télécharger » de l'en-tête ;
- la barre du bas (« Joue à Dodje, c'est gratuit »). Elle existe déjà sur les 155 pages de contenu, avec le même code que l'accueil
  (`site-dlbar.js`), mais elle est **statique** (Boky en image fixe), générique (même texte partout) et passe inaperçue ;
- le bloc de fin, trop tard.

**Manques :**
- **Pas de bannière iOS** (`apple-itunes-app`) sur les articles : elle est sur l'accueil seulement. C'est la bannière native « Obtenir » d'iPhone, gratuite et très visible.
- **Aucune mesure** : pas d'outil de statistiques, et les liens vers les stores n'ont **aucun marqueur de campagne**.
  On ne sait pas combien de téléchargements viennent des articles, ni de quel bouton. C'est le premier chantier : sans mesure, on ne saura pas si le nouveau design marche.
- **Boky n'apparaît pas animé** sur les articles, alors que les animations existent dans le dépôt (`public/landing/lottie/`) :
  `boky-salut`, `gain-dodji`, les 6 bâtiments (`bat-atelier`, `bat-moulin`, `bat-reserve`, `bat-phare`, `bat-agence`, `bat-foreuse`),
  `coffre-ouvre`, `fb-bonne` / `fb-mauvaise` (bonne et mauvaise réponse), `progres-visible` (la fusée). Ainsi que 4 captures de l'appli (`assets/imageapp/`).

### 2.2 La cible : un article « Dodje v2 »

Principe : **3 types de blocs seulement** (texte, tableau, bloc Dodje), de l'air, et l'appli présente **3 fois** au bon moment, dans la DA de l'appli.

**Haut de page (premier écran)**
1. En-tête : logo, **« Le jeu »** (lien vers l'accueil, la landing) et « Télécharger ». Sur mobile, une pastille « ← Découvrir Dodje » au-dessus de la rubrique.
2. Rubrique, H1, une ligne « Mis à jour le … · 4 min ».
3. **Carte « La réponse »** : fusion de l'En bref et du « À retenir », avec le chiffre clé en très gros (champ `keyFigures`). Un seul bloc au lieu de deux.
4. L'image de une disparaît du haut sur mobile (elle reste pour Google et le partage).
5. L'avertissement juridique passe en une ligne discrète en bas, à côté des sources (il reste visible, il ne bloque plus l'entrée).
6. Le lexique passe en fin d'article, replié, ou en définitions au survol dans le texte.

**Milieu**
7. **Bloc île, après la 2e section (≈ 35 % de la page)** : l'animation du bâtiment lié au thème se lance quand le bloc entre à l'écran
   (épargne → moulin, banque → réserve, bourse → phare, crypto → foreuse, immobilier → agence, travail → atelier).
   Une phrase (« Dans Dodje, l'épargne, c'est le moulin : il produit des Dodji pendant que tu apprends ») et un bouton.
8. **Mini-quiz** dans le texte : 1 question tirée de l'article, 2 réponses, animation bonne ou mauvaise réponse, puis
   « Il y a des centaines de questions comme ça dans Dodje ». C'est le cœur de l'appli : on la fait goûter au lieu de la décrire.

**Fin**
9. FAQ en accordéon (repliée).
10. **Grande carte Boky** : Boky qui salue (animation), 2 captures de l'appli, la note App Store, les deux boutons des stores,
    QR code sur ordinateur.
11. **« À lire ensuite » : un seul bloc**, 3 cartes avec image (même rubrique d'abord, puis les plus récentes), à la place de la liste
    + des pastilles. Plus un lien « Tous les articles ».
12. « Sources et méthode (4) » replié, date de mise à jour, avertissement en une ligne.

**Barre du bas (la « handle bar »)**
- Elle apparaît après la carte « La réponse », avec **Boky animé** en petit et un texte selon le thème (« Épargne : entraîne-toi dans le moulin »).
- Bouton unique « Jouer gratuitement » qui envoie vers le bon store (déjà géré pour Android), fermable, masquée au-dessus du pied de page.
- Sur ordinateur : bouton « Recevoir le lien » qui ouvre un QR code.

**Contraintes**
- L'accueil ne change pas (règle 1) : on ne réutilise que ses fichiers d'animation, sans toucher à `index.html`.
- Les animations se chargent seulement quand le bloc approche de l'écran (le lecteur Lottie pèse 169 Ko) : la vitesse mobile ne doit pas baisser.
- Articles de Baptiste : le design est appliqué au moment du build (`vite-seo.mjs` / `site-chrome.mjs`), sans changer leur texte. C'est une correction technique.

### 2.3 Mesurer la conversion

1. **Liens de campagne sur chaque bouton** (pas de cookie, pas de bandeau) :
   - App Store : paramètres `pt` (identifiant fournisseur, dans App Store Connect) et `ct` (nom de campagne) ;
     on lit les téléchargements dans App Store Connect > Analytics > Sources.
   - Google Play : paramètre `referrer=utm_source=dodje.fr&utm_medium=article&utm_campaign=<emplacement>` ; lu dans la Play Console.
   - Un nom par emplacement : `article-haut`, `article-ile`, `article-quiz`, `article-fin`, `barre`, `banniere-ios`.
2. **Statistiques du site (à décider)** : un outil sans cookie (Plausible, Umami, GoatCounter) donnerait le taux de clic vers les stores
   et la profondeur de lecture par article. Sans lui, on ne mesure que les téléchargements par campagne.

---

## Plan de mise en œuvre

| Étape | Quand | Contenu | Fichiers | Qui décide |
|---|---|---|---|---|
| 0. Mesure | J0 à J1 | Liens de campagne par emplacement, bannière iOS sur les articles | `scripts/site-chrome.mjs`, `vite-seo.mjs`, `scripts/contenu.mjs` | Toi : récupérer le `pt` dans App Store Connect ; choisir un outil de stats ou non |
| 1. Titres | J1 à J2 | Les 9 réécritures du 1.4, règles et avertissements du 1.5, modèles dans la charte | pages listées, `docs/charte-editoriale.md`, `scripts/contenu.mjs` | Ton accord sur la liste |
| 2. Maquette | J2 à J4 | Article v2 sur **une** page (prime de Noël), captures mobile et ordinateur | `editorial.css`, `public/editorial.js`, `scripts/contenu.mjs` | Ta validation visuelle |
| 3. Déploiement | Semaine 2 | Gabarit v2 pour actus et histoires (`contenu.mjs`), puis blog et guides par transformation au build ; barre du bas v2 ; « À lire ensuite » en cartes | `scripts/contenu.mjs`, `vite-seo.mjs`, `scripts/site-chrome.mjs`, `public/site-dlbar.js` | |
| 4. Blocs animés | Semaine 2 à 3 | Bloc île par thème, mini-quiz, grande carte Boky | `public/editorial.js`, `public/landing/lottie/*` | Questions du quiz : tirées de l'article ou de la banque de l'appli ? |
| 5. Images | Semaine 3 | Image de partage illustrée (Boky ou bâtiment + chiffre clé) | `scripts/article-image.mjs` | |
| 6. Bilan | 2 et 4 semaines après | CTR par page (Search Console), téléchargements par campagne, vitesse mobile | `docs/seo-marque.md` | |

**Objectifs à 4 semaines** (point de départ dans `docs/seo-marque.md` section 4) :
- CTR des pages réécrites : passer de 0,2 à 0,7 % à plus de 1,5 % à position égale ;
- téléchargements depuis le site : mesurables par emplacement (aujourd'hui : inconnus) ;
- PageSpeed mobile des articles : pas de baisse.
