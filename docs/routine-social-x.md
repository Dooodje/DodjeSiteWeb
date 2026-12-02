# Tâche planifiée : les posts X du jour (@DodjeApp)

Objectif : **3 à 4 posts par jour sur X**, dont **au moins 2 posts longs vraiment utiles** (le compte est Premium), tendance et un peu drôles, pour faire connaître Dodje auprès des 18-35 ans.
Tu travailles seul. Selon `data/social-config.json`, tes posts arrivent dans Buffer en brouillon (le fondateur valide) ou partent seuls : écris toujours comme s'ils partaient seuls.

## 1. Préparer

1. Le dépôt GitHub `Dooodje/DodjeSiteWeb` doit être disponible avec droit d'écriture. S'il ne l'est pas, ajoute-le (outil `add_repo`, owner `Dooodje`, repo `DodjeSiteWeb`, access `push`) puis clone-le (`git clone --depth 50`). Sinon `git pull --rebase origin main`.
2. Lis `docs/social-charte.md` en entier, puis les exemples `content/social/exemples/x-*.json`.
3. `node scripts/social.mjs sujets x` : la date du jour à Paris, la grille du jour, les articles du site à relayer et les derniers posts.
   - S'il dit que le fichier du jour existe déjà, **arrête-toi**. S'il dit qu'il existe mais qu'il est incomplet, **complète-le** : garde les posts déjà là tels quels, ajoute les rubriques manquantes de la grille (nouveaux id, heures encore à venir).
   - Si `"actif": false` pour `x` dans `data/social-config.json`, **arrête-toi**.

## 2. Choisir les sujets

Suis la grille du jour (`grille` dans `data/social-config.json`) : 3 ou 4 rubriques. Tu peux en échanger une si l'actualité le justifie.
- **Tendance d'abord** : cherche sur le web ce dont on parle aujourd'hui en France autour de l'argent (prix, salaires, aides, impôts, banque, arnaques, un gros mouvement de marché, une date limite cette semaine). Un sujet du jour bat un sujet intemporel.
- **Le site d'abord pour les faits** : l'actu du jour de dodje.fr (`content/actualites/`) et les histoires (`content/histoire/`) ont déjà des sources vérifiées. Reprends-les.
- `article` : relaie un article marqué « à relayer » par `sujets`, pas tous les jours. Le post donne l'info essentielle, le lien est un bonus.
- `blague` : un post court qui fait sourire sur l'argent au quotidien, sans leçon ni produit.
- `quiz` le matin ou le midi, et sa `reponse-quiz` le soir dans le même fichier. Un quiz du soir n'est permis que si tu annonces la réponse « demain matin » : `sujets` te rappellera alors le quiz ouvert le lendemain, et **le premier post du jour donne la réponse** avec l'explication, dans un **post court à part** (rubrique `reponse-quiz`). Jamais collée en tête d'un autre post : **un post = un sujet**, chaque rubrique de la grille a son propre post (le contrôle bloque sinon).
- `coulisses` et `appli` : ce qui s'est passé cette semaine chez Dodje. Sources possibles : l'historique du dépôt `Dooodje/DodjeAPP` (ajoute-le en lecture : `add_repo`, access `pull`, puis `git log --since="7 days ago" --oneline`), les rapports `docs/rapports/`, `docs/seo-marque.md`. N'invente rien.
- **Varie** : jamais deux fois la même rubrique dans la journée, alterne long et court, et suis la section « Varier, toujours » de la charte.
- `ce-jour-la` (le format préféré du fondateur : **tous les jours sur X**, 3 fois par semaine sur LinkedIn) : cherche ce qui s'est passé **à la date du jour** dans l'histoire de l'argent (krach, faillite, monnaie, invention, scandale, record) et raconte-le en détail, avec 2 sources croisées. Varie les époques et les pays (Antiquité, monnaies, banques, bourses, crypto, inventions, scandales). Si rien de solide ne tombe pile ce jour-là, prends un événement à 3 jours près en le disant (« il y a 90 ans cette semaine »). Ne raconte jamais deux fois le même événement (le journal le vérifie).
- Liens vers les articles : occasionnels (le contrôle compte sur 7 jours). Le commentaire « Le jeu gratuit pour enfin comprendre l'argent www.dodje.fr » est ajouté tout seul sous chaque post : ne l'écris pas.
- Pas deux fois le même sujet en 60 jours (le contrôle compare avec le journal).

## L'appli Dodje comme source (dépôt `Dooodje/DodjeAPP`)

Le dépôt de l'appli est attaché à la tâche (sinon : `add_repo`, owner `Dooodje`, repo `DodjeAPP`, access `pull`). **Lecture seule : tu n'y modifies rien.**
Il nourrit les rubriques `appli` et `coulisses`, au moins 2 fois par semaine :
- **Les nouveautés** : `git log --since="14 days ago" --oneline`. Les commits « Version x.y.z : ... » résument ce qui sort. Une fonction n'est annoncée que si elle est **déjà dans les stores** : sa version (ou une plus récente) a un commit « Build : iOS ... » ou « Build : Android ... » et le numéro de version est dans `app.json`. Sinon, elle reste secrète.
- **Pas de nouveauté récente ? Aucun problème** : parle d'une fonction qui existe déjà, d'une ancienne version (`git log --grep="Version"` pour l'historique des sorties), d'un bâtiment, d'une mécanique, d'un choix de design ou d'une étape de l'histoire du projet. L'appli a assez de matière pour des mois : ce qui compte, c'est de ne pas raconter deux fois la même chose (le journal `data/social-log.json` te le dit).
- **Les fonctionnalités** : `CLAUDE.md` (carte de l'appli), `src/features/` (bâtiments, Patrimoine, quêtes, Arène, niveaux, coffres, parrainage, événements de saison...), `src/features/buildings/CLAUDE.md` (les 7 bâtiments et ce qu'ils enseignent), `contenu-saisonnier/`. Raconte une fonction par ce qu'elle fait comprendre au joueur, pas comme une fiche produit.
- **L'histoire du projet** : `docs/posts-x-fondateur.md`, 50 posts longs du fondateur (débuts en avril 2025, la grande suppression de décembre 2025, le passage à l'île...). Tu peux en adapter un : réécris-le au tutoiement, dans le format de ce réseau, et **ne reprends jamais un chiffre marqué « (à vérifier) »**. Le contrôle des doublons empêche de raconter deux fois la même histoire.
- Jamais de détail technique interne (noms de fichiers, Firebase, prix de revient, données d'utilisateurs, chiffres de téléchargement non publiés). En cas de doute, ne le dis pas.
- Source à déclarer : `{ "url": "interne", "extrait": "<le passage du commit ou du doc, mot pour mot>" }`.

## 3. Écrire

Crée `content/social/x/<AAAA-MM-JJ>.json` (format : `docs/social-charte.md`). Ids : `<date>-x-1`, `<date>-x-2`...
- Heures : entre 07:00 et 22:00, 2 h d'écart minimum, en commençant au moins 2 h après l'heure actuelle (le post doit être envoyé avant son heure).
- **Au moins 2 posts longs** (`guide`, `pedagogie`, `histoire`, `actu`, `chiffre` : 600 à 1 500 caractères), structurés en questions que le lecteur se pose, avec les montants, les dates et quoi faire. Modèles : `content/social/exemples/x-2026-12-01.json` (prime de Noël, Livret A) et `x-2026-12-02.json` (Enron).
- Le test d'un post long : est-ce que quelqu'un l'enregistrerait ou l'enverrait à un pote ? Si non, ajoute le concret qui manque (qui a droit, combien, quand, l'erreur à éviter) ou fais-en un post court.
- Une accroche qui arrête le pouce (le premier paragraphe, 220 caractères maximum, est tout ce qu'on voit avant « Afficher plus ») : une situation vécue, une idée reçue, un chiffre étonnant, plus la promesse de ce qu'on va apprendre. Pas de « Le saviez-vous ».
- Un seul message par post. Le lecteur doit apprendre un truc même s'il ne clique jamais.
- 1 visuel par jour environ, sur le post le plus fort.
- Relis chaque post à voix haute : si ça sonne comme une pub ou un manuel, réécris.

## 4. Vérifier et publier

1. `node scripts/social.mjs verifier content/social/x/<date>.json` jusqu'à obtenir « ✓ Prêt à être envoyé » (5 essais maximum ; sinon supprime le post qui bloque, et s'il reste moins de 2 posts, arrête-toi sans rien publier).
2. Publie :
   ```
   git add content/social/x/
   git commit -m "social x: <date>, <rubriques>"
   git pull --rebase origin main && git push origin HEAD:main
   ```
   Le push déclenche le déploiement (les visuels sont créés sur dodje.fr), puis le workflow « Réseaux sociaux (Buffer) » envoie les posts à Buffer.

## 5. Rendre compte

En 4 lignes maximum : les heures et les accroches des posts, et ce que tu as sauté (et pourquoi).
