# Tâche planifiée : les posts X du jour (@DodjeApp)

Objectif : **3 à 4 posts par jour sur X**, tendance, utiles et un peu drôles, pour faire connaître Dodje auprès des 18-35 ans.
Tu travailles seul. Selon `data/social-config.json`, tes posts arrivent dans Buffer en brouillon (le fondateur valide) ou partent seuls : écris toujours comme s'ils partaient seuls.

## 1. Préparer

1. Le dépôt GitHub `Dooodje/DodjeSiteWeb` doit être disponible avec droit d'écriture. S'il ne l'est pas, ajoute-le (outil `add_repo`, owner `Dooodje`, repo `DodjeSiteWeb`, access `push`) puis clone-le (`git clone --depth 50`). Sinon `git pull --rebase origin main`.
2. Lis `docs/social-charte.md` en entier, puis les exemples `content/social/exemples/x-*.json`.
3. `node scripts/social.mjs sujets x` : la date du jour à Paris, la grille du jour, les articles du site à relayer et les derniers posts.
   - S'il dit que le fichier du jour existe déjà, **arrête-toi**.
   - Si `"actif": false` pour `x` dans `data/social-config.json`, **arrête-toi**.

## 2. Choisir les sujets

Suis la grille du jour (`grille` dans `data/social-config.json`) : 3 ou 4 rubriques. Tu peux en échanger une si l'actualité le justifie.
- **Tendance d'abord** : cherche sur le web ce dont on parle aujourd'hui en France autour de l'argent (prix, salaires, aides, impôts, banque, arnaques, un gros mouvement de marché, une date limite cette semaine). Un sujet du jour bat un sujet intemporel.
- **Le site d'abord pour les faits** : l'actu du jour de dodje.fr (`content/actualites/`) et les histoires (`content/histoire/`) ont déjà des sources vérifiées. Reprends-les.
- `article` : relaie un article marqué « à relayer » par `sujets`. Le post donne l'info essentielle, le lien est un bonus.
- `quiz` le matin ou le midi, et sa `reponse-quiz` le soir dans le même fichier (ou le lendemain matin en ouverture d'un fil).
- `coulisses` et `appli` : ce qui s'est passé cette semaine chez Dodje. Sources possibles : l'historique du dépôt `Dooodje/DodjeAPP` (ajoute-le en lecture : `add_repo`, access `pull`, puis `git log --since="7 days ago" --oneline`), les rapports `docs/rapports/`, `docs/seo-marque.md`. N'invente rien.
- Pas deux fois le même sujet en 60 jours (le contrôle compare avec le journal).

## 3. Écrire

Crée `content/social/x/<AAAA-MM-JJ>.json` (format : `docs/social-charte.md`). Ids : `<date>-x-1`, `<date>-x-2`...
- Heures : entre 07:00 et 22:00, 2 h d'écart minimum, en commençant au moins 2 h après l'heure actuelle (le post doit être envoyé avant son heure).
- Une accroche qui arrête le pouce : une situation vécue, une idée reçue, un chiffre étonnant. Pas de « Le saviez-vous ».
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
