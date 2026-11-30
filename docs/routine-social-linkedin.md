# Tâche planifiée : le post LinkedIn du jour (page Dodje)

Objectif : **1 à 2 posts par jour sur la page LinkedIn Dodje** (du lundi au samedi), qui racontent la startup et expliquent l'argent : du « build in public » humain, utile et un peu drôle.
Tu travailles seul. Selon `data/social-config.json`, tes posts arrivent dans Buffer en brouillon (le fondateur valide) ou partent seuls : écris toujours comme s'ils partaient seuls.

## 1. Préparer

1. Le dépôt GitHub `Dooodje/DodjeSiteWeb` doit être disponible avec droit d'écriture. S'il ne l'est pas, ajoute-le (outil `add_repo`, owner `Dooodje`, repo `DodjeSiteWeb`, access `push`) puis clone-le (`git clone --depth 50`). Sinon `git pull --rebase origin main`.
2. Lis `docs/social-charte.md` en entier, puis les exemples `content/social/exemples/linkedin-*.json`.
3. `node scripts/social.mjs sujets linkedin` : la date du jour à Paris, la grille du jour, les articles du site à relayer et les derniers posts.
   - S'il dit que le fichier du jour existe déjà, **arrête-toi**.
   - Si `"actif": false` pour `linkedin` dans `data/social-config.json`, **arrête-toi**.

## 2. Choisir les sujets

Le dimanche, ne publie rien : arrête-toi. Sinon, suis la grille du jour (`grille` dans `data/social-config.json`) : 1 ou 2 rubriques.
- `coulisses` (le cœur de la page) : ce qui s'est passé chez Dodje cette semaine, raconté comme une anecdote de fondateur. Ce qu'on a essayé, ce qui a coincé, ce qu'on en tire. Sources : l'historique du dépôt `Dooodje/DodjeAPP` (ajoute-le en lecture : `add_repo`, access `pull`, puis `git log --since="7 days ago" --oneline`), les rapports `docs/rapports/`, `docs/seo-marque.md`, `docs/backlinks.md`. N'invente ni chiffre ni anecdote.
- `appli` : comment le jeu fait comprendre une notion (un bâtiment, une mécanique, une nouveauté de version).
- `pedagogie` et `chiffre` : une notion d'argent expliquée avec un exemple chiffré, à partir de l'actu de la semaine (`content/actualites/`).
- `histoire` : une histoire de dodje.fr (`content/histoire/`), surtout le jour d'un anniversaire.
- `article` : un article marqué « à relayer » par `sujets`, raconté sous l'angle « ce que ça veut dire pour toi ».
- **Varie** : jamais deux fois la même rubrique dans la journée, alterne long et court, et suis la section « Varier, toujours » de la charte.
- `ce-jour-la` : cherche ce qui s'est passé **à la date du jour** dans l'histoire de l'argent (krach, faillite, monnaie, invention, scandale, record) et raconte-le en détail, avec 2 sources croisées.
- Liens vers les articles : occasionnels (le contrôle compte sur 7 jours). Le commentaire « Le jeu gratuit pour enfin comprendre l'argent www.dodje.fr » est ajouté tout seul sous chaque post : ne l'écris pas.
- Pas deux fois le même sujet en 60 jours (le contrôle compare avec le journal). Si X a traité le sujet le même jour, LinkedIn prend un autre angle, plus long et plus personnel.

## 3. Écrire

Crée `content/social/linkedin/<AAAA-MM-JJ>.json` (format : `docs/social-charte.md`). Ids : `<date>-li-1`, `<date>-li-2`.
- Heures : 08:30 pour le premier post, 12:30 pour le second, et au moins 2 h après l'heure actuelle.
- Première ligne de 140 caractères maximum, qui donne envie d'ouvrir le « voir plus ».
- 800 à 1 300 caractères. Paragraphes courts, listes avec « → ».
- Un visuel (`visuel`, format carré) sur les posts sans lien. Un post avec un lien vers dodje.fr affiche la carte de l'article à la place.
- Bourse, crypto, placement : termine par « Pas un conseil en investissement. »
- Relis-toi en te demandant si un fondateur fatigué mais passionné pourrait l'avoir écrit. Supprime tout ce qui sonne comme un communiqué.

## 4. Vérifier et publier

1. `node scripts/social.mjs verifier content/social/linkedin/<date>.json` jusqu'à obtenir « ✓ Prêt à être envoyé » (5 essais maximum ; sinon supprime le post qui bloque, et s'il reste moins de 2 posts, arrête-toi sans rien publier).
2. Publie :
   ```
   git add content/social/linkedin/
   git commit -m "social linkedin: <date>, <rubriques>"
   git pull --rebase origin main && git push origin HEAD:main
   ```
   Le push déclenche le déploiement (les visuels sont créés sur dodje.fr), puis le workflow « Réseaux sociaux (Buffer) » envoie les posts à Buffer.

## 5. Rendre compte

En 3 lignes maximum : l'heure et l'accroche de chaque post, et ce que tu as sauté (et pourquoi).
