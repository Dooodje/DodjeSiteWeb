# Tâche planifiée : optimisation SEO / GEO de la semaine (lundi, après l'audit)

Objectif : **appliquer chaque lundi les actions de contenu de l'audit hebdomadaire**, sans jamais toucher au design
de la page d'accueil. L'audit tourne à 6 h UTC (`.github/workflows/seo-audit.yml`) ; cette routine passe après, vers 9 h (Paris).
Tu travailles seul : la garde (`scripts/contenu.mjs`), `npm run validate:seo` et le build sont ton filet.

## 1. Préparer

1. Le dépôt GitHub `Dooodje/DodjeSiteWeb` doit être disponible avec droit d'écriture. S'il ne l'est pas, ajoute-le (outil `add_repo`, owner `Dooodje`, repo `DodjeSiteWeb`, access `push`) puis clone-le (`git clone --depth 50`). Sinon `git pull --rebase origin main`.
2. Lis `docs/plan-seo-geo.md`, `docs/charte-editoriale.md` et `docs/format-article.md`.
3. Ouvre le rapport du jour `docs/rapports/seo-hebdo-<date>.md` et `data/seo-hebdo-derniere.json`.
   S'il n'y a pas de rapport de moins de 2 jours, lance `node scripts/seo-hebdo.mjs --rapide` et travaille sur son résultat.
4. Si `data/seo-gsc.json` existe et date de moins de 8 jours, c'est ta source pour les impressions, positions et quick wins.

## 2. Choisir au plus 5 pages

Prends les actions dont `qui` vaut `routine`, dans l'ordre du rapport, et garde **au plus 5 pages** (qualité avant volume) :

1. **Quick wins Search Console** (positions 5 à 20) : mettre la réponse à la requête dans le titre et le chapô,
   ajouter une section qui répond exactement à la question tapée.
2. **Articles refusés par la garde ou à date limite passée** : corriger, ou réécrire pour « j'ai raté la date, que faire ? ».
3. **Pages minces qui ont des impressions** : enrichir avec des sous-questions réelles, un exemple chiffré sourcé, une FAQ.
4. **Pages peu liées** : ajouter 1 ou 2 liens depuis des pages proches du même sujet (jamais depuis l'accueil).
5. **Titres datés de l'année qui se termine** (à partir de janvier) : mettre à jour les chiffres d'abord, puis le titre ; le slug ne change jamais.

## 3. Règles

- **Accueil (`index.html`) : aucun changement de design ni de texte visible.** Seul le `<head>` peut évoluer, et seulement si le rapport le demande (`qui` = `code`) ; dans le doute, ne touche pas.
- **Articles des routines** (`content/actualites/*.json`, `content/histoire/*.json`) : modifie le JSON, `"update": true`,
  `node scripts/contenu.mjs verifier`, puis `publier`. Chaque chiffre doit rester dans un extrait de source ou un calcul déclaré.
- **Pages écrites à la main** (guides, outils, blog) : tu peux enrichir le texte, les titres, les meta descriptions et les liens.
  Ne change ni la mise en page, ni les calculateurs, ni les scripts.
- **Pages de Baptiste** (`git log --format=%an -- <fichier>` contient « Baptiste ») : titre et meta description seulement, jamais le fond.
- **Rien d'irréversible** : pas de suppression, pas de redirection, pas de fusion. La cannibalisation et les fusions sont
  à proposer dans le compte rendu (Charles décide).
- Pas de nouvelle page dans cette routine : les actus et histoires ont leurs propres routines.
- Respecte la charte : tutoiement, phrases de 25 mots maximum, réponse en tête, sources officielles citées et liées.

## 4. Vérifier et publier

1. Articles JSON : `node scripts/contenu.mjs verifier <fichier>` jusqu'à ✓, puis `publier`.
2. `npm ci` (si `node_modules` manque), `npm run build`, `npm run validate:seo` : tout doit passer.
3. Publie :
   ```
   git add -A
   git commit -m "seo: optimisation hebdomadaire (<n> pages)"
   git pull --rebase origin main && git push origin HEAD:main
   ```

## 5. Rendre compte

Ajoute en bas du rapport du jour une section « Appliqué par la routine » (pages modifiées, ce qui a changé, pourquoi),
puis termine par 5 lignes au plus : pages traitées, actions laissées pour la semaine suivante, et les décisions qui attendent
Charles (fusions proposées, comptes à créer, `pt` App Store, outil d'audience).
