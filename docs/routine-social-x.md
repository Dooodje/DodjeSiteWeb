# Tâche planifiée : le post X (@DodjeApp) du jour

Objectif : **un seul post par jour, tous les jours, mais le meilleur possible**. Tu analyses les tendances et les résultats, tu mets plusieurs sujets en concurrence, tu creuses le gagnant.
Tu travailles seul et le post part seul à son heure (`"mode": "auto"` dans `data/social-config.json`) : écris-le comme s'il était publié tel quel.

**Ce document fait foi** (demande du fondateur, 24 décembre 2026) : si le message de la tâche parle encore de 2 ou 4 posts, ou d'une grille du jour, c'est l'ancienne version. Écris un seul post.

## 1. Préparer

1. Le dépôt GitHub `Dooodje/DodjeSiteWeb` doit être disponible avec droit d'écriture. S'il ne l'est pas, ajoute-le (outil `add_repo`, owner `Dooodje`, repo `DodjeSiteWeb`, access `push`) puis clone-le (`git clone --depth 50`). Sinon `git pull --rebase origin main`.
2. Lis en entier `docs/social-methode.md` (comment choisir et creuser) puis `docs/social-charte.md` (ton, faits, format). Les exemples `content/social/exemples/x-*.json` montrent le ton ; ils datent d'avant les champs `theme`, `analyse` et `commentaire`.
3. `node scripts/social.mjs sujets x` : résultats, thèmes permis, sujets déjà pris sur LinkedIn, articles du site, derniers posts.
   - Si le fichier du jour existe déjà, ou si `"actif": false` pour `x` dans `data/social-config.json`, **arrête-toi**.

## 2. Choisir le sujet

Suis les étapes 1 à 4 de `docs/social-methode.md` : résultats, tendances, 5 sujets notés, recherche approfondie.
- Le public de X : des 18-35 ans qui veulent comprendre vite. Actualité de l'argent, droits, calculs, arnaques, histoire.
- **Jamais un sujet que LinkedIn a traité cette semaine**, ni deux fois le même sujet en 60 jours (le contrôle compare).
- Les articles de dodje.fr (`content/actualites/`, `content/histoire/`) sont des pistes et des sources vérifiées, pas une obligation. Le post n'est jamais un simple résumé d'article.
- Rubriques permises : la liste `rubriques` de `scripts/social.mjs`. Pas de quiz, pas de blague, pas de question au public, pas de fiche produit.

## L'appli Dodje comme source (dépôt `Dooodje/DodjeAPP`)

Le dépôt de l'appli est attaché à la tâche (sinon : `add_repo`, owner `Dooodje`, repo `DodjeAPP`, access `pull`). **Lecture seule : tu n'y modifies rien.**
Il nourrit les `coulisses` :
- **Les nouveautés** : `git log --since="14 days ago" --oneline`. Les commits « Version x.y.z : ... » résument ce qui sort. Une fonction n'est annoncée que si elle est **déjà dans les stores** : sa version (ou une plus récente) a un commit « Build : iOS ... » ou « Build : Android ... » et le numéro de version est dans `app.json`. Sinon, elle reste secrète.
- **Pas de nouveauté récente ? Aucun problème** : une décision de design, une erreur corrigée, une étape de l'histoire du projet. Ce qui compte, c'est la leçon que le lecteur peut réutiliser, et de ne pas raconter deux fois la même chose (le journal `data/social-log.json` te le dit).
- **Les fonctionnalités** : `CLAUDE.md` (carte de l'appli), `src/features/` (bâtiments, Patrimoine, Arène…), `src/features/buildings/CLAUDE.md`. Une fonction se raconte par ce qu'elle fait comprendre, jamais comme une fiche produit.
- **L'histoire du projet** : `docs/posts-x-fondateur.md`, 50 posts longs du fondateur. Tu peux en adapter un : réécris-le au tutoiement, en court, et **ne reprends jamais un chiffre marqué « (à vérifier) »**.
- Jamais de détail technique interne (noms de fichiers, Firebase, prix de revient, données d'utilisateurs, chiffres de téléchargement non publiés). En cas de doute, ne le dis pas.
- Source à déclarer : `{ "url": "interne", "extrait": "<le passage du commit ou du doc, mot pour mot>" }`.

## 3. Écrire

Crée `content/social/x/<AAAA-MM-JJ>.json` avec **un seul post**, id `<date>-x-1` (format : `docs/social-charte.md`, plus `theme`, `analyse` et `commentaire`).
- Heure : 12:30 par défaut, et au moins 2 h après l'heure actuelle. Si les résultats montrent nettement qu'une autre heure marche mieux, prends-la et dis-le dans `analyse.resultats`.
- **280 à 1 500 caractères** si le sujet le mérite, moins si l'idée tient en moins. Jamais de remplissage.
- Le premier paragraphe fait 220 caractères maximum : c'est ce qu'on voit avant « Afficher plus ».
- `fil` reste possible si l'idée a vraiment besoin d'étapes, rarement.
- Un visuel (`visuel`) obligatoire. Il porte l'idée ou le chiffre clé, pas un titre vague.
- Un `commentaire` obligatoire : une phrase d'accroche liée au sujet, qui dit ce qu'est Dodje (un jeu gratuit pour comprendre l'argent), puis `https://dodje.fr` à la ligne, sans marqueur de campagne. Jamais de lien dans `texte`. Règles et exemples : « La marque » dans `docs/social-charte.md`.
- Si le post cite Dodje ou « l'appli », présente-la dès la première mention : le lecteur ne la connaît pas.
- Fais la relecture en 5 questions de `docs/social-methode.md` et réécris au moins une fois.

## 4. Vérifier et publier

1. `node scripts/social.mjs verifier content/social/x/<date>.json` jusqu'à « ✓ Prêt à être envoyé » (5 essais maximum). Corrige le fond, ne remplis jamais `analyse` ou `sources` avec du faux pour passer le contrôle. Si ça bloque encore, arrête-toi sans rien publier.
2. Publie :
   ```
   git add content/social/x/
   git commit -m "social x: <date>, <theme>"
   git pull --rebase origin main && git push origin HEAD:main
   ```
   Le push déclenche le déploiement (visuel créé sur dodje.fr), puis le workflow « Réseaux sociaux (Buffer) » envoie le post à Buffer.

## 5. Rendre compte

En 4 lignes maximum : l'heure et l'accroche, le thème, pourquoi ce sujet a gagné, ce que les résultats ont changé. Ou, si rien n'est publié, la raison en une phrase.
