/* La comète 2P/Encke, pour son passage de 2027 : position calculée d'après les éléments orbitaux du JPL (NASA), éclat d'après
   la formule de la British Astronomical Association. Les comètes surprennent : cet éclat est une prévision, à une ou deux magnitudes près.
   Éléments héliocentriques, écliptique J2000, époque 20 janvier 2027 (JPL Horizons, solution K273/40 du 21 décembre 2026).
   SPDX-License-Identifier: MIT */
{
const R = Math.PI / 180, EPS = 84381.448 / 3600 * R, GAUSS = .01720209895;
const O = { Encke: { q: .3385802366200474, e: .8473345544776324, i: 11.34782067826472, om: 334.0194261682977, w: 187.2890853911794, tp: 2461446.726950030774,
  h: 11.5, k: 15, // éclat = h + 5 log(distance à la Terre) + k log(distance au Soleil)
  vue: ['2026-12-01', '2027-03-20'] } }; // nuits où la page la montre
const P = Object.fromEntries(Object.entries(O).map(([n, o]) => { const i = o.i * R, m = o.om * R, w = o.w * R, c = Math.cos, s = Math.sin; // axes de l'orbite
  return [n, [[c(w) * c(m) - s(w) * s(m) * c(i), c(w) * s(m) + s(w) * c(m) * c(i), s(w) * s(i)], [-s(w) * c(m) - c(w) * s(m) * c(i), -s(w) * s(m) + c(w) * c(m) * c(i), c(w) * s(i)]]] }));
const helio = (n, jd) => { // position autour du Soleil, en unités astronomiques, équateur J2000
  const o = O[n], a = o.q / (1 - o.e), M = GAUSS / a ** 1.5 * (jd - o.tp); let E = Math.abs(M) < .3 ? Math.sign(M) * Math.cbrt(6 * Math.abs(M)) : M;
  for (let k = 0; k < 60; k++) { const d = (E - o.e * Math.sin(E) - M) / (1 - o.e * Math.cos(E)); E -= Math.max(-.5, Math.min(.5, d)); if (Math.abs(d) < 1e-12) break }
  const x = a * (Math.cos(E) - o.e), y = a * Math.sqrt(1 - o.e * o.e) * Math.sin(E), v = [0, 1, 2].map(k => P[n][0][k] * x + P[n][1][k] * y);
  return [v[0], v[1] * Math.cos(EPS) - v[2] * Math.sin(EPS), v[1] * Math.sin(EPS) + v[2] * Math.cos(EPS)];
};
window.cometes = {
  est: n => n in O, visible: (n, jour) => jour >= O[n].vue[0] && jour <= O[n].vue[1], vue: n => O[n].vue,
  // direction vue de la Terre (vecteur unité), distances et éclat
  ou: (A, n, d) => {
    const t = A.MakeTime(d), T = A.HelioVector('Earth', t), jd = 2451545 + t.tt; let D = 0, h, v;
    for (let k = 0; k < 3; k++) { h = helio(n, jd - D * .0057755183); v = [h[0] - T.x, h[1] - T.y, h[2] - T.z]; D = Math.hypot(...v) }
    const r = Math.hypot(...h); return { v: v.map(x => x / D), d: D, r, mag: O[n].h + 5 * Math.log10(D) + O[n].k * Math.log10(r) };
  }
};
if (window.MERVEILLES) { // dans la page : la comète rejoint les objets à toucher, à une place recalculée à chaque instant
  MERVEILLES.push({ id: 'Encke', type: 'comete', ra: 338, de: 4, fr: 'Comète Encke', en: 'Comet Encke',
    tfr: 'Une boule de glace et de poussière de 4,8 km, qui revient tous les trois ans et trois mois. Au plus près du Soleil le 10 février 2027.',
    ten: 'A ball of ice and dust 4.8 km across, back every three years and three months. Closest to the Sun on 10 February 2027.' });
  RECITS.Encke = {
    photos: [['encke', 860, 860, 'NASA/JPL-Caltech/M. Kelley (Univ. of Minnesota)', 'https://www.jpl.nasa.gov/images/pia07222-riding-a-trail-of-debris/', 'nasa',
      'La comète vue en infrarouge par le télescope spatial Spitzer, en 2004. La longue traînée en diagonale est faite de graviers semés le long de son orbite. À l\'oculaire, on ne voit qu\'une petite tache floue.',
      'The comet seen in infrared by the Spitzer Space Telescope in 2004. The long diagonal trail is gravel strewn along its orbit. Through an eyepiece you only see a small blurry patch.']],
    fr: ['Pierre Méchain la découvre depuis Paris en janvier 1786. Caroline Herschel la voit en 1795, Jean-Louis Pons en 1818, chaque fois sans savoir que c\'est la même.',
      'C\'est Johann Franz Encke qui le comprend, au prix de longs calculs. En 1819, il annonce son retour pour 1822. Le 2 juin 1822, elle est retrouvée depuis l\'Australie. Après celle de Halley, c\'est la deuxième comète dont on ait prédit le retour, d\'où le « 2 » de son nom officiel, 2P/Encke.',
      'Aucune comète brillante ne fait plus vite le tour du Soleil : 3,3 ans. En avril 2007, une sonde de la NASA a vu une bouffée de matière éjectée par le Soleil lui arracher la queue, qui a repoussé.',
      'Chaque automne, la Terre traverse les poussières qu\'elle a semées : ce sont les Taurides, des étoiles filantes lentes et parfois très brillantes.',
      'Le passage de 2027 est l\'un des plus favorables à l\'hémisphère nord depuis 2003, selon la British Astronomical Association. Cherche-la à la fin du crépuscule, vers le sud-ouest, dans la seconde quinzaine de janvier. À la fin du mois, elle pourrait atteindre la magnitude 5 : assez pour des jumelles, même si elle sera déjà basse. C\'est une prévision, et les comètes en déjouent souvent. En février, elle se perd dans l\'éclat du Soleil.'],
    en: ['Pierre Méchain discovered it from Paris in January 1786. Caroline Herschel saw it in 1795 and Jean-Louis Pons in 1818, each time without knowing it was the same one.',
      'It was Johann Franz Encke who understood, after long calculations. In 1819 he announced its return for 1822. On 2 June 1822 it was found again from Australia. After Halley\'s, it is the second comet whose return was predicted, hence the “2” in its official name, 2P/Encke.',
      'No bright comet goes around the Sun faster: 3.3 years. In April 2007 a NASA probe watched a burst of matter from the Sun tear off its tail, which grew back.',
      'Every autumn the Earth crosses the dust it has strewn: these are the Taurids, slow and sometimes very bright shooting stars.',
      'The 2027 return is one of the best for the northern hemisphere since 2003, according to the British Astronomical Association. Look for it at the end of twilight, towards the south-west, in the second half of January. By the end of the month it could reach magnitude 5: enough for binoculars, though it will already be low. That is a forecast, and comets often defy them. In February it is lost in the glare of the Sun.'] };
}
}
