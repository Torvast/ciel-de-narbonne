/* Éclipses de Soleil vues d'un lieu : heures, part cachée et dessin, et la fiche du Soleil.
   eclipses.etat(A, obs, date) -> position de la Lune devant le Soleil à cet instant (zénith en haut, unité : rayon du Soleil)
   eclipses.prochaines(A, obs, depuis, n) -> seulement celles qu'on peut voir, avec leur maximum au-dessus de l'horizon
   SPDX-License-Identifier: MIT */
{
const R = Math.PI / 180, KM = 149597870.691;
// part du disque du Soleil (rayon 1) cachée par un disque de rayon r dont le centre est à la distance d
const part = (d, r) => {
  if (d >= 1 + r) return 0; if (d <= r - 1) return 1; if (d <= 1 - r) return r * r;
  const a = Math.acos((d * d + 1 - r * r) / (2 * d)), b = Math.acos((d * d + r * r - 1) / (2 * d * r));
  return (a - Math.sin(2 * a) / 2 + r * r * (b - Math.sin(2 * b) / 2)) / Math.PI;
};
const etat = (A, obs, date) => {
  const t = A.MakeTime(date), vu = c => { const e = A.Equator(c, t, obs, true, true), h = A.Horizon(t, obs, e.ra, e.dec, 'normal'); return { az: h.azimuth, al: h.altitude, ra: e.ra * 15 * R, de: e.dec * R, d: e.dist * KM } };
  const s = vu('Sun'), l = vu('Moon'), rs = Math.asin(695700 / s.d), rl = Math.asin(1737.4 / l.d) / rs;
  // distance prise sans réfraction, direction prise dans le repère de l'horizon
  const h = Math.sin((l.de - s.de) / 2) ** 2 + Math.cos(l.de) * Math.cos(s.de) * Math.sin((l.ra - s.ra) / 2) ** 2, d = 2 * Math.asin(Math.sqrt(h)) / rs;
  const x = ((l.az - s.az + 540) % 360 - 180) * Math.cos(s.al * R), y = l.al - s.al, n = Math.hypot(x, y) || 1;
  return { date, al: s.al, az: s.az, r: rl, d, x: x / n * d, y: y / n * d, cache: part(d, rl), sorte: d <= rl - 1 ? 'totale' : d <= 1 - rl ? 'annulaire' : 'partielle' };
};
const prochaines = (A, obs, depuis, n) => {
  const L = [], fin = +depuis + 25 * 31557600e3; let e = A.SearchLocalSolarEclipse(depuis, obs);
  for (let i = 0; i < 40 && L.length < n && +e.peak.time.date < fin; i++, e = A.NextLocalSolarEclipse(e.peak.time, obs)) {
    let a = +e.partial_begin.time.date, b = +e.partial_end.time.date, m = null, leve = false, couche = false;
    const haut = x => etat(A, obs, new Date(x)).al > 0;
    if (!haut(a) || !haut(b)) { // le Soleil se lève ou se couche pendant l'éclipse : on ne garde que ce qui se voit
      let u = null, v = null; for (let x = a; x <= b; x += 6e4) if (haut(x)) { u ??= x; v = x }
      if (u === null) continue; if (u > a) { leve = true; a = u } if (v < b - 6e4) { couche = true; b = v }
    }
    const p = +e.peak.time.date; m = etat(A, obs, new Date(Math.max(a, Math.min(b, p)))); if (m.cache < .01) continue;
    L.push({ debut: new Date(a), fin: new Date(b), max: m.date, cache: m.cache, sorte: m.sorte, al: m.al, az: m.az, leve, couche });
  }
  return L;
};
const dessine = (c, W, H, e) => { // ciel de jour, assombri comme dans la réalité : presque rien avant 80 %
  const k = e.cache, nuit = Math.max(0, (k - .75) / .25) ** 2.2, m = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * nuit)), g = c.createLinearGradient(0, 0, 0, H), rouge = Math.max(0, 1 - e.al / 9);
  g.addColorStop(0, `rgb(${m([58, 112, 176], [8, 14, 34])})`); g.addColorStop(1, `rgb(${m(rouge > 0 ? [146 + 90 * rouge, 178 - 20 * rouge, 214 - 100 * rouge].map(Math.round) : [146, 178, 214], [30, 34, 62])})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const r = H * .27, X = W / 2, Y = H / 2, total = k >= 1; let q = c.createRadialGradient(X, Y, r * .9, X, Y, r * (total ? 2.6 : 1.7));
  q.addColorStop(0, total ? 'rgba(240,244,255,.95)' : `rgba(255,246,214,${.75 * (1 - k * .8)})`); q.addColorStop(total ? .25 : .4, total ? 'rgba(200,214,245,.3)' : `rgba(255,240,200,${.2 * (1 - k * .8)})`); q.addColorStop(1, 'rgba(255,240,210,0)'); c.fillStyle = q; c.fillRect(0, 0, W, H);
  q = c.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, '#fff6cf'); q.addColorStop(.75, '#ffe08a'); q.addColorStop(1, '#f8b84e'); c.fillStyle = q; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill();
  if (e.d < 1 + e.r) { c.save(); c.beginPath(); if (!total) c.arc(X, Y, r + 1, 0, 7); else c.rect(0, 0, W, H); c.clip(); c.fillStyle = total ? '#05070f' : `rgb(${m([46, 74, 116], [6, 9, 22])})`; c.beginPath(); c.arc(X + e.x * r, Y - e.y * r, e.r * r, 0, 7); c.fill(); c.restore() }
};
window.eclipses = { part, etat, prochaines, dessine };

if (window.RECITS) {
RECITS.Sun = { film: 'nebuleuse', soleil: 1, photos: [
  ['soleil', 900, 900, 'NASA/SDO, AIA', 'https://sdo.gsfc.nasa.gov/', 'sdo', 'Le Soleil, le 7 juin 2011, vu par l’observatoire spatial SDO en ultraviolet lointain. On y voit du gaz à près de 600 000 °C suivre des boucles magnétiques. En bas à droite, une éruption commence. Les couleurs sont choisies : cette lumière est invisible à l’œil.', 'The Sun on 7 June 2011, seen by the SDO space observatory in extreme ultraviolet. It shows gas at close to 600,000 °C following magnetic loops. At lower right, an eruption is starting. The colours are chosen: this light is invisible to the eye.'],
  ['transit-venus', 900, 641, 'NASA/SDO, AIA', 'https://sdo.gsfc.nasa.gov/', 'sdo', 'Le rond noir en haut à droite, c’est Vénus, qui passe devant le Soleil le 6 juin 2012. Elle est pourtant presque aussi grosse que la Terre. Les petits points sombres au milieu des zones claires sont des taches solaires. Prochain passage : décembre 2117. Image prise en ultraviolet, couleurs choisies.', 'The black disc at upper right is Venus, passing in front of the Sun on 6 June 2012. Yet it is almost as big as the Earth. The small dark dots among the bright areas are sunspots. Next passage: December 2117. Taken in ultraviolet, colours chosen.']],
  fr: ['Notre étoile est née il y a environ 4,6 milliards d’années, dans l’effondrement d’un nuage de gaz. À lui seul, le Soleil pèse 333 000 fois la Terre.', 'Il ne brûle pas : en son cœur, à plus de 15 millions de degrés, l’hydrogène fusionne en hélium. Cette énergie met très longtemps à remonter jusqu’à la surface, de l’ordre de 170 000 ans selon la NASA et l’ESA. Puis elle vient jusqu’à toi en huit minutes.', 'Ses taches sont des régions un peu moins chaudes, tenues par son magnétisme. Leur nombre monte et redescend en 11 ans environ. Dans quelque 5 milliards d’années, il enflera en géante rouge, puis laissera une naine blanche.'],
  en: ['Our star was born about 4.6 billion years ago, when a cloud of gas collapsed. On its own, the Sun weighs 333,000 times as much as the Earth.', 'It does not burn: in its core, at more than 15 million degrees, hydrogen fuses into helium. That energy takes a very long time to climb to the surface, about 170,000 years according to NASA and ESA. Then it reaches you in eight minutes.', 'Its spots are slightly cooler regions, held in place by its magnetism. Their number rises and falls over about 11 years. In some 5 billion years it will swell into a red giant, then leave a white dwarf behind.'] };
MODELES.Sun = { source: ['Fiche du Soleil, NASA', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html', 'Sun Fact Sheet, NASA'],
  ecoute: { sorte: 'battement', M: 1, R: 1, T: 5772 },
  vues: [{ sorte: 'etoile', T: 5772, sec: 20, tang: 7.25, lim: .68, cel: 20, grain: .8, tache: 2, titre: ['Une boule de gaz qui bout', 'A boiling ball of gas'],
    note: ['La couleur vient de la température mesurée, renforcée pour l’écran : depuis l’espace, le Soleil paraît blanc. Les taches et les bouillons sont inventés, et dessinés bien plus gros qu’en vrai.', 'The colour comes from the measured temperature, boosted for the screen: from space the Sun looks white. The spots and the bubbling are invented, and drawn much larger than life.'] }],
  video: [['Le vrai Soleil, en ce moment (observatoire SDO, NASA)', 'The real Sun, right now (SDO observatory, NASA)', 'https://sdo.gsfc.nasa.gov/data/'], ['Le Soleil cette semaine, en film (NASA)', 'This week’s Sun, as a film (NASA)', 'https://svs.gsfc.nasa.gov/5577']] };
}
}
