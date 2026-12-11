#!/usr/bin/env node
/**
 * Audit SEO / GEO hebdomadaire de dodje.fr (plan : docs/plan-seo-geo.md, partie 6).
 *
 *   node scripts/seo-hebdo.mjs                 audit complet du site en ligne, rapport + historique
 *   node scripts/seo-hebdo.mjs --rapide        sans PageSpeed ni suggestions Google (quelques secondes)
 *   node scripts/seo-hebdo.mjs --psi 4         nombre de pages passées dans PageSpeed (10 par défaut)
 *   node scripts/seo-hebdo.mjs --site URL      autre site (par défaut https://dodje.fr)
 *
 * Sorties :
 *   docs/rapports/seo-hebdo-AAAA-MM-JJ.md   rapport lisible (actions classées, détail par thème)
 *   data/seo-hebdo-derniere.json            détail complet du dernier audit (lu par la routine Claude)
 *   data/seo-hebdo.json                     historique des notes (26 dernières semaines)
 *   data/seo-gsc.json                       Search Console : pages, requêtes, indexation (si l'accès est configuré)
 *
 * Variables d'environnement (secrets GitHub) : GSC_SERVICE_ACCOUNT, GSC_SITE, PSI_API_KEY, RESEND_API_KEY, AUDIT_EMAIL.
 * Aucune dépendance : tourne avec Node 20 dans GitHub Actions et dans les tâches planifiées Claude.
 */
import fs from 'fs'
import path from 'path'
import { rootDir, topicWords, overlap, isOfficial, deadlineIn, check, MAX_TITLE_CHARS } from './contenu.mjs'
import { serviceAccountToken, searchAnalytics, inspectUrl, period, pageSpeed, suggestions } from './seo/google.mjs'

const args = process.argv.slice(2)
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def }
const RAPIDE = args.includes('--rapide')
const SITE = (opt('--site', process.env.SITE_URL || 'https://dodje.fr')).replace(/\/$/, '')
const HOST = new URL(SITE).hostname
const PSI_PAGES = RAPIDE ? 0 : Number(opt('--psi', 10))
const TODAY = new Date().toISOString().slice(0, 10)
const LEGAL = /\/(mentions-legales|politique-confidentialite|conditions-utilisation|contact)$/

/* ------------------------------------------------------------------ outils */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function pool(items, n, fn) {
  let i = 0
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; await fn(items[k], k) } }))
}
async function get(url, { manual = true, tries = 2 } = {}) {
  for (let t = 0; t < tries; t++) {
    try {
      const res = await fetch(url, { redirect: manual ? 'manual' : 'follow', headers: { 'user-agent': 'DodjeSEOAudit/1.0 (+https://dodje.fr)' } })
      const text = res.status === 200 ? await res.text() : ''
      return { status: res.status, location: res.headers.get('location') || '', text, headers: res.headers }
    } catch (err) {
      if (t === tries - 1) return { status: 0, location: '', text: '', error: err.message }
      await sleep(800)
    }
  }
}
const decode = (s) => String(s || '').replace(/&nbsp;|&#160;/g, ' ').replace(/&#39;|&rsquo;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
const strip = (html) => decode(String(html || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
const countWords = (t) => t.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length
// URL interne normalisée : https://dodje.fr/chemin sans .html, sans slash final, sans ancre ni paramètres.
function norm(href, base = SITE) {
  try {
    const u = new URL(href, base)
    if (u.hostname.replace(/^www\./, '') !== HOST) return null
    let p = u.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '')
    if (p.length > 1) p = p.replace(/\/$/, '')
    return `${SITE}${p === '/' ? '/' : p}`
  } catch { return null }
}
const rel = (u) => u.replace(SITE, '') || '/'

/* ------------------------------------------------------------------ analyse d'une page */

function analyse(url, html) {
  const head = html.match(/<head[\s\S]*?<\/head>/i)?.[0] || ''
  const body = html.match(/<body[\s\S]*<\/body>/i)?.[0] || html
  const meta = (name) => decode(head.match(new RegExp(`<meta[^>]+(?:name|property)="${name}"[^>]*content="([^"]*)"`, 'i'))?.[1] || '')
  const title = decode(head.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '').trim()
  const visibleTitle = title.replace(/\s*\|\s*Dodje\s*$/, '')
  // Texte lisible sans JavaScript, hors en-tête, menus et pied de page
  const main = body
    .replace(/<(script|style|noscript|svg|template)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<(header|nav|footer)\b[\s\S]*?<\/\1>/gi, ' ')
  const text = strip(main)
  const h1 = [...body.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => strip(m[1]))
  const h2 = [...body.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => strip(m[1]))
  const lead = strip(body.match(/<p class="content-lead"[^>]*>([\s\S]*?)<\/p>/i)?.[1] || '')
  const links = [...body.matchAll(/<a\b[^>]*href="([^"#][^"]*)"/gi)].map((m) => decode(m[1]))
  const internal = [...new Set(links.map((h) => norm(h, url)).filter(Boolean))].filter((u) => u !== url)
  const external = links.filter((h) => /^https?:\/\//.test(h) && !norm(h))
  const imgs = [...body.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0])
  const ld = []
  const ldErrors = []
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    try {
      const j = JSON.parse(m[1])
      for (const node of (Array.isArray(j) ? j : j['@graph'] || [j])) ld.push(...[].concat(node['@type'] || []))
    } catch (err) { ldErrors.push(err.message.slice(0, 80)) }
  }
  const modified = meta('article:modified_time') || html.match(/"dateModified"\s*:\s*"([^"]+)"/)?.[1] || ''
  return {
    url,
    title: visibleTitle,
    titleLen: visibleTitle.length,
    fullTitleLen: title.length,
    description: meta('description'),
    canonical: decode(head.match(/<link rel="canonical" href="([^"]+)"/i)?.[1] || ''),
    robots: meta('robots'),
    lang: html.match(/<html[^>]*lang="([^"]+)"/i)?.[1] || '',
    ogImage: meta('og:image'),
    h1,
    h2,
    questionH2: h2.filter((t) => /\?\s*$/.test(t)).length,
    words: countWords(text),
    leadWords: lead ? countWords(lead) : 0,
    internal,
    externalOfficial: external.filter((h) => isOfficial(h)).length,
    imgNoAlt: imgs.filter((t) => !/\balt=/.test(t)).length,
    ldTypes: [...new Set(ld)],
    ldErrors,
    modified,
    bytes: Buffer.byteLength(html),
    orleans: !LEGAL.test(url) && /orl[ée]ans/i.test(html),
    dlbar: /\/site-dlbar\.js/.test(html),
    storeLinks: (body.match(/href="https:\/\/(apps\.apple\.com|play\.google\.com)/g) || []).length
  }
}

/* ------------------------------------------------------------------ constats */

const issues = []
const SEV = { critique: 10, important: 4, mineur: 1 }
function issue(theme, sev, code, url, message, action, qui = 'routine') {
  issues.push({ theme, sev, code, url: url ? rel(url) : '', message, action, qui })
}

/* ------------------------------------------------------------------ 1. exploration */

async function crawl() {
  const robots = await get(`${SITE}/robots.txt`)
  const sm = await get(`${SITE}/sitemap.xml`)
  const urls = [...sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
  if (!urls.length) issue('Indexabilité', 'critique', 'sitemap', '', `sitemap.xml illisible (HTTP ${sm.status})`, 'Vérifier le déploiement et npm run validate:seo', 'code')

  const pages = []
  await pool(urls, 6, async (u) => {
    const r = await get(u)
    const p = { url: u, status: r.status, location: r.location }
    if (r.status === 200) Object.assign(p, analyse(u, r.text))
    pages.push(p)
  })
  pages.sort((a, b) => a.url.localeCompare(b.url))
  return { robots: robots.text, urls, pages }
}

function checkIndexability({ robots, urls, pages }) {
  const T = 'Indexabilité'
  // robots.txt
  if (/^\s*Disallow:\s*\/\s*$/m.test(robots.split(/User-agent:\s*\*/i)[1]?.split(/User-agent:/i)[0] || '')) issue(T, 'critique', 'robots', '/robots.txt', 'robots.txt bloque tout le site pour *', 'Retirer « Disallow: / »', 'code')
  for (const bot of ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'GPTBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended']) {
    const block = robots.split(new RegExp(`User-agent:\\s*${bot}\\b`, 'i'))[1]?.split(/User-agent:/i)[0] || ''
    if (/Disallow:\s*\/\s*$/m.test(block)) issue(T, 'important', 'robots-bot', '/robots.txt', `${bot} est bloqué dans robots.txt`, `Autoriser ${bot} (visibilité dans les moteurs et assistants IA)`, 'code')
  }
  if (!/Sitemap:\s*https:\/\/[^\s]+sitemap\.xml/i.test(robots)) issue(T, 'important', 'robots-sitemap', '/robots.txt', 'robots.txt ne déclare pas le sitemap', 'Ajouter la ligne Sitemap', 'code')

  const byUrl = new Map(pages.map((p) => [p.url, p]))
  for (const p of pages) {
    if (p.status !== 200) { issue(T, 'critique', 'statut', p.url, `URL du sitemap en HTTP ${p.status}${p.location ? ` vers ${p.location}` : ''}`, 'Retirer du sitemap ou corriger la page', 'code'); continue }
    const canon = norm(p.canonical || '')
    if (!p.canonical) issue(T, 'important', 'canonique', p.url, 'pas de balise canonique', 'Ajouter une canonique vers elle-même', 'code')
    else if (canon !== norm(p.url)) issue(T, 'critique', 'canonique', p.url, `canonique vers ${p.canonical}`, 'Une URL du sitemap doit se désigner elle-même', 'code')
    if (/noindex/i.test(p.robots)) issue(T, 'critique', 'noindex', p.url, 'page en noindex dans le sitemap', 'Retirer du sitemap ou du noindex', 'code')
    if (p.ldErrors.length) issue(T, 'important', 'json-ld', p.url, `données structurées illisibles : ${p.ldErrors[0]}`, 'Corriger le JSON-LD', 'code')
    if (p.lang !== 'fr') issue(T, 'mineur', 'lang', p.url, `langue déclarée « ${p.lang} »`, 'lang="fr" sur <html>', 'code')
  }

  // Maillage interne : liens entrants depuis les autres pages, liens vers des redirections ou des 404
  const inbound = new Map(urls.map((u) => [norm(u), 0]))
  const targets = new Set()
  for (const p of pages) for (const l of p.internal || []) { if (inbound.has(l)) inbound.set(l, inbound.get(l) + 1); targets.add(l) }
  for (const p of pages) p.inbound = inbound.get(norm(p.url)) || 0
  for (const p of pages) {
    if (p.status === 200 && p.inbound === 0 && rel(p.url) !== '/') issue(T, 'important', 'orpheline', p.url, 'aucun lien interne vers cette page (orpheline)', 'La lier depuis son hub et 2 à 3 pages proches')
    else if (p.status === 200 && p.inbound === 1 && /\/(actualites|histoire|blog|guides)\//.test(p.url)) issue(T, 'mineur', 'peu-liee', p.url, 'une seule page la lie', 'Ajouter 1 ou 2 liens depuis des pages proches')
  }
  return { byUrl, targets: [...targets].filter((t) => !inbound.has(t)) }
}

async function checkLinkTargets(targets) {
  const T = 'Indexabilité'
  const bad = []
  await pool(targets.slice(0, 400), 6, async (u) => {
    const r = await get(u)
    if (r.status >= 300 && r.status < 400) bad.push({ u, s: r.status, to: r.location })
    else if (r.status >= 400 || r.status === 0) bad.push({ u, s: r.status })
  })
  for (const b of bad) {
    if (b.s >= 400 || b.s === 0) issue(T, 'important', 'lien-casse', b.u, `lien interne cassé (HTTP ${b.s})`, 'Corriger ou retirer les liens vers cette adresse', 'code')
    else if (!/\.html$|\/$/.test(b.to || '')) issue(T, 'mineur', 'lien-redirection', b.u, `lien interne vers une redirection (${b.to})`, 'Faire pointer les liens vers la destination finale', 'code')
  }
  return bad
}

/* ------------------------------------------------------------------ 2. contenu et GEO */

function checkContent(pages) {
  const C = 'Contenu'
  const G = 'GEO'
  const ok = pages.filter((p) => p.status === 200)
  const isArticle = (p) => /\/(actualites|histoire|blog|guides)\/[^/]+$/.test(p.url)
  const isTool = (p) => /\/outils\/[^/]+$/.test(p.url)
  const titles = new Map()
  const descs = new Map()
  for (const p of ok) {
    if (LEGAL.test(p.url)) continue
    ;(titles.get(p.title) || titles.set(p.title, []).get(p.title)).push(p.url)
    if (p.description) (descs.get(p.description) || descs.set(p.description, []).get(p.description)).push(p.url)
    // Google coupe le titre complet (suffixe « | Dodje » compris) vers 60 caractères sur mobile
    if (p.fullTitleLen > 75) issue(C, 'important', 'titre-long', p.url, `titre complet de ${p.fullTitleLen} caractères, coupé par Google (« ${p.title} »)`, `Réécrire en ${MAX_TITLE_CHARS} caractères maximum hors « | Dodje », la réponse dans les 45 premiers`)
    else if (p.fullTitleLen > 63) issue(C, 'mineur', 'titre-long', p.url, `titre complet de ${p.fullTitleLen} caractères`, `Raccourcir à ${MAX_TITLE_CHARS} caractères hors « | Dodje »`)
    if (!p.description) issue(C, 'important', 'meta-description', p.url, 'pas de meta description', 'Écrire 110 à 158 caractères avec la réponse')
    else if (p.description.length < 70 || p.description.length > 165) issue(C, 'mineur', 'meta-description', p.url, `meta description de ${p.description.length} caractères`, 'Viser 110 à 158 caractères')
    if (p.h1.length !== 1) issue(C, 'mineur', 'h1', p.url, `${p.h1.length} balises H1`, 'Un seul H1 par page', 'code')
    if (p.imgNoAlt) issue(C, 'mineur', 'alt', p.url, `${p.imgNoAlt} image(s) sans attribut alt`, 'Ajouter un alt descriptif (ou alt="" si décorative)', 'code')
    if (p.bytes > 125000) issue(C, 'mineur', 'poids', p.url, `HTML de ${Math.round(p.bytes / 1024)} Ko`, 'Alléger le HTML (Bing Site Scan : 125 Ko)', 'code')
    // Pages minces : le seuil dépend du type de page
    const min = isArticle(p) ? 600 : isTool(p) ? 450 : 0
    if (min && p.words < min) issue(C, isTool(p) ? 'important' : 'important', 'mince', p.url, `${p.words} mots lisibles (seuil ${min})`, isTool(p) ? 'Ajouter la formule expliquée, un exemple chiffré sourcé et une FAQ' : 'Enrichir (sous-questions réelles, exemple chiffré) ou fusionner avec la page la plus complète du sujet')
    // Titres datés de l'année qui se termine
    const year = new Date().getFullYear()
    if (new Date().getMonth() >= 10 && new RegExp(`\\b${year}\\b`).test(p.title) && /\/(guides|outils)\//.test(p.url)) issue(C, 'mineur', 'titre-annee', p.url, `titre daté ${year} (« ${p.title} »)`, `Préparer la version ${year + 1} début janvier : mettre à jour les chiffres puis le titre (le slug ne change pas)`)
    // Fraîcheur des pages d'actualité
    if (/\/actualites\//.test(p.url) && p.modified) {
      const age = (Date.now() - new Date(p.modified).getTime()) / 86400000
      if (age > 120) issue(C, 'mineur', 'actu-ancienne', p.url, `actu non mise à jour depuis ${Math.round(age)} jours`, 'Mettre à jour si le sujet est encore cherché, sinon rediriger vers la page la plus récente du sujet')
    }
    // GEO : réponse en tête, sous-questions, sources
    if (isArticle(p)) {
      if (!p.leadWords) issue(G, 'mineur', 'reponse-en-tete', p.url, 'pas de chapô « En bref »', 'Ouvrir par une réponse autonome de 40 à 80 mots (chiffre, date, source)')
      else if (p.leadWords > 90) issue(G, 'mineur', 'reponse-en-tete', p.url, `chapô de ${p.leadWords} mots`, 'Resserrer à 80 mots maximum : c\'est le passage que citent les moteurs IA')
      if (p.h2.length >= 3 && p.questionH2 === 0) issue(G, 'mineur', 'questions', p.url, 'aucun intertitre sous forme de question', 'Formuler 2 ou 3 intertitres comme les questions que les gens tapent (sous-requêtes des aperçus IA)')
      if (/\/actualites\//.test(p.url) && p.externalOfficial === 0) issue(G, 'important', 'source-officielle', p.url, 'aucun lien vers une source officielle', 'Citer et lier la source officielle (service-public, impots.gouv, INSEE...)')
    }
    if (p.orleans) issue(G, 'important', 'entite-orleans', p.url, 'la page mentionne Orléans (hors pages légales)', 'Retirer la ville de la description de l\'entité (demande du 8/12/2026)', 'code')
  }
  for (const [t, list] of titles) if (list.length > 1 && t) issue(C, 'important', 'titre-double', list[0], `titre identique sur ${list.length} pages : ${list.map(rel).join(', ')}`, 'Un titre unique par page')
  for (const [, list] of descs) if (list.length > 1) issue(C, 'mineur', 'description-double', list[0], `meta description identique sur ${list.length} pages : ${list.map(rel).join(', ')}`, 'Une description unique par page')

  // Cannibalisation : pages éditoriales au sujet trop proche
  const ed = ok.filter((p) => isArticle(p))
  const GENERIC = new Set(['2026', '2027', 'guide', 'debutant', 'meilleur', 'meilleure', 'top', 'complet', 'chiffre'])
  const words = (p) => new Set([...topicWords(`${p.title} ${rel(p.url).split('/').pop().replace(/-/g, ' ')}`)].map((w) => w.replace(/s$/, '')).filter((w) => !GENERIC.has(w)))
  const sets = new Map(ed.map((p) => [p.url, words(p)]))
  const pairs = []
  for (let i = 0; i < ed.length; i++) for (let j = i + 1; j < ed.length; j++) {
    const a = ed[i]; const b = ed[j]
    const A = sets.get(a.url); const B = sets.get(b.url)
    const common = [...A].filter((w) => B.has(w))
    const s = common.length / Math.min(A.size, B.size || 1)
    if (common.length >= 3 && s >= 0.5) pairs.push({ a: rel(a.url), b: rel(b.url), score: Math.round(s * 100), common })
  }
  pairs.sort((x, y) => y.score - x.score)
  for (const p of pairs.slice(0, 25)) issue('Cannibalisation', p.score >= 80 ? 'important' : 'mineur', 'cannibalisation', p.a, `${p.a} et ${p.b} visent le même sujet (${p.score} %, mots : ${p.common.join(', ')})`, 'Garder une page par intention : fusionner (301) ou différencier nettement l\'angle. Fusion à valider par Charles.', 'toi')
  return pairs
}

// Cible déclarée dans data/seo-mots-cles.json : la page existe et porte bien l'intention.
function checkTargets(pages) {
  const cfg = JSON.parse(fs.readFileSync(path.join(rootDir, 'data/seo-mots-cles.json'), 'utf8'))
  const byPath = new Map(pages.map((p) => [rel(p.url), p]))
  const out = []
  for (const c of cfg.cibles || []) {
    const p = byPath.get(c.page)
    if (!p || p.status !== 200) { issue('Mots-clés', 'important', 'cible-absente', c.page, `page cible de « ${c.intention} » absente du sitemap`, 'Créer ou choisir la page qui porte cette intention', 'toi'); continue }
    const kw = topicWords(c.intention)
    const inTitle = [...kw].filter((w) => topicWords(p.title).has(w)).length / (kw.size || 1)
    if (inTitle < 0.5) issue('Mots-clés', 'mineur', 'cible-titre', c.page, `le titre (« ${p.title} ») ne reprend pas « ${c.intention} »`, 'Mettre l\'intention au début du titre de la page cible')
    out.push({ intention: c.intention, page: c.page, titre: p.title, mots: p.words, liensEntrants: p.inbound })
  }
  return { cfg, cibles: out }
}

function checkEditorial() {
  const T = 'Contenu'
  const out = { verifies: 0, refuses: [], perimees: [] }
  for (const dir of ['content/actualites', 'content/histoire']) {
    const full = path.join(rootDir, dir)
    if (!fs.existsSync(full)) continue
    for (const f of fs.readdirSync(full).filter((x) => x.endsWith('.json'))) {
      out.verifies++
      try {
        const { a, errors } = check(path.join(full, f), { allowExisting: true })
        if (errors.length) { out.refuses.push({ fichier: `${dir}/${f}`, erreurs: errors.map((e) => e.split('\n')[0]) }); issue(T, 'important', 'garde', `/${dir.split('/')[1]}/${a.slug}`, `article refusé par la garde : ${errors[0].split('\n')[0]}`, `Corriger ${dir}/${f} puis republier (update: true)`) }
        const d = deadlineIn(a.title, null)
        const raw = JSON.parse(fs.readFileSync(path.join(full, f), 'utf8'))
        if (d && d < new Date() && raw.kind === 'actu') { out.perimees.push(`${dir}/${f}`); issue(T, 'important', 'perimee', `/actualites/${a.slug}`, `date limite du titre passée (« ${a.title} »)`, 'Mettre à jour pour « j\'ai raté la date, que faire ? » (update: true) ou rediriger') }
      } catch (err) { out.refuses.push({ fichier: `${dir}/${f}`, erreurs: [err.message] }) }
    }
  }
  return out
}

/* ------------------------------------------------------------------ 3. entité, fichiers IA, funnel */

async function checkEntityAndFunnel(pages) {
  const G = 'GEO'
  const F = 'Funnel'
  const home = pages.find((p) => rel(p.url) === '/')
  const out = {}
  if (home?.status === 200) {
    const r = await get(`${SITE}/`)
    const html = r.text
    for (const t of ['Organization', 'MobileApplication', 'FAQPage', 'WebSite']) if (!home.ldTypes.includes(t)) issue(G, 'important', 'entite-schema', '/', `type ${t} absent des données structurées de l'accueil`, `Ajouter ${t} dans le <head> (sans toucher au design)`, 'code')
    if (!/disambiguatingDescription/.test(html)) issue(G, 'mineur', 'entite-dodge', '/', 'pas de disambiguatingDescription (Dodje / Dodge)', 'Ajouter la phrase de désambiguïsation dans Organization', 'code')
    const sameAs = (html.match(/"sameAs"\s*:\s*\[([\s\S]*?)\]/)?.[1] || '').match(/https?:\/\//g)?.length || 0
    out.sameAs = sameAs
    if (sameAs < 8) issue(G, 'mineur', 'entite-sameas', '/', `${sameAs} profils officiels dans sameAs`, 'Ajouter LinkedIn et YouTube dès qu\'ils existent', 'toi')
  }
  for (const f of ['llms.txt', 'ai/summary.json', '.well-known/ai.txt', 'sitemap-news.xml', 'feed.xml']) {
    const r = await get(`${SITE}/${f}`)
    if (r.status !== 200) issue(G, 'mineur', 'fichier-ia', `/${f}`, `${f} en HTTP ${r.status}`, 'Vérifier le build (vite-seo.mjs)', 'code')
    if (f === 'llms.txt' && r.status === 200) {
      const hubs = ['/actualites', '/guides', '/outils', '/histoire', '/faq']
      const missing = hubs.filter((h) => !r.text.includes(`${SITE}${h}`))
      if (missing.length) issue(G, 'mineur', 'llms-hubs', '/llms.txt', `llms.txt ne cite pas : ${missing.join(', ')}`, 'Ajouter les hubs dans llms.txt', 'code')
    }
    if (f === 'sitemap-news.xml' && r.status === 200) {
      const dates = [...r.text.matchAll(/<news:publication_date>([^<]+)</g)].map((m) => new Date(m[1]))
      const old = dates.filter((d) => Date.now() - d.getTime() > 3 * 86400000).length
      if (old) issue('Indexabilité', 'mineur', 'news-ancien', '/sitemap-news.xml', `${old} entrée(s) de plus de 2 jours dans le sitemap Google News`, 'Ne garder que les actus de moins de 48 h', 'code')
    }
  }
  // Funnel : marquage des liens stores, identifiant fournisseur App Store, outil d'audience
  const dl = await get(`${SITE}/site-dlbar.js`)
  out.applePt = /var APPLE_PT = '[^']+'/.test(dl.text)
  if (!out.applePt) issue(F, 'critique', 'apple-pt', '/site-dlbar.js', 'identifiant fournisseur App Store (pt) vide : Apple ignore les marqueurs de campagne, aucun téléchargement n\'est attribué au site', 'Copier le « pt » depuis App Store Connect > Analytics > Sources > Générer un lien de campagne, puis le coller dans public/site-dlbar.js (APPLE_PT)', 'toi')
  const withStores = pages.filter((p) => p.status === 200 && p.storeLinks > 0)
  const untagged = withStores.filter((p) => !p.dlbar)
  out.pagesAvecStores = withStores.length
  out.pagesSansMarquage = untagged.map((p) => rel(p.url))
  for (const p of untagged.slice(0, 10)) issue(F, 'important', 'marquage', p.url, 'liens stores sans marqueurs de campagne (site-dlbar.js absent)', 'Charger /site-dlbar.js dans le <head> (aucun effet visuel)', 'code')
  const homeHtml = (await get(`${SITE}/`)).text
  out.audience = /plausible\.io|umami|matomo|_paq/.test(homeHtml)
  if (!out.audience) issue(F, 'important', 'audience', '/', 'aucun outil de mesure d\'audience : vues, clics stores et pages qui convertissent sont invisibles', 'Choisir un outil sans cookie exempté de consentement (Matomo configuré CNIL, Plausible ou Umami) ; les événements store_view et store_click sont déjà émis', 'toi')
  return out
}

/* ------------------------------------------------------------------ 4. performance (PageSpeed / Lighthouse) */

async function checkPerformance(pages, extra = []) {
  if (!PSI_PAGES) { NOT_MEASURED.add('Performance'); return [] }
  const P = 'Performance'
  const key = process.env.PSI_API_KEY || ''
  const pick = ['/', '/actualites', '/guides', '/outils', '/histoire', ...extra]
  const recent = pages.filter((p) => /\/actualites\//.test(p.url) && p.modified).sort((a, b) => b.modified.localeCompare(a.modified)).slice(0, 2).map((p) => rel(p.url))
  const list = [...new Set([...pick, ...recent])].slice(0, PSI_PAGES)
  const out = []
  for (const r of list) {
    try {
      const res = await pageSpeed(`${SITE}${r === '/' ? '/' : r}`, key)
      out.push({ ...res, url: r })
      if (res.performance != null && res.performance < 50) issue(P, 'important', 'psi-perf', r, `performance mobile ${res.performance}/100 (LCP ${Math.round(res.lcpMs || 0)} ms)`, `Corriger d'abord : ${res.failed.slice(0, 3).join(' ; ')}`, 'code')
      else if (res.performance != null && res.performance < 80) issue(P, 'mineur', 'psi-perf', r, `performance mobile ${res.performance}/100`, `Pistes : ${res.failed.slice(0, 3).join(' ; ')}`, 'code')
      if (res.seo != null && res.seo < 95) issue(P, 'mineur', 'psi-seo', r, `score SEO Lighthouse ${res.seo}/100`, 'Voir les audits SEO en échec dans PageSpeed', 'code')
      if (res.accessibility != null && res.accessibility < 90) issue(P, 'mineur', 'psi-a11y', r, `accessibilité ${res.accessibility}/100`, 'Contrastes, libellés de liens et de boutons', 'code')
      const f = res.field
      if (f.lcpMs > 2500) issue(P, 'important', 'crux-lcp', r, `LCP réel (Chrome) ${f.lcpMs} ms > 2 500`, 'Alléger l\'image ou le bloc le plus grand du premier écran', 'code')
      if (f.cls > 0.1) issue(P, 'important', 'crux-cls', r, `CLS réel ${f.cls} > 0,1`, 'Réserver la place des images et blocs chargés tard', 'code')
      if (f.inpMs > 200) issue(P, 'important', 'crux-inp', r, `INP réel ${f.inpMs} ms > 200`, 'Alléger le JavaScript au clic', 'code')
    } catch (err) {
      out.push({ url: r, erreur: err.message })
    }
    await sleep(key ? 500 : 4000)
  }
  if (!key) issue(P, 'mineur', 'psi-cle', '', 'pas de clé PageSpeed Insights : quota réduit, pages parfois sautées', 'Créer une clé API PageSpeed Insights (gratuite) et la mettre dans le secret PSI_API_KEY', 'toi')
  return out
}

/* ------------------------------------------------------------------ 5. Search Console */

async function checkSearchConsole(urls) {
  const S = 'Search Console'
  const sa = process.env.GSC_SERVICE_ACCOUNT
  if (!sa) {
    NOT_MEASURED.add(S)
    issue(S, 'important', 'gsc-acces', '', 'l\'audit n\'a pas accès à la Search Console : état d\'indexation réel, requêtes et positions inconnus', 'Créer un compte de service, l\'ajouter en « Restreint » dans la Search Console et coller son JSON dans le secret GSC_SERVICE_ACCOUNT (docs/plan-seo-geo.md, 6.3)', 'toi')
    return null
  }
  const site = process.env.GSC_SITE || `sc-domain:${HOST}`
  const token = await serviceAccountToken(sa)
  const cur = period(28)
  const prev = period(28, 31)
  const [pagesNow, pagesPrev, queries, qp] = await Promise.all([
    searchAnalytics(token, site, { ...cur, dimensions: ['page'] }),
    searchAnalytics(token, site, { ...prev, dimensions: ['page'] }),
    searchAnalytics(token, site, { ...cur, dimensions: ['query'] }),
    searchAnalytics(token, site, { ...cur, dimensions: ['query', 'page'], rowLimit: 5000 })
  ])
  const sum = (rows, k) => rows.reduce((n, r) => n + (r[k] || 0), 0)
  const totals = {
    periode: `${cur.startDate} au ${cur.endDate}`,
    impressions: sum(pagesNow, 'impressions'), clics: sum(pagesNow, 'clicks'),
    impressionsAvant: sum(pagesPrev, 'impressions'), clicsAvant: sum(pagesPrev, 'clicks')
  }
  const pages = pagesNow.map((r) => ({ url: rel(norm(r.keys[0]) || r.keys[0]), impressions: r.impressions, clics: r.clicks, ctr: Math.round(r.ctr * 1000) / 10, position: Math.round(r.position * 10) / 10 })).sort((a, b) => b.impressions - a.impressions)
  const quickWins = qp
    .filter((r) => r.position >= 4.5 && r.position <= 20 && r.impressions >= 30)
    .map((r) => ({ requete: r.keys[0], page: rel(norm(r.keys[1]) || r.keys[1]), impressions: r.impressions, clics: r.clicks, position: Math.round(r.position * 10) / 10 }))
    .sort((a, b) => b.impressions - a.impressions).slice(0, 30)
  for (const q of quickWins.slice(0, 10)) issue(S, 'important', 'quick-win', q.page, `« ${q.requete} » : position ${q.position}, ${q.impressions} impressions, ${q.clics} clics`, 'Mettre la réponse à cette requête dans le titre et le chapô, ajouter une section dédiée (update)')
  for (const p of pages.filter((x) => x.impressions >= 200 && x.ctr < 1).slice(0, 8)) issue(S, 'important', 'ctr-faible', p.url, `${p.impressions} impressions, CTR ${p.ctr} % (position ${p.position})`, 'Réécrire titre et meta description : la réponse et l\'enjeu dans les 45 premiers caractères')
  const brand = queries.filter((r) => /dodj|dodge app|dodge finance/i.test(r.keys[0])).map((r) => ({ requete: r.keys[0], impressions: r.impressions, clics: r.clicks, position: Math.round(r.position * 10) / 10 }))

  // Inspection de chaque URL du sitemap (quota : 2 000 par jour et par propriété)
  const inspections = []
  await pool(urls.slice(0, 1500), 4, async (u) => {
    try { inspections.push({ url: rel(u), ...(await inspectUrl(token, site, u)) }) } catch (err) { inspections.push({ url: rel(u), erreur: err.message }) }
  })
  inspections.sort((a, b) => a.url.localeCompare(b.url))
  const indexed = inspections.filter((i) => i.verdict === 'PASS')
  const notIndexed = inspections.filter((i) => i.verdict && i.verdict !== 'PASS')
  const states = {}
  for (const i of notIndexed) states[i.coverageState] = (states[i.coverageState] || 0) + 1
  for (const i of notIndexed.slice(0, 40)) issue('Indexabilité', /Explorée|Crawled/i.test(i.coverageState) ? 'important' : 'mineur', 'non-indexee', i.url, `non indexée : ${i.coverageState}${i.lastCrawlTime ? ` (exploration ${i.lastCrawlTime.slice(0, 10)})` : ''}`, /Explorée|Crawled/i.test(i.coverageState) ? 'Jugement de qualité : enrichir avec du contenu propre, renforcer les liens internes, ou fusionner si la page double un sujet' : 'Découverte non explorée : lier depuis le hub et des pages fortes, puis demander l\'indexation une fois')
  for (const i of inspections.filter((x) => x.googleCanonical && x.userCanonical && x.googleCanonical !== x.userCanonical)) issue('Indexabilité', 'important', 'canonique-google', i.url, `Google a choisi une autre canonique : ${i.googleCanonical}`, 'Page jugée en double : fusionner ou différencier')
  const data = { releve: TODAY, site, totals, pages, quickWins, marque: brand, indexation: { inspectees: inspections.length, indexees: indexed.length, nonIndexees: notIndexed.length, etats: states }, inspections }
  fs.writeFileSync(path.join(rootDir, 'data/seo-gsc.json'), JSON.stringify(data, null, 2) + '\n')
  return data
}

/* ------------------------------------------------------------------ 6. mots-clés (suggestions Google) */

async function checkKeywords(cfg, previous) {
  if (RAPIDE) return null
  const out = {}
  for (const g of cfg.graines || []) {
    try { out[g] = await suggestions(g) } catch { out[g] = [] }
    await sleep(300)
  }
  const before = new Set(Object.values(previous?.motsCles || {}).flat())
  const nouvelles = previous?.motsCles ? Object.values(out).flat().filter((s) => !before.has(s)) : []
  return { suggestions: out, nouvelles: [...new Set(nouvelles)].slice(0, 40) }
}

/* ------------------------------------------------------------------ notes et rapport */

const THEMES = ['Indexabilité', 'Contenu', 'GEO', 'Cannibalisation', 'Mots-clés', 'Performance', 'Funnel', 'Search Console']
const NOT_MEASURED = new Set()
function scores() {
  const out = {}
  for (const t of THEMES) {
    if (NOT_MEASURED.has(t)) { out[t] = null; continue }
    const list = issues.filter((i) => i.theme === t)
    // Chaque type de constat pèse au plus 25 points : 30 pages minces ne doivent pas écraser tout le reste.
    const byCode = {}
    for (const i of list) byCode[i.code] = Math.min(25, (byCode[i.code] || 0) + SEV[i.sev])
    out[t] = Math.max(0, 100 - Object.values(byCode).reduce((n, v) => n + v, 0))
  }
  const measured = THEMES.filter((t) => out[t] != null)
  out.global = Math.round(measured.reduce((n, t) => n + out[t], 0) / measured.length)
  return out
}

function actions() {
  // Regroupe les constats par type : une action par type, classée par poids total.
  const groups = new Map()
  for (const i of issues) {
    const k = `${i.theme}|${i.code}`
    const g = groups.get(k) || { theme: i.theme, code: i.code, sev: i.sev, qui: i.qui, action: i.action, poids: 0, urls: [], exemples: [] }
    g.poids += SEV[i.sev]
    if (SEV[i.sev] > SEV[g.sev]) g.sev = i.sev
    if (i.url) g.urls.push(i.url)
    if (g.exemples.length < 3) g.exemples.push(i.message)
    groups.set(k, g)
  }
  return [...groups.values()].sort((a, b) => SEV[b.sev] - SEV[a.sev] || b.poids - a.poids)
}

function report({ crawlRes, sc, gsc, perf, kw, ent, targets, editorial, pairs, prev }) {
  const s = sc
  const ps = prev?.scores || {}
  const delta = (t) => (ps[t] == null || s[t] == null ? '' : s[t] - ps[t] > 0 ? ` (+${s[t] - ps[t]})` : s[t] - ps[t] < 0 ? ` (${s[t] - ps[t]})` : ' (=)')
  const acts = actions()
  const ok = crawlRes.pages.filter((p) => p.status === 200)
  const L = []
  L.push(`# Audit SEO / GEO de dodje.fr : ${TODAY}`, '')
  L.push(`Généré par \`scripts/seo-hebdo.mjs\`${RAPIDE ? ' (mode rapide : sans PageSpeed ni suggestions)' : ''}. Plan de référence : \`docs/plan-seo-geo.md\`.`, '')
  L.push(`**Note globale : ${s.global}/100${delta('global')}** sur ${crawlRes.urls.length} URL du sitemap, ${issues.length} constats.`, '')
  L.push('| Thème | Note | Constats |', '|---|---|---|')
  for (const t of THEMES) L.push(`| ${t} | ${s[t] == null ? 'non mesuré' : `${s[t]}/100${delta(t)}`} | ${issues.filter((i) => i.theme === t).length} |`)
  L.push('')
  if (gsc) {
    const t = gsc.totals
    const pct = (a, b) => (b ? `${a >= b ? '+' : ''}${Math.round(((a - b) / b) * 100)} %` : 'n.d.')
    L.push('## Search Console (28 jours)', '')
    L.push(`- Période : ${t.periode}`)
    L.push(`- Impressions : ${t.impressions} (${pct(t.impressions, t.impressionsAvant)} sur 28 jours) ; clics : ${t.clics} (${pct(t.clics, t.clicsAvant)})`)
    L.push(`- Indexation : **${gsc.indexation.indexees} / ${gsc.indexation.inspectees} URL indexées** ; non indexées par état : ${Object.entries(gsc.indexation.etats).map(([k, v]) => `${k} (${v})`).join(', ') || 'aucune'}`)
    if (gsc.marque.length) L.push(`- Requêtes de marque : ${gsc.marque.slice(0, 6).map((m) => `« ${m.requete} » ${m.impressions} impr., pos. ${m.position}`).join(' ; ')}`)
    L.push('- Aperçus IA : le rapport « performances de l\'IA générative » n\'est pas dans l\'API, le relever à la main une fois par mois.', '')
  }
  L.push('## Actions prioritaires', '', 'Qui : **routine** = la routine Claude hebdomadaire (contenu), **code** = changement technique, **toi** = compte ou décision.', '')
  L.push('| # | Gravité | Thème | Action | Qui | Pages |', '|---|---|---|---|---|---|')
  acts.slice(0, 25).forEach((a, i) => L.push(`| ${i + 1} | ${a.sev} | ${a.theme} | ${a.action} | ${a.qui} | ${a.urls.length ? `${a.urls.length} : ${a.urls.slice(0, 4).join(', ')}${a.urls.length > 4 ? '…' : ''}` : '-'} |`))
  L.push('')
  if (ent) {
    L.push('## Funnel', '')
    L.push(`- Identifiant fournisseur App Store (pt) : ${ent.applePt ? 'renseigné' : '**vide** (attribution App Store inopérante)'}`)
    L.push(`- Pages avec liens stores : ${ent.pagesAvecStores} ; sans marquage : ${ent.pagesSansMarquage.length}${ent.pagesSansMarquage.length ? ` (${ent.pagesSansMarquage.slice(0, 6).join(', ')})` : ''}`)
    L.push(`- Mesure d'audience : ${ent.audience ? 'présente' : '**absente**'} ; événements émis par le site : \`store_view\`, \`store_click\` (rubrique, emplacement, source)`)
    L.push('- Lecture du funnel : impressions et clics (Search Console) → vues de page et clics stores (outil d\'audience) → téléchargements par campagne `ct` (App Store Connect) et `utm_campaign` (Play Console).', '')
  }
  if (perf?.length) {
    L.push('## Performance (PageSpeed Insights, mobile)', '', '| Page | Perf. | Access. | Bonnes prat. | SEO | LCP labo | LCP réel | CLS réel | INP réel |', '|---|---|---|---|---|---|---|---|---|')
    for (const p of perf) {
      if (p.erreur) { L.push(`| ${p.url} | erreur : ${p.erreur.slice(0, 60)} | | | | | | | |`); continue }
      const ms = (v) => (v == null ? '-' : `${(v / 1000).toFixed(1)} s`)
      L.push(`| ${p.url} | ${p.performance ?? '-'} | ${p.accessibility ?? '-'} | ${p.bestPractices ?? '-'} | ${p.seo ?? '-'} | ${ms(p.lcpMs)} | ${ms(p.field.lcpMs)} | ${p.field.cls ?? '-'} | ${p.field.inpMs == null ? '-' : `${p.field.inpMs} ms`} |`)
    }
    L.push('')
  }
  if (gsc?.quickWins?.length) {
    L.push('## Quick wins (positions 5 à 20)', '', '| Requête | Page | Impr. | Clics | Position |', '|---|---|---|---|---|')
    for (const q of gsc.quickWins.slice(0, 15)) L.push(`| ${q.requete} | ${q.page} | ${q.impressions} | ${q.clics} | ${q.position} |`)
    L.push('')
  }
  L.push('## Mots-clés cibles (une page par intention)', '', '| Intention | Page | Titre | Mots | Liens entrants |', '|---|---|---|---|---|')
  for (const c of targets.cibles) L.push(`| ${c.intention} | ${c.page} | ${c.titre} | ${c.mots} | ${c.liensEntrants} |`)
  L.push('')
  if (kw?.nouvelles?.length) L.push('Nouvelles suggestions Google depuis la semaine dernière : ' + kw.nouvelles.map((n) => `« ${n} »`).join(', '), '')
  if (pairs.length) {
    L.push('## Cannibalisation (pages au sujet trop proche)', '')
    for (const p of pairs.slice(0, 15)) L.push(`- ${p.score} % : ${p.a} et ${p.b} (${p.common.join(', ')})`)
    L.push('')
  }
  L.push('## Articles des routines', '', `- ${editorial.verifies} articles JSON vérifiés par la garde ; refusés : ${editorial.refuses.length} ; date limite passée : ${editorial.perimees.length}`, '')
  const thin = ok.filter((p) => /\/(outils|actualites|histoire|blog|guides)\//.test(p.url)).sort((a, b) => a.words - b.words).slice(0, 15)
  L.push('## Pages les plus minces', '', ...thin.map((p) => `- ${rel(p.url)} : ${p.words} mots, ${p.inbound} lien(s) entrant(s)`), '')
  L.push('## Tous les constats', '')
  for (const t of THEMES) {
    const list = issues.filter((i) => i.theme === t)
    if (!list.length) continue
    L.push(`### ${t} (${list.length})`, '')
    for (const i of list.slice(0, 60)) L.push(`- [${i.sev}] ${i.url ? `${i.url} : ` : ''}${i.message}`)
    if (list.length > 60) L.push(`- … et ${list.length - 60} autre(s) (voir data/seo-hebdo-derniere.json)`)
    L.push('')
  }
  return L.join('\n')
}

async function mail(subject, text) {
  const key = process.env.RESEND_API_KEY
  if (!key) return
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: 'Dodje SEO <seo-audit@dodje.fr>', to: [process.env.AUDIT_EMAIL || 'contact@dodje.fr'], subject, text })
  })
  console.log(res.ok ? 'Résumé envoyé par mail.' : `Mail non envoyé : ${(await res.text()).slice(0, 200)}`)
}

/* ------------------------------------------------------------------ lancement */

const histPath = path.join(rootDir, 'data/seo-hebdo.json')
const hist = fs.existsSync(histPath) ? JSON.parse(fs.readFileSync(histPath, 'utf8')) : { runs: [] }
const prev = hist.runs.filter((r) => r.date !== TODAY).at(-1)

console.log(`Audit de ${SITE}${RAPIDE ? ' (rapide)' : ''}…`)
const crawlRes = await crawl()
console.log(`  ${crawlRes.urls.length} URL explorées`)
const { targets: outside } = checkIndexability(crawlRes)
await checkLinkTargets(outside)
const pairs = checkContent(crawlRes.pages)
const targets = checkTargets(crawlRes.pages)
const editorial = checkEditorial()
const ent = await checkEntityAndFunnel(crawlRes.pages)
let gsc = null
try { gsc = await checkSearchConsole(crawlRes.urls) } catch (err) { issue('Search Console', 'important', 'gsc-erreur', '', `Search Console inaccessible : ${err.message}`, 'Vérifier le secret GSC_SERVICE_ACCOUNT et l\'accès du compte de service', 'toi') }
console.log(`  Search Console : ${gsc ? 'lue' : 'non configurée'}`)
const perf = await checkPerformance(crawlRes.pages, (gsc?.pages || []).slice(0, 3).map((p) => p.url))
console.log(`  PageSpeed : ${perf.length} page(s)`)
const kw = await checkKeywords(targets.cfg, prev)

const sc = scores()
const md = report({ crawlRes, sc, gsc, perf, kw, ent, targets, editorial, pairs, prev })
fs.mkdirSync(path.join(rootDir, 'docs/rapports'), { recursive: true })
const reportPath = `docs/rapports/seo-hebdo-${TODAY}.md`
fs.writeFileSync(path.join(rootDir, reportPath), md + '\n')
fs.writeFileSync(path.join(rootDir, 'data/seo-hebdo-derniere.json'), JSON.stringify({
  date: TODAY, site: SITE, scores: sc, actions: actions(), issues, cannibalisation: pairs, cibles: targets.cibles, editorial, funnel: ent, performance: perf,
  pages: crawlRes.pages.map((p) => ({ url: rel(p.url), status: p.status, titre: p.title, mots: p.words, liensEntrants: p.inbound, modifie: p.modified, chapo: p.leadWords, questionsH2: p.questionH2 }))
}, null, 2) + '\n')
hist.runs = [...hist.runs.filter((r) => r.date !== TODAY), {
  date: TODAY, scores: sc, constats: issues.length, urls: crawlRes.urls.length,
  indexees: gsc ? gsc.indexation.indexees : null, impressions28j: gsc ? gsc.totals.impressions : null, clics28j: gsc ? gsc.totals.clics : null,
  motsCles: kw ? kw.suggestions : prev?.motsCles || null
}].slice(-26)
fs.writeFileSync(histPath, JSON.stringify(hist, null, 2) + '\n')

console.log(`\nNote globale ${sc.global}/100 ; ${issues.length} constats ; rapport : ${reportPath}`)
for (const t of THEMES) console.log(`  ${t.padEnd(16)} ${sc[t] == null ? 'non mesuré' : `${sc[t]}/100`}`)
await mail(`[Dodje SEO] Audit du ${TODAY} : ${sc.global}/100`, md)
