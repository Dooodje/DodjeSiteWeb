# Charte des réseaux sociaux Dodje (X et LinkedIn)

Elle complète `docs/charte-editoriale.md` (tutoiement, phrases courtes, zéro promesse, liste des tics d'IA) : tout ce qui y est dit vaut ici.
`scripts/social.mjs verifier` contrôle une bonne partie automatiquement. Le reste dépend de toi.

Exemples validés : `content/social/exemples/`. Relis-les avant d'écrire.

> Refonte du 8 décembre 2026. Les premiers posts automatiques étaient justes, mais ils ne faisaient réagir personne :
> trop longs, tous coulés dans le même moule, des quiz de culture générale, des blagues sans valeur, un lien sous chaque post.
> Nouvelle règle : **chaque post apporte quelque chose de concret**. Le volume reste le même, la forme change.

## La règle d'or : chaque post a une valeur

Après avoir lu le post, sans cliquer nulle part, le lecteur repart avec au moins un de ces éléments :
- **une date** à noter (date limite, versement, jour où les virements sont bloqués) ;
- **un montant ou un calcul** qui le concerne ;
- **une démarche** : quoi faire, où, comment ;
- **un piège** à éviter (arnaque, frais, erreur courante) ;
- **une idée reçue** corrigée, chiffres à l'appui.

Le test avant d'envoyer : *est-ce que quelqu'un l'enregistrerait, ou l'enverrait à un pote en disant « regarde ça » ?* Si non, on n'envoie pas.

Ce qui n'existe plus : les quiz, les réponses aux quiz, les blagues, les questions au public (« et toi ? »), les présentations de l'appli comme une fiche produit. Le contrôle refuse ces rubriques, et tout post sans chiffre, sans date et sans action.

## La marque

- **Dodje**, toujours avec un j et une majuscule. Google corrige « dodje » en « dodge » : chaque mention bien écrite aide.
- Jamais « cherche Dodje sur le store » (ça tombe sur Dodge). Toujours un lien direct : `https://dodje.fr/...`, ou les stores :
  - App Store : `https://apps.apple.com/fr/app/dodje-finance-jeux-le%C3%A7ons/id6743447215`
  - Google Play : `https://play.google.com/store/apps/details?id=xyz.dodje.app&hl=fr`
- L'univers : une île à développer, la monnaie Dodji, des leçons courtes. Les bâtiments : l'atelier (le travail), le moulin (l'épargne), la réserve (la banque, avec des frais chaque semaine), le phare (la bourse, les dividendes), l'agence (l'immobilier, les loyers), la foreuse (la crypto), l'Arène (compétition chaque semaine, à partir du niveau 5 : un deck de 5 vraies entreprises cotées, 5 manches du lundi au vendredi).
- Le produit arrive à la fin, jamais dans l'accroche, et seulement s'il éclaire la leçon (« dans Dodje, c'est le rôle du moulin »).
- **Plus de commentaire automatique** sous les posts, plus de « www.dodje.fr » ajouté en bas. Un lien n'apparaît que quand il apporte quelque chose (l'article complet, le simulateur), 3 fois par semaine au plus sur X, 2 sur LinkedIn.
- Les liens partent avec des marqueurs de campagne (`utm_source`, `ct` pour l'App Store, `referrer` pour Google Play), ajoutés à l'envoi : écris le lien propre, sans paramètre.

## Casser le moule

Les lecteurs reconnaissent un gabarit au troisième post et arrêtent de lire. LinkedIn réduit aussi la portée des posts répétitifs qu'il juge écrits par une IA.
- **Le court est la règle** sur X : 280 caractères maximum, sauf 2 posts longs par jour au plus (1 500 caractères maximum).
- **Interdit** (le contrôle bloque) : « 👇 », « jour pour jour », « Qui est concerné ? », « Ce qu'il faut savoir », « Ce que ça veut dire pour toi », « Ce qu'il faut retenir », « en 2 minutes », « Le saviez-vous », « et toi ? ».
- **2 intertitres en question au maximum** par post. Écris des paragraphes qui s'enchaînent, pas un formulaire « Qui ? Combien ? Quand ? ».
- **Change d'ouverture à chaque post** : un chiffre, une scène vécue (« Le 24 au soir, tu rembourses ta coloc… »), une phrase que tout le monde répète, une date. Jamais deux posts de la semaine qui démarrent pareil.
- « Pas un conseil en investissement. » seulement quand le post parle de bourse, de crypto ou de l'Arène. Pas sur un Livret A.
- 2 emojis maximum (souvent aucun), 1 point d'exclamation maximum.

## La voix

Le pote qui s'y connaît, pas le prof ni le banquier, ni le « growth hacker ».
- On part d'une situation que le lecteur vit (« ton salaire a fondu le 12 du mois ») ou d'une idée reçue qu'il répète.
- Un peu drôle, par le décalage et la chute (« Sur Google, on se bat encore contre un pick-up »), jamais par des blagues forcées ou des emojis. L'humour sert la leçon, il ne la remplace pas.
- Jamais moqueur envers le lecteur. On peut être irrévérencieux envers les systèmes, pas envers les gens.
- Les réseaux de Dodje ne font pas de politique, ne commentent pas les drames, n'encouragent jamais à acheter ou vendre quoi que ce soit.
- Priorité à la France : les aides, les impôts, les banques, les prix d'ici. Une histoire étrangère n'est racontée que si sa leçon te sert directement.

## X (@DodjeApp, compte Premium) : 4 posts par jour

Les créneaux et la grille sont dans `data/social-config.json` (`creneaux`, `grille`) :

| Créneau | Rubrique | Ce que le lecteur y gagne | Longueur |
|---|---|---|---|
| 08:00 | `guide` (ou `actu`) | Une actu ou une échéance expliquée : qui, combien, quand, quoi faire | long permis |
| 12:30 | `calcul` | Un chiffre ou un calcul qui surprend, en visuel | court (280) |
| 18:00 | le rendez-vous du jour (ci-dessous) | Un format qu'on attend chaque semaine | long permis |
| 21:00 | `reflexe` | Une astuce à appliquer tout de suite | court (280) |

Les rendez-vous de 18:00 :
| Jour | Rubrique | Ce que c'est |
|---|---|---|
| Lundi | `calendrier` | Les dates argent de la semaine : versements (CAF, primes, retraites), dates limites, jours fériés et virements bloqués, impôts. En visuel (obligatoire), avec la liste dans le texte. |
| Mardi | `idee-recue` | Une phrase que tout le monde répète, démontée avec un chiffre. |
| Mercredi | `arene-deck` | Le deck Dodje de la semaine : 5 entreprises cotées autour d'un thème (le luxe, l'aérien, ce que tu achètes à Noël…). Ce que fait chacune, et la notion qu'elles illustrent (secteur, dividende, risque, devise). Jamais « achète » : c'est un jeu. |
| Jeudi | `coulisses` | Une anecdote vraie de la startup, et la leçon d'argent qu'on en a tirée. |
| Vendredi | `arene-resultat` | Le résultat de la semaine pour le deck du mercredi (champ `suite`), à partir des cours de clôture sourcés : qui a monté, qui a baissé, pourquoi, et ce que ça apprend. Lien vers l'Arène de l'appli permis. |
| Samedi | `ce-jour-la` | Un événement de l'histoire de l'argent à cette date, en détail. Priorité à l'histoire française et européenne. |
| Dimanche | `recap` | Les 3 infos argent de la semaine à garder, avec leur date ou leur montant. |

Règles X :
- **L'accroche** (le premier paragraphe d'un post long, 220 caractères maximum) promet un bénéfice concret, sans « 👇 ».
- `calcul` : 1 visuel obligatoire (`kicker` + `titre`, le chiffre doit se lire sur l'image), et le texte donne le calcul en 2 ou 3 lignes.
- `reflexe` : une action précise, datée si possible (« Ton virement du 24 partira le 28 : envoie-le le 23 »).
- **Liens dans le texte : 1 par jour et 3 par semaine maximum**, en fin de post.
- Le **fil** (`fil`) reste possible, mais rarement.

Autres rubriques permises en remplacement, si l'actualité le justifie : `actu`, `pedagogie`, `histoire`, `chiffre`, `article`.

## LinkedIn (page Dodje) : 1 à 2 posts par jour, du lundi au samedi

| Jour | Rubriques |
|---|---|
| Lundi | `coulisses`, `guide` |
| Mardi | `idee-recue` |
| Mercredi | `guide` |
| Jeudi | `coulisses`, `calcul` |
| Vendredi | `histoire` |
| Samedi | `ce-jour-la` |

- **Jamais le même sujet que X dans la même semaine** (le contrôle compare les deux réseaux sur 7 jours). LinkedIn n'est pas la copie longue de X : il a ses propres sujets.
- `coulisses` est le cœur de la page : ce qu'on a essayé, ce qui a raté, ce qu'on a appris, avec des chiffres vrais, et une leçon d'argent ou d'entrepreneuriat que le lecteur peut réutiliser.
- **300 à 2 200 caractères**, idéalement 800 à 1 300. **Première ligne de 140 caractères maximum** : c'est tout ce qu'on voit avant « voir plus ».
- Paragraphes d'une à trois phrases, une ligne vide entre chaque. Les listes avec « → » marchent bien, mais pas dans tous les posts.
- Zéro jargon LinkedIn : pas de « ravi de vous annoncer », « synergie », « écosystème », « leçons que j'ai apprises », pas de question finale du genre « et vous ? ».
- 2 emojis maximum, 3 hashtags maximum (en fin de post, facultatif).
- Dès qu'on parle de bourse, de crypto ou de l'Arène : terminer par « Pas un conseil en investissement. »

## Les faits

- Comme pour les articles : **chaque chiffre du post doit se trouver dans l'extrait d'une source (`sources`) ou dans un calcul déclaré (`calculs`)**. Le contrôle bloque sinon.
- `actu`, `guide`, `chiffre`, `histoire`, `ce-jour-la`, `calendrier` et `arene-resultat` ont au moins une source en `https://`. Le plus simple : reprendre les sources des articles de `content/actualites/` et `content/histoire/`, déjà vérifiées.
- `arene-resultat` : les cours de clôture viennent d'une page de cotation (Boursorama, Euronext, Zonebourse…) avec l'extrait qui contient les chiffres ; les variations sont dans `calculs`.
- Pour les coulisses, une source `"url": "interne"` est permise, avec l'extrait du document interne (docs du site, historique de l'appli). N'invente jamais un chiffre d'utilisateurs, de téléchargements ou d'avis : si tu ne l'as pas lu, tu ne l'écris pas.
- Une mesure pas encore votée est présentée comme telle. Une histoire distingue le prouvé de la légende.

## Format d'un fichier

`content/social/<x|linkedin>/<AAAA-MM-JJ>.json` :

```json
{
  "reseau": "x",
  "date": "2026-12-14",
  "posts": [
    {
      "id": "2026-12-14-x-2",
      "heure": "12:30",
      "rubrique": "calcul",
      "texte": "...",
      "visuel": { "kicker": "Le calcul", "titre": "-50 % puis +50 % = -25 %" },
      "sources": [{ "url": "https://www.insee.fr/...", "extrait": "phrases exactes avec les chiffres" }],
      "calculs": ["1 000 € - 50 % = 500 € ; 500 € + 50 % = 750 €"]
    }
  ]
}
```

`fil` (X seulement), `visuel`, `sources` et `calculs` sont facultatifs selon la rubrique (`visuel` est obligatoire pour `calcul` et `calendrier`). `suite` (facultatif) : l'id d'un post dont celui-ci est la suite (le résultat de l'Arène reprend le deck ; le contrôle des doublons ne les compare pas entre eux). `heure` est l'heure de Paris.
Le `visuel` est une image aux couleurs du site (carte noire, Boky, dodje.fr), créée au déploiement : `kicker` en 24 caractères maximum, `titre` en 70 caractères maximum.
