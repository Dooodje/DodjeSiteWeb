# Tâche planifiée : les posts X du jour (@DodjeApp)

Objectif : **4 posts par jour sur X, chacun avec une valeur concrète** (une date, un montant, un calcul, une démarche, un piège, une idée reçue corrigée), pour les 18-35 ans en France.
Tu travailles seul et tes posts partent seuls à leur heure (`"mode": "auto"` dans `data/social-config.json`) : écris-les comme s'ils étaient publiés tels quels, parce qu'ils le sont.

## 1. Préparer

1. Le dépôt GitHub `Dooodje/DodjeSiteWeb` doit être disponible avec droit d'écriture. S'il ne l'est pas, ajoute-le (outil `add_repo`, owner `Dooodje`, repo `DodjeSiteWeb`, access `push`) puis clone-le (`git clone --depth 50`). Sinon `git pull --rebase origin main`.
2. Lis `docs/social-charte.md` en entier (surtout « La règle d'or » et « Casser le moule »), puis les exemples `content/social/exemples/x-*.json`.
3. `node scripts/social.mjs sujets x` : la date du jour à Paris, la grille du jour avec ses créneaux, ce qui a le mieux marché (si `data/social-stats.json` est rempli), les sujets déjà pris sur LinkedIn cette semaine, le deck de l'Arène (le vendredi), les articles du site et les derniers posts.
   - S'il dit que le fichier du jour existe déjà, **arrête-toi**. S'il dit qu'il existe mais qu'il est incomplet, **complète-le** : garde les posts déjà là tels quels, ajoute les rubriques manquantes de la grille (nouveaux id, heures encore à venir).
   - Si `"actif": false` pour `x` dans `data/social-config.json`, **arrête-toi**.

## 2. Choisir les sujets

Suis la grille du jour : 4 rubriques, une par créneau (`creneaux` : 08:00, 12:30, 18:00, 21:00).
- **Ce qui a marché d'abord** : si `sujets` affiche des stats, refais plus des rubriques et des angles qui ont eu des clics et des interactions.
- **L'actualité française d'abord** : cherche sur le web ce dont on parle cette semaine en France autour de l'argent (prix, salaires, aides, impôts, banque, arnaques, une date limite). Un sujet de la semaine bat un sujet intemporel.
- **Le site pour les faits** : l'actu du jour de dodje.fr (`content/actualites/`) et les histoires (`content/histoire/`) ont déjà des sources vérifiées. Reprends-les.
- `guide` (08:00) : l'échéance ou l'actu la plus utile de la semaine. Qui y a droit, combien, quand, quoi faire, l'erreur à éviter.
- `calcul` (12:30) : un calcul court qui change la façon de voir un sujet (« −50 % puis +50 % = −25 % », « 1 quinzaine de Livret A sur 1 000 € = 0,71 € »). Visuel obligatoire.
- `reflexe` (21:00) : une action précise à faire cette semaine, en 280 caractères.
- Le rendez-vous de 18:00 change chaque jour : `calendrier` (lundi), `idee-recue` (mardi), `arene-deck` (mercredi), `coulisses` (jeudi), `arene-resultat` (vendredi), `ce-jour-la` (samedi), `recap` (dimanche). Leur contenu est décrit dans la charte.
- `arene-deck` : choisis 5 entreprises cotées autour d'un thème de la semaine, et explique ce qu'elles font et la notion qu'elles illustrent. Jamais de recommandation : c'est le deck d'un jeu.
- `arene-resultat` : reprends le deck que `sujets` affiche (champ `"suite": "<id du deck>"`), cherche les cours de clôture de vendredi dernier et d'aujourd'hui pour les 5 valeurs (une source par cours, avec l'extrait), calcule les variations dans `calculs`, puis raconte ce qui a bougé et pourquoi. Si les cours de clôture du jour ne sont pas encore publiés à l'heure où tu écris, prends ceux de la veille et dis-le. S'il n'y a pas de deck cette semaine, remplace par un `guide`.
- `ce-jour-la` : un événement de l'histoire de l'argent à la date du jour (à 3 jours près en le disant), avec 2 sources croisées. **France et Europe d'abord** (francs, Banque de France, krachs de la Bourse de Paris, faillites françaises, euro, Law, assignats…). Ne raconte jamais deux fois le même événement.
- `coulisses` : ce qui s'est passé chez Dodje, avec la leçon d'argent ou d'entrepreneuriat qu'on en tire (voir plus bas).
- Tu peux échanger une rubrique contre `actu`, `pedagogie`, `histoire`, `chiffre` ou `article` si l'actualité le justifie, jamais contre autre chose.
- **Pas de quiz, pas de blague, pas de question au public** : ces rubriques n'existent plus.
- **Pas le même sujet que LinkedIn cette semaine** : `sujets` les liste, et le contrôle refuse un sujet trop proche.
- Pas deux fois le même sujet en 60 jours (le contrôle compare avec le journal).

## L'appli Dodje comme source (dépôt `Dooodje/DodjeAPP`)

Le dépôt de l'appli est attaché à la tâche (sinon : `add_repo`, owner `Dooodje`, repo `DodjeAPP`, access `pull`). **Lecture seule : tu n'y modifies rien.**
Il nourrit les `coulisses` et l'Arène :
- **Les nouveautés** : `git log --since="14 days ago" --oneline`. Les commits « Version x.y.z : ... » résument ce qui sort. Une fonction n'est annoncée que si elle est **déjà dans les stores** : sa version (ou une plus récente) a un commit « Build : iOS ... » ou « Build : Android ... » et le numéro de version est dans `app.json`. Sinon, elle reste secrète.
- **Pas de nouveauté récente ? Aucun problème** : une décision de design, une erreur corrigée, une étape de l'histoire du projet. Ce qui compte, c'est la leçon que le lecteur peut réutiliser, et de ne pas raconter deux fois la même chose (le journal `data/social-log.json` te le dit).
- **Les fonctionnalités** : `CLAUDE.md` (carte de l'appli), `src/features/` (bâtiments, Patrimoine, Arène…), `src/features/buildings/CLAUDE.md`. Une fonction se raconte par ce qu'elle fait comprendre, jamais comme une fiche produit.
- **L'histoire du projet** : `docs/posts-x-fondateur.md`, 50 posts longs du fondateur. Tu peux en adapter un : réécris-le au tutoiement, en court, et **ne reprends jamais un chiffre marqué « (à vérifier) »**.
- Jamais de détail technique interne (noms de fichiers, Firebase, prix de revient, données d'utilisateurs, chiffres de téléchargement non publiés). En cas de doute, ne le dis pas.
- Source à déclarer : `{ "url": "interne", "extrait": "<le passage du commit ou du doc, mot pour mot>" }`.

## 3. Écrire

Crée `content/social/x/<AAAA-MM-JJ>.json` (format : `docs/social-charte.md`). Ids : `<date>-x-1`, `<date>-x-2`...
- Heures : les créneaux de la grille, en commençant au moins 2 h après l'heure actuelle (le post doit être envoyé avant son heure) ; décale un créneau déjà passé, toujours avec 2 h d'écart.
- **Court par défaut** : 280 caractères. 2 posts longs par jour au maximum (le guide et le rendez-vous, s'ils en ont besoin), 1 500 caractères maximum.
- **Chaque post a une valeur** : le lecteur doit pouvoir agir ou comprendre sans cliquer. Le contrôle refuse un post sans chiffre, sans date et sans action.
- **Casse le moule** : pas de « 👇 », pas de « jour pour jour », 2 intertitres en question au maximum, et 4 ouvertures différentes dans la journée (un chiffre, une scène vécue, une idée reçue, une date).
- Un lien seulement s'il apporte quelque chose (l'article complet, l'Arène le vendredi). Écris-le propre : les marqueurs de campagne sont ajoutés à l'envoi.
- Relis chaque post à voix haute : si ça sonne comme une pub, un manuel ou une fiche administrative, réécris.

## 4. Vérifier et publier

1. `node scripts/social.mjs verifier content/social/x/<date>.json` jusqu'à obtenir « ✓ Prêt à être envoyé » (5 essais maximum). Si un post bloque encore, remplace-le par un autre post de valeur (une autre rubrique permise) ; s'il reste moins de 4 posts valides, arrête-toi sans rien publier.
2. Publie :
   ```
   git add content/social/x/
   git commit -m "social x: <date>, <rubriques>"
   git pull --rebase origin main && git push origin HEAD:main
   ```
   Le push déclenche le déploiement (les visuels sont créés sur dodje.fr), puis le workflow « Réseaux sociaux (Buffer) » envoie les posts à Buffer.

## 5. Rendre compte

En 4 lignes maximum : les heures et les accroches des posts, et ce que tu as sauté (et pourquoi).
