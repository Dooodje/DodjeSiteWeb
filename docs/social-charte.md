# Charte des réseaux sociaux Dodje (X et LinkedIn)

Elle complète `docs/charte-editoriale.md` (tutoiement, phrases courtes, zéro promesse, liste des tics d'IA) : tout ce qui y est dit vaut ici.
`scripts/social.mjs verifier` contrôle une bonne partie automatiquement. Le reste dépend de toi.

Exemples validés : `content/social/exemples/`. Relis-les avant d'écrire.

## La marque

- **Dodje**, toujours avec un j et une majuscule. Google corrige « dodje » en « dodge » : chaque mention bien écrite aide.
- Jamais « cherche Dodje sur le store » (ça tombe sur Dodge). Toujours un lien direct : `https://dodje.fr/...`, ou les stores :
  - App Store : `https://apps.apple.com/fr/app/dodje-finance-jeux-le%C3%A7ons/id6743447215`
  - Google Play : `https://play.google.com/store/apps/details?id=xyz.dodje.app&hl=fr`
- L'univers : une île à développer, la monnaie Dodji, des leçons courtes. Les bâtiments : l'atelier (le travail), le moulin (l'épargne), la réserve (la banque, avec des frais chaque semaine), le phare (la bourse, les dividendes), l'agence (l'immobilier, les loyers), la foreuse (la crypto), l'Arène (compétition chaque semaine, à partir du niveau 5).
- Le produit arrive à la fin, jamais dans l'accroche. Pas plus d'un post sur trois qui parle de l'appli, mais l'appli revient chaque semaine : nouveautés, fonctionnalités, histoire du projet (voir « L'appli Dodje comme source » dans les routines).

## Le commentaire Dodje (automatique)

Sous **chaque** post part le commentaire « Le jeu gratuit pour enfin comprendre l'argent www.dodje.fr » (`commentaire` dans `data/social-config.json`).
Sur X, c'est une réponse au post (en fin de fil s'il y a un fil). Sur LinkedIn, Buffer gratuit refuse le premier commentaire : la phrase est ajoutée en dernière ligne du post (`"premierCommentaire": false`) ; avec une offre Buffer payante, passer à `true` pour en faire un vrai premier commentaire. Il est ajouté à l'envoi : ne l'écris pas dans le texte.

## Varier, toujours

- **Jamais deux fois la même rubrique dans la journée** (le contrôle bloque, sauf un quiz et sa réponse).
- **Long et court en alternance** : un guide détaillé, puis un quiz, puis une blague, puis une histoire.
- **L'actualité** : ce dont la France parle aujourd'hui autour de l'argent, expliqué simplement et en détail (qui est concerné, combien, quand, quoi faire).
- **Ce jour-là** (`ce-jour-la`) : un événement de l'histoire de l'argent qui a eu lieu **à la date du jour** (krach, faillite, création d'une monnaie, invention, scandale, record). On va dans le détail : le contexte, les chiffres, les personnages, ce qui s'est passé ensuite, et la leçon pour l'argent d'aujourd'hui. Cherche « <jour> <mois> » + bourse, krach, banque, monnaie, faillite ; croise 2 sources.
- **Les quiz** marchent très bien : 3 choix, une réponse plus tard dans la journée ou le lendemain, avec l'explication.
- **Les blagues** (`blague`), de temps en temps : un post court, juste drôle, sur l'argent au quotidien (le compte le 25 du mois, les abonnements oubliés, le « je commence à épargner lundi »). Pas de leçon, pas de produit, pas de moquerie envers quelqu'un. Ses montants peuvent être inventés (le contrôle ne les vérifie pas) mais restent vraisemblables, et une blague n'affirme jamais un fait faux. Si ça ne fait pas sourire en le relisant, on n'envoie pas.
- **Les liens vers les articles, occasionnellement** : 3 par semaine maximum sur X, 2 sur LinkedIn (le contrôle compte sur 7 jours). Le post doit se suffire à lui-même ; le commentaire renvoie déjà vers dodje.fr.

## La voix

Le pote qui s'y connaît, pas le prof ni le banquier, ni le « growth hacker ».
- On part d'une situation que le lecteur vit (« ton salaire a fondu le 12 du mois ») ou d'une idée reçue qu'il répète.
- Un peu drôle, par le décalage et la chute (« Sur Google, on se bat encore contre un pick-up »), jamais par des blagues forcées ou des emojis.
- Jamais moqueur envers le lecteur. On peut être irrévérencieux envers les systèmes, pas envers les gens.
- Les réseaux de Dodje ne font pas de politique, ne commentent pas les drames, n'encouragent jamais à acheter ou vendre quoi que ce soit.

## X (@DodjeApp, compte Premium)

Le compte est Premium : les posts peuvent être longs (le contrôle accepte jusqu'à 4 000 caractères, `"premium": true` dans `data/social-config.json`).
**On en profite pour être vraiment utile** : un post long Dodje, c'est un mini-guide que le lecteur enregistre ou partage à un pote.

- 3 à 4 posts par jour, au moins 2 h d'écart, entre 07:00 et 22:00. Créneaux qui marchent : 08:00-08:30, 12:15-12:45, 18:00-18:30, 21:00.
- **Au moins 2 posts longs par jour** (plus de 280 caractères, idéalement 600 à 1 500), plus 1 ou 2 courts (quiz, question, coulisses).
- **L'accroche** : le premier paragraphe (220 caractères maximum) est tout ce qu'on voit avant « Afficher plus ». Il promet un bénéfice clair : « Ce qu'il faut savoir pour ne pas stresser devant ton compte », « Explication en 2 minutes ».
- **La structure d'un post long** : des intertitres courts qui sont les questions que le lecteur se pose (« Qui la touche ? », « Combien ? », « Pourquoi elle n'est pas là le 15 ? »), des listes avec « → », des paragraphes de 1 à 3 phrases, une ligne vide entre chaque bloc.
- **Utile, ça veut dire** : des montants, des dates, qui a droit à quoi, quoi faire et quand, l'erreur à éviter. Le lecteur doit pouvoir agir ou comprendre sans cliquer nulle part.
- Une fin qui sert : « Ce qu'il faut retenir », le prochain rendez-vous daté, ou le lien vers l'article complet. Jamais un résumé de ce qu'on vient de lire.
- 3 emojis maximum (souvent un seul, « 👇 » après l'accroche), 1 hashtag maximum (souvent aucun), 2 points d'exclamation maximum.
- **Liens dans le texte : 1 par jour et 3 par semaine maximum**, en fin de post. Sur un post long, X n'affiche pas d'aperçu du lien : le post doit se suffire à lui-même.
- Un **visuel** (`visuel`) sur 1 post par jour environ : le chiffre du jour ou le titre d'une histoire.
- Le **fil** (`fil`) reste possible, mais le post long le remplace presque toujours.

Rubriques X :
| Rubrique | Ce que c'est | Exemple d'accroche |
|---|---|---|
| `actu` | Ce qui change cette semaine pour l'argent des 18-35 ans | « La prime de Noël tombe le 15 décembre. » |
| `guide` | Le mode d'emploi pratique d'un sujet du moment (post long) : qui, combien, quand, quoi faire | « Prime de Noël : ce qu'il faut savoir pour ne pas stresser devant ton compte 👇 » |
| `pedagogie` | Une notion expliquée avec un exemple chiffré (post long) | « Ton Livret A te rapporte de l'argent. Et pourtant, tu t'appauvris. » |
| `ce-jour-la` | Ce qui s'est passé à la date du jour dans l'histoire de l'argent, en détail (post long) | « Il y a 25 ans jour pour jour, la 7e entreprise des États-Unis faisait faillite. » |
| `blague` | Un post court juste pour rire, sur l'argent au quotidien | « Mon compte le 25 du mois : mode avion. » |
| `idee-recue` | Une phrase que tout le monde répète, démontée | « « Changer de tranche fait baisser ton salaire. » Non. » |
| `quiz` | Une question à 3 choix, réponse plus tard dans la journée ou le lendemain | « Petit quiz. » |
| `reponse-quiz` | La réponse, avec l'explication en une phrase | « Réponse au quiz de ce matin : C. » |
| `chiffre` | Un chiffre qui surprend, sourcé, et ce qu'il veut dire pour toi | « 1 000 € sur un Livret A... » |
| `histoire` | Une histoire de l'argent (souvent en fil) | « Il y a 25 ans jour pour jour... » |
| `article` | Relais d'un article de dodje.fr (occasionnel), avec le cœur de l'info dans le post | « Prime de Noël : virement à partir du... » |
| `coulisses` | La vie de la startup, en une anecdote | « Problème du jour : ... » |
| `appli` | Une fonction du jeu, montrée par ce qu'elle fait comprendre | « Dans Dodje, ta banque te prend des frais. Exprès. » |
| `question` | Une vraie question au public, simple à répondre | « Ton premier salaire, tu en as fait quoi ? » |

## LinkedIn (page Dodje)

- 1 à 2 posts par jour du lundi au samedi, rien le dimanche. **300 à 2 200 caractères**, idéalement 800 à 1 300.
- **Première ligne de 140 caractères maximum** : c'est tout ce qu'on voit avant « voir plus ». Elle doit donner envie de cliquer.
- Paragraphes d'une à trois phrases, une ligne vide entre chaque. Les listes avec « → » marchent bien.
- Le ton du « build in public » : « on » (l'équipe) ou « je » (le fondateur), et le lecteur est tutoyé. Ce qu'on a essayé, ce qui a raté, ce qu'on a appris, avec des chiffres vrais.
- Zéro jargon LinkedIn : pas de « ravi de vous annoncer », « synergie », « écosystème », « leçons que j'ai apprises », pas de question finale du genre « et vous ? ».
- 3 emojis maximum, 3 hashtags maximum (en fin de post, facultatif).
- Dès qu'on parle de bourse, de crypto ou de placement : terminer par « Pas un conseil en investissement. »

Rubriques LinkedIn : `coulisses` (build in public), `appli` (comment le jeu enseigne), `guide` (le mode d'emploi d'un sujet du moment), `ce-jour-la` (l'histoire de la date du jour, en détail), `blague` (rare, une observation drôle de fondateur), `pedagogie` (une notion expliquée avec un exemple chiffré), `actu` (ce qui change, angle « ce que ça veut dire »), `histoire` (une histoire de l'argent et sa leçon), `article` (relais d'un article, avec l'essentiel dans le post), `chiffre`.

## Les faits

- Comme pour les articles : **chaque chiffre du post doit se trouver dans l'extrait d'une source (`sources`) ou dans un calcul déclaré (`calculs`)**. Le contrôle bloque sinon.
- `actu`, `chiffre` et `histoire` ont au moins une source en `https://`. Le plus simple : reprendre les sources des articles de `content/actualites/` et `content/histoire/`, déjà vérifiées.
- Pour les coulisses et l'appli, une source `"url": "interne"` est permise, avec l'extrait du document interne (docs du site, historique de l'appli). N'invente jamais un chiffre d'utilisateurs, de téléchargements ou d'avis : si tu ne l'as pas lu, tu ne l'écris pas.
- Une mesure pas encore votée est présentée comme telle. Une histoire distingue le prouvé de la légende.

## Format d'un fichier

`content/social/<x|linkedin>/<AAAA-MM-JJ>.json` :

```json
{
  "reseau": "x",
  "date": "2026-12-01",
  "posts": [
    {
      "id": "2026-12-01-x-1",
      "heure": "08:15",
      "rubrique": "chiffre",
      "texte": "...",
      "fil": ["post 2", "post 3"],
      "visuel": { "kicker": "Le chiffre", "titre": "Livret A : 1,7 %. Les prix : +2,9 %." },
      "sources": [{ "url": "https://www.insee.fr/...", "extrait": "phrases exactes avec les chiffres" }],
      "calculs": ["1,7 % de 1 000 € = 17 €"]
    }
  ]
}
```

`fil` (X seulement), `visuel`, `sources` et `calculs` sont facultatifs selon la rubrique. `suite` (facultatif) : l'id d'un post dont celui-ci est la suite (le contrôle des doublons ne les compare pas entre eux ; un quiz et sa réponse sont exemptés d'office). `heure` est l'heure de Paris.
Le `visuel` est une image aux couleurs du site (carte noire, Boky, dodje.fr), créée au déploiement : `kicker` en 24 caractères maximum, `titre` en 70 caractères maximum.
