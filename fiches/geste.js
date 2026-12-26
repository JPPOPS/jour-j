/* Fiche vidéo : un geste = une vraie vidéo YouTube, sans son, en boucle. La fiche définit GESTES = [{ id, k, v, src, t, f }] puis appelle FicheGeste(GESTES). t et f = secondes où le geste commence et finit (décimales possibles) : seul ce passage est joué, en boucle, rien avant ni après.
   photo (facultatif) = image affichée d'abord ; la vidéo ne part qu'au toucher. [x, y, largeur, hauteur] = partie montrée, sur une image de 1280 x 720. */
window.FicheGeste = function (GESTES) {
  'use strict';
  const $ = (id) => document.getElementById(id);
  if (new URLSearchParams(location.search).has('o')) $('backlink').addEventListener('click', (e) => { if (history.length > 1) { e.preventDefault(); history.back(); } });
  let cur = -1, lecteur = null, tour = 0;
  // Boucle sur [t, f] : YouTube ne sait pas répéter un passage tout seul, on revient au début avec son API officielle.
  let api = null;
  const chargerApi = () => api || (api = new Promise((ok, ko) => {
    if (window.YT && YT.Player) return ok();
    window.onYouTubeIframeAPIReady = ok;
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { api = null; s.remove(); ko(); }; document.head.appendChild(s);
  }));
  function arreter() { clearInterval(tour); tour = 0; lecteur = null; }
  function boucler(g) {
    const cadre = $('video').querySelector('iframe');
    chargerApi().then(() => {
      if (!cadre.isConnected) return; // autre geste choisi entre-temps
      const sansTexte = () => { try { p.setOption('captions', 'track', {}); } catch (e) { /* pas de sous-titres chargés */ } };
      const p = lecteur = new YT.Player(cadre, { events: {
        onReady: () => {
          if (lecteur !== p) return;
          tour = setInterval(() => { const s = p.getCurrentTime(); if (s >= g.f) p.seekTo(g.t, true); }, 100);
        },
        onApiChange: () => { if (lecteur === p) sansTexte(); }, // YouTube vient de charger les sous-titres
        onStateChange: (e) => { if (lecteur !== p) return; if (e.data === 1) sansTexte(); if (e.data === 0) { p.seekTo(g.t, true); p.playVideo(); } }
      } });
    }).catch(() => {}); // sans l'API : le passage est joué une fois (paramètre end)
  }
  function go(i, lire) { // lire : lancer la vidéo sans repasser par la photo
    arreter(); cur = i; const g = GESTES[i];
    [...$('steps').children].forEach((b, j) => b.setAttribute('aria-current', String(j === i)));
    $('src').textContent = 'Vidéo : ' + g.src; $('src').href = 'https://www.youtube.com/watch?v=' + g.v;
    if (!navigator.onLine) { $('video').style.aspectRatio = ''; $('video').innerHTML = '<p>Il faut du réseau pour voir la vidéo.</p>'; return; }
    $('video').style.aspectRatio = '';
    if (g.photo && !lire) {
      const [x, y, w, h] = g.photo.vue;
      $('video').style.aspectRatio = w + '/' + h;
      $('video').innerHTML = `<button id="photo" aria-label="${g.k} : lancer la vidéo"><img src="${g.photo.url}" alt="${g.photo.alt}" style="width:${128000 / w}%;left:${-100 * x / w}%;top:${-100 * y / h}%"><span>▶ Vidéo</span></button>`;
      $('photo').addEventListener('click', () => go(i, true)); return;
    }
    $('video').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${g.v}?${g.f ? `start=${Math.floor(g.t)}&end=${Math.ceil(g.f) + 1}&enablejsapi=1&origin=${encodeURIComponent(location.origin)}&controls=0&` : `loop=1&playlist=${g.v}&`}autoplay=1&mute=1&rel=0&playsinline=1&iv_load_policy=3" title="${g.k}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    if (g.f) boucler(g);
  }
  GESTES.forEach((g, i) => { const b = document.createElement('button'); b.textContent = g.k; b.addEventListener('click', () => go(i)); $('steps').appendChild(b); });
  $('steps').hidden = GESTES.length < 2;
  const fromHash = () => go(Math.max(0, GESTES.findIndex((g) => '#' + g.id === location.hash)));
  window.addEventListener('hashchange', fromHash); window.addEventListener('online', () => { if ($('video').querySelector('p')) go(cur); }); fromHash();
};
