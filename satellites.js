/* Satellites visibles à l'œil nu : lecture des orbites (satellites.csv, données CelesTrak), position dans le ciel, éclairage et passages.
   satellites.charge() -> Promise ; satellites.liste -> [{id, nom, an, epoque, ...}]
   satellites.ou(s, date, obs) -> {v, az, al, km, haut, vit, soleil} ou null ; satellites.passages(A, s, obs, debut, fin, n)
   SPDX-License-Identifier: MIT */
{
const R = Math.PI / 180, RT = 6378.137, F = 1 / 298.257223563;
// [motif, nom français, nom anglais, texte français, texte anglais, important]
const FICHES = [
  [/^ISS/, 'Station spatiale internationale', 'International Space Station', 'Un laboratoire habité sans interruption depuis novembre 2000, large comme un terrain de football. À son mieux, c’est le point le plus brillant du ciel après la Lune et Vénus.', 'A laboratory lived in without a break since November 2000, as wide as a football pitch. At its best it is the brightest point in the sky after the Moon and Venus.', 1],
  [/^CSS/, 'Station Tiangong', 'Tiangong station', 'La station spatiale chinoise. Son nom veut dire « palais céleste ». Des équipages s’y relaient depuis 2021.', 'The Chinese space station. Its name means “heavenly palace”. Crews have taken turns there since 2021.', 1],
  [/^HST/, 'Télescope Hubble', 'Hubble Space Telescope', 'Le télescope spatial, lancé en 1990. Plusieurs photos de cette page viennent de lui. Il reste près de l’équateur : on ne le voit que bas depuis la France métropolitaine, voire pas du tout.', 'The space telescope, launched in 1990. Several pictures on this page came from it. It stays close to the equator: from mainland France it is only ever low, or out of sight.', 1],
  [/^SPACEMOBILE/, 'BlueBird', 'BlueBird', 'Un satellite de téléphonie mobile de la société AST SpaceMobile. Son antenne déployée, vaste comme un logement, le rend très brillant : les astronomes s’en inquiètent.', 'A mobile phone satellite from the company AST SpaceMobile. Its unfolded antenna, as large as a home, makes it very bright, which worries astronomers.'],
  [/^ACS3/, 'ACS3, voile solaire', 'ACS3 solar sail', 'Un essai de voile solaire de la NASA, lancé en 2024. Elle est poussée par la seule lumière du Soleil.', 'A NASA solar sail test, launched in 2024. It is pushed by sunlight alone.'],
  [/^TERRA/, 'Terra', 'Terra', 'Un satellite de la NASA qui observe la Terre depuis 1999 : nuages, forêts, océans.', 'A NASA satellite that has watched the Earth since 1999: clouds, forests, oceans.'],
  [/^AQUA/, 'Aqua', 'Aqua', 'Un satellite de la NASA lancé en 2002 pour étudier le cycle de l’eau.', 'A NASA satellite launched in 2002 to study the water cycle.'],
  [/^ENVISAT/, 'Envisat', 'Envisat', 'Un géant européen de 8 tonnes, muet depuis avril 2012. C’est l’un des plus gros débris en orbite.', 'An 8-tonne European giant, silent since April 2012. It is one of the largest pieces of debris in orbit.'],
  [/^ERS-1/, 'ERS-1', 'ERS-1', 'Le premier satellite radar européen d’observation de la Terre, lancé en 1991.', 'Europe’s first radar satellite for watching the Earth, launched in 1991.'],
  [/^BIOMASS/, 'Biomass', 'Biomass', 'Un satellite européen lancé en 2025. Son radar pèse les forêts, à travers leur feuillage.', 'A European satellite launched in 2025. Its radar weighs forests, right through their leaves.'],
  [/^ATLAS CENTAUR 2/, 'Étage de fusée Atlas-Centaur', 'Atlas-Centaur rocket stage', 'Un étage de fusée américain de 1963, l’un des plus vieux objets encore en orbite.', 'An American rocket stage from 1963, one of the oldest objects still in orbit.'],
  [/^OAO 2/, 'OAO 2', 'OAO 2', 'Le premier télescope spatial à avoir vraiment réussi, en 1968. Il est éteint depuis longtemps.', 'The first truly successful space telescope, in 1968. It has long been switched off.'],
  [/^OAO 3/, 'Copernicus', 'Copernicus', 'Un télescope spatial lancé en 1972, pour l’ultraviolet et les rayons X. Il est éteint depuis 1981.', 'A space telescope launched in 1972, for ultraviolet and X-rays. Switched off since 1981.'],
  [/^AJISAI/, 'Ajisai', 'Ajisai', 'Une boule japonaise couverte de miroirs, lancée en 1986. Elle lance de brefs éclats, et sert à mesurer la Terre au laser.', 'A Japanese ball covered in mirrors, launched in 1986. It gives off brief flashes, and is used to measure the Earth by laser.'],
  [/^SEASAT/, 'Seasat', 'Seasat', 'Le premier satellite fait pour observer les océans au radar, en 1978. Il n’a fonctionné que trois mois environ.', 'The first satellite built to watch the oceans by radar, in 1978. It only worked for about three months.'],
  [/^ISIS 1/, 'ISIS 1', 'ISIS 1', 'Un satellite canadien de 1969, parti étudier la haute atmosphère.', 'A Canadian satellite from 1969, sent to study the upper atmosphere.'],
  [/^SERT 2/, 'SERT 2', 'SERT 2', 'Un essai de moteur ionique de la NASA, en 1970.', 'A NASA ion engine test, in 1970.'],
  [/HITOMI/, 'Hitomi', 'Hitomi', 'Un télescope japonais à rayons X, perdu quelques semaines après son lancement en 2016.', 'A Japanese X-ray telescope, lost a few weeks after its launch in 2016.'],
  [/^XRISM/, 'XRISM', 'XRISM', 'Un télescope à rayons X du Japon et de la NASA, lancé en 2023. Il succède à Hitomi.', 'An X-ray telescope by Japan and NASA, launched in 2023. It follows Hitomi.'],
  [/^HXMT/, 'Huiyan', 'Huiyan', 'Un télescope chinois à rayons X, lancé en 2017.', 'A Chinese X-ray telescope, launched in 2017.'],
  [/^SAOCOM/, null, null, 'Un satellite radar argentin. Il mesure l’humidité des sols.', 'An Argentine radar satellite. It measures how wet the soil is.'],
  [/^COSMO-SKYMED/, null, null, 'Un satellite radar italien d’observation de la Terre.', 'An Italian radar satellite for watching the Earth.'],
  [/^(ALOS|MIDORI)/, null, null, 'Un satellite japonais d’observation de la Terre.', 'A Japanese Earth-watching satellite.'],
  [/^HELIOS/, 'Helios 1B', 'Helios 1B', 'Un satellite militaire français d’observation, lancé en 1999.', 'A French military observation satellite, launched in 1999.'],
  [/^USA /, null, null, 'Un satellite militaire américain. Sa mission n’a pas été rendue publique en détail.', 'An American military satellite. Its mission has not been made public in detail.'],
  [/^COSMOS/, null, null, 'Un satellite soviétique ou russe. « Cosmos » est un nom de série, donné à toutes sortes de missions, souvent militaires.', 'A Soviet or Russian satellite. “Cosmos” is a series name, given to all sorts of missions, often military.'],
  [/^(OKEAN|RESURS|KORONAS|INTERCOSMOS)/, null, null, 'Un satellite scientifique ou d’observation, soviétique ou russe.', 'A Soviet or Russian science or observation satellite.'],
  [/^(YAOGAN|SHIJIAN)/, null, null, 'Un satellite chinois, dont la mission est peu détaillée publiquement.', 'A Chinese satellite whose mission is described only briefly in public.'],
  [/^SZ-/, null, null, 'Un module détaché d’un vaisseau chinois Shenzhou, qui a emmené un équipage vers la station Tiangong.', 'A module left by a Chinese Shenzhou spacecraft, which took a crew to the Tiangong station.'],
  [/^ORBVIEW/, 'SeaStar', 'SeaStar', 'Un satellite américain de 1997, qui mesurait la couleur des océans pour suivre le plancton.', 'An American satellite from 1997 that measured ocean colour to follow plankton.']
];
const FUSEES = [['SL-16', 'Zenit'], ['SL-14', 'Tsyklon'], ['SL-12', 'Proton'], ['SL-8', 'Kosmos-3M'], ['SL-6', 'Molnia'], ['SL-4', 'Soyouz', 'Soyuz'], ['SL-3', 'Vostok'], ['CZ-', 'Longue Marche', 'Long March', 'Larga Marcha'], ['H-2A', 'H-IIA'], ['ARIANE 5', 'Ariane 5'], ['ARIANE', 'Ariane 4'], ['ATLAS', 'Atlas-Centaur'], ['THOR', 'Thor-Agena'], ['DELTA', 'Delta'], ['TITAN', 'Titan'], ['GSLV', 'GSLV']];
// combien de jours une orbite reste bonne : l'air freine les plus basses, et la moitié de cet effet au plus échappe au calcul
// (neuf fois sur dix, d'après 516 comparaisons entre relevés de 2026). On s'arrête quand l'erreur attendue atteint une minute.
const duree = (n, f) => Math.min(10, Math.sqrt(60 / 86400 * 2 * n / (Math.abs(f) || 1e-9)));
const vers = (r) => { // une ligne du fichier -> un satellite décrit
  const n = r.OBJECT_NAME, an = r.OBJECT_ID.slice(0, 4), s = { id: 'sat' + r.NORAD_CAT_ID, brut: n, an, code: r.OBJECT_ID, epoque: new Date(r.EPOCH + 'Z'), inc: +r.INCLINATION, tour: 1440 / r.MEAN_MOTION, jours: duree(+r.MEAN_MOTION, +r.MEAN_MOTION_DOT), rec: orbites.json2satrec(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, /NAME|_ID|EPOCH$|TYPE/.test(k) && k !== 'NORAD_CAT_ID' ? v : +v]))) };
  const f = FICHES.find(k => k[0].test(n)), joli = n.replace(/\s*\(.*/, '').replace(/^COSMOS/, 'Cosmos').replace(/^INTERCOSMOS/, 'Intercosmos'), e = /R\/B/.test(n) && FUSEES.find(k => n.includes(k[0]));
  if (e) { s.fusee = 1; s.fr = 'Étage de fusée ' + e[1]; s.en = (e[2] || e[1]) + ' rocket stage'; s.es = 'Etapa del cohete ' + (e[3] || e[2] || e[1]); s.tes = `Una etapa de cohete vacía, en órbita desde ${an}. Si da vueltas, su brillo varía.`; s.tfr = `Un étage de fusée vide, resté en orbite depuis ${an}. S’il tournoie, son éclat varie.`; s.ten = `An empty rocket stage, left in orbit since ${an}. If it tumbles, its brightness varies.` }
  else { s.fr = f?.[1] || joli; s.en = f?.[2] || joli; s.tfr = f?.[3] || `Un satellite lancé en ${an}.`; s.ten = f?.[4] || `A satellite launched in ${an}.`; if (!f) { s.es = joli; s.tes = `Un satélite lanzado en ${an}.` } else if (!f[2]) s.es = joli; s.star = f?.[5]; if (/^SPACEMOBILE/.test(n)) s.fr = s.en = s.es = 'BlueBird ' + +n.slice(-3) }
  return s;
};
let attente = null;
const API = window.satellites = {
  liste: [], parId: new Map(),
  lit: t => { const [T, ...L] = t.trim().split(/\r?\n/).map(l => l.split(',')); if (T[0] !== 'OBJECT_NAME') throw Error('format'); return L.filter(l => l.length === T.length).map(l => vers(Object.fromEntries(l.map((v, i) => [T[i], v])))) },
  charge: (v = '') => attente ??= fetch('satellites.csv' + v).then(r => { if (!r.ok) throw Error(r.status); return r.text() }).then(t => {
    API.liste = API.lit(t); API.parId = new Map(API.liste.map(s => [s.id, s]));
    API.date = new Date(Math.max(...API.liste.map(s => +s.epoque))); return API.liste;
  }).catch(e => { attente = null; throw e }),
  // au-delà d'une dizaine de jours, l'orbite a trop changé pour être montrée. Avec un satellite, on compte à partir de son propre relevé.
  bon: (d, s) => !!API.date && Math.abs(d - (s ? s.epoque : API.date)) < (s ? s.jours : 10) * 864e5,
  lieu: (la, lo) => { const f = la * R, l = lo * R, s = Math.sin(f), c = Math.cos(f), N = RT / Math.sqrt(1 - F * (2 - F) * s * s); return { f, l, x: N * c * Math.cos(l), y: N * c * Math.sin(l), z: N * (1 - F) ** 2 * s } },
  soleil: (A, d) => { const t = A.MakeTime(d), v = A.RotateVector(A.Rotation_EQJ_EQD(t), A.GeoVector('Sun', t, true)), n = Math.hypot(v.x, v.y, v.z); return [v.x / n, v.y / n, v.z / n] },
  ou: (s, d, o, so) => { // o : lieu(), so : soleil()
    let q; try { q = orbites.propagate(s.rec, d) } catch { return null } if (!q || !q.position) return null; const p = q.position, w = q.velocity; if (!isFinite(p.x)) return null;
    const g = orbites.gstime(d), c = Math.cos(g), k = Math.sin(g), x = p.x * c + p.y * k - o.x, y = -p.x * k + p.y * c - o.y, z = p.z - o.z, sf = Math.sin(o.f), cf = Math.cos(o.f), sl = Math.sin(o.l), cl = Math.cos(o.l);
    const e = -sl * x + cl * y, n = -sf * cl * x - sf * sl * y + cf * z, u = cf * cl * x + cf * sl * y + sf * z, km = Math.hypot(e, n, u), r = Math.hypot(p.x, p.y, p.z);
    const cs = -(p.x * so[0] + p.y * so[1] + p.z * so[2]) / r, ombre = cs > 0 && Math.acos(Math.min(1, cs)) < Math.asin(RT / r) - .0046; // cône d'ombre de la Terre
    return { v: [n / km, -e / km, u / km], az: (Math.atan2(e, n) / R + 360) % 360, al: Math.asin(u / km) / R, km, haut: r - 6371, vit: Math.hypot(w.x, w.y, w.z), eclaire: !ombre };
  },
  xyz: (s, d) => { let q; try { q = orbites.propagate(s.rec, d) } catch { return null } const p = q?.position; return p && isFinite(p.x) ? [p.x, p.y, p.z] : null },
  // point de la Terre survolé, en degrés
  sous: (s, d) => { let q; try { q = orbites.propagate(s.rec, d) } catch { return null } const p = q?.position; if (!p || !isFinite(p.x)) return null; const g = orbites.gstime(d), la = Math.atan2(p.z, Math.hypot(p.x, p.y)); return [Math.atan(Math.tan(la) / (1 - F) ** 2) / R, ((Math.atan2(p.y, p.x) - g) / R % 360 + 540) % 360 - 180] },
  // passages visibles à l'œil nu : satellite au soleil, observateur dans la nuit, à plus de 10° de hauteur
  passages: (A, s, la, lo, debut, fin, n = 5) => {
    const o = API.lieu(la, lo), obs = new A.Observer(la, lo, 0), L = []; let so = API.soleil(A, debut), tj = +debut, nuit = false, tn = 0, c = null;
    for (let x = Math.ceil(+debut / 2e4) * 2e4; x < +fin && L.length < n; x += 2e4) {
      const d = new Date(x); if (x - tj > 72e5) { so = API.soleil(A, d); tj = x }
      if (x - tn > 3e5) { const t = A.MakeTime(d), e = A.Equator('Sun', t, obs, true, true); nuit = A.Horizon(t, obs, e.ra, e.dec).altitude < -5; tn = x }
      if (!nuit && !c) { x += 24e4; continue }
      const p = API.ou(s, d, o, so); if (!p) break; const vu = nuit && p.al > 10 && p.eclaire;
      if (vu) { if (!c) c = { de: d, a: p, mieux: p, max: d }; if (p.al >= c.mieux.al) { c.mieux = p; c.max = d } c.fin = d; c.b = p }
      else { if (c) { if (c.mieux.al > 18 && c.fin - c.de > 5e4) L.push({ ...c, ombre: p.al > 10 && !p.eclaire }); c = null } if (p.al < -25) x += 2e5 }
    }
    return L;
  }
};
}
