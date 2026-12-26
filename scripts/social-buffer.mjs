#!/usr/bin/env node
/**
 * Visuels et envoi des posts vers Buffer (GitHub Actions).
 *
 *   node scripts/social-buffer.mjs visuels            crée public/img/social/<id>.png pour les posts qui ont un visuel (déploiement)
 *   node scripts/social-buffer.mjs envoyer            envoie à Buffer les posts d'aujourd'hui et de demain pas encore envoyés
 *   node scripts/social-buffer.mjs envoyer --essai    n'envoie rien : affiche les requêtes qui partiraient
 *   node scripts/social-buffer.mjs canaux             liste les canaux Buffer (id, réseau, nom)
 *   node scripts/social-buffer.mjs stats              relève les résultats des 30 derniers jours dans data/social-stats.json
 *
 * Buffer ne reçoit pas de fichier : les images doivent être en ligne. Le workflow social.yml tourne donc
 * après le déploiement de dodje.fr (workflow_run), quand https://dodje.fr/img/social/<id>.png répond.
 *
 * Secret lu dans l'environnement (jamais dans le dépôt) : BUFFER_API_KEY.
 * Facultatif : BUFFER_X_CHANNEL_ID, BUFFER_LINKEDIN_CHANNEL_ID (sinon détectés automatiquement).
 * Réglages et arrêt : data/social-config.json. Journal : data/social-log.json.
 */
import fs from 'fs'
import path from 'path'
import { rootDir, config, journal, readJson, writeJson, LOG_PATH, STATS_PATH, verifierFichier, parisDate, parisToIso, liens } from './social.mjs'
import { pageMeta, cleanText } from './contenu.mjs'

const API = 'https://api.buffer.com'
const SITE = 'https://dodje.fr'
const KEY = process.env.BUFFER_API_KEY
const IMG_DIR = 'public/img/social'
const FORMAT = { x: { w: 1200, h: 675 }, linkedin: { w: 1200, h: 1200 } }
const SERVICE = { x: 'twitter', linkedin: 'linkedin' }

/* ------------------------------------------------------------------ fichiers de posts */

// Fichiers du réseau dont la date est >= « depuis » (AAAA-MM-JJ), triés.
function fichiers(reseau, depuis) {
  const dir = path.join(rootDir, 'content/social', reseau)
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f) && f.slice(0, 10) >= depuis).sort()
    .map((f) => `content/social/${reseau}/${f}`)
}

export const imageUrl = (id) => `${SITE}/img/social/${id}.png`

/* ------------------------------------------------------------------ visuels (déploiement) */

async function visuels() {
  const { Resvg } = await import('@resvg/resvg-js')
  const { articleSvg } = await import('./article-image.mjs')
  const fonts = ['Outfit-Bold.ttf', 'Outfit-Medium.ttf'].map((f) => path.join(rootDir, 'scripts/assets/fonts', f))
  // 14 jours : l'image doit rester en ligne tant qu'un brouillon peut être validé et publié.
  const depuis = parisDate(new Date(Date.now() - 14 * 864e5))
  let n = 0
  for (const reseau of ['x', 'linkedin']) {
    for (const rel of fichiers(reseau, depuis)) {
      for (const post of readJson(rel).posts || []) {
        if (!post.visuel || !post.id) continue
        const out = path.join(rootDir, IMG_DIR, `${post.id}.png`)
        if (fs.existsSync(out)) continue
        const svg = articleSvg({ kicker: post.visuel.kicker, title: post.visuel.titre }, FORMAT[reseau])
        const png = new Resvg(svg, { fitTo: { mode: 'width', value: FORMAT[reseau].w }, font: { fontFiles: fonts, loadSystemFonts: false, defaultFontFamily: 'Outfit' } }).render().asPng()
        fs.mkdirSync(path.dirname(out), { recursive: true })
        fs.writeFileSync(out, png)
        n++
      }
    }
  }
  console.log(`Visuels de posts créés : ${n}`)
}

/* ------------------------------------------------------------------ API Buffer (GraphQL) */

async function gql(query, variables = {}) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables })
  })
  const json = await res.json().catch(() => ({}))
  if (res.status === 429) throw new Error(`Buffer : limite de requêtes atteinte, réessaie dans ${res.headers.get('retry-after') || '?'} s`)
  if (!res.ok || json.errors?.length) throw new Error(`Buffer ${res.status} : ${JSON.stringify(json.errors || json).slice(0, 300)}`)
  return json.data
}

async function canaux() {
  const d = await gql('query { account { organizations { id name } } }')
  const out = []
  for (const org of d.account.organizations) {
    const c = await gql('query($id: OrganizationId!) { channels(input: { organizationId: $id }) { id name displayName service type isDisconnected isQueuePaused } }', { id: org.id })
    for (const ch of c.channels) out.push({ ...ch, organisation: org.name })
  }
  return out
}

async function canalDe(reseau, cache) {
  const env = reseau === 'x' ? process.env.BUFFER_X_CHANNEL_ID : process.env.BUFFER_LINKEDIN_CHANNEL_ID
  if (env) return env
  cache.list ||= await canaux()
  const compte = config()[reseau]?.compte
  const memeNom = (c) => [c.name, c.displayName].some((x) => String(x || '').replace(/^@/, '').toLowerCase() === compte.toLowerCase())
  const ok = cache.list.filter((c) => String(c.service).toLowerCase() === SERVICE[reseau] && !c.isDisconnected && (!compte || memeNom(c)))
  if (ok.length !== 1) throw new Error(`${ok.length} canal(aux) ${SERVICE[reseau]} dans Buffer : « ${compte || 'sans nom'} » : vérifie « compte » dans data/social-config.json ou précise la variable BUFFER_${reseau.toUpperCase()}_CHANNEL_ID (voir « canaux »)`)
  return ok[0].id
}

const CREATE = `mutation($input: CreatePostInput!) {
  createPost(input: $input) {
    ... on PostActionSuccess { post { id status dueAt } }
    ... on MutationError { message }
  }
}`

const DELETE = `mutation($input: DeletePostInput!) {
  deletePost(input: $input) {
    ... on DeletePostSuccess { id }
    ... on MutationError { message }
  }
}`

// Passage en mode auto : chaque brouillon encore à venir est supprimé de Buffer et recréé programmé, à la même heure,
// avec le contenu actuel du fichier. Un brouillon déjà supprimé à la main n'est pas recréé.
async function promouvoir(reseau, log, cache, echecs) {
  let n = 0
  for (const entry of log.filter((x) => x.reseau === reseau && x.statut === 'brouillon' && x.buffer?.id)) {
    if (new Date(parisToIso(entry.date, entry.heure)).getTime() < Date.now() + 10 * 60e3) continue
    const rel = `content/social/${reseau}/${entry.date}.json`
    const res = fs.existsSync(path.join(rootDir, rel)) ? verifierFichier(rel, { log }) : null
    const item = res?.posts.find((p) => p.post.id === entry.id)
    try {
      // Retiré du fichier (remplacé par un autre post) : le brouillon est supprimé de Buffer.
      if (!item) {
        const d = (await gql(DELETE, { input: { id: entry.buffer.id } })).deletePost
        if (d?.message && !d.id && !/not found/i.test(d.message)) throw new Error(d.message)
        entry.statut = 'retire'
        console.log(`- ${entry.id} : retiré du fichier, brouillon supprimé de Buffer`)
        continue
      }
      if (item.err.length) { console.log(`✗ ${entry.id} : refusé par le contrôle, laissé en brouillon`); continue }
      // D'abord créer le post programmé, ensuite seulement supprimer le brouillon : rien ne peut se perdre en route.
      const image = item.post.visuel ? imageUrl(item.post.id) : null
      const input = entreeBuffer(reseau, item.post, item.texte, { channelId: await canalDe(reseau, cache), mode: 'auto', date: entry.date, image })
      const r = (await gql(CREATE, { input })).createPost
      if (r?.message && !r.post) throw new Error(r.message)
      const ancien = entry.buffer.id
      Object.assign(entry, { statut: 'programme', buffer: { id: r.post.id, status: r.post.status }, programmeLe: new Date().toISOString() })
      delete entry.erreurProgrammation
      const d = (await gql(DELETE, { input: { id: ancien } })).deletePost
      if (d?.message && !d.id && !/not found/i.test(d.message)) console.log(`! ${entry.id} : programmé, mais l'ancien brouillon n'a pas pu être supprimé (${d.message})`)
      console.log(`✓ ${entry.id} programmé (${entry.date} ${entry.heure})`)
      n++
    } catch (e) {
      console.log(`✗ ${entry.id} : ${String(e.message).slice(0, 300)}`)
      entry.erreurProgrammation = String(e.message).slice(0, 300)
      echecs.n++
    }
  }
  return n
}

// Carte de lien LinkedIn pour une page de dodje.fr (titre, description et image de l'article).
function carteLien(url) {
  const m = url.match(/^https:\/\/(?:www\.)?dodje\.fr\/(actualites|histoire|blog|guides|outils)\/([^/?#]+)/)
  const meta = m ? pageMeta(m[1], `${m[2].replace(/\.html$/, '')}.html`) : null
  if (!meta) return { url }
  // L'image 16:9 de chaque article est créée au déploiement (article-image.mjs --missing).
  return { url, title: meta.title, description: meta.description, thumbnail: { url: `${SITE}/img/articles/${m[2].replace(/\.html$/, '')}-16x9.png` } }
}

// Marqueurs de campagne, ajoutés à l'envoi (le fichier garde des liens propres, que le contrôle compare) :
// dodje.fr reçoit utm_source/utm_medium/utm_campaign, et le site reporte la source sur ses liens des stores ;
// les stores reçoivent directement leur marqueur (ct pour l'App Store, referrer pour Google Play).
export function marquer(url, reseau, rubrique) {
  try {
    const u = new URL(url)
    const campagne = String(rubrique || 'post').slice(0, 30)
    if (/(^|\.)dodje\.fr$/.test(u.hostname)) {
      u.searchParams.set('utm_source', reseau)
      u.searchParams.set('utm_medium', 'social')
      u.searchParams.set('utm_campaign', campagne)
    } else if (u.hostname === 'apps.apple.com') {
      u.searchParams.set('ct', `${reseau}-${campagne}`.slice(0, 40))
      u.searchParams.set('mt', '8')
    } else if (u.hostname === 'play.google.com') {
      u.searchParams.set('referrer', `utm_source=${reseau}&utm_medium=social&utm_campaign=${campagne}`)
    } else return url
    return u.toString()
  } catch {
    return url
  }
}
const marquerTexte = (texte, reseau, rubrique) => {
  let out = String(texte)
  for (const u of liens(out)) out = out.replace(u, marquer(u, reseau, rubrique))
  return out
}

// Entrée de createPost pour un post (exportée pour les essais).
export function entreeBuffer(reseau, post, texte, { channelId, mode, date, image }) {
  const cfg = config()
  if (cfg.utm) {
    texte = marquerTexte(texte, reseau, post.rubrique)
    post = { ...post, fil: (post.fil || []).map((t) => marquerTexte(t, reseau, post.rubrique)) }
  }
  // Le commentaire du post (phrase d'accroche + lien dodje.fr) : réponse au post sur X, premier commentaire sur LinkedIn.
  // Buffer gratuit refuse le premier commentaire LinkedIn : il part alors en dernière ligne du post.
  const brut = post.commentaire ? cleanText(post.commentaire) : ''
  const commentaire = brut && cfg.utm ? marquerTexte(brut, reseau, post.rubrique) : brut
  const commentaireDansTexte = reseau === 'linkedin' && commentaire && cfg.linkedin?.premierCommentaire === false
  if (commentaireDansTexte) texte = `${texte}\n\n${commentaire}`
  const input = {
    channelId,
    text: texte,
    schedulingType: 'automatic',
    mode: 'customScheduled',
    dueAt: new Date(parisToIso(date, post.heure)).toISOString(),
    needsApproval: false,
    assets: image ? [{ image: { url: image } }] : [],
    source: 'dodje-social'
  }
  if (mode !== 'auto') input.saveToDraft = true
  // X : pas de « premier commentaire » dans l'API Buffer, il devient une réponse au post (dernier élément du fil).
  const suite = [...(post.fil || []), ...(commentaire ? [commentaire] : [])]
  if (reseau === 'x' && suite.length) {
    input.metadata = { twitter: { thread: [{ text: texte, assets: input.assets }, ...suite.map((t) => ({ text: t }))] } }
  }
  if (reseau === 'linkedin') {
    const lien = liens(texte)[0]
    const linkedin = {}
    if (lien && !image) linkedin.linkAttachment = carteLien(lien)
    if (commentaire && !commentaireDansTexte) linkedin.firstComment = commentaire
    if (Object.keys(linkedin).length) input.metadata = { linkedin }
  }
  return input
}

async function enLigne(url) {
  for (let i = 0; i < 6; i++) {
    const r = await fetch(url, { method: 'HEAD' }).catch(() => null)
    if (r?.ok) return true
    await new Promise((ok) => setTimeout(ok, 20000))
  }
  return false
}

/* ------------------------------------------------------------------ résultats */

// Relève dans Buffer les mesures des posts des 30 derniers jours (Buffer les rafraîchit une fois par jour),
// une fois par jour au plus. Un échec ici ne bloque jamais l'envoi des posts.
const num = (v) => Number(v) || 0
export function versStats(entry, post, ancien = {}) {
  const m = Object.fromEntries((post.metrics || []).map((x) => [x.type, num(x.value)]))
  return {
    id: entry.id, reseau: entry.reseau, date: entry.date, heure: entry.heure, rubrique: entry.rubrique,
    ...(entry.theme ? { theme: entry.theme } : {}),
    accroche: String(entry.texte).split('\n')[0].slice(0, 110),
    vues: m.impressions || m.views || m.reach || 0,
    interactions: num(m.reactions) + num(m.comments) + num(m.reposts) + num(m.shares) + num(m.quotes) + num(m.saves),
    clics: m.clicks ?? ancien.clics ?? null,
    mesures: m,
    releveLe: post.metricsUpdatedAt || null
  }
}

async function stats({ force = false } = {}) {
  const data = readJson(STATS_PATH, { posts: [] })
  if (!KEY) { console.log('Clé Buffer absente : résultats non relevés.'); return }
  if (!force && data.majLe === parisDate()) return
  const debut = parisDate(new Date(Date.now() - 30 * 864e5))
  const cibles = journal().filter((x) => x.statut === 'programme' && x.buffer?.id && x.date >= debut && new Date(parisToIso(x.date, x.heure)).getTime() < Date.now())
  const parId = new Map((data.posts || []).map((s) => [s.id, s]))
  let ok = 0
  const soucis = new Set()
  for (let i = 0; i < cibles.length; i += 20) {
    const lot = cibles.slice(i, i + 20)
    const query = `query { ${lot.map((x, k) => `p${k}: post(input: { id: ${JSON.stringify(x.buffer.id)} }) { id status metricsUpdatedAt metrics { type value } }`).join(' ')} }`
    const res = await fetch(API, { method: 'POST', headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query }) })
    const json = await res.json().catch(() => ({}))
    for (const e of json.errors || []) soucis.add(String(e.message).slice(0, 200))
    if (!res.ok) soucis.add(`HTTP ${res.status}`)
    lot.forEach((x, k) => {
      const post = json.data?.[`p${k}`]
      if (!post?.metrics?.length) return
      parId.set(x.id, versStats(x, post, parId.get(x.id)))
      ok++
    })
  }
  for (const s of soucis) console.log(`! résultats Buffer : ${s}`)
  console.log(`Résultats relevés : ${ok}/${cibles.length} posts`)
  if (ok || !soucis.size) writeJson(STATS_PATH, { ...data, majLe: parisDate(), posts: [...parId.values()].sort((a, b) => a.id.localeCompare(b.id)) })
}

/* ------------------------------------------------------------------ envoi */

async function envoyer({ essai }) {
  const cfg = config()
  const log = journal()
  // Un envoi en erreur (Buffer indisponible...) est retenté aux déploiements suivants, 3 fois au maximum.
  const essais = (id) => log.filter((x) => x.id === id && x.statut === 'erreur').length
  const deja = new Set(log.filter((x) => x.statut !== 'erreur' || essais(x.id) >= 3).map((x) => x.id))
  // SOCIAL_AUJOURDHUI (AAAA-MM-JJ) : simuler un autre jour, en essai seulement.
  const today = essai && process.env.SOCIAL_AUJOURDHUI ? process.env.SOCIAL_AUJOURDHUI : parisDate()
  const cache = {}
  if (!essai && !KEY) {
    console.log('Clé Buffer absente (secret BUFFER_API_KEY) : rien n\'est envoyé.')
    return
  }
  let envoyes = 0
  let refus = 0
  const echecs = { n: 0 }
  for (const reseau of ['x', 'linkedin']) {
    const c = cfg[reseau] || {}
    if (!c.actif) { console.log(`${reseau} : arrêté dans data/social-config.json`); continue }
    if (c.mode === 'auto' && !essai) envoyes += await promouvoir(reseau, log, cache, echecs)
    // Aujourd'hui et demain seulement : un vieux fichier ne part jamais en retard.
    const demain = parisDate(new Date(new Date(`${today}T12:00:00Z`).getTime() + 864e5))
    for (const rel of fichiers(reseau, today).filter((r) => path.basename(r, '.json') <= demain)) {
      // Fichier déjà entièrement traité : on ne le recontrôle pas.
      if ((readJson(rel).posts || []).every((x) => deja.has(x.id))) continue
      const res = verifierFichier(rel, { log })
      // Erreur de fichier (plafond, écarts d'heures, liens de la semaine...) : rien ne part de ce fichier.
      if (res.errs.length) {
        console.log(`✗ ${rel} refusé par le contrôle, rien n'est envoyé :\n${res.errs.map((e) => `    ${e}`).join('\n')}`)
        refus++
        continue
      }
      let place = (c.maxParJour ?? 4) - log.filter((x) => x.reseau === reseau && x.date === res.date && ['brouillon', 'programme'].includes(x.statut)).length
      for (const { post, texte, err } of res.posts) {
        if (deja.has(post.id)) continue
        // Erreur sur un post : lui seul reste de côté (pas de journal, il repartira une fois corrigé).
        if (err.length) {
          console.log(`✗ ${post.id} refusé par le contrôle :\n${err.map((e) => `    ${e}`).join('\n')}`)
          refus++
          continue
        }
        if (place <= 0) { console.log(`- ${post.id} : plafond du jour atteint`); continue }
        if (new Date(parisToIso(res.date, post.heure)).getTime() < Date.now() + 10 * 60e3) {
          console.log(`- ${post.id} : heure passée (${post.heure}), pas envoyé`)
          if (!essai) log.push(entree(reseau, res.date, post, texte, 'expire'))
          continue
        }
        const entry = entree(reseau, res.date, post, texte, c.mode === 'auto' ? 'programme' : 'brouillon')
        try {
          let image = post.visuel ? imageUrl(post.id) : null
          if (image && !essai && !(await enLigne(image))) {
            console.log(`! ${post.id} : visuel pas encore en ligne, envoyé sans image`)
            image = null
          }
          const channelId = essai ? `<canal ${reseau}>` : await canalDe(reseau, cache)
          const input = entreeBuffer(reseau, post, texte, { channelId, mode: c.mode, date: res.date, image })
          if (essai) {
            console.log(`\n[essai] ${post.id} → ${input.saveToDraft ? 'brouillon' : 'programmé'} ${input.dueAt}${image ? ' + visuel' : ''}${input.metadata ? ` + ${Object.keys(input.metadata)[0]}` : ''}`)
            console.log((input.metadata?.twitter?.thread?.map((t) => t.text) || [input.text]).join('\n  ---\n').split('\n').map((l) => `    ${l}`).join('\n'))
            continue
          }
          const r = (await gql(CREATE, { input })).createPost
          if (r?.message && !r.post) throw new Error(r.message)
          entry.buffer = { id: r.post.id, status: r.post.status }
          console.log(`✓ ${post.id} envoyé à Buffer (${r.post.status}, ${post.heure})`)
          envoyes++
          place--
        } catch (e) {
          entry.statut = 'erreur'
          entry.erreur = String(e.message).slice(0, 300)
          console.log(`✗ ${post.id} : ${entry.erreur}`)
        }
        if (!essai) log.push(entry)
      }
    }
  }
  if (!essai) writeJson(LOG_PATH, log)
  console.log(`\n${envoyes} post(s) envoyé(s).`)
  if (refus) console.log(`${refus} refus du contrôle : le job passe en rouge pour que ça se voie.`)
  if (refus || echecs.n || (!essai && log.some((x) => x.statut === 'erreur' && x.envoyeLe > new Date(Date.now() - 36e5).toISOString()))) process.exitCode = 1
}

function entree(reseau, date, post, texte, statut) {
  return { id: post.id, reseau, date, heure: post.heure, rubrique: post.rubrique, ...(post.theme ? { theme: post.theme } : {}), texte, ...(post.fil ? { fil: post.fil } : {}), ...(post.commentaire ? { commentaire: post.commentaire } : {}), statut, envoyeLe: new Date().toISOString() }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd] = process.argv.slice(2)
  if (cmd === 'visuels') await visuels()
  else if (cmd === 'envoyer') {
    const essai = process.argv.includes('--essai')
    await envoyer({ essai })
    if (!essai) await stats().catch((e) => console.log(`! résultats Buffer : ${String(e.message).slice(0, 200)}`))
  } else if (cmd === 'stats') await stats({ force: true })
  else if (cmd === 'canaux') {
    if (!KEY) { console.log('BUFFER_API_KEY requis.'); process.exit(1) }
    for (const c of await canaux()) console.log(`${c.id}  ${c.service}/${c.type}  ${c.displayName || c.name}  (${c.organisation})${c.isDisconnected ? ' DÉCONNECTÉ' : ''}`)
  } else {
    console.log('Usage : node scripts/social-buffer.mjs visuels | envoyer [--essai] | stats | canaux')
    process.exit(1)
  }
}
