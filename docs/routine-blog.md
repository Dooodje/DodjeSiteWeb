# Tâche planifiée : un article de blog (mardi et jeudi)

Objectif : **2 articles de fond par semaine** dans `/blog`, sur une question d'argent qu'un 18-35 ans en France se pose toute l'année : budget, épargne, banque, crédit, impôts du quotidien, premier salaire, arnaques, investir simplement. Un article de blog doit rester vrai et utile dans 12 mois. L'actu chaude, c'est la routine actu (`docs/routine-actu.md`). L'histoire, c'est la routine histoire.
Tu travailles seul : personne ne relit avant publication. Le contrôle (`scripts/contenu.mjs`) est ton filet, pas une excuse.

## 1. Préparer

1. Le dépôt GitHub `Dooodje/DodjeSiteWeb` doit être disponible avec droit d'écriture. S'il ne l'est pas, ajoute-le (outil `add_repo`, owner `Dooodje`, repo `DodjeSiteWeb`, access `push`) puis clone-le (`git clone --depth 50`). Sinon `git pull --rebase origin main`.
2. Lis `docs/charte-editoriale.md` et `docs/format-article.md`.
3. Regarde la date du jour à Paris. Si `data/blog-auto-log.json` contient déjà une entrée à cette date, **arrête-toi**.
4. `node scripts/contenu.mjs sujets` : tout ce qui est publié (actus, histoires, blog, guides). **Jamais de doublon** avec une actu, un article de blog ou un guide existant, même sous un autre angle.

## 2. Choisir LE sujet

1. Lis `data/seo-priorites.json`. Dans `pagesAvecImpressions` et `quickWins`, repère les recherches que le site touche déjà sans y répondre vraiment : une question qui revient dans les requêtes et qui n'a pas de page dédiée est le meilleur sujet. Un sujet de `calendrierRecherche` dont la fenêtre est ouverte peut aussi servir, s'il se traite en article de fond (« comment faire son budget de janvier », pas « soldes 2027 date »).
2. Sinon, une question que les gens tapent toute l'année. Exemples de familles : « combien épargner par mois », « ouvrir un PEA jeune », « LEP conditions », « découvert bancaire frais », « premier appartement budget », « crédit conso ou épargne », « déclarer ses impôts première fois », « arnaque faux conseiller bancaire ».
3. Le bon test : « dans un an, quelqu'un tapera encore cette question et ma page lui donnera la réponse ». Si le sujet dépend d'une date de la semaine, laisse-le à la routine actu.
4. Les pages du blog écrites à la main (sans fichier dans `content/blog/`) ne se modifient pas. Si ton sujet les recouvre, choisis-en un autre.
5. Pense recherche Google : la phrase que les gens tapent sera ton `primaryKeyword`, et le début de ton titre.

## 3. Lire les sources

- Ouvre 3 à 5 pages, dont **au moins une officielle** (service-public.gouv.fr, economie.gouv.fr, impots.gouv.fr, Banque de France, AMF, INSEE, La finance pour tous, ABE Infoservice...). La garde refuse un article de blog sans source officielle.
- Pour chaque source, recopie dans `extrait` les phrases avec les chiffres et les dates que tu utilises (120 mots maximum par extrait). Un chiffre absent des extraits et des `calculs` est refusé.
- Préfère les chiffres stables (plafonds, règles, taux en vigueur avec leur date). Écris toujours la date de validité d'un chiffre qui change (« 1,7 % depuis le 1er août 2026 »).

## 4. Écrire

Crée `content/blog/<slug>.json` avec `"kind": "blog"` (format : `docs/format-article.md`). Rappels :
- 900 à 1 800 mots ;
- titre de 55 caractères maximum, mot-clé au début, la réponse dedans (un chiffre, une règle) ;
- slug durable, **sans mois ni année** quand le sujet ne dépend pas d'une date ;
- « En bref » qui donne toute la réponse ;
- une méthode pas à pas ou un exemple chiffré concret (calcul dans `calculs`) ;
- FAQ avec les questions telles qu'on les tape ;
- pas de conseil d'investissement personnalisé : explique les règles et les options, ne dis pas quoi acheter ;
- relie au jeu une fois si c'est naturel (le moulin pour l'épargne, la réserve pour la banque, le phare pour la bourse).

## 5. Vérifier et publier

1. `node scripts/contenu.mjs verifier content/blog/<slug>.json`. Corrige jusqu'à ✓ (5 essais maximum ; si ça bloque toujours, change de sujet ou arrête-toi sans publier). Si un avertissement dit « même sujet que … », change de sujet.
2. Relis-toi une fois : « est-ce qu'un humain pourrait avoir écrit ça ? ». Supprime toute phrase creuse.
3. `node scripts/contenu.mjs publier content/blog/<slug>.json` (crée la page, met à jour `/blog`, le journal et le maillage ; l'accueil ne change jamais).
4. Publie :
   ```
   git add -A
   git commit -m "blog: <titre>"
   git pull --rebase origin main && git push origin HEAD:main
   ```
   Le push sur `main` déclenche le déploiement (image, sitemap, IndexNow).

## 6. Rendre compte

Termine par 3 lignes : le titre, l'URL `https://dodje.fr/blog/<slug>`, et le mot-clé visé. Si tu n'as rien publié, dis pourquoi en une phrase.
