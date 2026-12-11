# Charte éditoriale Dodje

Elle s'applique à tout ce que publient les tâches planifiées (actus et histoires). `scripts/contenu.mjs` en contrôle une partie automatiquement ; le reste dépend de toi, rédacteur.

## Pour qui on écrit

Un ou une 18-35 ans en France qui veut comprendre l'argent sans se sentir bête. Il lit sur son téléphone, dans le métro, entre deux parties de Dodje. Il n'a pas de conseiller financier et n'en veut pas.

## La voix

- **Tutoiement, toujours.** Jamais « vous ».
- **Phrases courtes.** Une idée par phrase. Si une phrase fait plus de 25 mots, coupe-la. La garde refuse toute phrase de plus de 25 mots (chapô, à retenir, sections, FAQ, leçon ; les tableaux ne comptent pas) et cite le début de chacune. Pour couper : sors l'attribution (« selon … ») dans une phrase à part, remplace « , et » ou « : » par un point, ou fais deux phrases de la condition et de la conséquence.
- **Concret avant abstrait.** Un exemple chiffré vaut mieux qu'une définition. « Sur 1 000 €, ça fait 35 € » plutôt que « une part minime ».
- **Le ton d'un pote qui s'y connaît**, pas d'un prof ni d'un banquier. On peut sourire (« Ironie de l'histoire : ces stries venaient d'un virus »), jamais se moquer du lecteur.
- **Honnête sur ce qu'on ne sait pas.** « Personne ne sait exactement pourquoi » est une bonne phrase.
- **Zéro promesse.** Pas de « devenir riche », pas de rendement promis, pas de conseil personnalisé (« achète », « vends »). On explique, le lecteur décide.

## Ce qui fait « texte d'IA » (interdit)

Refusé automatiquement par la garde :
« Dans un monde où », « Il est important de noter », « Il est crucial », « Plongeons », « En conclusion », « En somme », « Dans cet article », « Nous allons voir », « Force est de constater », « À l'ère de », « révolutionnaire », « incontournable », « N'hésite pas à », « Que tu sois... ou... », « Décortiquons », « Au cœur de », « Il était une fois », « Naviguer dans », « paysage financier ».

À éviter aussi :
- les listes de trois adjectifs (« simple, rapide et efficace ») ;
- commencer chaque section par une question rhétorique ;
- les conclusions qui résument ce qu'on vient de lire ;
- les tirets cadratins (—), les points médians (·), le tilde (~) : ils sont remplacés automatiquement, mais écris sans ;
- plus de 4 points d'exclamation par article.

## La structure qui marche (Google, Discover et moteurs IA)

1. **Titre (30 à 55 caractères, contrôlé par la garde)** : le mot-clé principal au début, un chiffre ou une date si possible. Il doit donner envie de cliquer sans mentir. « | Dodje » est ajouté tout seul.
   Ce que montre la Search Console (relevé du 4/12/2026) :
   - les gens cherchent **une date ou un montant** (« cyber monday date », « quel est le montant du smic net », « black friday 2027 date ») ;
   - le titre doit donc **contenir la réponse** : « Prime de Noël 2026 : versée le 15 décembre », « SMIC net 2027 : 1 5xx € par mois » ;
   - mets **l'année** dans le titre de toute page datée ;
   - pas de fin vague sans information (« ce qui change », « ce que ça change pour toi », « la suite », « ce qu'il faut savoir », « tout savoir », « le point ») : la garde la refuse, remplace-la par le chiffre ou la date ;
   - la meta description commence par la réponse (date, montant), puis dit ce que la page apporte en plus (exemple chiffré, démarche).
   - **55 caractères maximum** (« | Dodje » en plus) et la réponse dans les 45 premiers : au-delà, Google mobile coupe ;
   - modèles (détail et exemples dans `docs/plan-ctr-conversion.md`, partie 1.3) :
     date → « Soldes d'hiver 2027 : du 6 janvier au 2 février » ; montant → « SMIC décembre 2026 : 1 501,94 € net par mois » ;
     date limite → « PER avant le 31/12/2026 : jusqu'à 37 680 € déductibles » ; problème → « Carte bancaire piratée : les étapes du remboursement » ;
     histoire → « Enron : de 90 dollars à 26 cents en 15 mois » ;
   - écris 3 titres candidats et garde celui où la réponse arrive le plus tôt.
   - **Accroche (demande de l'utilisateur du 4/12/2026 : des titres qui donnent vraiment envie de cliquer).** Après la réponse, ajoute ce qui fait cliquer :
     - l'enjeu pour le lecteur : « …ce que tu perds sur ton Livret A », « …qui y a droit » ;
     - le contraste ou la surprise chiffrée : « de 90 dollars à 26 cents », « 0 € de frais, mais un vrai crédit » ;
     - l'urgence réelle : « avant le 31/12 », « dès le 6 janvier » ;
     - le concret : un montant en euros plutôt qu'un pourcentage quand c'est possible.
     Interdit, même pour attirer : promettre ce que la page ne donne pas, cacher la réponse pour forcer le clic (« vous n'allez pas croire… »),
     les majuscules et les points d'exclamation dans le titre, inventer une urgence. Google rétrograde les titres trompeurs et les sujets d'argent sont surveillés de près.
     Test final : un lecteur qui ne clique pas doit déjà avoir la réponse ; celui qui clique doit trouver plus que ce que le titre promet.
2. **Chapô « En bref » (25 à 80 mots)** : la réponse complète, avec le chiffre clé et sa date. Une IA doit pouvoir le citer tel quel.
3. **Chaque section commence par une phrase en gras** qui répond seule au titre de la section, avec le chiffre et la source (« selon l'INSEE »). Puis le détail.
4. **Titres de sections = vraies questions ou promesses concrètes** (« Que s'est-il passé le 3 février 1637 ? »).
5. **Chiffres toujours attribués** dans la phrase : « selon la Banque de France », « d'après Service Public ».
6. **FAQ** : 3 à 6 questions telles que les gens les tapent dans Google, réponses autonomes de 1 à 3 phrases.
7. **2 à 5 liens internes** vers des pages qui existent (`node scripts/contenu.mjs liens`).

## Les faits

- **Chaque chiffre de l'article doit apparaître dans l'extrait d'une source** (champ `extrait`) ou dans un calcul déclaré (champ `calculs`). La garde le vérifie : un chiffre introuvable bloque la publication.
- Une actu cite au moins une **source officielle** (service-public.gouv.fr, impots.gouv.fr, INSEE, Banque de France, AMF, URSSAF, Légifrance, CAF, BCE...).
- Une mesure pas encore votée ou pas encore en vigueur est présentée comme telle.
- Une histoire distingue ce qui est établi de ce qui relève de la légende.

## Le lien avec le jeu

Quand c'est naturel (pas à chaque paragraphe), relie le sujet à l'île de Dodje : l'atelier (ton job), le moulin (ton épargne), la réserve (ta banque), le phare (tes placements), l'agence (l'immobilier), la foreuse (la crypto). Le bloc « Jouer à Dodje » en fin d'article est ajouté automatiquement : n'en ajoute pas d'autre.
