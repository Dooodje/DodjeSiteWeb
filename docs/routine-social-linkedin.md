# Tâche planifiée : les posts LinkedIn du jour (page Dodje)

Objectif : **1 à 2 posts par jour sur la page LinkedIn Dodje** (du lundi au samedi), **chacun avec une valeur concrète** : une leçon de startup vraie et chiffrée, ou une info d'argent qui sert. Du « build in public » humain, utile, un peu drôle.
Tu travailles seul et tes posts partent seuls à leur heure (`"mode": "auto"` dans `data/social-config.json`) : écris-les comme s'ils étaient publiés tels quels.

## 1. Préparer

1. Le dépôt GitHub `Dooodje/DodjeSiteWeb` doit être disponible avec droit d'écriture. S'il ne l'est pas, ajoute-le (outil `add_repo`, owner `Dooodje`, repo `DodjeSiteWeb`, access `push`) puis clone-le (`git clone --depth 50`). Sinon `git pull --rebase origin main`.
2. Lis `docs/social-charte.md` en entier (surtout « La règle d'or » et « Casser le moule »), puis les exemples `content/social/exemples/linkedin-*.json`.
3. `node scripts/social.mjs sujets linkedin` : la date du jour à Paris, la grille du jour avec ses créneaux, ce qui a le mieux marché (si `data/social-stats.json` est rempli), **les sujets déjà pris sur X cette semaine**, les articles du site et les derniers posts.
   - S'il dit que le fichier du jour existe déjà, **arrête-toi**.
   - Si `"actif": false` pour `linkedin` dans `data/social-config.json`, **arrête-toi**.

## 2. Choisir les sujets

Le dimanche, ne publie rien : arrête-toi. Sinon, suis la grille du jour (`grille` dans `data/social-config.json`) : 1 ou 2 rubriques, aux créneaux 08:30 puis 12:30.
- **Jamais un sujet que X a traité cette semaine** : `sujets` les liste, et le contrôle refuse un sujet trop proche. LinkedIn a ses propres sujets, pas la version longue de ceux de X.
- **Ce qui a marché d'abord** : si `sujets` affiche des stats, refais plus des rubriques et des angles qui ont eu des clics et des interactions.
- `coulisses` (le cœur de la page) : ce qui s'est passé chez Dodje, raconté comme une anecdote de fondateur. Ce qu'on a essayé, ce qui a coincé, ce qu'on a changé, avec des chiffres vrais, et **la leçon que le lecteur peut réutiliser** (pour son argent, ou pour son propre projet). Sources : l'historique du dépôt `Dooodje/DodjeAPP` (`git log --since="7 days ago" --oneline`), `docs/posts-x-fondateur.md`, les rapports `docs/rapports/`, `docs/seo-marque.md`, `docs/backlinks.md`. N'invente ni chiffre ni anecdote.
- `guide` : une échéance ou une règle d'argent qui touche les salariés et les indépendants de 18-35 ans (paie, primes, impôts, épargne salariale, statut, retraite), avec qui, combien, quand, quoi faire.
- `idee-recue` : une phrase que tout le monde répète au bureau, démontée avec un chiffre.
- `calcul` : un calcul qui change la façon de voir un sujet, en visuel carré (obligatoire), expliqué en quelques lignes.
- `histoire` : une histoire de dodje.fr (`content/histoire/`) ou une histoire d'entreprise, et sa leçon.
- `ce-jour-la` : un événement de l'histoire de l'argent à la date du jour (à 3 jours près en le disant), avec 2 sources croisées. **France et Europe d'abord.** Pas le même événement que X.
- Tu peux échanger une rubrique contre `actu`, `pedagogie`, `chiffre`, `article` ou `arene-resultat` si l'actualité le justifie, jamais contre autre chose.
- **Pas de quiz, pas de blague, pas de question au public, pas de fiche produit.**
- Pas deux fois le même sujet en 60 jours (le contrôle compare avec le journal).

## L'appli Dodje comme source (dépôt `Dooodje/DodjeAPP`)

Le dépôt de l'appli est attaché à la tâche (sinon : `add_repo`, owner `Dooodje`, repo `DodjeAPP`, access `pull`). **Lecture seule : tu n'y modifies rien.**
- **Les nouveautés** : `git log --since="14 days ago" --oneline`. Une fonction n'est annoncée que si elle est **déjà dans les stores** : sa version (ou une plus récente) a un commit « Build : iOS ... » ou « Build : Android ... » et le numéro de version est dans `app.json`. Sinon, elle reste secrète.
- **Pas de nouveauté récente ?** Une décision de design, une erreur corrigée, une étape de l'histoire du projet (`docs/posts-x-fondateur.md` : réécris au tutoiement et **ne reprends jamais un chiffre marqué « (à vérifier) »**).
- Une fonction se raconte par la décision qu'il y a derrière et ce qu'elle fait comprendre, jamais comme une fiche produit.
- Jamais de détail technique interne (noms de fichiers, Firebase, prix de revient, données d'utilisateurs, chiffres de téléchargement non publiés). En cas de doute, ne le dis pas.
- Source à déclarer : `{ "url": "interne", "extrait": "<le passage du commit ou du doc, mot pour mot>" }`.

## 3. Écrire

Crée `content/social/linkedin/<AAAA-MM-JJ>.json` (format : `docs/social-charte.md`). Ids : `<date>-li-1`, `<date>-li-2`.
- Heures : 08:30 pour le premier post, 12:30 pour le second, et au moins 2 h après l'heure actuelle.
- Première ligne de 140 caractères maximum, qui donne envie d'ouvrir le « voir plus ». Deux posts de la semaine ne commencent jamais de la même façon.
- 800 à 1 300 caractères. Paragraphes courts. Listes avec « → » seulement quand c'est vraiment une liste. 2 intertitres en question au maximum.
- **Chaque post a une valeur** : le contrôle refuse un post sans chiffre, sans date et sans action.
- Un visuel (`visuel`, format carré) sur les posts sans lien. Un lien seulement s'il apporte quelque chose (2 par semaine au maximum) : écris-le propre, les marqueurs de campagne sont ajoutés à l'envoi.
- Bourse, crypto ou Arène : termine par « Pas un conseil en investissement. »
- Relis-toi en te demandant si un fondateur fatigué mais passionné pourrait l'avoir écrit. Supprime tout ce qui sonne comme un communiqué.

## 4. Vérifier et publier

1. `node scripts/social.mjs verifier content/social/linkedin/<date>.json` jusqu'à obtenir « ✓ Prêt à être envoyé » (5 essais maximum ; sinon supprime le post qui bloque, et s'il ne reste aucun post, arrête-toi sans rien publier).
2. Publie :
   ```
   git add content/social/linkedin/
   git commit -m "social linkedin: <date>, <rubriques>"
   git pull --rebase origin main && git push origin HEAD:main
   ```
   Le push déclenche le déploiement (les visuels sont créés sur dodje.fr), puis le workflow « Réseaux sociaux (Buffer) » envoie les posts à Buffer.

## 5. Rendre compte

En 3 lignes maximum : l'heure et l'accroche de chaque post, et ce que tu as sauté (et pourquoi).
