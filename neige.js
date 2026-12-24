/* La neige des fêtes : quelques flocons devant le ciel, du 1er décembre au 6 janvier de la nuit affichée.
   Un simple décor, sans rapport avec la météo. Elle s'efface en mode rouge et quand on pointe le ciel, et se fige derrière un menu ouvert.
   SPDX-License-Identifier: MIT */
(() => {
const T = 2 * Math.PI;
let toile, q, W = 0, H = 0, L = [], anim = 0, avant = 0, etat = () => 0; // etat : 0 pas de neige, 1 en pause, 2 elle tombe
// k : 0 au loin, 1 tout près. Les plus proches ont six branches, les autres sont de petits points doux
const flocon = hasard => { const k = hasard() ** 1.7; return { x: hasard(), y: hasard(), k, r: .9 + 2.3 * k, v: 16 + 34 * k, a: hasard() * T, b: .25 + hasard() * .5, d: 5 + 11 * hasard(), s: hasard() < .5 ? -1 : 1 } };
const combien = (l, h) => Math.round(Math.max(36, Math.min(120, l * h / 7500)));
const dessine = (q, f, x, y, t) => {
  q.globalAlpha = .38 + .45 * f.k;
  if (f.k < .55) { q.beginPath(); q.arc(x, y, f.r, 0, T); q.fill(); return }
  const R = f.r * 2.1; q.lineWidth = .7 + .45 * f.k; q.save(); q.translate(x, y); q.rotate(f.a + f.s * t * f.b * .5); q.beginPath();
  for (let i = 0; i < 6; i++) { q.rotate(T / 6); q.moveTo(0, 0); q.lineTo(0, -R); q.moveTo(-R * .3, -R * .86); q.lineTo(0, -R * .56); q.lineTo(R * .3, -R * .86) }
  q.stroke(); q.restore();
};
const couleur = q => { q.fillStyle = q.strokeStyle = '#eef4ff'; q.lineCap = 'round' };
function image(t) {
  anim = 0; const e = etat(); if (e < 2) return e || efface();
  anim = requestAnimationFrame(image); if (t - avant < 30) return; // une trentaine d'images par seconde suffit
  const dt = Math.min(.1, (t - avant) / 1000), s = t / 1000, vent = 7 * Math.sin(s / 9) + 4 * Math.sin(s / 3.7); avant = t;
  q.clearRect(0, 0, W, H); couleur(q);
  for (const f of L) {
    f.y += f.v * dt / H; f.x += vent * (.4 + f.k) * dt / W;
    if (f.y > 1.03) { f.y = -.03; f.x = Math.random() } if (f.x < -.04) f.x += 1.08; else if (f.x > 1.04) f.x -= 1.08;
    dessine(q, f, f.x * W + Math.sin(s * f.b + f.a) * f.d, f.y * H, s);
  }
  q.globalAlpha = 1;
}
const efface = () => q?.clearRect(0, 0, W, H);
window.neige = {
  saison: jour => { const j = jour.slice(5); return j >= '12-01' || j <= '01-06' },
  installe: (c, si) => { toile = c; q = c.getContext('2d'); etat = si },
  taille: (l, h, d) => { if (!toile) return; W = l; H = h; toile.width = l * d; toile.height = h * d; q.setTransform(d, 0, 0, d, 0, 0); const n = combien(l, h); while (L.length < n) L.push(flocon(Math.random)); L.length = n },
  // à rappeler quand quelque chose a changé : la neige repart, ou s'efface
  suit: () => { const e = etat(); if (e < 2) { cancelAnimationFrame(anim); anim = 0; if (!e) efface() } else if (!anim) { avant = performance.now(); anim = requestAnimationFrame(image) } },
  enCours: () => !!anim,
  // des flocons immobiles, pour l'image à partager : toujours les mêmes pour une même taille, et tous à six branches : un point immobile passerait pour une étoile
  pose: (q, l, h, e) => { let g = 11; const hasard = () => (g = g * 16807 % 2147483647) / 2147483647; q.save(); q.scale(e, e); couleur(q); for (let n = Math.round(combien(l / e, h / e) * .45); n--;) { const f = flocon(hasard); f.k = .55 + .45 * f.k; f.r = .9 + 2.3 * f.k; dessine(q, f, f.x * l / e, f.y * h / e, 0) } q.restore() }
};
})();
