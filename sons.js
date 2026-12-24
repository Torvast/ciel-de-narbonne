/* Sons calculés dans la page (Web Audio), sans aucun fichier audio.
   sons.joue(spec, {fin, avance}) → arrête le son précédent et joue le nouveau ; sons.stop() ; sons.duree(spec)
   spec.sorte : 'pulsar' {f}, 'isco' {M}, 'note' {M,R,T}, 'eclat' {courbe}, 'photo' {img}, 'explosion' {force}, 'constellation' {duree, notes}
   sons.voix(langue) → une voix installée sur l'appareil, ou rien ; sons.lire(textes, langue, fin, quand) → lecture à voix haute ; quand(i) prévient au début de chaque texte
   Rien ne voyage dans le vide : chaque son est une traduction de mesures, sauf « explosion », imaginé.
   SPDX-License-Identifier: MIT */
{
const DUREE = { monde: 6.4, lunes: 11, mars: 9, battement: 7, eclipse: 10, pulsar: 11, isco: 7, note: 7.4, eclat: 10, photo: 12, explosion: 6.5 };
const octaves = (f, bas = 100) => { let n = 0; while (f * 2 ** n < bas) n++; return n };
const isco = M => 2198 / M;                                               // dernière orbite stable, trou noir sans rotation (Hz)
const note = (M, R, T) => .00309 * M / R / R / Math.sqrt(T / 5772);       // fréquence du maximum d'oscillation, relation d'échelle (Hz)
const HAUT = 16;                                                          // même décalage pour le Soleil et les étoiles : 16 octaves
const env = (p, t, pts) => { p.setValueAtTime(pts[0][1], t + pts[0][0]); for (const [d, v] of pts.slice(1)) p.linearRampToValueAtTime(v, t + d) };
const osc = (c, s, f, t, d, type = 'sine') => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.connect(s); o.start(t); o.stop(t + d); return o };
const gain = (c, s, v = 0) => { const g = c.createGain(); g.gain.value = v; g.connect(s); return g };
const bruit = (c, d) => { const n = Math.ceil(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0, g = 9; i < n; i++) { g = (g * 16807) % 2147483647; x[i] = g / 1073741823.5 - 1 } return b };
const accord = (c, s, f, t, d, v) => { const g = gain(c, s); env(g.gain, t, [[0, 0], [.25, v], [d - .6, v], [d, 0]]); [1, .5, .3, .16, .08].forEach((a, i) => osc(c, gain(c, g, a), f * (i + 1), t, d)) };

const FAIT = {
  pulsar(c, s, t, m) { // deux éclairs par tour, à 0,4 tour l'un de l'autre ; d'abord dix fois trop lent, puis à la vraie cadence
    const D = DUREE.pulsar, P = 1 / m.f, g = gain(c, s), b = bruit(c, 1).getChannelData(0), sr = c.sampleRate, n = Math.ceil(sr * D), B = c.createBuffer(1, n, sr), x = B.getChannelData(0);
    for (let q = 0, i = 0; i < n; i++) { const u = i / sr, k = u < 3.5 ? .1 : u < 6 ? .1 * 10 ** ((u - 3.5) / 2.5) : 1; q += k / P / sr; const f = q % 1; let v = 0; for (const [c0, a] of [[.2, 1], [.6, .62]]) { const e = (f - c0) * P / k; if (Math.abs(e) < .004) v += a * Math.exp(-((e / .0011) ** 2)) * (.45 * b[Math.round((e + .004) * sr)] + .6 * Math.cos(e * 2600)) } x[i] = v }
    const o = c.createBufferSource(); o.buffer = B; o.connect(g); env(g.gain, t, [[0, 1.1], [D - .5, 1.1], [D, 0]]); o.start(t); o.stop(t + D);
  },
  isco(c, s, t, m) { const f = isco(m.M); accord(c, s, f * 2 ** octaves(f), t, DUREE.isco, .3) },
  note(c, s, t, m) { accord(c, s, .00309 * 2 ** HAUT, t, 3, .3); accord(c, s, note(m.M, m.R, m.T) * 2 ** HAUT, t + 3.4, 4, .2) }, // le Soleil d'abord, l'étoile ensuite
  battement(c, s, t, m) { const f = note(m.M, m.R, m.T); accord(c, s, f * 2 ** octaves(f, 130), t, DUREE.battement, .3) },
  monde(c, s, t, m) { const f = P => 2 ** 33 / P / 86400; accord(c, s, f(365.256), t, 2.8, .3); accord(c, s, f(m.P), t + 3, 3.4, m.P < 100 ? .16 : .26) }, // la Terre d'abord : une note par tour du Soleil, montée de 33 octaves
  lunes(c, s, t) { [1.769138, 3.551181, 7.154553, 16.689018].forEach((P, i) => { const f = 2 ** 26 / P / 86400; accord(c, s, f, t + i * 1.7, 2, .24); accord(c, s, f, t + 7, 4, .11) }) }, // montées de 26 octaves : Io, Europe et Ganymède tombent presque à l'octave
  mars(c, s, t) { // la même cloche dans l'air de la Terre, puis dans celui de Mars : plus faible, les aigus étouffés
    const l = c.createBiquadFilter(), g = gain(c, s, .5); l.type = 'lowpass'; l.frequency.value = 650; l.Q.value = .3; l.connect(g);
    for (const [d, vers] of [[0, s], [4.4, l]]) [523, 659, 784, 1047].forEach((f, i) => [[1, .2], [2.76, .12], [5.4, .07]].forEach(([k, v]) => { const e = gain(c, vers), a = t + d + i * .45; e.gain.setValueAtTime(0, t); e.gain.setValueAtTime(0, a); e.gain.linearRampToValueAtTime(v, a + .008); e.gain.exponentialRampToValueAtTime(.0008, a + 2.4 / k); osc(c, e, f * k, a, 2.5) }))
  },
  eclipse(c, s, t, m) { FAIT.eclat(c, s, t, m) },
  eclat(c, s, t, m) {
    const D = DUREE.eclat, N = 200, g = gain(c, s), h = new Float32Array(N + 1), v = new Float32Array(N + 1), o = c.createOscillator(), o2 = c.createOscillator(), g2 = gain(c, g, .3);
    for (let i = 0; i <= N; i++) { const mag = lit(m.courbe, i / N, m.sorte === 'eclipse')[1]; h[i] = 130 * 2 ** ((6.5 - mag) / 2.2); v[i] = mag > 6.6 ? 0 : Math.min(.42, .05 + (6.5 - mag) * .06) * Math.min(1, (N - i) / 8, i / 3) }
    o.type = 'triangle'; o.frequency.setValueCurveAtTime(h, t, D); o2.frequency.setValueCurveAtTime(h.map(x => x * 2), t, D); g.gain.setValueCurveAtTime(v, t, D); o.connect(g); o2.connect(g2); for (const x of [o, o2]) { x.start(t); x.stop(t + D) }
  },
  constellation(c, s, t, m) { // une cloche par étoile, dans l'ordre du dessin : haute sur la carte, aiguë ; brillante, forte
    for (const n of m.notes) { const g = gain(c, s), a = t + n.t; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = n.x; g.disconnect(); g.connect(p); p.connect(s) } g.gain.value = n.v;
      for (const [k, v] of [[1, 1], [2, .28], [3.01, .12], [5.4, .05]]) { const e = gain(c, g), d = 2.6 / k ** .6; e.gain.setValueAtTime(0, t); e.gain.setValueAtTime(0, a); e.gain.linearRampToValueAtTime(v, a + .01); e.gain.exponentialRampToValueAtTime(.0008, a + d); osc(c, e, n.f * k, a, d + .05) } }
  },
  photo(c, s, t, m) { // de gauche à droite ; en haut de l'image les notes aiguës, en bas les graves ; plus c'est clair, plus c'est fort
    const D = DUREE.photo, NX = 96, NY = 26, k = document.createElement('canvas'); k.width = NX; k.height = NY; const q = k.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; q.drawImage(m.img, 0, 0, NX, NY);
    const d = q.getImageData(0, 0, NX, NY).data, L = (x, y) => { const i = (y * NX + x) * 4; return (.3 * d[i] + .55 * d[i + 1] + .15 * d[i + 2]) / 255 }, GAMME = [0, 3, 5, 7, 10]; let mx = 0;
    const V = Array.from({ length: NY }, (_, y) => Float32Array.from({ length: NX }, (_, x) => L(x, y) ** 2.2)); for (let x = 0; x < NX; x++) { let e = 0; for (let y = 0; y < NY; y++) e += V[y][x]; mx = Math.max(mx, e) } if (!mx) return;
    for (let y = 0; y < NY; y++) { const j = NY - 1 - y, f = 98 * 2 ** ((j / 5 | 0) + GAMME[j % 5] / 12), g = gain(c, s), w = V[y].map((v, i) => v / mx * 1.25 * (400 / (400 + f * .35)) * Math.min(1, i / 2, (NX - 1 - i) / 3)); g.gain.setValueCurveAtTime(w, t, D); osc(c, g, f, t, D) }
  },
  explosion(c, s, t, m) { // imaginé : un choc grave, puis un grondement qui s'éloigne
    const D = DUREE.explosion, F = m.force || 1, b = c.createBufferSource(), l = c.createBiquadFilter(), g = gain(c, s), k = gain(c, s), o = osc(c, k, 95, t, 1.6);
    b.buffer = bruit(c, D); l.type = 'lowpass'; l.Q.value = .4; b.connect(l); l.connect(g); l.frequency.setValueAtTime(1500, t); l.frequency.exponentialRampToValueAtTime(260, t + 1.2); l.frequency.exponentialRampToValueAtTime(130, t + D);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1.6 * F, t + .03); g.gain.exponentialRampToValueAtTime(1.3 * F, t + 1.1); g.gain.exponentialRampToValueAtTime(.35 * F, t + D * .7); g.gain.linearRampToValueAtTime(0, t + D);
    o.frequency.exponentialRampToValueAtTime(34, t + 1.2); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(.6 * F, t + .02); k.gain.exponentialRampToValueAtTime(.001, t + 1.5); b.start(t); b.stop(t + D);
  }
};
// courbe d'éclat [[jour, magnitude]…] : u de 0 à 1 → [jour, magnitude], le début est étiré car tout s'y joue
const lit = (C, u, egal) => { const a = C[0][0], z = C[C.length - 1][0], j = a + (z - a) * (egal ? u : u ** 1.8); let i = 1; while (i < C.length - 1 && C[i][0] < j) i++; const [p, q] = [C[i - 1], C[i]], k = Math.min(1, (j - p[0]) / (q[0] - p[0])); return [j, p[1] + (q[1] - p[1]) * k] };

let ctx = null, cours = null;
const chaine = c => { const g = c.createGain(), k = c.createDynamicsCompressor(), z = c.createGain(); g.gain.value = .85; k.threshold.value = -16; k.ratio.value = 8; k.attack.value = .004; z.gain.value = .8; g.connect(k); k.connect(z); z.connect(c.destination); return g };
// lecture à voix haute : seulement une voix installée sur l'appareil, car une voix en ligne enverrait le texte ailleurs
const parole = window.speechSynthesis && window.SpeechSynthesisUtterance ? window.speechSynthesis : null; let lecture = null;
const voix = l => { const V = parole ? parole.getVoices().filter(v => v.localService && v.lang.toLowerCase().startsWith(l)) : []; return V.find(v => v.default) || V[0] };
const tais = () => { if (!lecture) return; const k = lecture; lecture = null; parole.cancel(); k.fin?.() };
const lire = (textes, l, fin, quand) => { stop(); const v = voix(l); if (!v) return false; const k = lecture = { fin }; parole.cancel();
  k.M = textes.map((x, i) => { const m = new SpeechSynthesisUtterance(x.replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g, '$1').replace(/\u00a0/g, ' ')); m.onstart = () => { if (lecture === k) quand?.(i) }; m.voice = v; m.lang = v.lang; m.rate = .95; m.onerror = () => { if (lecture === k) tais() }; if (i === textes.length - 1) m.onend = m.onerror; return m }); k.M.forEach(m => parole.speak(m)); return true };
const stop = () => { tais(); if (!cours) return; const k = cours; cours = null; cancelAnimationFrame(k.id); k.g.gain.cancelScheduledValues(ctx.currentTime); k.g.gain.setTargetAtTime(0, ctx.currentTime, .03); setTimeout(() => k.g.disconnect(), 250); k.fin?.() };
window.sons = {
  possible: !!(window.AudioContext || window.webkitAudioContext), duree: m => m.duree || DUREE[m.sorte], voix, lire, amorce: () => parole?.speak(new SpeechSynthesisUtterance('')), quandVoix: f => parole?.addEventListener?.('voiceschanged', f, { once: true }), lit, isco, note, reveil: () => { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume?.() }, octaves, HAUT, FAIT, chaine, stop,
  joue(m, { fin, avance } = {}) {
    stop(); ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume?.();
    const g = chaine(ctx), t = ctx.currentTime + .06, D = m.duree || DUREE[m.sorte], k = cours = { g, fin, id: 0 }; FAIT[m.sorte](ctx, g, t, m);
    const suit = () => { if (cours !== k) return; const u = (ctx.currentTime - t) / D; if (u >= 1.01) return stop(); avance?.(Math.max(0, Math.min(1, u))); k.id = requestAnimationFrame(suit) }; k.id = requestAnimationFrame(suit); return D;
  }
};
}
