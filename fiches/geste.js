/* Fiche vidéo : un geste = une vraie vidéo YouTube, sans son, en boucle. La fiche définit GESTES = [{ id, k, v, src }] puis appelle FicheGeste(GESTES). */
window.FicheGeste = function (GESTES) {
  'use strict';
  const $ = (id) => document.getElementById(id);
  if (new URLSearchParams(location.search).has('o')) $('backlink').addEventListener('click', (e) => { if (history.length > 1) { e.preventDefault(); history.back(); } });
  let cur = -1;
  function go(i) {
    if (i === cur && $('video').firstElementChild && $('video').firstElementChild.tagName === 'IFRAME') return;
    cur = i; const g = GESTES[i];
    [...$('steps').children].forEach((b, j) => b.setAttribute('aria-current', String(j === i)));
    $('src').textContent = 'Vidéo : ' + g.src; $('src').href = 'https://www.youtube.com/watch?v=' + g.v;
    if (!navigator.onLine) { $('video').innerHTML = '<p>Il faut du réseau pour voir la vidéo.</p>'; return; }
    $('video').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${g.v}?autoplay=1&mute=1&loop=1&playlist=${g.v}&rel=0&playsinline=1&iv_load_policy=3" title="${g.k}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  }
  GESTES.forEach((g, i) => { const b = document.createElement('button'); b.textContent = g.k; b.addEventListener('click', () => go(i)); $('steps').appendChild(b); });
  $('steps').hidden = GESTES.length < 2;
  const fromHash = () => go(Math.max(0, GESTES.findIndex((g) => '#' + g.id === location.hash)));
  window.addEventListener('hashchange', fromHash); window.addEventListener('online', () => go(cur)); fromHash();
};
