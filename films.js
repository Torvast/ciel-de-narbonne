/* Petites animations des vies d'étoiles, dessinées en direct. Rien n'y est à l'échelle, ni les tailles ni les durées.
   film(canevas, sorte, {teinte, seul, mots}, quandEtape) -> {va(t), joue(oui), stop(), enCours()}
   Chaque scène est une fonction du temps : la même seconde donne toujours la même image.
   SPDX-License-Identifier: MIT */
window.DUREE_FILM = 14.5;
window.film = (cv, sorte, opt, quandEtape) => {
  const c = cv.getContext('2d'), L = 640, H = 360, T = window.DUREE_FILM, TAU = Math.PI * 2;
  let gr = 11; const al = () => (gr = gr * 16807 % 2147483647) / 2147483647, cloche = () => (al() + al() + al()) / 1.5 - 1;
  const mix = (a, b, k) => a + (b - a) * k, borne = k => Math.max(0, Math.min(1, k)), pas = (t, a, b) => { const k = borne((t - a) / (b - a)); return k * k * (3 - 2 * k) };
  // halo flou, préparé une fois par couleur
  const H64 = new Map(), hex = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})` };
  const halo = h => { if (!H64.has(h)) { const k = document.createElement('canvas'); k.width = k.height = 64; const q = k.getContext('2d'), r = q.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, hex(h, 1)); r.addColorStop(.35, hex(h, .42)); r.addColorStop(1, hex(h, 0)); q.fillStyle = r; q.fillRect(0, 0, 64, 64); H64.set(h, k) } return H64.get(h) };
  const flou = (x, y, r, h, a) => { if (a <= .004 || r <= 0) return; c.globalAlpha = Math.min(1, a); c.drawImage(halo(h), x - r, y - r, 2 * r, 2 * r); c.globalAlpha = 1 };
  const rond = (x, y, r, h, a = 1) => { if (a <= 0 || r <= 0) return; c.globalAlpha = a; c.fillStyle = h; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.globalAlpha = 1 };
  const teinte = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), u = p(a), v = p(b); return '#' + u.map((x, i) => Math.round(mix(x, v[i], borne(k))).toString(16).padStart(2, '0')).join('') };
  // étoile : bord coloré, centre clair, taches qui bouillonnent
  const TA = Array.from({ length: 16 }, () => [cloche(), cloche(), .25 + al() * .35, al() * TAU]);
  const etoile = (x, y, r, h, t, a = 1) => {
    if (a <= 0 || r <= .3) return;
    c.globalCompositeOperation = 'lighter'; flou(x, y, r * 2.2, h, .5 * a); c.globalCompositeOperation = 'source-over';
    c.save(); c.globalAlpha = a; c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    const q = c.createRadialGradient(x - r * .15, y - r * .15, 0, x, y, r); q.addColorStop(0, teinte(h, '#ffffff', .72)); q.addColorStop(.6, h); q.addColorStop(1, teinte(h, '#2a0a00', .38)); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    if (r > 9) for (const [u, v, s, f] of TA) { c.globalAlpha = a * (.13 + .1 * Math.sin(t * 1.4 + f)); c.drawImage(halo(f > 3 ? '#fff2d0' : '#6a1c00'), x + u * r - s * r, y + v * r - s * r, 2 * s * r, 2 * s * r) }
    c.restore();
  };
  const FOND = Array.from({ length: 90 }, () => [al() * L, al() * H, .4 + al() * .9, .25 + al() * .6]);
  const fond = (cx, cy, m, gl = 0) => { for (const [x0, y, r, a] of FOND) { const x = gl ? (x0 + gl) % L : x0; let X = x, Y = y; if (m) { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, n = (d + Math.sqrt(d * d + 4 * m * m)) / 2; X = cx + dx / d * n; Y = cy + dy / d * n } rond(X, Y, r, '#dfe8ff', a) } };
  const eclair = (t, a, d, f = 1) => { const k = t - a; if (k < 0 || k > d) return; c.globalAlpha = f * (1 - k / d) ** 2 * borne(k / .08); c.fillStyle = '#fff'; c.fillRect(0, 0, L, H); c.globalAlpha = 1 };
  // débris projetés autour d'un point, avec des nœuds et des filaments
  const DE = Array.from({ length: 560 }, (_, i) => { const g = i % 29 / 29 * TAU + cloche() * .13, v = .14 + .86 * al() ** .62; return [g, v, 5 + al() * 13, al()] });
  const debris = (x, y, t0, t, R, coul, a = 1, plat = 1) => { const k = t - t0; if (k <= 0) return; const e = 1 - Math.exp(-k * .42), f = Math.min(1, k * 4) * a; c.globalCompositeOperation = 'lighter';
    flou(x, y, e * R * 1.5, coul[1], f * .3 * (1 - e * .6)); c.lineWidth = 1.3;
    for (let i = 0; i < 29; i++) { const [g, , s] = DE[i], r = e * R * (.75 + s * .035); c.strokeStyle = hex(coul[i % coul.length], .3 * f * (1 - e * .45)); c.beginPath(); c.moveTo(x + Math.cos(g) * r * .35, y + Math.sin(g) * r * .35 * plat); c.quadraticCurveTo(x + Math.cos(g + .07) * r * .7, y + Math.sin(g + .07) * r * .7 * plat, x + Math.cos(g) * r, y + Math.sin(g) * r * plat); c.stroke() }
    for (const [g, v, s, n] of DE) { const r = e * v * R * 1.18; flou(x + Math.cos(g) * r, y + Math.sin(g) * r * plat, s * (.5 + e), coul[Math.min(coul.length - 1, n * coul.length | 0)], f * (.5 - .24 * e)) }
    c.globalCompositeOperation = 'source-over' };
  // gaz qui coule d'une étoile (bord gauche) vers un point, puis tourne autour
  const FI = Array.from({ length: 150 }, () => [al(), cloche(), al() * TAU]);
  const filet = (x0, y0, x1, y1, R, t, a, h) => { if (a <= 0) return; c.globalCompositeOperation = 'lighter';
    for (const [p, j, f] of FI) { const k = (p + t * .16) % 1, m = k * k * (3 - 2 * k), x = mix(x0, x1, m), y = mix(y0, y1, m) - Math.sin(k * Math.PI) * 26 + j * 9 * (1 - k * .7); if (k < .82) flou(x, y, 5, h, a * .3);
      const w = R * (.3 + .7 * p), g = f + t * 5 * (R / w) ** 1.5 * .5; flou(x1 + Math.cos(g) * w, y1 + Math.sin(g) * w * .32, 4.5, h, a * .34) }
    c.globalCompositeOperation = 'source-over' };

  const SCENES = {
    naissance: (() => {
      const C = [[320, 182], [214, 128], [430, 118], [250, 262], [408, 254]], P = Array.from({ length: 330 }, (_, i) => { const e = i % 5; return { x: L / 2 + cloche() * 270, y: H / 2 + cloche() * 165, e: i < 120 ? 0 : e, r: 14 + al() * 30, h: ['#b0568a', '#6d5bb8', '#c4744e', '#4a7fae'][al() * 4 | 0], f: al() * TAU, d: 8 + al() * 46 } });
      return t => {
        fond(); const e = pas(t, 2.6, 8.4), s = pas(t, 10.6, 14); c.globalCompositeOperation = 'lighter';
        for (const p of P) { const [X, Y] = C[p.e], disque = p.e === 0, g = p.f + t * (disque ? 1.5 : .8) * (1 + e), d = p.d * (disque ? 1.25 : .55), tx = X + Math.cos(g) * d, ty = Y + Math.sin(g) * d * .38, m = e * (disque ? .97 : .93); let x = mix(p.x + Math.sin(t * .3 + p.f) * 9, tx, m), y = mix(p.y + Math.cos(t * .25 + p.f) * 7, ty, m), a = mix(.17, .24, e);
          if (!disque) { x += (x - L / 2) * s * 1.6; y += (y - H / 2) * s * 1.6; a *= 1 - s } else a *= 1 - s * .25;
          flou(x, y, p.r * (1 - .72 * m), p.h, a) }
        c.globalCompositeOperation = 'source-over';
        C.forEach(([x, y], i) => { const k = pas(t, 7.4 + i * .55, 8.6 + i * .55); if (!k) return; c.globalCompositeOperation = 'lighter'; flou(x, y, 62 * k, i ? '#9fc2ff' : '#ffe2b0', .55 * k); c.globalCompositeOperation = 'source-over'; rond(x, y, (i ? 4 : 5.5) * k, '#fff') });
      };
    })(),
    nebuleuse: (() => {
      const A = Array.from({ length: 420 }, (_, i) => [al() * TAU, i % 3, cloche(), 5 + al() * 11]);
      return t => {
        fond(); const X = L / 2, Y = H / 2, g = pas(t, 2.8, 6), s = pas(t, 6.4, 9.4), n = pas(t, 9.4, 11.5);
        c.globalCompositeOperation = 'lighter';
        for (const [a, k, j, r] of A) { const q = t - 6.4 - k * .9; if (q <= 0) continue; const d = 62 + (1 - Math.exp(-q * .34)) * (78 + k * 36) + j * (10 + k * 3), pli = 1 + .05 * Math.sin(a * 3 + k); flou(X + Math.cos(a) * d * 1.12 * pli, Y + Math.sin(a) * d * .92, r * (1 + q * .06), k === 0 ? teinte('#ff8a4a', '#55c8d8', n) : k === 1 ? teinte('#ff7a42', '#ffc36a', n) : '#e0523a', borne(q * 1.5) * (.17 + .1 * n)) }
        flou(X, Y, 118, '#3f7fd0', .4 * n); c.globalCompositeOperation = 'source-over';
        etoile(X, Y, mix(mix(17, 66 + Math.sin(t * 2.2) * 2.5, g), 3, s), teinte('#ffd86a', '#ff5a30', g), t, 1 - pas(t, 8.6, 9.6));
        if (n || s) { const k = pas(t, 8.6, 9.8); c.globalCompositeOperation = 'lighter'; flou(X, Y, 26 * k, '#bcd8ff', .9 * k); c.globalCompositeOperation = 'source-over'; rond(X, Y, 2.8 * k, '#fff') }
      };
    })(),
    coeur: t => {
      fond(); const X = L / 2, Y = H / 2, h = opt.teinte || '#ff9a62', av = 1 - pas(t, 4.95, 5.15), k = pas(t, 3.5, 4.9);
      debris(X, Y, 5, t, 178, ['#ff9a5a', '#ffd28a', '#6fd0c8', '#7fa8ff', '#e8604a']);
      if (av) { etoile(X, Y, (h[1] === '9' ? 52 : 80) * (1 + .02 * Math.sin(t * 3)) * (1 - .05 * k), h, t, av); if (k) { c.globalCompositeOperation = 'lighter'; flou(X, Y, mix(44, 13, k), '#ffffff', .95 * k * av); c.globalCompositeOperation = 'source-over' } }
      const n = pas(t, 8.6, 9.6); c.globalCompositeOperation = 'lighter'; flou(X, Y, 150, '#4f86e8', .26 * n);
      if (n) { const a = t * 2.1, f = .45 + .4 * Math.cos(a) ** 2; c.save(); c.translate(X, Y); c.rotate(-.5 + .16 * Math.sin(a)); for (const s of [1, -1]) { const q = c.createLinearGradient(0, 0, 0, s * 92); q.addColorStop(0, `rgba(190,220,255,${n * f})`); q.addColorStop(1, 'rgba(120,170,255,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(0, 0); c.lineTo(-11, s * 92); c.lineTo(11, s * 92); c.fill() } c.restore(); flou(X, Y, 22, '#dcebff', n) }
      c.globalCompositeOperation = 'source-over'; rond(X, Y, 3 * n, '#fff'); eclair(t, 4.95, 1.9);
    },
    duo: t => {
      fond(); const a = Math.min(t, 6.5) * .75, X = L / 2, Y = H / 2, bx = X + Math.cos(a) * 58, by = Y + Math.sin(a) * 22, wx = X - Math.cos(a) * 112, wy = Y - Math.sin(a) * 42, f = t - 6.5, vient = pas(t, 2.6, 4) * (1 - pas(t, 6.4, 6.5));
      // la rescapée s'éloigne, vers la droite de l'écran
      const ex = Math.max(0, f) * 9, g = () => etoile(bx + ex, by, 36, '#ffae5c', t), w = () => { if (f < 0) { c.globalCompositeOperation = 'lighter'; flou(wx, wy, 26 + 12 * vient, '#bcd8ff', .8); c.globalCompositeOperation = 'source-over'; rond(wx, wy, 5.5, '#fff') } };
      debris(wx, wy, 6.5, t, 210, ['#ffcf7a', '#8fe0b0', '#8aa8ff', '#ff8a6a', '#fff0c0']);
      if (Math.sin(a) > 0) { w(); g() } else { g(); w() }
      filet(mix(bx, wx, .26), mix(by, wy, .26), wx, wy, 27, t, vient, '#ffc890'); if (f < 0) rond(wx, wy, 5.5, '#fff'); eclair(t, 6.45, 1.9);
    },
    nova: t => {
      fond(); const bx = 452, by = 172, wx = 214, wy = 190, coupe = 1 - pas(t, 6.9, 7) + pas(t, 10.4, 12), m = pas(t, 3.8, 6.9) * (1 - pas(t, 6.95, 7.3));
      debris(wx, wy, 7, t, 200, ['#ffb26a', '#ff7f8f', '#ffe0a0', '#c58cff'], 1 - pas(t, 11.5, 14.3));
      etoile(bx, by, 64, '#ff7a4a', t); filet(bx - 58, by, wx, wy, 44, t, .95 * coupe, '#ffbe8a');
      c.globalCompositeOperation = 'lighter'; flou(wx, wy, 24 + 30 * m, teinte('#bcd8ff', '#fff0b0', m), .8 + .2 * m); c.globalCompositeOperation = 'source-over'; rond(wx, wy, 5.5 + 2 * m, '#fff'); eclair(t, 6.95, 1.5, .85);
    },
    naine: (() => {
      const A = Array.from({ length: 170 }, () => [al() * TAU, cloche(), 5 + al() * 9]);
      return t => {
        fond(); const X = 196, Y = 172, g = pas(t, 2.8, 5.4), s = pas(t, 5.6, 7.4), x = 486, n = pas(t, 7, 8), ref = pas(t, 9, 14);
        c.globalCompositeOperation = 'lighter'; for (const [a, j, r] of A) { const q = t - 5.6; if (q <= 0) break; const d = 60 + (1 - Math.exp(-q * .5)) * 88 + j * 13; flou(X + Math.cos(a) * d, Y + Math.sin(a) * d * .9, r, j > 0 ? '#58c4d4' : '#ff8a5a', borne(q * 2) * .3 * (1 - pas(t, 9, 12.5))) } c.globalCompositeOperation = 'source-over';
        etoile(X, Y, mix(mix(31, 76, g), 3, s), teinte('#ffe07a', '#ff5a30', g), t, 1 - pas(t, 6.9, 7.5)); c.globalCompositeOperation = 'lighter'; flou(X, Y, 18 * n, '#bcd8ff', .8 * n * (1 - .7 * ref)); c.globalCompositeOperation = 'source-over'; rond(X, Y, 2.6 * n, teinte('#ffffff', '#8a7a78', ref));
        etoile(x, Y, 11, '#ff5c3c', t);
        for (const [q, a] of [[1.6, -.8], [6.2, 2.4], [11.6, .5]]) { const k = t - q; if (k > 0 && k < 1.3) { c.globalCompositeOperation = 'lighter'; flou(x + Math.cos(a) * (11 + k * 9), Y + Math.sin(a) * (11 + k * 9), 9 + k * 5, '#ffd0b0', 1 - k / 1.3); c.globalCompositeOperation = 'source-over' } }
        // compteur, en milliards d'années
        const ans = t < 3 ? t / 3 * 5 : t < 7 ? 5 + (t - 3) * .75 : 8 * 10 ** ((t - 7) / 7.5 * 2.1), v = ans < 10 ? Math.round(ans * 2) / 2 : +ans.toPrecision(ans < 100 ? 1 : 1);
        c.fillStyle = '#f6e9c4'; c.font = '500 21px "Alegreya Sans",system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(opt.mots.dans(v), L / 2, 334); c.fillStyle = '#b9c8d8'; c.font = '500 18px "Alegreya Sans",system-ui,sans-serif'; if (t < 3) { c.fillText(opt.mots.soleil, X, Y + 66) } c.fillText(opt.mots.naine, x, Y + 42); c.textAlign = 'start';
      };
    })(),
    orbite: t => {
      const FX = 330, FY = 184, a = 148, e = .74, b = a * Math.sqrt(1 - e * e), P = 4.6, pos = q => { const m = (q / P * TAU + 2.4) % TAU; let E = m; for (let i = 0; i < 7; i++) E -= (E - e * Math.sin(E) - m) / (1 - e * Math.cos(E)); const x = a * (Math.cos(E) - e), y = b * Math.sin(E); return [FX + x * .93 - y * .37 * .8, FY + x * .3 + y * .93 * .8] };
      const n = pas(t, 11, 12.2); fond(FX, FY, 13 * n);
      const [x, y] = pos(t); let o = [x, y]; c.lineCap = 'round';
      for (let i = 1; i < 110; i++) { const q = t - i * P / 122; if (q < 0) break; const p = pos(q), d = Math.hypot(p[0] - o[0], p[1] - o[1]), v = pas(t, 7.3, 8.3) * borne((d - 2.5) / 11); c.strokeStyle = teinte('#6f8fb8', '#ff9a5a', v); c.globalAlpha = (1 - i / 110) * .85; c.lineWidth = 1.6 + v * 2; c.beginPath(); c.moveTo(...o); c.lineTo(...p); c.stroke(); o = p } c.globalAlpha = 1;
      const r = pas(t, 3.4, 4.2) * (1 - n); if (r) { c.strokeStyle = `rgba(246,233,196,${.9 * r})`; c.lineWidth = 1.5; c.setLineDash([4, 5]); c.beginPath(); c.arc(FX, FY, 17, t * .5, t * .5 + TAU); c.stroke(); c.setLineDash([]) }
      if (n) { c.globalCompositeOperation = 'lighter'; flou(FX, FY, 40, '#c9b6ff', .5 * n); c.globalCompositeOperation = 'source-over'; rond(FX, FY, 13 * n, '#000'); c.strokeStyle = `rgba(230,220,255,${.9 * n})`; c.lineWidth = 1.6; c.beginPath(); c.arc(FX, FY, 13 * n, 0, TAU); c.stroke() }
      etoile(x, y, 8, '#ffe6a8', t);
    },
    disque: (() => {
      const P = Array.from({ length: 430 }, () => [al(), al() * TAU, cloche()]);
      return t => {
        const X = opt.seul ? 320 : 268, Y = 182, R = 25; fond(X, Y, 34, t * 9 + .01);
        const g = pas(t, 2.8, 6.4), ch = pas(t, 6.6, 8.6), j = pas(t, 10.4, 11.4);
        if (!opt.seul) { etoile(560, 150, 60, opt.teinte, t); if (g) { c.globalCompositeOperation = 'lighter'; for (const [p, , w] of FI.map(q => [q[0], 0, q[1]])) { const k = (p + t * .13) % 1; flou(mix(508, X + 118, k), mix(152, Y + 6, k * k) + w * 13 * (1 - k * .5), 7, '#a8c4ff', g * .22) } c.globalCompositeOperation = 'source-over' } }
        const jet = () => { if (!j) return; c.globalCompositeOperation = 'lighter'; for (const s of [1, -1]) for (let i = 0; i < 34; i++) { const k = (i / 34 + t * .55) % 1, l = k * 165 * j; flou(X - s * l * .16, Y - s * (R * .7 + l), 5 + k * 13, '#9cc0ff', .34 * (1 - k) * j) } c.globalCompositeOperation = 'source-over' };
        const gaz = devant => { if (!g) return; c.globalCompositeOperation = 'lighter'; for (const [p, f, w] of P) { const k = (p + t * .045) % 1, r = (1 - k) * (opt.seul ? 175 : 128) + 36, G = f + t * 34 / (r / 36) ** 1.5 * .16 * 1.6 + 6 / (r / 60), y = Math.sin(G); if (y > 0 !== devant) continue; const d = 1 - .55 * Math.cos(G), chaud = borne(1.25 - (r - 36) / 85); if (p > g) continue;
            flou(X + Math.cos(G) * r, Y + y * r * .27 + w * 3, 6 + r * .035, teinte(teinte('#a03a20', '#ff8a3a', chaud), '#fff2cf', ch * chaud ** 2), .34 * d * (.45 + .55 * ch)) } c.globalCompositeOperation = 'source-over' };
        gaz(false); jet();
        // lumière de l'arrière du disque, courbée par-dessus et par-dessous
        if (ch) { c.globalCompositeOperation = 'lighter'; for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, f = 1 - .45 * Math.cos(a); flou(X + Math.cos(a) * R * 1.45, Y + Math.sin(a) * R * 1.45, 9, '#ffb060', .33 * ch * f) } c.globalCompositeOperation = 'source-over' }
        rond(X, Y, R, '#000'); c.strokeStyle = `rgba(255,226,180,${.18 + .72 * ch})`; c.lineWidth = 1.4; c.beginPath(); c.arc(X, Y, R + .5, 0, TAU); c.stroke(); gaz(true);
      };
    })()
  };

  const E = window.ETAPES[sorte], scene = SCENES[sorte]; let t = 0, joue = false, id = 0, av = 0, et = -1;
  const peindre = () => {
    const d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(Math.max(1, cv.clientWidth) * d), h = Math.round(w * H / L); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h }
    c.setTransform(w / L, 0, 0, w / L, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#050912'; c.fillRect(0, 0, L, H); scene(t);
    let n = 0; E.forEach((e, i) => { if (t >= e[0] - .01) n = i }); if (n !== et) quandEtape(et = n);
  };
  const tour = x => { if (!joue) return; t += Math.min(.1, (x - av) / 1000); av = x; if (t >= T) t = 0; peindre(); id = requestAnimationFrame(tour) };
  peindre();
  return { va: x => { t = x; av = performance.now(); peindre() }, joue: oui => { if (oui === joue) return; joue = oui; cancelAnimationFrame(id); if (oui) { av = performance.now(); id = requestAnimationFrame(tour) } }, stop: () => { joue = false; cancelAnimationFrame(id) }, enCours: () => joue, temps: () => t };
};
