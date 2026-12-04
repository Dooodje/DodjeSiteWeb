/** Blocs partagés du design v2 des articles (scripts/contenu.mjs et scripts/article-v2.mjs). Sans dépendance. */
export const APP_STORE = 'https://apps.apple.com/fr/app/dodje-finance-jeux-le%C3%A7ons/id6743447215'
export const PLAY_STORE = 'https://play.google.com/store/apps/details?id=xyz.dodje.app&hl=fr'

export const escapeHtml = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

// Les bâtiments de l'île (mêmes textes que l'accueil) : un par grand thème d'argent.
export const ILE = {
  atelier: { name: "L'atelier", role: 'Ton job', lot: 'bat-atelier', text: "C'est ton job, un mini-jeu quotidien pour récupérer tes Dodji.", re: /salaire|smic|travail|emploi|job|ch[oô]mage|retraite|imp[oô]t|fisc|pr[ée]l[èe]vement/i },
  moulin: { name: 'Le moulin', role: 'Ton épargne', lot: 'bat-moulin', text: 'Ton épargne de précaution : sûre, mais pas très généreuse.', re: /[ée]pargne|livret|lep|pel|assurance.vie/i },
  reserve: { name: 'La réserve', role: 'Ta banque', lot: 'bat-reserve', text: "Elle protège ton argent, mais l'inflation le grignote.", re: /banque|aide|caf|prime|budget|inflation|prix|conso|achat|arnaque|cr[ée]dit|mutuelle|[ée]nergie/i },
  phare: { name: 'Le phare', role: 'Tes placements', lot: 'bat-phare', text: 'Actions et ETF pour faire grandir ton patrimoine.', re: /bourse|action|etf|march[ée]|krach|bulle|placement|investi/i },
  agence: { name: "L'agence", role: 'Ton immobilier', lot: 'bat-agence', text: 'Achète, loue, valorise, pierre après pierre.', re: /immobili|logement|loyer|dpe|taux immo|foncier/i },
  foreuse: { name: 'La foreuse', role: 'Ton wallet', lot: 'bat-foreuse', text: 'Bitcoin, Ethereum : comprends avant de te lancer.', re: /crypto|bitcoin|ethereum|dogecoin|blockchain|stablecoin/i }
}
export function themeOf(a) {
  if (a.theme && ILE[a.theme]) return a.theme
  const hay = `${a.kicker} ${a.primaryKeyword} ${a.title}`
  return Object.keys(ILE).find((k) => ILE[k].re.test(hay)) || 'reserve'
}

/** Bâtiment de l'île (design v2), partagé avec scripts/article-v2.mjs. */
export function ileBlockV2(themeKey) {
  const ile = ILE[themeKey] || ILE.reserve
  return `
            <aside class="v2-block v2-ile ed-ile" data-reveal>
                <div class="v2-ile__lot" data-v2lot="/landing/lottie/${ile.lot}.json" role="img" aria-label="${escapeHtml(ile.name)}, un bâtiment de l'île de Dodje"></div>
                <div class="v2-ile__txt">
                    <p class="v2-tag">${escapeHtml(ile.role)} dans Dodje</p>
                    <p class="v2-ile__title">${escapeHtml(ile.name)}</p>
                    <p>${escapeHtml(ile.text)} Dans le jeu, chaque bâtiment est une vraie notion d'argent.</p>
                    <a class="v2-btn dlhref" href="${APP_STORE}" target="_blank" rel="noopener noreferrer">Jouer gratuitement</a>
                </div>
            </aside>`
}

/** Carte appli (design v2), comme le bloc final de l'accueil. */
export function appCardV2() {
  return `            <aside class="v2-get ed-boky" data-reveal>
                <h2 class="v2-get__title">Apprends l'argent en jouant. <span>3&nbsp;minutes par jour.</span></h2>
                <p class="v2-get__sub">Gratuit sur iPhone et Android, dès 16 ans.</p>
                <div class="v2-get__stores">
                    <a class="v2-store" href="${APP_STORE}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true"><path d="M17.05 12.54c-.03-3.08 2.52-4.56 2.64-4.63-1.44-2.1-3.67-2.39-4.45-2.42-1.9-.19-3.7 1.11-4.66 1.11-.97 0-2.45-1.08-4.03-1.05-2.07.03-3.98 1.2-5.05 3.05-2.16 3.75-.55 9.3 1.55 12.34 1.03 1.49 2.26 3.16 3.87 3.1 1.55-.06 2.14-1 4.02-1 1.87 0 2.41 1 4.04.97 1.67-.03 2.73-1.52 3.75-3.02 1.18-1.73 1.67-3.4 1.7-3.49-.04-.02-3.25-1.25-3.38-4.96zM14 3.49c.85-1.03 1.43-2.46 1.27-3.89-1.23.05-2.72.82-3.6 1.85-.79.91-1.48 2.37-1.29 3.76 1.37.11 2.77-.69 3.62-1.72z"/></svg><span><small>Télécharger dans</small>l'App Store</span></a>
                    <a class="v2-store" href="${PLAY_STORE}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M3.55 2.18c-.35.2-.55.57-.55 1.02v17.6c0 .45.2.82.55 1.02L13.7 12 3.55 2.18zm11.22 8.78 2.92-2.82L6.08 1.57c-.47-.27-.9-.28-1.23-.09l9.92 9.48zm0 2.08-9.92 9.48c.33.19.76.18 1.23-.09l11.61-6.57-2.92-2.82zm1.08-1.04 3.35 3.2 1.57-.89c1.64-.93 1.64-3.69 0-4.62l-1.57-.89-3.35 3.2z"/></svg><span><small>Disponible sur</small>Google Play</span></a>
                </div>
                <a class="v2-get__more" href="/">Découvrir le jeu</a>
            </aside>
`
}
