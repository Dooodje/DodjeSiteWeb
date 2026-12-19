# Format d'un article (fichier JSON)

Un article = un fichier `content/actualites/<slug>.json`, `content/histoire/<slug>.json` ou `content/blog/<slug>.json`.
Exemple complet : `content/histoire/tulipomanie-1637-premiere-bulle-speculative.json`.

```
node scripts/contenu.mjs verifier content/histoire/mon-article.json   # contrôle, n'écrit rien
node scripts/contenu.mjs publier  content/histoire/mon-article.json   # crée la page, met à jour les hubs et le journal (jamais l'accueil)
node scripts/contenu.mjs sujets histoire                              # ce qui est déjà publié
node scripts/contenu.mjs liens                                        # pages internes qu'on peut lier
node scripts/contenu.mjs perimees                                     # actus dont la date limite du titre est passée
```

| Champ | Obligatoire | Règle |
|---|---|---|
| `kind` | oui | `"actu"`, `"histoire"` ou `"blog"` |
| `slug` | oui | 3 à 12 mots, minuscules, sans accents, tirets. Contient le mot-clé. Ne change plus jamais une fois publié. |
| `kicker` | oui | Rubrique courte (32 caractères max) : « Impôts », « Épargne », « Bulles et krachs », « Crypto »... |
| `title` | oui | 30 à 55 caractères, mot-clé au début, la réponse (date, montant) dedans. Sans « \| Dodje » (ajouté automatiquement). Fin vague refusée (« ce qui change », « la suite »...). |
| `primaryKeyword` | oui | La requête Google visée (« tulipomanie », « prime de noël 2026 »). |
| `metaDescription` | oui | 110 à 158 caractères, donne la réponse et un chiffre, finit par un point. |
| `bluf` | oui | Chapô « En bref », 25 à 80 mots, répond à la question avec le chiffre clé et la date. |
| `keyFigures` | non | 0 à 4 `{ "value": "10 000 florins", "label": "..." }` affichés en cartes. |
| `keyPoints` | oui | 3 à 5 phrases « À retenir ». |
| `sections` | oui | 4 à 8 `{ "h2": "...", "html": "..." }`. Balises autorisées : p, ul, ol, li, strong, em, a, table, thead, tbody, tr, th, td, br, blockquote. Chaque section commence par `<p><strong>réponse directe</strong> ...`. |
| `lesson` | histoire | « La leçon pour ton argent » : 15 mots minimum, concrète. |
| `definitions` | non | 0 à 4 `{ "term", "definition" }`. |
| `faq` | oui | 3 à 6 `{ "question", "answer" }`. |
| `internalLinks` | oui | 2 à 5 `{ "href": "/guides/...", "label" }`, href pris dans `contenu.mjs liens`. |
| `sources` | oui | 2 à 8 `{ "label", "url", "extrait" }`. L'extrait (15 mots minimum) reprend les phrases de la source qui contiennent les chiffres utilisés. URL https exacte. |
| `calculs` | non | Calculs faits à partir des sources (« 3,5 % de 1 000 florins = 35 florins »), pour que la garde accepte les chiffres dérivés. |
| `eventDate` | non | Histoire : date de l'événement (AAAA-MM-JJ). |
| `update` | non | `true` pour republier une page existante (même slug) en gardant sa date de publication. |

Longueur : 650 à 1 600 mots pour une actu, 800 à 2 000 pour une histoire, 900 à 1 800 pour un article de blog. Aucune phrase de plus de 25 mots (la garde la refuse).

Ce que le script fait à la publication :
- page HTML dans le design éditorial, titre « … | Dodje », auteur Dodje Solutions, données structurées (NewsArticle ou Article, FAQPage), image (créée au déploiement) ;
- carte en tête du hub (`/actualites`, `/histoire` ou `/blog`) (rien n'est ajouté sur l'accueil : son contenu visible ne change jamais) ;
- entrée dans le journal (`data/actu-auto-log.json`, `data/histoire-log.json` ou `data/blog-auto-log.json`), repris par le sitemap, le sitemap Google News (actus), le flux RSS et llms.txt au déploiement ;
- maillage : le bloc « À lire ensuite » prend les pages les plus proches du sujet, complétées par l'actu (ou l'histoire) précédente et suivante. À chaque publication et à chaque déploiement, tous les articles JSON sont re-rendus avec l'inventaire du jour (sans changer leur fond ni leur date de mise à jour) : un nouvel article est lié dès sa sortie par celui d'avant ;
- données structurées : NewsArticle ou Article (avec `citation` = tes sources), FAQPage et BreadcrumbList (Dodje › rubrique › article) ;
- au déploiement : IndexNow (Bing, Yandex, Seznam...) reçoit les nouvelles URL.
