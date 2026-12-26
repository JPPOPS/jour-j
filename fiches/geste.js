/* Fiche vidéo : un geste = une vraie vidéo YouTube, sans son, en boucle. La fiche définit GESTES = [{ id, k, v, src, t }] puis appelle FicheGeste(GESTES). t = seconde où le geste commence : la vidéo reste entière, le bouton y saute.
   photo (facultatif) = image tirée de la vidéo, affichée d'abord ; la vidéo ne part qu'au toucher. [x, y, largeur, hauteur] = partie montrée, sur une image de 1280 x 720. */
window.FicheGeste = function (GESTES) {
  'use strict';
  const $ = (id) => document.getElementById(id);
  if (new URLSearchParams(location.search).has('o')) $('backlink').addEventListener('click', (e) => { if (history.length > 1) { e.preventDefault(); history.back(); } });
  let cur = -1;
  function go(i, debut, lire) { // debut : la vidéo depuis le début ; lire : lancer la vidéo sans repasser par la photo
    cur = i; const g = GESTES[i];
    [...$('steps').children].forEach((b, j) => b.setAttribute('aria-current', String(j === i && !(debut && g.t))));
    $('src').textContent = 'Vidéo : ' + g.src; $('src').href = 'https://www.youtube.com/watch?v=' + g.v;
    if (!navigator.onLine) { $('video').style.aspectRatio = ''; $('video').innerHTML = '<p>Il faut du réseau pour voir la vidéo.</p>'; return; }
    $('video').style.aspectRatio = '';
    if (g.photo && !debut && !lire) {
      const [x, y, w, h] = g.photo.vue;
      $('video').style.aspectRatio = w + '/' + h;
      $('video').innerHTML = `<button id="photo" aria-label="${g.k} : lancer la vidéo"><img src="${g.photo.url}" alt="${g.photo.alt}" style="width:${128000 / w}%;left:${-100 * x / w}%;top:${-100 * y / h}%"><span>▶ Vidéo</span></button>`;
      $('photo').addEventListener('click', () => go(i, false, true)); return;
    }
    $('video').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${g.v}?${g.t && !debut ? 'start=' + g.t + '&' : ''}autoplay=1&mute=1&loop=1&playlist=${g.v}&rel=0&playsinline=1&iv_load_policy=3" title="${g.k}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  }
  GESTES.forEach((g, i) => { const b = document.createElement('button'); b.textContent = g.k; b.addEventListener('click', () => go(i)); $('steps').appendChild(b); });
  $('steps').hidden = GESTES.length < 2;
  const fromHash = () => go(Math.max(0, GESTES.findIndex((g) => '#' + g.id === location.hash)), !location.hash);
  window.addEventListener('hashchange', fromHash); window.addEventListener('online', () => { if ($('video').querySelector('p')) go(cur); }); fromHash();
};
