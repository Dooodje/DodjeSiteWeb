#!/usr/bin/env node
/**
 * Posts automatiques Dodje sur X (@DodjeApp) et LinkedIn (page Dodje). Sans dépendance (Node 20+) :
 * tourne dans les tâches planifiées Claude comme dans GitHub Actions.
 *
 *   node scripts/social.mjs sujets x|linkedin          ce qui est déjà posté, articles du site à relayer, grille du jour
 *   node scripts/social.mjs verifier content/social/x/2026-12-01.json   contrôle (ton, faits, doublons, longueur, liens)
 *   node scripts/social.mjs etat                       réglages et derniers envois
 *
 * L'envoi vers Buffer est fait par scripts/social-buffer.mjs (GitHub Actions, workflow social.yml).
 * Règles : docs/social-charte.md. Réglages (mode brouillon / auto, plafonds, arrêt) : data/social-config.json.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { BANNED, cleanText, factsIn, overlap, listPages } from './contenu.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const rootDir = path.resolve(__dirname, '..')
export const CONFIG_PATH = 'data/social-config.json'
export const LOG_PATH = 'data/social-log.json'

export const RESEAUX = {
  x: {
    label: 'X',
    max: 280, // caractères pondérés (lien = 23, emoji = 2) ; compte Premium : maxPremium
    maxPremium: 4000, // X Premium accepte 25 000, mais au-delà de 4 000 plus personne ne lit
    accroche: 220, // premier paragraphe d'un post long : visible avant « Afficher plus »
    emojis: 3,
    hashtags: 1,
    exclamations: 2,
    rubriques: ['actu', 'guide', 'pedagogie', 'ce-jour-la', 'idee-recue', 'quiz', 'reponse-quiz', 'chiffre', 'histoire', 'article', 'coulisses', 'appli', 'question', 'blague']
  },
  linkedin: {
    label: 'LinkedIn',
    min: 300,
    max: 2200,
    accroche: 140, // première ligne, visible avant « voir plus »
    emojis: 3,
    hashtags: 3,
    exclamations: 2,
    rubriques: ['coulisses', 'appli', 'pedagogie', 'guide', 'actu', 'ce-jour-la', 'histoire', 'article', 'chiffre', 'blague']
  }
}

const SITE_HOSTS = ['dodje.fr', 'www.dodje.fr']
export const LIENS_OK = [
  /^https:\/\/(www\.)?dodje\.fr(\/[^\s]*)?$/,
  /^https:\/\/apps\.apple\.com\/fr\/app\/[^\s]*id6743447215[^\s]*$/,
  /^https:\/\/play\.google\.com\/store\/apps\/details\?id=xyz\.dodje\.app[^\s]*$/
]

// Tics de réseaux sociaux qui font « IA » ou « growth hacker » (en plus de la liste de la charte du site).
export const BANNED_SOCIAL = [
  'game changer', 'changer la donne', 'booste', 'boostez', 'hack', 'astuce secrète', 'secret que', 'personne ne te dit',
  'ce que les riches', 'les riches ne veulent pas', '🚀', 'en tant que', 'voici pourquoi 👇', 'abonne-toi',
  'like et partage', 'lien en bio', 'cliquez', 'découvrez', 'je suis ravi', 'ravi de vous annoncer', 'fier de vous annoncer',
  'humble', 'leçons que j\'ai apprises', 'agilité', 'synergie', 'disruptif', 'disruption', 'écosystème', 'résilience',
  'au final,', 'bref,', 'et vous ?', 'qu\'en pensez-vous', 'vous'
]

// Conseil personnalisé, promesse de gain : interdit (on explique, le lecteur décide).
export const CONSEIL = [
  /\b(achète|achetez|vends|vendez)\s+(des|du|de la|tes|ton|ta|vos|votre|ce|cette|ces|maintenant|vite)\b/i,
  /\bc'est le (bon )?moment d'(acheter|vendre|investir)\b/i,
  /\b(il faut|tu dois|fonce)\s+(acheter|vendre|investir)\b/i,
  /\binvestis\s+(tout|dans|sur)\b/i,
  /\bplace\s+(ton|tes)\s+(argent|épargne)\s+(sur|dans)\b/i,
  /\b(rendement|gain)s?\s+garanti/i,
  /\bsans (aucun )?risque\b/i,
  /\bdevenir riche\b/i,
  /\b(x10|x100|to the moon|pump)\b/i,
  /\bargent facile\b/i
]

// Sujets qu'on ne touche pas : politique partisane, drames, santé, religion.
export const SENSIBLE = [
  /\b(macron|le pen|mélenchon|bardella|zemmour|retailleau|attal|faure|ruffin|glucksmann|trump|poutine|netanyahou)\b/i,
  /\b(RN|LFI|NUPES|EELV|Reconquête|Les Républicains)\b/,
  /\b(attentat|terroris|guerre|génocide|suicide|décès|mort de|meurtre|viol|pédophil|cancer|covid)/i,
  /\b(islam|musulman|chrétien|juif|catholique|religion)/i,
  /\b(élection|candidat|présidentielle|législatives|vote(z|r) pour)\b/i
]

const CRYPTO_BOURSE = /\b(crypto|bitcoin|btc|ethereum|bourse|etf|trading|cac 40|s&p|nasdaq|investir|investissement|placement)\b/i
export const MENTION_CONSEIL = 'Pas un conseil en investissement.'

/* ------------------------------------------------------------------ fichiers */

const p = (rel) => path.resolve(rootDir, rel)
export const readJson = (rel, fallback) => (fs.existsSync(p(rel)) ? JSON.parse(fs.readFileSync(p(rel), 'utf8')) : fallback)
export const writeJson = (rel, data) => {
  fs.mkdirSync(path.dirname(p(rel)), { recursive: true })
  fs.writeFileSync(p(rel), JSON.stringify(data, null, 2) + '\n', 'utf8')
}
export const config = () => readJson(CONFIG_PATH, {})
export const journal = () => readJson(LOG_PATH, [])

export function parisDate(d = new Date()) {
  return new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
}
export function parisWeekday(iso) {
  return new Intl.DateTimeFormat('fr-FR', { weekday: 'long', timeZone: 'Europe/Paris' }).format(new Date(`${iso}T12:00:00Z`))
}
// « 2026-12-01 » + « 08:15 » (heure de Paris) → ISO avec le bon décalage (hiver +01:00, été +02:00).
export function parisToIso(date, heure) {
  const guess = new Date(`${date}T${heure}:00Z`)
  const off = new Intl.DateTimeFormat('en', { timeZone: 'Europe/Paris', timeZoneName: 'longOffset' }).format(guess).match(/GMT([+-]\d{2}:\d{2})/)?.[1] || '+01:00'
  return `${date}T${heure}:00${off}`
}

/* ------------------------------------------------------------------ mesure du texte */

const URL_RE = /https?:\/\/[^\s)»]+/g
const EMOJI_RE = /\p{Extended_Pictographic}/gu
export const liens = (t) => [...String(t).matchAll(URL_RE)].map((m) => m[0].replace(/[.,;:!?]+$/, ''))
export const emojis = (t) => (String(t).match(EMOJI_RE) || []).length

// Longueur comptée par X : un lien vaut 23, un emoji 2, le reste 1 par caractère.
export function longueurX(t) {
  let s = String(t)
  let n = 0
  for (const u of liens(s)) {
    s = s.replace(u, '')
    n += 23
  }
  for (const ch of s) n += EMOJI_RE.test(ch) ? 2 : 1
  EMOJI_RE.lastIndex = 0
  return n
}

/* ------------------------------------------------------------------ contrôle */

// Chiffres du post introuvables dans les extraits des sources ou dans les calculs déclarés.
function chiffresNonSources(texte, post) {
  const corpus = [...(post.sources || []).map((s) => s.extrait || ''), ...(post.calculs || [])].join(' ').replace(/(\d),(\d{3})(?!\d)/g, '$1$2')
  const norm = (s) => String(s).replace(/[\s  ]/g, '').replace(',', '.')
  const dispo = new Set()
  for (const m of corpus.matchAll(/\d[\d\s  ]*(?:[.,]\d+)?/g)) {
    const raw = m[0].trim()
    dispo.add(norm(raw))
    dispo.add(norm(raw.replace(/,(?=\d{3}\b)/g, ''))) // 21,000 (format anglais)
    for (const part of raw.split(/[\s  ]+/)) dispo.add(norm(part))
  }
  const sansLiens = String(texte).replace(URL_RE, '')
  return factsIn(sansLiens).filter((f) => !dispo.has(norm(f.n))).map((f) => f.raw)
}

export function verifierPost(post, reseau, { log = journal(), autres = [] } = {}) {
  const R = RESEAUX[reseau]
  const err = []
  const warn = []
  const t0 = cleanText(post.texte || '').replace(/ ,/g, ',')
  const fil = (post.fil || []).map((x) => cleanText(x).replace(/ ,/g, ','))
  if (fil.length && reseau !== 'x') err.push('fil : seulement sur X')
  if (fil.length > 6) err.push(`fil trop long : ${fil.length + 1} posts, 7 maximum`)
  // Les contrôles de ton, de faits et de liens portent sur tout le fil ; la longueur, sur chaque post.
  const t = [t0, ...fil].join('\n\n')
  const low = t.toLowerCase()
  if (!post.id) err.push('id manquant')
  if (!/^\d{2}:\d{2}$/.test(post.heure || '')) err.push('heure au format HH:MM (heure de Paris)')
  if (!R.rubriques.includes(post.rubrique)) err.push(`rubrique inconnue (${R.rubriques.join(', ')})`)
  if (!t) err.push('texte vide')
  // La réponse au quiz est toujours un post court à part : collée en tête d'un post long, elle fond plusieurs posts en un seul.
  const dejaParti = log.some((x) => x.id === post.id && ['brouillon', 'programme'].includes(x.statut))
  if (post.rubrique !== 'reponse-quiz' && !dejaParti && /r[ée]ponse (au|du) quiz/i.test(t)) err.push('la réponse au quiz est un post court à part (rubrique reponse-quiz), jamais collée dans un autre post')

  // Longueur
  if (reseau === 'x') {
    const max = config().x?.premium ? R.maxPremium : R.max
    ;[t0, ...fil].forEach((part, i) => {
      const n = longueurX(part)
      if (n > max) err.push(`${i ? `post ${i + 1} du fil` : 'post'} trop long pour X : ${n}/${max}`)
    })
    if (longueurX(t0) > 280) {
      const first = t0.split(/\n\s*\n/)[0]
      if (first.length > R.accroche) err.push(`post long : le premier paragraphe (l'accroche visible avant « Afficher plus ») fait ${first.length}/${R.accroche} caractères`)
    }
    if (fil.length && !/(🧵|\(1\/|1\/\d)/.test(t0) && !/\n?👇|⬇️|suite|fil/i.test(t0)) warn.push('premier post d\'un fil : annonce la suite (« Le fil 👇 » ou « 1/5 »)')
  } else {
    if (t.length > R.max) err.push(`trop long : ${t.length}/${R.max} caractères`)
    if (t.length < R.min) err.push(`trop court : ${t.length}/${R.min} caractères minimum`)
    const first = t0.split('\n')[0]
    if (first.length > R.accroche) err.push(`accroche (1re ligne) trop longue : ${first.length}/${R.accroche}`)
  }

  // Ton
  for (const b of [...BANNED, ...BANNED_SOCIAL]) {
    const re = b === 'vous' ? /(^|[^\p{L}-])vous(?![\p{L}-])/iu : null
    if (re ? re.test(t) : low.includes(b)) err.push(b === 'vous' ? 'vouvoiement : on tutoie toujours' : `tournure interdite : « ${b} »`)
  }
  if (emojis(t) > R.emojis) err.push(`trop d'emojis : ${emojis(t)}/${R.emojis}`)
  const tags = (t.match(/(^|\s)#[\p{L}\d_]+/gu) || []).length
  if (tags > R.hashtags) err.push(`trop de hashtags : ${tags}/${R.hashtags}`)
  const excl = (t.match(/!/g) || []).length
  if (excl > R.exclamations) err.push(`trop de points d'exclamation : ${excl}/${R.exclamations}`)
  if (/[—–·~]/.test(post.texte || '')) warn.push('tiret long, point médian ou tilde : remplacés automatiquement, écris sans')
  if (/\b[A-ZÉÈ]{6,}\b/.test(t.replace(URL_RE, '').replace(/\b(DODJE|ETF|BCE|INSEE|SMIC|URSSAF|CAF|AMF|PEA|LEP|PEL|TVA|APL|CAC)\b/g, ''))) warn.push('mot en majuscules : ça crie')

  // Marque : Dodje avec un j et une majuscule
  // (sauf entre guillemets : « tape "dodje" sur Google » est permis)
  const horsCitations = t.replace(URL_RE, '').replace(/«[^»]{0,30}»/g, '')
  if (/\bdodge\b/i.test(horsCitations)) err.push('« Dodge » : la marque s\'écrit Dodje')
  if (/(^|[^/.@\w])dodje\b(?!\.fr)/.test(horsCitations)) err.push('écris « Dodje » avec une majuscule')

  // Garde-fous
  for (const re of CONSEIL) if (re.test(t)) err.push(`conseil d'investissement ou promesse de gain : « ${t.match(re)[0]} »`)
  for (const re of SENSIBLE) if (re.test(t)) err.push(`sujet sensible : « ${t.match(re)[0]} »`)
  if (CRYPTO_BOURSE.test(t) && reseau === 'linkedin' && !t.includes(MENTION_CONSEIL)) err.push(`placement évoqué : termine par « ${MENTION_CONSEIL} »`)
  if (/\b(crypto|bitcoin|btc|ethereum)\b/i.test(t) && reseau === 'x' && !/pas un conseil/i.test(t)) err.push('crypto évoquée : ajoute « Pas un conseil en investissement. » (ou « pas un conseil »)')

  // Liens : uniquement dodje.fr et les stores (jamais « cherche Dodje sur le store », qui tombe sur Dodge)
  for (const u of liens(t)) if (!LIENS_OK.some((re) => re.test(u))) err.push(`lien non autorisé : ${u}`)
  if (/cherche[rz]?\s+(«\s*)?dodje/i.test(t)) err.push('« cherche Dodje » renvoie sur Dodge : mets le lien direct')
  if (liens(t).length > 1) err.push('un seul lien par post')

  // Faits : chaque chiffre vient d'une source ou d'un calcul
  // Une blague peut inventer ses montants (« Moi le 1er du mois : je vais épargner 200 € »), ce ne sont pas des faits.
  if (post.rubrique !== 'blague') for (const f of chiffresNonSources(t, post)) err.push(`chiffre sans source : « ${f} » (ajoute l'extrait dans sources ou le calcul dans calculs)`)
  const besoinSource = ['actu', 'chiffre', 'histoire', 'ce-jour-la'].includes(post.rubrique)
  if (besoinSource && !(post.sources || []).some((s) => /^https:\/\//.test(s.url || '') && (s.extrait || '').length > 20)) err.push('rubrique factuelle : au moins une source (url + extrait)')
  for (const s of post.sources || []) {
    if (!s.extrait) err.push(`source sans extrait : ${s.url}`)
    if ((s.extrait || '').split(/\s+/).length > 120) err.push(`extrait trop long (120 mots max) : ${s.url}`)
  }

  // Visuel
  if (post.visuel) {
    if (!post.visuel.titre || post.visuel.titre.length > 70) err.push('visuel.titre : 1 à 70 caractères')
    if (!post.visuel.kicker || post.visuel.kicker.length > 24) err.push('visuel.kicker : 1 à 24 caractères')
    for (const f of chiffresNonSources(post.visuel.titre || '', post)) err.push(`chiffre sans source dans le visuel : « ${f} »`)
  }

  // Doublons : avec le journal (60 jours) et avec les autres posts du même fichier
  const depuis = Date.now() - 60 * 864e5
  for (const old of log) {
    if (old.id === post.id) continue
    if (old.reseau && old.reseau !== reseau) continue // le même sujet peut passer sur X et sur LinkedIn
    // Un quiz et sa réponse reprennent forcément les mêmes mots (et un post peut annoncer la suite d'un autre : champ « suite »)
    if (old.rubrique === 'quiz' || ['reponse-quiz', 'quiz'].includes(post.rubrique) || post.suite === old.id) continue
    if (new Date(old.date).getTime() < depuis) continue
    const o = overlap(old.texte, t0)
    if (o >= 0.6) err.push(`trop proche d'un post du ${old.date} (${old.id}) : ${Math.round(o * 100)} % de mots communs`)
    const hook = (s) => String(s).split(/[\n.?!]/)[0].trim().toLowerCase()
    if (hook(old.texte) && hook(old.texte) === hook(t0)) err.push(`même accroche que ${old.id}`)
  }
  for (const other of autres) {
    if (other === post) continue
    if ([other.rubrique, post.rubrique].some((r) => ['quiz', 'reponse-quiz'].includes(r)) || post.suite === other.id || other.suite === post.id) continue
    if (overlap(other.texte || '', t0) >= 0.6) err.push(`trop proche du post ${other.id} du même jour`)
  }
  return { texte: t0, fil, err, warn }
}

export function verifierFichier(rel, { log = journal(), now = new Date() } = {}) {
  const data = readJson(rel)
  const reseau = data?.reseau
  const errs = []
  const out = []
  if (!RESEAUX[reseau]) return { ok: false, errs: ['reseau : "x" ou "linkedin"'], posts: [] }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date || '')) errs.push('date au format AAAA-MM-JJ')
  if (!path.basename(rel, '.json').endsWith(data.date || '§')) errs.push('le nom du fichier doit être la date (AAAA-MM-JJ.json)')
  const cfg = config()[reseau] || {}
  const posts = data.posts || []
  // La réponse à un quiz est un petit post en plus : elle ne compte pas dans le plafond du jour.
  const comptes = posts.filter((x) => x.rubrique !== 'reponse-quiz').length
  if (comptes > (cfg.maxParJour ?? 4)) errs.push(`${comptes} posts : plafond ${cfg.maxParJour} par jour (data/social-config.json), réponse au quiz non comptée`)
  const min = cfg.minParJour ?? 1
  if (comptes < min) errs.push(`${comptes} post(s) hors réponse au quiz : ${min} minimum par jour (data/social-config.json), un post par rubrique de la grille, jamais plusieurs sujets dans un même post`)
  const avecLien = posts.filter((x) => liens([x.texte, ...(x.fil || [])].join(' ')).length).length
  if (cfg.lienParJour != null && avecLien > cfg.lienParJour) errs.push(`${avecLien} posts avec lien : ${cfg.lienParJour} maximum par jour`)
  if (cfg.liensParSemaine != null && data.date) {
    // 6 jours précédents + ce fichier : les liens vers les articles restent occasionnels (le commentaire porte déjà dodje.fr).
    const debut = new Date(new Date(`${data.date}T12:00:00Z`).getTime() - 6 * 864e5).toISOString().slice(0, 10)
    const ids = new Set(posts.map((x) => x.id))
    const avant = log.filter((x) => x.reseau === reseau && x.date >= debut && x.date < data.date && !ids.has(x.id) && ['brouillon', 'programme'].includes(x.statut) && liens([x.texte, ...(x.fil || [])].join(' ')).length).length
    if (avant + avecLien > cfg.liensParSemaine) errs.push(`${avant + avecLien} posts avec lien sur 7 jours : ${cfg.liensParSemaine} maximum (enlève le lien, le commentaire renvoie déjà vers dodje.fr)`)
  }
  if (reseau === 'x' && cfg.premium && cfg.longsParJour) {
    const longs = posts.filter((x) => longueurX(cleanText(x.texte || '')) > 280).length
    if (longs < Math.min(cfg.longsParJour, posts.length)) errs.push(`${longs} post(s) long(s) : ${cfg.longsParJour} attendus par jour (posts utiles de plus de 280 caractères)`)
  }
  const vus = posts.map((x) => x.rubrique).filter((r) => r !== 'reponse-quiz')
  for (const r of new Set(vus)) if (vus.filter((v) => v === r).length > 1) errs.push(`rubrique « ${r} » deux fois dans la journée : varie`)
  const ids = new Set()
  const heures = posts.map((x) => x.heure).sort()
  for (let i = 1; i < heures.length; i++) {
    const [h1, m1] = heures[i - 1].split(':').map(Number)
    const [h2, m2] = heures[i].split(':').map(Number)
    if (h2 * 60 + m2 - (h1 * 60 + m1) < 120) errs.push(`posts à ${heures[i - 1]} et ${heures[i]} : 2 h d'écart minimum`)
  }
  for (const post of posts) {
    if (ids.has(post.id)) errs.push(`id en double : ${post.id}`)
    ids.add(post.id)
    if (post.heure && !(post.heure >= '07:00' && post.heure <= '22:00')) errs.push(`${post.id} : publication entre 07:00 et 22:00`)
    const r = verifierPost(post, reseau, { log, autres: posts })
    out.push({ post, ...r })
  }
  const ok = !errs.length && out.every((r) => !r.err.length)
  return { ok, reseau, date: data.date, errs, posts: out, now }
}

/* ------------------------------------------------------------------ aide à la rédaction */

function sujets(reseau) {
  const today = process.env.SOCIAL_AUJOURDHUI || parisDate() // SOCIAL_AUJOURDHUI : simuler un autre jour
  const log = journal().filter((x) => x.reseau === reseau)
  const recents = log.slice(-40)
  const relayes = new Set(journal().flatMap((x) => liens(x.texte)).map((u) => u.replace(/^https:\/\/(www\.)?dodje\.fr/, '').replace(/\/$/, '')))
  const articles = ['actualites', 'histoire', 'blog']
    .flatMap((d) => listPages(d))
    .filter((a) => a.date && Date.now() - new Date(a.date).getTime() < 14 * 864e5)
    .sort((a, b) => b.date.localeCompare(a.date))
  console.log(`Aujourd'hui : ${parisWeekday(today)} ${today} (Paris). Fichier attendu : content/social/${reseau}/${today}.json`)
  if (fs.existsSync(p(`content/social/${reseau}/${today}.json`))) {
    const deja = (readJson(`content/social/${reseau}/${today}.json`).posts || []).filter((x) => x.rubrique !== 'reponse-quiz').length
    const min = config()[reseau]?.minParJour ?? 1
    if (deja >= min) console.log('⚠ Le fichier du jour existe déjà : arrête-toi.')
    else console.log(`⚠ Le fichier du jour existe déjà mais n'a que ${deja} post(s) sur ${min} minimum : complète-le. Ne touche pas aux posts déjà là, ajoute les rubriques manquantes de la grille avec de nouveaux id, à des heures encore à venir.`)
  }
  const grille = config()[reseau]?.grille?.[parisWeekday(today)]
  if (grille) console.log(`Grille du jour : ${grille.join(', ')}`)
  const cfg = config()[reseau] || {}
  if (cfg.liensParSemaine != null) {
    const debut = new Date(new Date(`${today}T12:00:00Z`).getTime() - 6 * 864e5).toISOString().slice(0, 10)
    const pris = log.filter((x) => x.date >= debut && x.date < today && ['brouillon', 'programme'].includes(x.statut) && liens([x.texte, ...(x.fil || [])].join(' ')).length).length
    console.log(`Liens vers dodje.fr encore permis aujourd'hui : ${Math.max(0, Math.min(cfg.lienParJour ?? 1, cfg.liensParSemaine - pris))} (${pris}/${cfg.liensParSemaine} sur les 6 derniers jours)`)
  }
  // Quiz de la veille sans réponse : la réponse ouvre la journée, dans un post court à part (rubrique reponse-quiz).
  const hier = new Date(new Date(`${today}T12:00:00Z`).getTime() - 864e5).toISOString().slice(0, 10)
  const ouverts = log.filter((x) => x.rubrique === 'quiz' && x.date >= hier && x.date < today && ['brouillon', 'programme'].includes(x.statut))
    .filter((q) => !log.some((r) => r.rubrique === 'reponse-quiz' && (r.date > q.date || (r.date === q.date && r.heure > q.heure))))
  for (const q of ouverts) console.log(`⚠ Quiz du ${q.date} à ${q.heure} sans réponse : donne la réponse ce matin dans un post court à part (premier post, rubrique reponse-quiz), jamais collée dans un autre post. Le quiz : « ${String(q.texte).replace(/\n+/g, ' ').slice(0, 160)}... »`)
  console.log(`\nArticles du site des 14 derniers jours (${articles.length}) :`)
  for (const a of articles) console.log(`  ${relayes.has(a.href) ? '  déjà relayé ' : '→ à relayer   '} ${a.date.slice(0, 10)}  https://dodje.fr${a.href}  ${a.title}`)
  console.log(`\nDerniers posts ${RESEAUX[reseau].label} (${recents.length}) :`)
  for (const x of recents) console.log(`  ${x.date} ${x.heure} [${x.rubrique}] ${String(x.texte).split('\n')[0].slice(0, 110)}`)
}

function etat() {
  const cfg = config()
  for (const r of Object.keys(RESEAUX)) {
    const c = cfg[r] || {}
    const log = journal().filter((x) => x.reseau === r)
    console.log(`${RESEAUX[r].label} : ${c.actif ? 'actif' : 'ARRÊTÉ'}, mode ${c.mode === 'auto' ? 'automatique (publié sans relecture)' : 'brouillon (à valider dans Buffer)'}, ${c.maxParJour} posts/jour maximum`)
    for (const x of log.slice(-5)) console.log(`   ${x.date} ${x.heure} ${x.statut.padEnd(10)} ${String(x.texte).split('\n')[0].slice(0, 80)}`)
  }
}

function afficher(res) {
  for (const e of res.errs) console.log(`✗ ${e}`)
  for (const r of res.posts) {
    const mark = r.err.length ? '✗' : '✓'
    const n = res.reseau === 'x' ? `${longueurX(r.texte)} car.${r.fil.length ? ` + fil de ${r.fil.length}` : ''}` : `${r.texte.length} car.`
    console.log(`${mark} ${r.post.id} ${r.post.heure} [${r.post.rubrique}] ${n}`)
    for (const e of r.err) console.log(`    ✗ ${e}`)
    for (const w of r.warn) console.log(`    ! ${w}`)
  }
  console.log(res.ok ? '\n✓ Prêt à être envoyé.' : '\n✗ À corriger avant de committer.')
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, arg] = process.argv.slice(2)
  if (cmd === 'sujets' && RESEAUX[arg]) sujets(arg)
  else if (cmd === 'verifier' && arg) {
    const res = verifierFichier(arg)
    afficher(res)
    process.exit(res.ok ? 0 : 1)
  } else if (cmd === 'etat') etat()
  else {
    console.log('Usage : node scripts/social.mjs sujets x|linkedin | verifier <fichier> | etat')
    process.exit(1)
  }
}
