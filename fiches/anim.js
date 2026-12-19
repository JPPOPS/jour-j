/* Outils communs des fiches animées (vue du ciel). Une fiche définit ses étapes puis appelle FicheAnim.run(STEPS, ROADS, CLIPS, VIDS). */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const seg = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
  const sm = (t) => t * t * (3 - 2 * t);
  const out = (t) => 1 - (1 - t) * (1 - t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ramp = (t, a, b, v1, v2) => lerp(v1, v2, sm(seg(t, a, b)));
  const f1 = (n) => n.toFixed(1);
  const DEG = 180 / Math.PI;
  const FONT = 'font-family="Atkinson Hyperlegible, sans-serif" font-weight="700"';
  const W = '#F4F1EA', ROAD = '#4A4F58';
  const blinkOn = () => Math.floor(performance.now() / 380) % 2 === 1;

  // ---------- usagers (origine = centre, avant vers la droite) ----------
  function carSVG(fill) {
    return `<rect x="-17" y="-8" width="34" height="16" rx="4" fill="${fill}" stroke="${W}" stroke-width="1.2"/>
      <rect x="4" y="-6" width="7" height="12" rx="1.5" fill="#C9D6F7"/><rect x="-14" y="-6" width="4" height="12" rx="1.5" fill="#C9D6F7" opacity=".8"/>`;
  }
  const g = (x, y, deg, inner, op) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(deg || 0)})"${op != null ? ' opacity="' + op + '"' : ''}>${inner}</g>`;
  const car = (x, y, fill, deg, extra) => g(x, y, deg, carSVG(fill) + (extra || ''));
  const blinkL = '<rect x="14" y="-9" width="3" height="3" fill="#FFA41B"/><rect x="-17" y="-9" width="3" height="3" fill="#FFA41B"/>';
  const blinkR = '<rect x="14" y="6" width="3" height="3" fill="#FFA41B"/><rect x="-17" y="6" width="3" height="3" fill="#FFA41B"/>';
  const ME = `<g id="meCar">${carSVG('#1F4FD1')}<g id="meBl" opacity="0">${blinkL}</g><g id="meBr" opacity="0">${blinkR}</g><g id="stopL" opacity="0"><rect x="-18" y="-7" width="2" height="4" fill="#FF3B3B"/><rect x="-18" y="3" width="2" height="4" fill="#FF3B3B"/></g><g id="beams" opacity="0"></g></g>`;
  const truck = (x, y, deg, fill, extra) => g(x, y, deg, `<rect x="-36" y="-11" width="56" height="22" rx="2" fill="${fill || '#D9822B'}" stroke="${W}" stroke-width="1.2"/><rect x="22" y="-10" width="15" height="20" rx="3" fill="#E5E1D8" stroke="${W}" stroke-width="1"/><rect x="31" y="-8" width="5" height="16" rx="1" fill="#8AA0C8"/>` + (extra || ''));
  const bus = (x, y, deg, blink) => g(x, y, deg, `<rect x="-37" y="-10" width="74" height="20" rx="3" fill="#E5E1D8" stroke="${W}" stroke-width="1.2"/><rect x="-37" y="-2" width="74" height="4" fill="#2F9BFF"/><rect x="26" y="-8" width="8" height="16" rx="1.5" fill="#8AA0C8"/>${blink ? '<rect x="33" y="-11" width="4" height="4" fill="#FFA41B"/><rect x="-37" y="-11" width="4" height="4" fill="#FFA41B"/>' : ''}`);
  const bike = (x, y, deg, col) => g(x, y, deg, `<g transform="scale(1.3)"><rect x="-7" y="-1.5" width="14" height="3" rx="1.5" fill="#16181D"/><ellipse cx="0" cy="0" rx="3.6" ry="5" fill="${col || '#E5484D'}" stroke="${W}" stroke-width="1"/><circle cx="1" cy="0" r="2.2" fill="${W}"/></g>`);
  const moto = (x, y, deg) => g(x, y, deg, `<rect x="-10" y="-2.5" width="20" height="5" rx="2.5" fill="#16181D"/><ellipse cx="-1" cy="0" rx="5" ry="6" fill="#7A3FD1" stroke="${W}" stroke-width="1"/><circle cx="0" cy="0" r="3" fill="#16181D" stroke="${W}" stroke-width=".8"/>`);
  const ped = (x, y, col, deg) => g(x, y, deg, `<ellipse cx="0" cy="0" rx="3.4" ry="5.2" fill="${col || '#F2C230'}" stroke="${W}" stroke-width=".8"/><circle cx="0" cy="0" r="2.4" fill="#6B4A2B"/>`);
  const tree = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 9}" fill="#3F6B3A"/><circle cx="${x - 2}" cy="${y - 2}" r="${(r || 9) * .5}" fill="#5C8A4F"/>`;

  // ---------- textes, repères ----------
  const label = (x, y, txt, col, anchor, size) => `<text x="${x}" y="${y}" ${FONT} font-size="${size || 9}" fill="${col || '#F2C230'}"${anchor ? ' text-anchor="' + anchor + '"' : ''}>${txt}</text>`;
  const tag = (x, y, txt, bg, col) => { const w = txt.length * 4.9 + 10; return `<rect x="${f1(x - w / 2)}" y="${y - 9}" width="${f1(w)}" height="13" rx="6.5" fill="${bg || '#16181D'}" opacity=".9"/>` + label(x, y + 1, txt, col || W, 'middle', 8.5); };
  const ring = (x, y, r) => { const k = 1 + .12 * Math.sin(performance.now() / 160); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * k)}" fill="none" stroke="#F2C230" stroke-width="2.4"/>`; };
  const cross = (x, y) => `<path d="M${x - 7} ${y - 7} L${x + 7} ${y + 7} M${x + 7} ${y - 7} L${x - 7} ${y + 7}" stroke="#FF3B3B" stroke-width="3.2" stroke-linecap="round"/>`;
  const check = (x, y) => `<path d="M${x - 7} ${y} L${x - 2} ${y + 5} L${x + 8} ${y - 6}" stroke="#3DDC84" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  function cone(cx, cy, a, r, op, w) { w = w || .38;
    const x1 = cx + Math.cos(a - w) * r, y1 = cy + Math.sin(a - w) * r, x2 = cx + Math.cos(a + w) * r, y2 = cy + Math.sin(a + w) * r;
    return `<path d="M${f1(cx)} ${f1(cy)} L${f1(x1)} ${f1(y1)} A${r} ${r} 0 0 1 ${f1(x2)} ${f1(y2)} Z" fill="#F2C230" opacity="${op}"/>`; }
  const gapH = (x1, x2, y, txt) => `<path d="M${f1(x1)} ${y} H${f1(x2)} M${f1(x1)} ${y - 3} V${y + 3} M${f1(x2)} ${y - 3} V${y + 3}" stroke="#F2C230" stroke-width="2"/>` + (txt ? label(f1((x1 + x2) / 2), y - 5, txt, '#F2C230', 'middle') : '');
  const gapV = (x, y1, y2, txt) => `<path d="M${x} ${f1(y1)} V${f1(y2)} M${x - 3} ${f1(y1)} H${x + 3} M${x - 3} ${f1(y2)} H${x + 3}" stroke="#F2C230" stroke-width="2"/>` + (txt ? label(x + 5, f1((y1 + y2) / 2 + 3), txt) : '');

  // ---------- panneaux (dessins simples) ----------
  const octa = (x, y, r) => { let d = ''; for (let i = 0; i < 8; i++) { const a = (i * 45 + 22.5) * Math.PI / 180; d += (i ? 'L' : 'M') + f1(x + Math.cos(a) * r) + ' ' + f1(y + Math.sin(a) * r); } return d + 'Z'; };
  const sign = {
    stop: (x, y) => `<path d="${octa(x, y, 9.5)}" fill="#E5484D" stroke="#fff" stroke-width="1.2"/>` + label(x, y + 2.4, 'STOP', '#fff', 'middle', 5.8),
    limit: (x, y, n) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="#E5484D" stroke-width="2.6"/>` + label(x, y + 3, n, '#16181D', 'middle', 8),
    danger: (x, y, inner) => `<path d="M${x} ${y - 10} L${x + 11} ${y + 8} L${x - 11} ${y + 8} Z" fill="#fff" stroke="#E5484D" stroke-width="2" stroke-linejoin="round"/>` + (inner || ''),
    noPass: (x, y) => `<circle cx="${x}" cy="${y}" r="9.5" fill="#fff" stroke="#E5484D" stroke-width="2.6"/><rect x="${x - 6}" y="${y - 3}" width="5" height="7" rx="1" fill="#E5484D"/><rect x="${x + 1}" y="${y - 3}" width="5" height="7" rx="1" fill="#16181D"/>`,
    endNoPass: (x, y) => `<circle cx="${x}" cy="${y}" r="9.5" fill="#fff" stroke="#8A8F98" stroke-width="1.2"/><rect x="${x - 6}" y="${y - 3}" width="5" height="7" rx="1" fill="#8A8F98"/><rect x="${x + 1}" y="${y - 3}" width="5" height="7" rx="1" fill="#8A8F98"/><line x1="${x - 7}" y1="${y + 7}" x2="${x + 7}" y2="${y - 7}" stroke="#16181D" stroke-width="1.6"/>`,
    dir: (x, y, w, bg, txt, col) => `<rect x="${x - w / 2}" y="${y - 7}" width="${w}" height="14" rx="2" fill="${bg}" stroke="#fff" stroke-width="1"/>` + label(x, y + 3, txt, col || '#fff', 'middle', 7.5),
    feu: (x, y, st) => `<rect x="${x - 6}" y="${y - 14}" width="12" height="28" rx="3" fill="#16181D"/><circle cx="${x}" cy="${y - 8}" r="3.4" fill="${st === 'r' ? '#FF3B3B' : '#3A1A1A'}"/><circle cx="${x}" cy="${y}" r="3.4" fill="${st === 'o' ? '#FFA41B' : '#3A2A10'}"/><circle cx="${x}" cy="${y + 8}" r="3.4" fill="${st === 'v' ? '#3DDC84' : '#123A22'}"/>`
  };

  // ---------- routes ----------
  const road = {
    // route droite à double sens : y du bord haut, y du bord bas, ligne du milieu ('dash' | 'solid' | 'none')
    straight: (top, bot, mid) => { top = top || 112; bot = bot || 188; const m = (top + bot) / 2;
      return `<rect x="0" y="${top}" width="360" height="${bot - top}" fill="${ROAD}"/><path d="M0 ${top} H360 M0 ${bot} H360" stroke="${W}" stroke-width="2"/>` +
        (mid === 'none' ? '' : `<line x1="0" y1="${m}" x2="360" y2="${m}" stroke="${W}" stroke-width="${mid === 'solid' ? 2.4 : 2}"${mid === 'solid' ? '' : ' stroke-dasharray="12 10" opacity=".75"'}/>`); },
    // rue qui part vers le bas (droite) ou le haut (gauche), entre x1 et x2
    side: (x1, x2, down, top, bot) => { top = top || 112; bot = bot || 188; const y0 = down ? bot - 2 : 60, h = down ? 240 - bot : top - 58;
      return `<rect x="${x1}" y="${y0}" width="${x2 - x1}" height="${h + 2}" fill="${ROAD}"/><rect x="${x1 + 2}" y="${down ? bot - 1 : top - 1}" width="${x2 - x1 - 4}" height="2" fill="${ROAD}"/>` +
        `<path d="M${x1} ${down ? bot : top} V${down ? 240 : 60} M${x2} ${down ? bot : top} V${down ? 240 : 60}" stroke="${W}" stroke-width="2"/>`; },
    zebra: (x, top, bot, w) => { let s = ''; for (let y = top + 4; y < bot - 4; y += 12) s += `<rect x="${x}" y="${y}" width="${w || 20}" height="7" rx="1" fill="${W}"/>`; return s; }
  };

  // vitesse -> position : vf(t, x) donne une vitesse en km/h ; K = points du dessin par seconde et par km/h
  function track(vf, T, x0, K) { K = K || 1;
    const n = Math.round(T * 50), xs = [x0], vs = [vf(0, x0)]; let x = x0;
    for (let i = 1; i <= n; i++) { const v = Math.max(0, vf(i / 50, x)); x += v * K / 50; xs.push(x); vs.push(v); }
    const ix = (t) => Math.max(0, Math.min(n, Math.round(t * 50)));
    return { x: (t) => xs[ix(t)], v: (t) => vs[ix(t)], brk: (t) => vs[ix(t)] < vs[Math.max(0, ix(t) - 3)] - .4 };
  }
  const stopAt = (x, line, K) => Math.max(0, (line - 17 - x) * 2.2 / (K || 1));
  // chemin fait de points [x, y] : position et angle à une distance s
  function path(pts) { const P = [], step = 1; let L = 0;
    for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], d = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
      for (let s = 0; s < d; s += step) P.push({ x: ax + Math.cos(a) * s, y: ay + Math.sin(a) * s, a, L: L + s }); L += d; }
    const last = pts[pts.length - 1]; P.push({ x: last[0], y: last[1], a: P[P.length - 1].a, L });
    const at = (s) => { const i = Math.max(0, Math.min(P.length - 1, Math.round(s / step))); const p = P[i];
      // angle lissé sur quelques points
      const j = Math.max(0, i - 6), k = Math.min(P.length - 1, i + 6); return { x: p.x, y: p.y, deg: Math.atan2(P[k].y - P[j].y, P[k].x - P[j].x) * DEG }; };
    return { at, L }; }
  // arrondir un tracé (coins en arcs) : points de contrôle -> points serrés
  function smooth(ctrl, r) { const pts = [ctrl[0]];
    for (let i = 1; i < ctrl.length - 1; i++) { const [px, py] = ctrl[i - 1], [cx, cy] = ctrl[i], [nx, ny] = ctrl[i + 1];
      const d1 = Math.hypot(cx - px, cy - py), d2 = Math.hypot(nx - cx, ny - cy), rr = Math.min(r, d1 / 2, d2 / 2);
      const ax = cx + (px - cx) * rr / d1, ay = cy + (py - cy) * rr / d1, bx = cx + (nx - cx) * rr / d2, by = cy + (ny - cy) * rr / d2;
      for (let k = 0; k <= 12; k++) { const t = k / 12, u = 1 - t; pts.push([u * u * ax + 2 * u * t * cx + t * t * bx, u * u * ay + 2 * u * t * cy + t * t * by]); } }
    pts.push(ctrl[ctrl.length - 1]); return pts; }

  // ---------- le lecteur ----------
  function run(STEPS, ROADS, CLIPS, VIDS) {
    CLIPS = CLIPS || {}; VIDS = VIDS || {};
    (function backlink() { const bl = $('backlink'); bl.href = './'; bl.setAttribute('aria-label', 'Toutes les fiches');
      if (new URLSearchParams(location.search).has('o')) bl.addEventListener('click', (e) => { if (history.length > 1) { e.preventDefault(); history.back(); } }); })();
    const dur = (c) => { const d = c[1] - c[0]; return d < 60 ? d + ' s' : Math.floor(d / 60) + ' min ' + String(d % 60).padStart(2, '0'); };
    const hasBadge = !!$('badge'); let curId = '';
    function draw(st, p) {
      if (curId !== st.id) { curId = st.id; $('me').innerHTML = ME; $('road').innerHTML = typeof ROADS[st.road] === 'function' ? ROADS[st.road]() : (ROADS[st.road] || ''); $('scene').style.background = st.night ? '#0E1116' : ''; }
      const r = st.f(p * st.d / 1000), m = r.me || { x: -99, y: -99 };
      $('back').innerHTML = (r.back || '') + (r.eye || ''); $('others').innerHTML = r.o || ''; $('extra').innerHTML = r.ex || '';
      $('meCar').setAttribute('transform', `translate(${f1(m.x)} ${f1(m.y)}) rotate(${f1(m.deg || 0)})`);
      const bl = blinkOn(); $('meBl').setAttribute('opacity', m.blink === 'L' && bl ? 1 : 0); $('meBr').setAttribute('opacity', m.blink === 'R' && bl ? 1 : 0);
      $('stopL').setAttribute('opacity', m.brake ? 1 : 0);
      $('beams').innerHTML = m.beam ? (m.beam === 'route' ? '<path d="M17 -6 L150 -40 L150 40 L17 6 Z" fill="#FFF3B0" opacity=".28"/>' : '<path d="M17 -6 L75 -14 L80 12 L17 6 Z" fill="#FFF3B0" opacity=".3"/>') : ''; $('beams').setAttribute('opacity', m.beam ? 1 : 0);
      $('topT').textContent = r.top || ''; $('topR').setAttribute('fill', r.bad ? '#FCE1E1' : W); $('topB').setAttribute('opacity', r.top ? 1 : 0);
      if (hasBadge) { $('badge').setAttribute('opacity', r.lim ? 1 : 0); if (r.lim) { const v = Math.round(r.v || 0); $('limT').textContent = r.lim; $('spdT').textContent = v; $('spdT').setAttribute('fill', v > r.lim + 1 ? '#FF6B6B' : r.slow ? '#FFB347' : '#6FD08C'); } }
      $('capT').textContent = st.t; $('capS').textContent = st.s;
    }
    let idx = 0, t0 = performance.now(), paused = false, pauseAt = 0, vidPaused = false; const stepsEl = $('steps');
    function openClip(key) { const c = CLIPS[key]; if (!c) return; const [vid, src] = VIDS[c[3]];
      $('vT').textContent = c[2]; $('vSrc').textContent = src;
      $('vBox').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${vid}?start=${c[0]}&end=${c[1]}&autoplay=1&rel=0&playsinline=1" title="${c[2]}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
      $('vYT').href = `https://www.youtube.com/watch?v=${vid}&t=${c[0]}s`; $('vModal').hidden = false; document.body.style.overflow = 'hidden';
      vidPaused = !paused; if (!paused) $('play').click(); }
    function closeClip() { $('vBox').innerHTML = ''; $('vModal').hidden = true; document.body.style.overflow = ''; if (vidPaused && paused) $('play').click(); vidPaused = false; }
    $('vClose').addEventListener('click', closeClip);
    $('vModal').addEventListener('click', (e) => { if (e.target === $('vModal')) closeClip(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('vModal').hidden) closeClip(); });
    $('vid').addEventListener('click', () => openClip(STEPS[idx].id));
    function showVid() { const c = CLIPS[STEPS[idx].id]; $('vid').hidden = !c; if (c) $('vid').textContent = `▶ Voir en vidéo · ${dur(c)}`; }
    STEPS.forEach((st, i) => { const b = document.createElement('button'); b.textContent = st.k; b.addEventListener('click', () => go(i)); stepsEl.appendChild(b); });
    function go(i) { idx = i; t0 = performance.now(); if (paused) pauseAt = t0; showVid(); [...stepsEl.children].forEach((b, j) => b.setAttribute('aria-current', String(j === idx))); }
    function loop(now) { const st = STEPS[idx];
      if (!paused) { let p = (now - t0) / st.d; if (p >= 1 + 1500 / st.d) { t0 = now; p = 0; } draw(st, Math.max(0, Math.min(1, p))); }
      else draw(st, Math.max(0, Math.min(1, (pauseAt - t0) / st.d)));
      requestAnimationFrame(loop); }
    $('play').addEventListener('click', () => { if (paused) { t0 += performance.now() - pauseAt; paused = false; $('play').textContent = '⏸ Pause'; } else { paused = true; pauseAt = performance.now(); $('play').textContent = '▶ Lecture'; } });
    $('prev').addEventListener('click', () => go(Math.max(0, idx - 1)));
    $('next').addEventListener('click', () => go((idx + 1) % STEPS.length));
    function fromHash() { const h = location.hash.replace('#', ''); const i = STEPS.findIndex((s) => s.id === h);
      go(i >= 0 ? i : 0); if (i < 0 && h && $(h)) setTimeout(() => $(h).scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }
    window.addEventListener('hashchange', fromHash); fromHash();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { paused = true; pauseAt = performance.now(); $('play').textContent = '▶ Lecture'; }
    window.__drawAt = (i, p) => { go(i); paused = true; $('play').textContent = '▶ Lecture'; pauseAt = t0 + STEPS[i].d * p; }; // tests
    requestAnimationFrame(loop);
  }

  window.FicheAnim = { seg, sm, out, lerp, ramp, f1, DEG, FONT, W, ROAD, blinkOn, car, truck, bus, bike, moto, ped, tree, label, tag, ring, cross, check, cone, gapH, gapV, sign, road, track, stopAt, path, smooth, run };
})();
