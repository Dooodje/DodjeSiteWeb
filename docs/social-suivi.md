# Posts automatiques X et LinkedIn : mise en route, suivi, arrêt

## Comment ça marche

```
06:00  tâche planifiée « social X »         → écrit content/social/x/<date>.json (4 posts, chacun avec une valeur concrète), contrôle, commit
06:30  tâche planifiée « social LinkedIn »  → écrit content/social/linkedin/<date>.json (1-2 posts, lundi-samedi), contrôle, commit
       push sur main → Deploy (crée les visuels sur dodje.fr/img/social/)
                     → workflow « Réseaux sociaux (Buffer) » : recontrôle, envoie à Buffer
       Buffer publie aux heures prévues (mode auto) ou garde en brouillon (mode brouillon)
```

| Pièce | Fichier |
|---|---|
| Règles de ton et format | `docs/social-charte.md` |
| Consignes des tâches planifiées | `docs/routine-social-x.md`, `docs/routine-social-linkedin.md` |
| Contrôle (ton, faits, doublons, longueur, liens, sujets sensibles, conseil d'investissement) | `scripts/social.mjs` |
| Visuels et envoi à Buffer | `scripts/social-buffer.mjs`, `.github/workflows/social.yml` |
| Réglages : marche/arrêt, mode, plafonds, grille de la semaine | `data/social-config.json` |
| Journal de tout ce qui est envoyé | `data/social-log.json` |
| Exemples validés | `content/social/exemples/` |

## Mise en route (à faire une fois, par toi)

Les clés ne passent jamais par Claude : tu les crées et tu les colles toi-même.

1. **Buffer** : vérifie que @DodjeApp (X) et la **page** LinkedIn Dodje (pas ton profil perso) sont connectés. L'offre gratuite suffit : 3 comptes, 10 posts en attente par compte.
2. **Clé API Buffer** : https://publish.buffer.com/settings/api → crée une clé, copie-la.
3. **GitHub** : dépôt `Dooodje/DodjeSiteWeb` → Settings → Secrets and variables → Actions → onglet Secrets → New repository secret.
   Nom : `BUFFER_API_KEY`, valeur : la clé copiée.
4. **Test** : onglet Actions → « Réseaux sociaux (Buffer) » → Run workflow → action `canaux`. Le journal du job doit lister X et LinkedIn.
   Si tu as aussi ton profil LinkedIn perso dans Buffer, copie l'id de la page et ajoute-le dans l'onglet Variables : `BUFFER_LINKEDIN_CHANNEL_ID`
   (et `BUFFER_X_CHANNEL_ID` si plusieurs comptes X).
5. **Tâches planifiées** : créées le 30 novembre 2026 (modèle Sonnet 5.5, comme les routines du site mais en plus léger) :
   - « Dodje : posts X du jour », tous les jours à 06:00 : https://claude.ai/code/routines/trig_01DVScoYXM5WoJdXC87FrPcg
   - « Dodje : posts LinkedIn du jour », du lundi au samedi à 06:30 : https://claude.ai/code/routines/trig_01StJPQPppXJbcTDytH7nUQC

## Les deux modes

Dans `data/social-config.json`, pour chaque réseau :
- `"mode": "brouillon"` : les posts arrivent dans Buffer, onglet Drafts, déjà datés. Tu les relis sur ton téléphone et tu les approuves, modifies ou supprimes. Rien ne sort sans toi.
- `"mode": "auto"` (depuis le 30 novembre 2026, à la demande du fondateur) : les posts sont programmés et partent seuls à leur heure. Au passage en auto, les brouillons encore à venir sont recréés programmés. Tu peux toujours les modifier ou les supprimer dans la file Buffer avant l'heure.

On peut passer X en auto et garder LinkedIn en brouillon, par exemple.

## Mesurer ce qui marche (chaque lundi, 5 minutes)

Depuis le 8 décembre 2026, les tâches lisent `data/social-stats.json` et refont plus de ce qui a marché. Sans chiffres, elles écrivent à l'aveugle.

1. Ouvre les statistiques de la semaine passée : X (analytics du compte @DodjeApp, onglet des posts), page LinkedIn Dodje (Analytique → Posts), ou l'onglet Analyze de Buffer si ton offre l'inclut.
2. Ajoute une ligne par post dans `data/social-stats.json`, avec l'id du post (celui du journal `data/social-log.json`) :
   ```json
   { "id": "2026-12-14-x-2", "reseau": "x", "rubrique": "calcul", "vues": 1200, "interactions": 35, "clics": 4 }
   ```
   `interactions` = j'aime + réponses + republications + enregistrements ; `clics` = clics sur le lien (0 s'il n'y en a pas). Tu peux aussi me demander de le faire : je lis les statistiques dans le navigateur et je remplis le fichier.
3. Le critère qui compte, ce ne sont pas les abonnés : ce sont **les clics vers dodje.fr et les téléchargements**.
   - Les liens des posts partent avec `utm_source=x` ou `utm_source=linkedin`, et le site reporte cette source sur ses boutons des stores.
   - Google Play Console → Statistiques → Acquisition : la source `x` ou `linkedin` apparaît dans les campagnes.
   - App Store Connect → Analytics → Sources : les campagnes `x-…` et `linkedin-…` n'apparaissent qu'une fois le `pt` (identifiant fournisseur) renseigné dans `public/site-dlbar.js` (`APPLE_PT`). Il se trouve dans App Store Connect → Analytics → Sources → « Générer un lien de campagne ».

Au bout de 4 semaines (début janvier 2027) : on garde les rubriques qui rapportent des clics, on remplace les autres.

## Suivre

- **Buffer** (appli ou site) : brouillons, file d'attente, posts publiés et leurs statistiques.
- **GitHub → Actions → « Réseaux sociaux (Buffer) »** : chaque envoi, en vert ou en rouge. Un envoi en erreur fait passer le job en rouge.
- **`data/social-log.json`** : chaque post envoyé, avec son statut (`brouillon`, `programme`, `expire`, `erreur`).
- En local : `node scripts/social.mjs etat`.
- Les commits `social x:` et `social linkedin:` dans l'historique, un par jour et par réseau.

## Arrêter

Du plus doux au plus radical :
1. **Un post** : supprime-le dans Buffer.
2. **Un réseau** : dans `data/social-config.json`, passe `"actif": false` pour `x` ou `linkedin`. Plus rien n'est envoyé et la tâche planifiée s'arrête d'elle-même.
3. **Tout, tout de suite** : dans Buffer, « Pause queue » sur le canal, ou supprime la clé API (https://publish.buffer.com/settings/api).
4. **Les tâches planifiées** : https://claude.ai/code/routines → désactive « Dodje : posts X du jour » et « Dodje : posts LinkedIn du jour ».
5. **L'envoi** : GitHub → Actions → « Réseaux sociaux (Buffer) » → ⋯ → Disable workflow.

## Coûts et plafonds

| Poste | Coût mensuel |
|---|---|
| Rédaction (tâches planifiées Claude, comme les articles du site) | 0 $ en plus : inclus dans l'abonnement Claude, 2 exécutions par jour |
| Buffer, offre gratuite (X + LinkedIn) | 0 € |
| API X et LinkedIn | 0 € : c'est Buffer qui publie |
| GitHub Actions | 0 € (environ 1 minute par envoi) |
| **Total** | **0 €** |

Plafonds qui empêchent un emballement :
- `maxParJour` : 4 posts X et 2 posts LinkedIn par jour au maximum, vérifié à l'écriture et à l'envoi.
- `lienParJour` : 1 lien par jour sur X et sur LinkedIn ; `liensParSemaine` : 3 sur X, 2 sur LinkedIn. Plus de commentaire automatique sous les posts depuis le 8 décembre 2026.
- Une seule exécution de chaque tâche par jour : elle s'arrête si le fichier du jour existe.
- Un fichier d'un jour passé n'est jamais envoyé en retard. Un post dont l'heure est passée est marqué `expire`.
- Buffer gratuit refuse au-delà de 10 posts en attente par compte.

Si un jour la rédaction passait par l'API Claude au lieu de l'abonnement, un modèle Haiku coûterait moins de 0,01 $ par post (moins de 1 $ par mois pour 5 posts par jour), avec une coupure à 0,05 $ par jour.
