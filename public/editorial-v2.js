/* Article Dodje v2 : animations de l'appli (Lottie) chargées à l'approche, apparition des blocs, mini-quiz, barre du bas selon le thème. */
(function () {
  'use strict';
  var article = document.querySelector('.content-layout[data-design="v2"]');
  if (!article) return;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LOTTIE = '/landing/lottie-light.min.js';

  /* ---------- Lottie, à la demande ---------- */
  var libPromise = null;
  function lib() {
    if (window.lottie) return Promise.resolve(window.lottie);
    if (!libPromise) {
      libPromise = new Promise(function (ok, ko) {
        var s = document.createElement('script');
        s.src = LOTTIE; s.async = true;
        s.onload = function () { ok(window.lottie); };
        s.onerror = ko;
        document.head.appendChild(s);
      });
    }
    return libPromise;
  }
  function play(el, src, loop) {
    if (!src || el.__src === src) return;
    el.__src = src;
    Promise.all([lib(), fetch(src).then(function (r) { return r.json(); })]).then(function (res) {
      if (el.__src !== src) return;
      if (el.__anim) el.__anim.destroy();
      var poster = el.querySelector('img');
      var anim = res[0].loadAnimation({ container: el, renderer: 'svg', loop: !!loop, autoplay: !reduced, animationData: res[1] });
      el.__anim = anim;
      anim.addEventListener('DOMLoaded', function () {
        if (poster) poster.remove();
        el.classList.add('ready');
        if (reduced) anim.goToAndStop(Math.floor(anim.totalFrames * 0.6), true);
      });
    }).catch(function () { /* l'image de secours reste */ });
  }

  /* ---------- Apparition des blocs et lancement des animations à l'écran ---------- */
  var lots = Array.prototype.slice.call(article.querySelectorAll('[data-v2lot]'));
  var reveals = Array.prototype.slice.call(article.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var el = en.target;
        if (el.hasAttribute('data-reveal') && en.isIntersecting) el.classList.add('in');
        if (el.hasAttribute('data-v2lot') && el.dataset.v2lot) {
          if (en.isIntersecting) {
            if (!el.__anim) play(el, el.dataset.v2lot, el.dataset.loop === '1' || !el.closest('.v2-quiz'));
            else if (!reduced) el.__anim.play();
          } else if (el.__anim) el.__anim.pause();
        }
      });
    }, { rootMargin: '200px 0px 200px 0px', threshold: 0.05 });
    reveals.forEach(function (el) { io.observe(el); });
    lots.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Mini-quiz ---------- */
  var quiz = article.querySelector('.v2-quiz');
  if (quiz) {
    quiz.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.v2-quiz__a');
      if (!btn || quiz.classList.contains('done')) return;
      var ok = btn.dataset.ok === '1';
      quiz.classList.add('done', ok ? 'is-ok' : 'is-ko');
      Array.prototype.forEach.call(quiz.querySelectorAll('.v2-quiz__a'), function (b) {
        b.disabled = true;
        if (b.dataset.ok === '1') b.classList.add('good');
      });
      if (!ok) btn.classList.add('bad');
      var res = quiz.querySelector('.v2-quiz__result');
      res.hidden = false;
      quiz.querySelector('.v2-quiz__verdict').textContent = ok ? 'Bonne réponse !' : 'Pas tout à fait.';
      play(quiz.querySelector('.v2-quiz__lot'), '/landing/lottie/' + (ok ? 'fb-bonne' : 'fb-mauvaise') + '.json', false);
    });
  }

  /* ---------- Barre du bas : texte selon le thème, Boky animé ---------- */
  var THEMES = {
    atelier: "L'atelier : ton job, en mini-jeu",
    moulin: 'Le moulin : ton épargne, en jeu',
    reserve: 'La réserve : ta banque, en jeu',
    phare: 'Le phare : tes placements, en jeu',
    agence: "L'agence : l'immobilier, en jeu",
    foreuse: 'La foreuse : la crypto, en jeu'
  };
  var bar = document.querySelector('.dlbar');
  if (bar) {
    bar.classList.add('v2');
    var title = bar.querySelector('.dltitle');
    var sub = bar.querySelector('.dltxt span');
    if (title) title.textContent = 'Joue à Dodje';
    if (sub && THEMES[article.dataset.theme]) sub.textContent = THEMES[article.dataset.theme];
    var cta = bar.querySelector('.dlcta');
    if (cta) cta.textContent = 'Jouer';
    var img = bar.querySelector('img');
    if (img && !reduced) {
      var box = document.createElement('span');
      box.className = 'dlboky-lot';
      box.setAttribute('aria-hidden', 'true');
      img.replaceWith(box);
      box.appendChild(img);
      var started = false;
      var start = function () {
        if (started || bar.classList.contains('off')) return;
        started = true;
        play(box, '/landing/lottie/boky-salut.json', true);
      };
      window.addEventListener('scroll', start, { passive: true });
    }
  }
})();
