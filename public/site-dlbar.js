// Barre de téléchargement des pages de contenu : même comportement que la landing.
// + marqueurs de campagne sur les liens des stores (un nom par emplacement),
//   pour lire dans App Store Connect et la Play Console d'où viennent les téléchargements.
// + événements du funnel (store_view, store_click), sans cookie ni stockage durable :
//   envoyés à l'outil d'audience s'il est chargé (Plausible, Umami ou Matomo), sinon seulement
//   exposés dans window.dodjeEvents et l'événement « dodje:track » (aucune donnée ne part).
// Chargé aussi par l'accueil (dans le <head>, sans rien afficher : l'accueil n'a pas de .dlbar).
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
  // Visite venue d'un post X ou LinkedIn (?utm_source=x|linkedin, ajouté à l'envoi par scripts/social-buffer.mjs) :
  // la source suit le visiteur de page en page (le temps de l'onglet, rien d'autre n'est gardé) et passe en tête du marqueur des stores.
  var source = '';
  try {
    var s = new URLSearchParams(location.search).get('utm_source');
    if (s && /^[a-z0-9-]{1,20}$/i.test(s)) sessionStorage.setItem('dodje-source', s.toLowerCase());
    source = sessionStorage.getItem('dodje-source') || '';
  } catch (e) { /* stockage indisponible : pas de source */ }
  function placement(a) {
    if (a.closest('.topnav')) return 'haut';
    if (a.closest('.dlbar')) return 'barre';
    if (a.closest('.content-cta-game, .ed-boky')) return 'fin';
    if (a.closest('.ed-ile')) return 'ile';
    if (a.closest('.ed-quiz')) return 'quiz';
    if (a.closest('.sitefoot')) return 'pied';
    // Accueil : le nom de la section (top, investir, telecharger...) sert d'emplacement
    var sec = a.closest('section[id]');
    if (sec) return sec.id === 'top' ? 'hero' : sec.id;
    return rubrique === 'site' ? 'accueil' : 'article';
  }
  function storeOf(a) {
    return /play\.google\.com/.test(a.getAttribute('href') || '') ? 'google-play' : 'app-store';
  }
  // Événements du funnel : une ligne par outil d'audience, rien si aucun n'est chargé.
  window.dodjeEvents = window.dodjeEvents || [];
  function track(name, props) {
    props.rubrique = rubrique;
    if (source) props.source = source;
    window.dodjeEvents.push({ name: name, props: props });
    try {
      if (typeof window.plausible === 'function') window.plausible(name, { props: props });
      if (window.umami && typeof window.umami.track === 'function') window.umami.track(name, props);
      if (Array.isArray(window._paq)) window._paq.push(['trackEvent', 'funnel', name, props.store + '-' + props.emplacement]);
      document.dispatchEvent(new CustomEvent('dodje:track', { detail: { name: name, props: props } }));
    } catch (e) { /* mesure indisponible : la navigation continue */ }
  }
  function tag(a) {
    var href = a.getAttribute('href') || '';
    var where = placement(a);
    var ct = ((source ? source + '-' : '') + rubrique + '-' + where).slice(0, 40);
    try {
      var u = new URL(href, location.href);
      if (u.hostname === 'apps.apple.com') {
        u.searchParams.set('ct', ct);
        if (APPLE_PT) u.searchParams.set('pt', APPLE_PT);
        u.searchParams.set('mt', '8');
      } else if (u.hostname === 'play.google.com') {
        u.searchParams.set('referrer', 'utm_source=' + (source || 'dodje.fr') + '&utm_medium=' + rubrique + '&utm_campaign=' + where);
      } else {
        return;
      }
      a.href = u.toString();
    } catch (e) { /* lien laissé tel quel */ }
  }
  var STORE_LINK = 'a[href*="apps.apple.com"], a[href*="play.google.com"]';
  function onPress(e) {
    var a = e.target && e.target.closest && e.target.closest(STORE_LINK);
    if (!a) return;
    tag(a);
    if (e.type === 'click') track('store_click', { store: storeOf(a), emplacement: placement(a) });
  }
  document.addEventListener('mousedown', onPress, true);
  document.addEventListener('touchstart', onPress, { capture: true, passive: true });
  document.addEventListener('click', onPress, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter') onPress(e); }, true);

  // Vue d'un bouton store (une fois par emplacement et par page) : vues / clics = ce qui bloque.
  if ('IntersectionObserver' in window) {
    var seen = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var where = placement(en.target);
        io.unobserve(en.target);
        if (seen[where]) return;
        seen[where] = true;
        track('store_view', { store: storeOf(en.target), emplacement: where });
      });
    }, { threshold: 0.6 });
    var start = function () { document.querySelectorAll(STORE_LINK).forEach(function (a) { io.observe(a); }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }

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
