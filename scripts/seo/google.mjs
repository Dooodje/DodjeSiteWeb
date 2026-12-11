/**
 * Accès aux API Google utilisées par l'audit hebdomadaire, sans dépendance (Node 20+).
 *
 * Search Console : compte de service (JSON dans GSC_SERVICE_ACCOUNT), ajouté en « Restreint »
 * dans Search Console > Paramètres > Utilisateurs. Lecture seule.
 * PageSpeed Insights : clé facultative (PSI_API_KEY), quota réduit sans clé.
 */
import crypto from 'crypto'

const b64url = (buf) => Buffer.from(buf).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')

// Jeton OAuth d'un compte de service (JWT signé RS256), portée lecture seule de la Search Console.
export async function serviceAccountToken(saJson, scope = 'https://www.googleapis.com/auth/webmasters.readonly') {
  const sa = typeof saJson === 'string' ? JSON.parse(saJson) : saJson
  const aud = sa.token_uri || 'https://oauth2.googleapis.com/token'
  const now = Math.floor(Date.now() / 1000)
  const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claim = b64url(JSON.stringify({ iss: sa.client_email, scope, aud, iat: now, exp: now + 3600 }))
  const sig = crypto.createSign('RSA-SHA256').update(`${head}.${claim}`).sign(sa.private_key)
  const res = await fetch(aud, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${claim}.${b64url(sig)}` })
  })
  if (!res.ok) throw new Error(`jeton Google refusé (${res.status}) : ${(await res.text()).slice(0, 200)}`)
  return (await res.json()).access_token
}

const isoDay = (d) => d.toISOString().slice(0, 10)
export function period(days, endOffset = 3) {
  const end = new Date(Date.now() - endOffset * 86400000)
  const start = new Date(end.getTime() - (days - 1) * 86400000)
  return { startDate: isoDay(start), endDate: isoDay(end) }
}

export async function searchAnalytics(token, site, body) {
  const res = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ rowLimit: 1000, dataState: 'all', ...body })
  })
  if (!res.ok) throw new Error(`Search Analytics ${res.status} : ${(await res.text()).slice(0, 200)}`)
  return (await res.json()).rows || []
}

// État d'indexation d'une URL (API d'inspection : 2 000 par jour et par propriété).
export async function inspectUrl(token, site, url) {
  const res = await fetch('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ inspectionUrl: url, siteUrl: site, languageCode: 'fr-FR' })
  })
  if (!res.ok) throw new Error(`inspection ${res.status} : ${(await res.text()).slice(0, 160)}`)
  const r = (await res.json()).inspectionResult?.indexStatusResult || {}
  return {
    verdict: r.verdict || '',
    coverageState: r.coverageState || '',
    indexingState: r.indexingState || '',
    lastCrawlTime: r.lastCrawlTime || '',
    pageFetchState: r.pageFetchState || '',
    googleCanonical: r.googleCanonical || '',
    userCanonical: r.userCanonical || ''
  }
}

// Audit Lighthouse mobile via PageSpeed Insights, plus les données réelles Chrome (CrUX) si Google en a.
export async function pageSpeed(url, key = '') {
  const q = new URLSearchParams({ url, strategy: 'mobile', locale: 'fr' })
  for (const c of ['PERFORMANCE', 'ACCESSIBILITY', 'BEST_PRACTICES', 'SEO']) q.append('category', c)
  if (key) q.set('key', key)
  const res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${q}`)
  if (!res.ok) throw new Error(`PageSpeed ${res.status} : ${(await res.text()).slice(0, 160)}`)
  const j = await res.json()
  const lh = j.lighthouseResult || {}
  const cat = (k) => (lh.categories?.[k]?.score == null ? null : Math.round(lh.categories[k].score * 100))
  const audit = (k) => lh.audits?.[k]?.numericValue
  const field = j.loadingExperience?.metrics || {}
  const failed = Object.values(lh.audits || {})
    .filter((a) => a.score !== null && a.score < 0.9 && ['binary', 'numeric'].includes(a.scoreDisplayMode) && a.details?.type !== 'debugdata')
    .sort((a, b) => a.score - b.score)
    .slice(0, 8)
    .map((a) => a.title)
  return {
    url,
    performance: cat('performance'),
    accessibility: cat('accessibility'),
    bestPractices: cat('best-practices'),
    seo: cat('seo'),
    lcpMs: audit('largest-contentful-paint') ?? null,
    cls: audit('cumulative-layout-shift') ?? null,
    tbtMs: audit('total-blocking-time') ?? null,
    field: {
      lcpMs: field.LARGEST_CONTENTFUL_PAINT_MS?.percentile ?? null,
      cls: field.CUMULATIVE_LAYOUT_SHIFT_SCORE?.percentile != null ? field.CUMULATIVE_LAYOUT_SHIFT_SCORE.percentile / 100 : null,
      inpMs: field.INTERACTION_TO_NEXT_PAINT?.percentile ?? null,
      overall: j.loadingExperience?.overall_category || null
    },
    failed
  }
}

// Suggestions de recherche Google (France) pour une requête.
export async function suggestions(q) {
  const res = await fetch(`https://suggestqueries.google.com/complete/search?client=firefox&hl=fr&gl=fr&ie=utf-8&oe=utf-8&q=${encodeURIComponent(q)}`, {
    headers: { 'user-agent': 'Mozilla/5.0 (audit SEO hebdomadaire)' }
  })
  if (!res.ok) return []
  const j = JSON.parse(await res.text())
  return (j[1] || []).filter((s) => s !== q)
}
