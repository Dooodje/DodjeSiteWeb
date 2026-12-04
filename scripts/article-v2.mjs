/**
 * Design v2 des articles (validé le 4/12/2026 sur la prime de Noël), appliqué au build à toutes les pages
 * article déjà écrites (actus, histoire, blog, guides) : seule la mise en page change, le texte reste identique.
 *
 * Un bloc par chapitre posé sur le ciel : haut de page, réponse (chiffre clé + En bref), un bloc par h2,
 * bâtiment de l'île après le 2e chapitre, FAQ, carte appli, « À lire ensuite », sources repliées.
 * Les articles publiés par scripts/contenu.mjs en design v2 sont déjà au bon format : ils sont laissés tels quels.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { ILE, themeOf, appCardV2, ileBlockV2 } from './v2-blocs.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const SKIP = /(^|\/)(index|equipe-editoriale|glossaire-[^/]*|quiz-[^/]*|classements-[^/]*|donnees-[^/]*)\.html$/
const HUBS = {
  actualites: ['/actualites', 'Toutes les actualités'],
  histoire: ['/histoire', 'Toutes les histoires'],
  blog: ['/blog', 'Tous les articles du blog'],
  guides: ['/guides', 'Tous les guides']
}

export function wantsV2(rel) {
  const p = String(rel || '').replace(/\\/g, '/')
  return /^(actualites|histoire|blog|guides)\/[^/]+\.html$/.test(p) && !SKIP.test(p)
}

/** Découpe un fragment HTML en nœuds de premier niveau (éléments complets, texte, commentaires). */
function topLevel(html) {
  const nodes = []
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)\b[^>]*?(\/?)>/g
  let depth = 0
  let start = 0
  let textFrom = 0
  let m
  while ((m = re.exec(html))) {
    if (m[0].startsWith('<!--')) {
      if (depth === 0) {
        pushText(html.slice(textFrom, m.index))
        textFrom = re.lastIndex
      }
      continue
    }
    const closing = m[1] === '/'
    const tag = m[2].toLowerCase()
    const selfClose = m[3] === '/' || VOID.has(tag)
    if (tag === 'script' && !closing) {
      // contenu de script : on saute jusqu'à la fermeture
      const end = html.indexOf('</script>', re.lastIndex)
      if (end !== -1) re.lastIndex = end
      if (depth === 0) {
        pushText(html.slice(textFrom, m.index))
        start = m.index
        depth = 1
      } else depth++
      continue
    }
    if (depth === 0 && !closing) {
      pushText(html.slice(textFrom, m.index))
      start = m.index
      if (selfClose) {
        nodes.push(html.slice(start, re.lastIndex))
        textFrom = re.lastIndex
        continue
      }
    }
    if (selfClose) continue
    depth += closing ? -1 : 1
    if (depth === 0) {
      nodes.push(html.slice(start, re.lastIndex))
      textFrom = re.lastIndex
    }
    if (depth < 0) depth = 0
  }
  pushText(html.slice(textFrom))
  return nodes

  function pushText(t) {
    if (t && t.trim()) nodes.push(t.trim())
  }
}

const tagOf = (n) => (n.match(/^<([a-zA-Z][\w-]*)/) || [])[1]?.toLowerCase() || ''
const classesOf = (n) => ((n.match(/^<[^>]*\bclass="([^"]*)"/) || [])[1] || '').split(/\s+/).filter(Boolean)
const has = (n, c) => classesOf(n).includes(c)
const inner = (n) => n.replace(/^<[^>]*>/, '').replace(/<\/[a-zA-Z][\w-]*>\s*$/, '')
const text = (s) => String(s).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&#39;|&rsquo;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
const DATE_RE = /(\d{1,2}(?:er)? (?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre) 20\d\d)/gi

function faqFrom(body) {
  if (body.some((n) => has(n, 'ed-faq'))) return body.join('\n')
  const items = []
  let cur = null
  const rest = []
  for (const n of body) {
    if (tagOf(n) === 'h3') {
      cur = { q: inner(n).trim(), a: [] }
      items.push(cur)
    } else if (cur) cur.a.push(n)
    else rest.push(n)
  }
  if (!items.length) return body.join('\n')
  return `${rest.join('\n')}
                <div class="ed-faq">
                    ${items.map((it) => `<details><summary>${it.q}</summary>${it.a.join('')}</details>`).join('\n                    ')}
                </div>`
}

function cardImage(href) {
  const slug = href.split('/').pop().replace(/[#?].*$/, '')
  const rel = `img/articles/${slug}-1x1.png`
  return fs.existsSync(path.join(root, 'public', rel)) ? `/${rel}` : ''
}

/** Transforme une page article v1 en v2. Renvoie le HTML inchangé si la page n'est pas concernée. */
export function toV2(html, rel) {
  if (!wantsV2(rel) || html.includes('data-design="v2"')) return html
  const open = html.match(/<article class="content-layout"[^>]*>/)
  if (!open) return html
  const from = open.index + open[0].length
  const to = html.lastIndexOf('</article>')
  if (to < from) return html
  const nodes = topLevel(html.slice(from, to))
  const dir = rel.split('/')[0]

  let kicker = ''
  let h1 = ''
  let lead = ''
  let metaDate = ''
  let updated = ''
  let figures = []
  let keypoints = null
  const notes = []
  const ymyl = []
  const sources = []
  const defs = []
  const links = []
  const flow = [] // { kind: 'sec'|'raw', h2, body[] }
  let cur = null

  for (const n of nodes) {
    const tag = tagOf(n)
    if (tag === 'p' && has(n, 'legal-eyebrow')) kicker = inner(n).trim()
    else if (tag === 'h1') h1 = inner(n).trim()
    else if (tag === 'p' && has(n, 'content-lead')) lead = inner(n).trim()
    else if (tag === 'p' && has(n, 'ed-meta')) metaDate = (n.match(/datetime="([^"]+)"/) || [])[1] || ''
    else if (tag === 'p' && has(n, 'content-updated')) updated = inner(n).trim()
    else if (tag === 'figure' && has(n, 'content-hero')) continue
    else if (has(n, 'ed-cta') || has(n, 'content-cta-game')) continue
    else if (has(n, 'ed-figures')) figures = [...n.matchAll(/<b>([\s\S]*?)<\/b>\s*<span>([\s\S]*?)<\/span>/g)].map((x) => ({ v: x[1], l: x[2] }))
    else if (has(n, 'content-keypoints')) {
      keypoints = { title: text((n.match(/<p class="content-keypoints-title">([\s\S]*?)<\/p>/) || [])[1] || 'À retenir'), list: (n.match(/<(ul|ol)[\s\S]*<\/\1>/) || [''])[0] }
    } else if (has(n, 'content-ymyl')) ymyl.push(inner(n).trim())
    else if (tag === 'div' && has(n, 'content-note')) notes.push(inner(n).trim())
    else if (has(n, 'content-links')) {
      for (const a of n.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) links.push({ href: a[1], label: a[2].trim() })
    } else if (has(n, 'content-sources')) sources.push(inner(n).replace(/<h2[^>]*>[\s\S]*?<\/h2>/, '').trim())
    else if (has(n, 'content-defs')) defs.push(inner(n).trim())
    else if (tag === 'h2') {
      cur = { kind: 'sec', h2: n, body: [] }
      flow.push(cur)
    } else if (has(n, 'ed-lesson') || tag === 'section') {
      flow.push({ kind: 'raw', node: n })
      cur = null
    } else {
      if (!cur) {
        cur = { kind: 'sec', h2: '', body: [] }
        flow.push(cur)
      }
      cur.body.push(n)
    }
  }
  if (!h1 || !flow.length) return html

  const theme = themeOf({ kicker: text(kicker), primaryKeyword: rel, title: text(h1) })
  const wordsCount = text(nodes.join(' ')).split(' ').length
  const minutes = Math.max(2, Math.round(wordsCount / 220))
  const dates = updated.match(DATE_RE) || []
  const dateLabel = dates[dates.length - 1] || ''
  const meta = dateLabel || metaDate
    ? `<p class="ed-meta">Mis à jour le ${metaDate ? `<time datetime="${metaDate}">${dateLabel || metaDate.slice(0, 10)}</time>` : dateLabel}, ${minutes} min de lecture</p>`
    : `<p class="ed-meta">${minutes} min de lecture</p>`

  const isFaq = (s) => s.kind === 'sec' && /questions? fr[ée]quentes|\bfaq\b/i.test(text(s.h2))
  const cards = flow.map((s) => {
    if (s.kind === 'raw') {
      if (tagOf(s.node) === 'section') return { html: s.node.replace(/^<section\b([^>]*)>/, (t, attrs) => /class="/.test(attrs) ? `<section${attrs.replace(/class="/, 'class="v2-sec ')}>` : `<section class="v2-sec"${attrs}>`), faq: false, sec: true }
      return { html: s.node, faq: false, sec: false }
    }
    const faq = isFaq(s)
    const body = faq ? faqFrom(s.body) : s.body.join('\n                ')
    return { html: `<section class="v2-sec">${s.h2 ? `${s.h2}\n                ` : ''}${body}</section>`, faq, sec: true }
  })

  // Bâtiment de l'île après le 2e chapitre (ou le 1er s'il n'y en a que 2), carte appli après la FAQ.
  const secIdx = cards.map((c, i) => (c.sec && !c.faq ? i : -1)).filter((i) => i >= 0)
  const ileAfter = secIdx.length >= 3 ? secIdx[1] : secIdx[0]
  const appAfter = cards.length - 1
  const out = []
  cards.forEach((c, i) => {
    out.push(c.html)
    if (i === ileAfter) out.push(ileBlockV2(theme).trim())
    if (i === appAfter) out.push(appCardV2().trim())
  })

  const [main, ...chips] = figures
  const answer = `<section class="v2-answer" aria-label="La réponse">
${main ? `                <div class="v2-answer__main"><b>${main.v}</b><span>${main.l}</span></div>\n` : ''}                ${lead ? `<p class="content-lead">${lead}</p>` : ''}
${chips.length ? `                <div class="v2-answer__chips">
                    ${chips.slice(0, 3).map((f) => `<div><b>${f.v}</b><span>${f.l}</span></div>`).join('\n                    ')}
                </div>\n` : ''}${keypoints ? `                <details class="v2-keypoints">
                    <summary>${keypoints.title}</summary>
                    ${keypoints.list}
                </details>\n` : ''}${notes.map((nt) => `                <div class="v2-note">${nt}</div>\n`).join('')}            </section>`

  const seen = new Set()
  const articleLinks = links.filter((l) => /^\/(actualites|histoire|blog|guides)\/[^#?]+$/.test(l.href) && !seen.has(l.href) && seen.add(l.href))
  const cardsNext = articleLinks.slice(0, 3)
  const others = links.filter((l) => !cardsNext.includes(l) && !/#hero|^https?:\/\/apps\.apple|play\.google/.test(l.href))
  const [hubHref, hubLabel] = HUBS[dir]
  const next = links.length ? `<nav class="v2-next" aria-label="À lire ensuite">
                <h2>À lire ensuite</h2>
${cardsNext.length ? `                <div class="v2-next__grid">
                    ${cardsNext.map((l) => { const img = cardImage(l.href); return `<a class="v2-card${img ? '' : ' v2-card--txt'}" href="${l.href}">${img ? `<img src="${img}" alt="" width="1200" height="675" loading="lazy" decoding="async">` : ''}<span>${l.label}</span></a>` }).join('\n                    ')}
                </div>\n` : ''}                <p class="v2-next__all"><a href="${hubHref}">${hubLabel}</a>${others.map((l) => `<a href="${l.href}">${l.label}</a>`).join('')}</p>
            </nav>` : ''

  const more = sources.length || defs.length || ymyl.length ? `<details class="v2-more">
                <summary>Sources, définitions et méthode</summary>
${sources.length ? `                <h2>Sources</h2>\n                ${sources.join('\n')}\n` : ''}${defs.map((d) => `                ${d}\n`).join('')}${ymyl.map((y) => `                <div class="v2-ymyl content-ymyl">${y}</div>\n`).join('')}            </details>` : ''

  const article = `<article class="content-layout v2"${open[0].match(/ data-editorial="[^"]*"/)?.[0] || ''} data-design="v2" data-theme="${theme}" data-v2="build">
            <header class="v2-top">
                <p class="v2-crumb"><a href="/">Dodje</a><span aria-hidden="true">›</span><span class="legal-eyebrow">${kicker || HUBS[dir][1].replace(/^Tous les |^Toutes les /, '')}</span></p>
                <h1>${h1}</h1>
                ${meta}
            </header>

            ${answer}

            ${out.join('\n\n            ')}
${next ? `\n            ${next}\n` : ''}${more ? `\n            ${more}\n` : ''}${updated ? `            <p class="content-updated">${updated}</p>\n` : ''}        `

  let page = html.slice(0, open.index) + article + html.slice(to)
  if (!page.includes('src="/editorial-v2.js"')) page = page.replace('</head>', '    <script src="/editorial-v2.js" defer></script>\n</head>')
  return page
}

export { ILE }
