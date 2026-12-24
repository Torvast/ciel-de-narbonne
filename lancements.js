/* Calendrier spatial (lancements.json, d'après Launch Library 2) et planisphère : côtes, jour et nuit, pas de tir, trace des satellites.
   SPDX-License-Identifier: MIT */
{
const R = Math.PI / 180;
// noms des bases, plus parlants que ceux de la source
const BASES = [
  [/Guiana/, 'Kourou, Guyane', 'Kourou, French Guiana'], [/Cape Canaveral/, 'Cap Canaveral, Floride', 'Cape Canaveral, Florida'], [/Kennedy/, 'Centre Kennedy, Floride', 'Kennedy Space Center, Florida'],
  [/Vandenberg/, 'Vandenberg, Californie', 'Vandenberg, California'], [/Wallops/, 'Wallops, Virginie', 'Wallops, Virginia'], [/Starbase|Boca Chica/, 'Starbase, Texas', 'Starbase, Texas'], [/Pacific Spaceport|Kodiak/, 'Kodiak, Alaska', 'Kodiak, Alaska'],
  [/Baikonur/, 'Baïkonour, Kazakhstan', 'Baikonur, Kazakhstan'], [/Plesetsk/, 'Plessetsk, Russie', 'Plesetsk, Russia'], [/Vostochny/, 'Vostotchny, Russie', 'Vostochny, Russia'],
  [/Xichang/, 'Xichang, Chine', 'Xichang, China'], [/Jiuquan/, 'Jiuquan, Chine', 'Jiuquan, China'], [/Taiyuan/, 'Taiyuan, Chine', 'Taiyuan, China'], [/Wenchang/, 'Wenchang, Chine', 'Wenchang, China'], [/Haiyang/, 'Haiyang, Chine', 'Haiyang, China'],
  [/Tanegashima/, 'Tanegashima, Japon', 'Tanegashima, Japan'], [/Uchinoura/, 'Uchinoura, Japon', 'Uchinoura, Japan'], [/Kii/, 'Kii, Japon', 'Kii, Japan'], [/Satish Dhawan|Sriharikota/, 'Sriharikota, Inde', 'Sriharikota, India'],
  [/Rocket Lab|Mahia/, 'Mahia, Nouvelle-Zélande', 'Mahia, New Zealand'], [/Bowen/, 'Bowen, Australie', 'Bowen, Australia'], [/And[øo]ya/, 'Andøya, Norvège', 'Andøya, Norway'], [/SaxaVord|Shetland/, 'SaxaVord, Écosse', 'SaxaVord, Scotland'], [/Naro/, 'Naro, Corée du Sud', 'Naro, South Korea'], [/White Sands/, 'White Sands, Nouveau-Mexique', 'White Sands, New Mexico']
];
const MISSIONS = { 'Earth Science': ['Observation de la Terre', 'Earth observation'], Communications: ['Télécommunications', 'Communications'], Navigation: ['Navigation par satellite', 'Satellite navigation'], 'Government/Top Secret': ['Mission gouvernementale ou militaire', 'Government or military mission'], Astrophysics: ['Astronomie', 'Astronomy'], 'Lunar Exploration': ['Exploration de la Lune', 'Lunar exploration'], 'Planetary Science': ['Exploration des planètes', 'Planetary science'], 'Human Exploration': ['Vol habité', 'Crewed flight'], Tourism: ['Vol habité privé', 'Private crewed flight'], 'Resupply': ['Ravitaillement d’une station', 'Station resupply'], 'Dedicated Rideshare': ['Vol partagé par de nombreux petits satellites', 'Flight shared by many small satellites'], 'Test Flight': ['Vol d’essai', 'Test flight'], Technology: ['Essai de technologies', 'Technology test'], 'Space Situational Awareness': ['Surveillance de l’espace', 'Space surveillance'], Heliophysics: ['Étude du Soleil', 'Solar science'] };
const ORBITES = { LEO: ['orbite basse', 'low orbit'], SSO: ['orbite polaire, calée sur le Soleil', 'polar orbit, in step with the Sun'], PO: ['orbite polaire', 'polar orbit'], GTO: ['vers l’orbite géostationnaire', 'towards geostationary orbit'], GEO: ['orbite géostationnaire', 'geostationary orbit'], MEO: ['orbite moyenne', 'medium orbit'], LO: ['vers la Lune', 'to the Moon'], TLI: ['vers la Lune', 'to the Moon'], L2: ['point L2, à 1,5 million de km', 'point L2, 1.5 million km away'], L1: ['point L1, à 1,5 million de km', 'point L1, 1.5 million km away'], Elliptical: ['orbite très allongée', 'very elongated orbit'], Sub: ['vol suborbital', 'suborbital flight'], 'Helio-N/A': ['autour du Soleil', 'around the Sun'], Mars: ['vers Mars', 'to Mars'] };
const RENDEZVOUS = { EVA: ['Sortie dans l’espace', 'Spacewalk'], Docking: ['Amarrage', 'Docking'], Berthing: ['Arrivée d’un cargo', 'Cargo arrival'], 'Spacecraft Undocking': ['Départ de la station', 'Undocking'], 'Spacecraft Release': ['Départ de la station', 'Release'], 'Spacecraft Landing': ['Atterrissage d’un vaisseau', 'Spacecraft landing'], Flyby: ['Survol d’un astre', 'Flyby'] };
const LIEUX = { 'International Space Station': ['Station internationale', 'International Space Station'], 'Tiangong space station': ['Station Tiangong', 'Tiangong station'], Venus: ['Vénus', 'Venus'], Earth: ['Terre', 'Earth'], Moon: ['Lune', 'Moon'] };
// qui lance, ou pour qui : un vol peut entrer dans plusieurs familles (une mission de la NASA sur une fusée SpaceX, par exemple)
const EUROPE = new Set(['ESA', 'EUMETSAT', 'CNES', 'ASI', 'DLR', 'EU']), PAYS_EU = new Set(['GF', 'NO', 'SE', 'GB', 'ES', 'PT', 'FR', 'IT', 'DE']);
const FAMILLES = [
  ['SpaceX', 'SpaceX', 'SpaceX', x => x.q === 'SpaceX'], ['NASA', 'NASA', 'NASA', x => x.a?.includes('NASA')], ['Amazon', 'Amazon Leo', 'Amazon Leo', x => x.a?.includes('Amazon') || /Amazon Leo|Kuiper/i.test(x.m)],
  ['Europe', 'Europe', 'Europe', x => PAYS_EU.has(x.c) || /Arianespace|Avio|Isar|Rocket Factory|Orbex|PLD|Maia|Skyrora/i.test(x.q) || x.a?.some(a => EUROPE.has(a))],
  ['US', 'Autres fusées américaines', 'Other American rockets', x => x.q !== 'SpaceX' && /United Launch|Blue Origin|Firefly|Astra Space|Stoke|Northrop|Rocket Lab|Relativity|ABL/i.test(x.q)],
  ['CN', 'Chine', 'China', x => x.c === 'CN'], ['RU', 'Russie', 'Russia', x => /Russia|ROSCOSMOS/i.test(x.q) || x.c === 'RU'], ['IN', 'Inde', 'India', x => x.c === 'IN'], ['JP', 'Japon', 'Japan', x => x.c === 'JP']
];
const deux = (t, k) => t[k] && dit(t[k][0], t[k][1]); // dit() : le texte dans la langue choisie, défini par la page
let attente = null, terres = null;
const API = window.lancements = {
  donnees: null,
  charge: (v = '') => attente ??= fetch('lancements.json' + v, { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(r.status); return r.json() }).then(j => {
    if (!Array.isArray(j.lancements)) throw Error('format'); for (const x of [...j.lancements, ...j.evenements]) x.t0 = new Date(x.d); j.releve = new Date(j.releve); return API.donnees = j;
  }).catch(e => { attente = null; throw e }),
  terres: (v = '') => terres ? Promise.resolve(terres) : fetch('terres.json' + v).then(r => { if (!r.ok) throw Error(r.status); return r.json() }).then(j => terres = j),
  base: (b, l) => { const f = BASES.find(x => x[0].test(b)); return f ? dit(f[1], f[2]) : deux(LIEUX, b, l) || b.split(',')[0] },
  mission: (x, l) => deux(MISSIONS, x.t, l), orbite: (x, l) => deux(ORBITES, x.o, l), rendezvous: (x, l) => deux(RENDEZVOUS, x.t, l),
  // familles présentes dans une liste : [clé, nom, nombre], puis le tri lui-même
  familles: (L, l) => { const R = FAMILLES.map(f => [f[0], dit(f[1], f[2]), L.filter(f[3]).length]).filter(f => f[2]), n = L.filter(x => !FAMILLES.some(f => f[3](x))).length; return n ? [...R, ['autres', dit('Autres pays', 'Other countries'), n]] : R },
  dans: (x, k) => k === 'autres' ? !FAMILLES.some(f => f[3](x)) : FAMILLES.find(f => f[0] === k)?.[3](x),
  // le direct officiel, sinon la page officielle : [adresse, nom du site, vrai si c'est un direct]
  lien: (x, l) => { const u = (l === 'fr' && x.wf) || x.w || x.i; if (!/^https:\/\//.test(u || '')) return null; const h = new URL(u).hostname.replace(/^www\./, ''); return [u, { 'youtube.com': 'YouTube', 'x.com': 'X', 'plus.nasa.gov': 'NASA+' }[h] || h, !!x.w] },
  // encore à venir : une heure annoncée passée depuis trois heures ne l'est plus, un « courant janvier » le reste jusqu'à sa fin
  avenir: (x, n) => +x.t0 + (x.p <= 2 ? 3 : x.p <= 4 ? 12 : 26) * 36e5 > n,
  // planisphère : o = { jour, soleil:[lat,lon], pas:[{lat,lon,n,vif}], sats:[{lat,lon,trace:[[lat,lon]…],nom,vif}], ici:{lat,lon} }
  carte: (q, W, H, o) => {
    const X = lo => (lo + 180) / 360 * W, Y = la => (84 - la) / 150 * H; // de 84° nord à 66° sud
    q.fillStyle = '#0b1c30'; q.fillRect(0, 0, W, H);
    q.fillStyle = '#2c4a63'; q.strokeStyle = '#55768f'; q.lineWidth = .7; q.beginPath();
    for (const r of terres || []) { for (let i = 0; i < r.length; i += 2) q[i ? 'lineTo' : 'moveTo'](X(r[i]), Y(r[i + 1])); q.closePath() } q.fill('evenodd'); q.stroke();
    if (o.soleil) { // la nuit, avec un crépuscule en dégradé
      const w = 180, h = 75, c = API.toile ??= document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'), I = k.createImageData(w, h), sd = Math.sin(o.soleil[0] * R), cd = Math.cos(o.soleil[0] * R);
      for (let y = 0; y < h; y++) { const la = (84 - (y + .5) / h * 150) * R, a = Math.sin(la) * sd, b = Math.cos(la) * cd; for (let x = 0; x < w; x++) { const s = a + b * Math.cos(((x + .5) / w * 360 - 180 - o.soleil[1]) * R), i = (y * w + x) * 4; I.data[i] = 2; I.data[i + 1] = 6; I.data[i + 2] = 18; I.data[i + 3] = 165 * Math.max(0, Math.min(1, .5 - s / .3)) } }
      k.putImageData(I, 0, 0); q.imageSmoothingEnabled = true; q.drawImage(c, 0, 0, W, H);
    }
    // satellites par milliers, ou perles d'un train : [latitude, longitude, famille]
    if (o.points) { const r = W / 680 * (o.points.length > 99 ? 1.7 : 3); for (const f of [0, 1, 2, 3, 4, 9]) { q.fillStyle = f === 9 ? '#ffe9b0' : essaims.RESEAUX[f][3]; for (const p of o.points) if (p[2] === f) q.fillRect(X(p[1]) - r / 2, Y(p[0]) - r / 2, r, r) } }
    for (const s of o.sats || []) {
      q.strokeStyle = s.vif ? 'rgba(157,245,214,.85)' : 'rgba(157,245,214,.4)'; q.lineWidth = 1.6; q.setLineDash([5, 4]); q.beginPath(); let av = null;
      for (const [la, lo] of s.trace || []) { q[av !== null && Math.abs(lo - av) < 180 ? 'lineTo' : 'moveTo'](X(lo), Y(la)); av = lo } q.stroke(); q.setLineDash([]);
    }
    q.font = '500 17px "Alegreya Sans",sans-serif'; const boites = [], libre = b => !boites.some(k => b[0] < k[2] && b[2] > k[0] && b[1] < k[3] && b[3] > k[1]), etiquette = (t, x, y, c, dx = 11) => { const w = q.measureText(t).width, g = x + dx + w > W - 4 ? x - dx - w : x + dx, b = [g - 2, y - 12, g + w + 2, y + 7]; if (!libre(b)) return; boites.push(b); q.lineWidth = 3.5; q.lineJoin = 'round'; q.strokeStyle = '#07121fcc'; q.strokeText(t, g, y + 5); q.fillStyle = c; q.fillText(t, g, y + 5) };
    if (o.ici) { const x = X(o.ici.lon), y = Y(o.ici.lat); q.fillStyle = '#f6e9c4'; q.beginPath(); q.arc(x, y, 3.5, 0, 7); q.fill(); q.strokeStyle = '#f6e9c4'; q.lineWidth = 1.2; q.beginPath(); q.arc(x, y, 7, 0, 7); q.stroke(); boites.push([x - 8, y - 8, x + 8, y + 8]) }
    for (const s of o.sats || []) { const x = X(s.lon), y = Y(s.lat); API.symbole(q, s.station ? 'station' : 'satellite', x, y, s.vif ? '#9df5d6' : '#7fc7b0', s.vif ? 1.35 : 1.05); boites.push([x - 12, y - 9, x + 12, y + 9]); etiquette(s.nom, x, y, '#9df5d6', 16) }
    const Z = []; for (const p of [...(o.pas || [])].sort((a, b) => !!b.vif - !!a.vif || b.n - a.n)) {
      const x = X(p.lon), y = Y(p.lat), r = 5 + Math.min(5, p.n * .6); q.fillStyle = p.vif ? '#ffb066' : 'rgba(255,150,84,.75)'; q.beginPath(); q.moveTo(x, y - r - 3); q.lineTo(x + r * .8, y + r * .7); q.lineTo(x, y + r * .25); q.lineTo(x - r * .8, y + r * .7); q.closePath(); q.fill(); q.strokeStyle = '#1a0d05'; q.lineWidth = 1; q.stroke();
      if (p.vif) { q.strokeStyle = '#ffd9a8'; q.lineWidth = 1.6; q.beginPath(); q.arc(x, y - 1, r + 7, 0, 7); q.stroke() } boites.push([x - r, y - r, x + r, y + r]); Z.push({ ...p, x, y });
    }
    for (const p of Z) etiquette(p.nom, p.x, p.y, p.vif ? '#ffd9a8' : '#f0b48a', 13);
    return Z;
  },
  // symboles des engins, sur le ciel, dans la légende et sur le planisphère
  symbole: (c, type, x, y, col, e = 1) => {
    c.save(); c.translate(x, y); c.scale(e, e); c.fillStyle = c.strokeStyle = col; c.lineWidth = 1.4;
    if (type === 'station') { c.fillRect(-9, -.55, 18, 1.1); for (const k of [-8.7, -5.5, 4.2, 7.4]) { c.fillRect(k, -5.6, 1.3, 4.2); c.fillRect(k, 1.4, 1.3, 4.2) } c.fillRect(-1.1, -3.4, 2.2, 6.8); c.beginPath(); c.arc(0, 0, 2.1, 0, 7); c.fill() }
    else if (type === 'train') { for (const k of [-7.5, -2.5, 2.5, 7.5]) { c.beginPath(); c.arc(k, -k * .35, 1.7, 0, 7); c.fill() } }
    else if (type === 'fusee') { c.beginPath(); c.moveTo(0, -8); c.lineTo(4.6, 6); c.lineTo(0, 3); c.lineTo(-4.6, 6); c.closePath(); c.fill() }
    else if (type === 'etage') { c.rotate(.7); c.beginPath(); c.moveTo(-1.7, -4.5); c.lineTo(1.7, -4.5); c.lineTo(1.7, 3.4); c.lineTo(3, 5.4); c.lineTo(-3, 5.4); c.lineTo(-1.7, 3.4); c.closePath(); c.fill() }
    else { c.beginPath(); c.arc(0, 0, 2.2, 0, 7); c.fill(); c.beginPath(); c.moveTo(-7.4, 0); c.lineTo(-3.6, 0); c.moveTo(3.6, 0); c.lineTo(7.4, 0); c.stroke() }
    c.restore();
  }
};
}
