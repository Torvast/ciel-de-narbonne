/* La neige des fêtes : une fine couche posée sur les rebords de l'interface, du 1er décembre au 6 janvier de la nuit affichée.
   Elle gagne quelques pixels en une dizaine de minutes, puis s'arrête. Rien ne tombe devant le ciel : un flocon passerait pour une étoile ou un satellite,
   et le bouton rond du haut n'en porte pas : on croirait un croissant de Lune.
   Un simple décor, sans rapport avec la météo. Elle disparaît en mode rouge. Le blanc de l'horizon est dessiné avec le ciel (index.html).
   SPDX-License-Identifier: MIT */
(() => {
const DEBUT = .34, LENTEUR = 260, FIN = 1500; // part déjà posée à l'arrivée ; secondes pour gagner les deux tiers du reste ; après, elle ne bouge plus
let toile, q, W = 0, H = 0, D = 1, rebords = [], actif = () => false, temps = 0, avant = 0, minuterie = 0, prevu = 0, faite = -1, blanche = false;

// un relief doux et toujours le même : la couche ne tremble pas quand on la redessine
const alea = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) };
const vague = (x, g) => { const i = Math.floor(x), u = x - i, v = u * u * (3 - 2 * u); return alea(i + g) * (1 - v) + alea(i + 1 + g) * v };
const relief = (x, g) => .5 + .42 * vague(x / 31, g) + .16 * vague(x / 11, g + 57) - .08 * vague(x / 4.5, g + 91);
const part = () => DEBUT + (1 - DEBUT) * (1 - Math.exp(-temps / LENTEUR));

function couche(x0, y0, l, rayon, haut, g) {
  const pas = 1.5, n = Math.ceil(l / pas), P = [];
  for (let i = 0; i <= n; i++) {
    const x = Math.min(l, i * pas), d = rayon ? Math.max(0, rayon - Math.min(x, l - x)) / rayon : 0, plat = Math.sqrt(1 - d * d); // plat : 1 sur le dessus, 0 sur le flanc, où la neige ne tient pas
    const tient = Math.max(0, (plat - .5) / .5);
    P.push([x0 + x, y0 + rayon * (1 - plat), haut * relief(x, g) * tient ** .7, rayon ? (.5 + vague(x / 8, g + 23)) * tient : 0]);
  }
  const G = q.createLinearGradient(0, y0 - haut, 0, y0 + 3); G.addColorStop(0, '#edf3fd'); G.addColorStop(1, '#b3c4de'); q.fillStyle = G;
  q.beginPath(); P.forEach(([x, y, e], i) => i ? q.lineTo(x, y - e) : q.moveTo(x, y - e)); for (const [x, y, , b] of P.reverse()) q.lineTo(x, y + b); q.closePath(); q.fill();
}
function dessine() {
  prevu = 0; if (!q) return; q.clearRect(0, 0, W, H); blanche = actif(); if (!blanche || !W) return;
  const k = faite = part();
  couche(0, H, W, 0, 9 * k, 5); // le haut du panneau, sur toute la largeur
  rebords.forEach((b, i) => b.offsetWidth && couche(b.offsetLeft, b.offsetTop, b.offsetWidth, Math.min(22, b.offsetHeight / 2), 6 * k, 200 * (i + 1)));
}
const demande = () => { prevu ||= requestAnimationFrame(dessine) };
function tic() { // toutes les quatre secondes, sans animation : la page dort entre deux
  const t = performance.now(); if (!document.hidden) temps += Math.min(8, (t - avant) / 1000); avant = t;
  if ((part() - faite) * 9 * D > .5) demande();
  minuterie = temps < FIN ? setTimeout(tic, 4000) : 0;
}
window.neige = {
  saison: jour => { const j = jour.slice(5); return j >= '12-01' || j <= '01-06' },
  installe: (c, R, si) => { toile = c; q = c.getContext('2d'); rebords = R; actif = si; const o = new ResizeObserver(demande); for (const b of R) o.observe(b) },
  taille: (l, h, d) => { if (!toile) return; W = l; H = h; D = d; toile.width = l * d; toile.height = h * d; q.setTransform(d, 0, 0, d, 0, 0); demande() },
  // à rappeler quand quelque chose a changé : la neige se pose, ou s'efface
  suit: () => { const a = actif(); if (a !== blanche) demande(); if (a && !minuterie && temps < FIN) { avant = performance.now(); minuterie = setTimeout(tic, 4000) } else if (!a) { clearTimeout(minuterie); minuterie = 0 } },
  posee: () => actif() ? part() : 0 // de 0, pas de neige, à 1, la couche entière
};
})();
