/* Contrôle scientifique : le ciel calculé par la page est-il le vrai ? Le banc d'essai (essais.py) contrôle la page ; ici, seulement les calculs.
   Chaque valeur est comparée à outils/references.json : JPL Horizons, catalogues d'éclipses de la NASA, et un second calcul indépendant
   (Skyfield, sgp4 pour Python). Origine et fabrication : outils/fabriquer-references.py. Rien n'est téléchargé.
   Un seuil est la plus grande erreur admise. S'il est dépassé, chercher la cause : ne pas l'élargir, ne pas refaire les références.
   Usage : node outils/verifier-science.cjs   (code de sortie 1 si une comparaison échoue)
   SPDX-License-Identifier: MIT */
const fs = require('fs'), D = require('path').join(__dirname, '..') + '/', lit = f => fs.readFileSync(D + f, 'utf8');
globalThis.window = globalThis; const A = globalThis.Astronomy = require(D + 'astronomy.browser.min.js');
for (const f of ['orbites.min.js', 'satellites.js', 'eclipses.js', 'voyageurs.js', 'cometes.js']) (0, eval)(lit(f)); // les fichiers mêmes de la page
const V = JSON.parse(lit('outils/references.json')), R = Math.PI / 180, bilan = [];
// les fonctions de position écrites dans index.html, reprises telles quelles
const page = lit('index.html'), bout = (r, quoi) => { const m = page.match(r); if (!m) { console.error(`${quoi} : introuvable dans index.html, la ligne a changé.`); process.exit(1) } return m[0] };
const ciel = new Function('A', 'R', `let obs,M;${bout(/^const rot=v=>.*$/m, 'rot')}\n${bout(/^const sky=v=>.*$/m, 'sky')}\n${bout(/^function dir\(a,h\)\{.*\}$/m, 'dir')}\n${bout(/^const hor=\(b,d\)=>.*$/m, 'hor')}
  return{hor,rot,sky,place:(la,lo,d)=>{obs=new A.Observer(la,lo,0);if(d)M=A.Rotation_EQJ_HOR(A.MakeTime(d),obs)}}`)(A, R);

const angle = (a, b, c, d) => { const p = (x, y) => [Math.cos(y * R) * Math.cos(x * R), Math.cos(y * R) * Math.sin(x * R), Math.sin(y * R)], u = p(a, b), v = p(c, d); return 2 * Math.asin(Math.min(1, Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]) / 2)) / R };
// une ligne du rapport : la pire erreur, le seuil, et les cas qui le dépassent
const compare = (quoi, source, unite, seuil, L) => {
  const pire = L.reduce((m, x) => !(x[0] <= m[0]) ? x : m, [-1]), faux = L.filter(x => !(x[0] <= seuil)); bilan.push({ quoi, n: L.length, faux: L.length ? faux.length : 1 });
  console.log(`${L.length && !faux.length ? 'ok ' : 'NON'} ${quoi} : ${L.length} cas, pire écart ${pire[0] < .01 ? pire[0].toExponential(1) : (+pire[0]).toFixed(3)} ${unite} pour ${seuil} admis (${pire[1]}) [${source}]`);
  for (const x of faux.slice(0, 6)) console.log(`      dépasse : ${x[1]}, ${x[0]} ${unite}`);
};
const jour = t => new Date(t).toISOString().slice(0, 16), H = 'JPL Horizons, DE441', S = 'Skyfield, DE421', apres = 2556144000000; // 1er janvier 2051

console.log(`Références du ${V._.fait} (${V._.versions}).\n\nSoleil, Lune et planètes`);
{
  const eq = [], ho = [], loin = [], ua = [], re = [];
  for (const [b, lieu, t, ad, de, az, al, dist] of V.jpl) {
    const [la, lo] = { narbonne: [43.184, 3.004], tromso: [69.649, 18.955], tokyo: [35.69, 139.692], ushuaia: [-54.807, -68.304], quito: [-.18, -78.467] }[lieu], d = new Date(t), o = new A.Observer(la, lo, 0), e = A.Equator(b, d, o, true, true), h = A.Horizon(d, o, e.ra, e.dec), nom = `${b}, ${lieu}, ${jour(t)}`;
    ciel.place(la, lo); const p = ciel.hor(b, d);
    (t < apres ? eq : loin).push([angle(e.ra * 15, e.dec, ad, de), nom]); (t < apres ? ho : loin).push([angle(h.azimuth, h.altitude, az, al), nom]); ua.push([Math.abs(p.dist / dist - 1) * 1e6, nom]);
    re.push([Math.max(Math.abs((p.az - h.azimuth + 540) % 360 - 180), Math.abs(p.al - h.altitude - A.Refraction('normal', h.altitude))), nom]);
  }
  compare('position apparente, 1800 à 2050', H, '°', .01, eq); compare('direction depuis cinq lieux, 1800 à 2050', H, '°', .01, ho);
  // fin 2100 : la rotation de la Terre n'est pas prévisible. Le JPL garde l'écart d'aujourd'hui (69 s), la page le prolonge (205 s) : 136 s de Lune font 0,02°
  compare('les mêmes, fin 2100', H, '°', .03, loin); compare('distance', H, 'millionièmes', 200, ua); compare('réfraction bien ajoutée par la page', 'calcul', '°', 1e-9, re);
  compare('réfraction selon la hauteur', 'Skyfield, formule de Bennett', '°', .02, V.refraction.map(([h, a]) => [Math.abs(h + A.Refraction('normal', h) - a), `à ${h}°`]));
}
compare('étoiles dans le ciel du lieu', S, '°', .012, V.etoiles.map(([n, ad, de, la, lo, t, az, al]) => { ciel.place(la, lo, new Date(t)); const v = ciel.rot([Math.cos(de * R) * Math.cos(ad * R), Math.cos(de * R) * Math.sin(ad * R), Math.sin(de * R)]); return [angle(Math.atan2(-v[1], v[0]) / R, Math.asin(v[2]) / R, az, al), `${n}, ${jour(t)}`] }));
compare('réfraction des étoiles', 'Skyfield, formule de Bennett', '°', .02, V.refraction.map(([h, a]) => { ciel.place(0, 0, new Date(0)); const s = [Math.cos(h * R), 0, Math.sin(h * R)], M = A.Rotation_EQJ_HOR(A.MakeTime(new Date(0)), new A.Observer(0, 0, 0)).rot, v = [0, 1, 2].map(i => M[i][0] * s[0] + M[i][1] * s[1] + M[i][2] * s[2]), w = ciel.sky(v); return [Math.abs(Math.asin(w[2]) / R - a), `à ${h}°`] }));

console.log('\nPhases, périgées, levers et couchers');
const tt = x => A.MakeTime(x).AddDays((x - A.MakeTime(x).tt)); // jours de temps terrestre -> instant
compare('quartiers de Lune', S, 's', 60, V.phases.map(([q, t]) => { const x = A.SearchMoonPhase(q * 90, tt(t - 5), 10); return [x ? Math.abs(x.tt - t) * 86400 : NaN, `quartier ${q}, ${jour(tt(t).date)}`] }));
{
  const h = [], km = []; for (const [k, t, d] of V.apsides) { const x = A.SearchLunarApsis(tt(t - 3)), n = `${k ? 'apogée' : 'périgée'}, ${jour(tt(t).date)}`; h.push([x.kind === k ? Math.abs(x.time.tt - t) * 1440 : NaN, n]); km.push([Math.abs(x.dist_km - d), n]) }
  compare('périgée et apogée, heure', S, 'min', 4, h); compare('périgée et apogée, distance', S, 'km', 20, km);
}
compare('levers et couchers', S, 's', 20, V.levers.map(([b, la, lo, t, s, r]) => { const x = A.SearchRiseSet(b, new A.Observer(la, lo, 0), s, new Date(t), 2), n = `${b}, latitude ${la}, ${jour(t)}`; return [r === null || !x ? (r === null && !x ? 0 : NaN) : Math.abs(x.date - r) / 1000, n + (r === null ? ', aucun attendu' : '')] }));

console.log('\nÉclipses');
{ // catalogues de la NASA : toutes celles de 2001 à 2100. Une éclipse rasante peut changer de sorte d'un catalogue à l'autre : elle est comptée à part
  let e = A.SearchGlobalSolarEclipse(new Date('2001-01-01')); const T = { P: 'partial', A: 'annular', T: 'total' }, t = [], k = [];
  for (const [j, type, gamma] of V.sol) { const n = `Soleil, ${jour(tt(j).date)}, type ${type}`; t.push([Math.abs(e.peak.tt - j) * 86400, n]); k.push([type[0] === 'H' ? +!/total|annular/.test(e.kind) : Math.abs(gamma) > .99 && Math.abs(gamma) < 1.03 ? 0 : +(e.kind !== T[type[0]]), n]); e = A.NextGlobalSolarEclipse(e.peak) }
  compare('éclipses de Soleil, instant du maximum', 'NASA, Espenak et Meeus', 's', 15, t); compare('éclipses de Soleil, sorte', 'NASA', 'erreur', 0, k);
}
{
  let e = A.SearchLunarEclipse(new Date('2001-01-01')); const T = { N: 'penumbral', P: 'partial', T: 'total' }, t = [], k = [], d = [], r = [];
  for (const [j, type, pen, omb, ...du] of V.lun) {
    const n = `Lune, ${jour(tt(j).date)}, type ${type}`; t.push([Math.abs(e.peak.tt - j) * 86400, n]); k.push([Math.abs(omb) < .01 || Math.abs(omb - 1) < .01 ? 0 : +(e.kind !== T[type[0]]), n]);
    [e.sd_penum, e.sd_partial, e.sd_total].forEach((x, i) => (Math.abs([pen, omb, omb - 1][i]) < .06 ? r : d).push([Math.abs(2 * x - du[i]), n + ['', ', partielle', ', totale'][i]])); e = A.NextLunarEclipse(e.peak);
  }
  compare('éclipses de Lune, instant du maximum', 'NASA', 's', 20, t); compare('éclipses de Lune, sorte', 'NASA', 'erreur', 0, k); compare('éclipses de Lune, durées', 'NASA', 'min', 3, d);
  compare('éclipses de Lune rasantes, durées', 'NASA', 'min', 15, r); // à moins de 6 % du bord de l'ombre, un rien change la durée
}
{
  const h = [], b = [], m = [], c = [], k = [], cb = [];
  for (const [n, la, lo, a, x, z, part, sorte, , bord] of V.locales) {
    const o = new A.Observer(la, lo, 0), e = eclipses.prochaines(A, o, new Date(x - 3 * 864e5), 1)[0], q = `${n}, ${jour(x)}`; if (!e || Math.abs(e.max - x) > 864e5) { h.push([NaN, q + ', absente']); continue }
    (bord ? b : h).push([Math.max(Math.abs(e.debut - a), Math.abs(e.fin - z)) / 1000, q]); m.push([Math.abs(e.max - x) / 1000 - (bord ? 60 : 0), q]); (bord ? cb : c).push([Math.abs(e.cache - part) * 100, q]); k.push([+(e.sorte !== sorte), `${q}, ${sorte}`]);
  }
  compare('éclipses de Soleil vues d\'une ville, début et fin', S, 's', 30, h); compare('les mêmes, au lever ou au coucher du Soleil', S, 's', 90, b); compare('maximum', S, 's', 30, m); compare('part du Soleil cachée', S, '%', .3, c); if (cb.length) compare('part cachée, au lever ou au coucher', S, '%', 1.5, cb); compare('totale, annulaire ou partielle', S, 'erreur', 0, k);
}

console.log('\nSondes et comète');
{
  const s = [], r = [], d = [];
  for (const [n, t, ad, de, ua] of V.sondes) { const o = (cometes.est(n) ? cometes : voyageurs).ou(A, n, new Date(t)), q = `${n}, ${jour(t)}`; (n === 'Roadster' ? r : s).push([angle(Math.atan2(o.v[1], o.v[0]) / R, Math.asin(o.v[2]) / R, ad, de), q]); d.push([Math.abs(o.d / ua - 1) * 100, q]) }
  compare('sondes et comète Encke', H, '°', .01, s); compare('voiture de l\'espace', H, '°', .1, r); compare('leur distance', H, '%', .2, d);
}

console.log('\nSatellites');
compare('cas officiels de SGP4 (AIAA 2006-6753)', 'sgp4 pour Python, code de D. Vallado', 'km', .02, V.sgp4.flatMap(([o, P]) => { const r = orbites.json2satrec(o); return P.map(([t, ...p]) => { let q = null; try { q = orbites.propagate(r, new Date(t))?.position } catch { } const nul = !q || !isFinite(q.x), n = `objet ${o.NORAD_CAT_ID}, ${jour(t)}`; return [p[0] === null || nul ? (p[0] === null && nul ? 0 : NaN) : Math.hypot(q.x - p[0], q.y - p[1], q.z - p[2]), n] }) }));
{
  const L = new Map(satellites.lit(V.satellites.csv.join('\n')).map(s => [s.id, s])), p = [], d = [], km = [], so = satellites.soleil(A, new Date(V.satellites.debut));
  for (const [id, la, lo, t, x, y, z, az, al, k] of V.satellites.points) { const s = L.get(id), j = new Date(t), u = satellites.ou(s, j, satellites.lieu(la, lo), satellites.soleil(A, j)), w = satellites.xyz(s, j), n = `${s.brut}, ${jour(t)}`; p.push([Math.hypot(w[0] - x, w[1] - y, w[2] - z), n]); d.push([angle(u.az, u.al, az, al), n]); km.push([Math.abs(u.km - k), n]) }
  compare('position sur l\'orbite, jusqu\'à dix jours', 'sgp4 pour Python', 'km', .02, p); compare('direction depuis cinq lieux', 'Skyfield', '°', .006, d); compare('distance à l\'observateur', 'Skyfield', 'km', .5, km);
  compare('direction du Soleil, repère des satellites', S, '°', .005, [[2 * Math.asin(Math.hypot(...so.map((v, i) => v - V.satellites.soleil[i])) / 2) / R, jour(V.satellites.debut)]]);
  // ombre complète d'une Terre aplatie, sans atmosphère ; la page prend une Terre ronde
  const o = []; for (const [id, t0, etat, B] of V.satellites.ombres) { const s = L.get(id), lieu = satellites.lieu(0, 0), so = satellites.soleil(A, new Date(t0 + 216e5)), noir = t => !satellites.ou(s, new Date(t), lieu, satellites.soleil(A, new Date(t))).eclaire; let e = noir(t0); if (e !== !!etat) o.push([NaN, s.brut + ', état de départ']); const M = []; for (let t = t0 + 2e3; t < t0 + 432e5; t += 2e3) { const f = satellites.ou(s, new Date(t), lieu, so); if (!f.eclaire !== e) { e = !e; M.push(t) } } if (M.length !== B.length) o.push([NaN, s.brut + `, ${M.length} passages dans l'ombre au lieu de ${B.length}`]); else M.forEach((t, i) => o.push([Math.abs(t - B[i]) / 1000, `${s.brut}, ${jour(t)}`])) }
  compare('entrée et sortie de l\'ombre de la Terre', 'géométrie exacte, DE421', 's', 20, o);
  const h = [], a = []; for (const [id, la, lo, x, m, z, al] of V.satellites.passages) { const s = L.get(id), q = satellites.passages(A, s, la, lo, new Date(x - 6e5), new Date(z + 6e5), 3).find(k => Math.abs(k.max - m) < 12e4), n = `${s.brut}, latitude ${la}, ${jour(m)}`; h.push([q ? Math.max(Math.abs(q.de - x), Math.abs(q.fin - z)) / 1000 : NaN, n]); if (q) a.push([Math.abs(q.mieux.al - al), n]) }
  compare('passages visibles, début et fin', 'Skyfield', 's', 40, h); compare('passages visibles, hauteur', 'Skyfield', '°', 3, a); // la page avance par pas de 20 secondes
  // une orbite vieillit : chaque satellite compte à partir de son propre relevé, et ceux que l'air freine sont retirés plus tôt
  const vieux = satellites.lit(V.satellites.csv.join('\n').replace(/^(HST,[^,]*,)[^,]*/m, '$12026-11-01T00:00:00'))[2], iss = L.get('sat25544'), j = 864e5, date = satellites.date; satellites.date = iss.epoque; const t = +iss.epoque, f = [];
  f.push([+satellites.bon(new Date(t), vieux), 'orbite de Hubble vieille de deux mois : à ne pas montrer'], [+!satellites.bon(new Date(t + 9.9 * j), iss), 'station à 9,9 jours'], [+satellites.bon(new Date(t + 10.1 * j), iss), 'station à 10,1 jours'], [+satellites.bon(new Date(t - 10.1 * j), iss), 'station dix jours avant']);
  const bas = satellites.lit(V.satellites.csv.join('\n').replace(/^(HST,.*),[^,]*,([^,]*)$/m, '$1,.005,$2'))[2]; f.push([+!(bas.jours > .5 && bas.jours < 3), `satellite très freiné, gardé ${bas.jours.toFixed(1)} jours`]); satellites.date = date;
  compare('limite d\'âge des orbites', 'règle de la page', 'erreur', 0, f);
}
const n = bilan.reduce((s, b) => s + b.n, 0), faux = bilan.filter(b => b.faux); console.log(`\n${n} comparaisons, ${bilan.length} contrôles, ${faux.length} en échec.`);
if (process.env.GITHUB_ACTIONS) for (const b of faux) console.log(`::error::Contrôle scientifique : ${b.quoi}, ${b.faux} cas hors du seuil.`);
process.exit(faux.length ? 1 : 0);
