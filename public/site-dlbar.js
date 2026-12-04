// Barre de téléchargement des pages de contenu : même comportement que la landing.
// + marqueurs de campagne sur les liens des stores (un nom par emplacement),
//   pour lire dans App Store Connect et la Play Console d'où viennent les téléchargements.
(function () {
  'use strict';
  var PLAY_STORE = 'https://play.google.com/store/apps/details?id=xyz.dodje.app&hl=fr';
  // Identifiant fournisseur App Store Connect (« pt ») : sans lui, Apple ignore le « ct ».
  // À renseigner (App Store Connect > Analytics > Sources > Générer un lien de campagne).
  var APPLE_PT = '';

  if (/android/i.test(navigator.userAgent)) {
    document.querySelectorAll('.dlhref').forEach(function (a) { a.href = PLAY_STORE; });
  }

  var rubrique = (location.pathname.split('/')[1] || 'site').replace(/\.html$/, '').slice(0, 30) || 'site';
  function placement(a) {
    if (a.closest('.topnav')) return 'haut';
    if (a.closest('.dlbar')) return 'barre';
    if (a.closest('.content-cta-game, .ed-boky')) return 'fin';
    if (a.closest('.ed-ile')) return 'ile';
    if (a.closest('.ed-quiz')) return 'quiz';
    if (a.closest('.sitefoot')) return 'pied';
    return 'article';
  }
  function tag(a) {
    var href = a.getAttribute('href') || '';
    var where = placement(a);
    var ct = (rubrique + '-' + where).slice(0, 40);
    try {
      var u = new URL(href, location.href);
      if (u.hostname === 'apps.apple.com') {
        u.searchParams.set('ct', ct);
        if (APPLE_PT) u.searchParams.set('pt', APPLE_PT);
        u.searchParams.set('mt', '8');
      } else if (u.hostname === 'play.google.com') {
        u.searchParams.set('referrer', 'utm_source=dodje.fr&utm_medium=' + rubrique + '&utm_campaign=' + where);
      } else {
        return;
      }
      a.href = u.toString();
    } catch (e) { /* lien laissé tel quel */ }
  }
  function onPress(e) {
    var a = e.target && e.target.closest && e.target.closest('a[href*="apps.apple.com"], a[href*="play.google.com"]');
    if (a) tag(a);
  }
  document.addEventListener('mousedown', onPress, true);
  document.addEventListener('touchstart', onPress, { capture: true, passive: true });
  document.addEventListener('click', onPress, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter') onPress(e); }, true);

  var bar = document.querySelector('.dlbar');
  if (!bar) return;
  var foot = document.querySelector('.sitefoot');
  var footVisible = false;
  function update() { bar.classList.toggle('off', window.scrollY < 240 || footVisible); }
  if (foot && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) { footVisible = entries[0].isIntersecting; update(); }, { rootMargin: '0px 0px -60px 0px' }).observe(foot);
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
