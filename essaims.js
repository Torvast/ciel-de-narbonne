/* Les grands réseaux internet par satellite : les trains tout juste lancés (trains.csv) et l'ensemble des satellites (essaims.bin).
   Les trains suivent le calcul complet de satellites.js. L'ensemble suit une formule abrégée : orbite ronde autour d'une Terre aplatie.
   essaims.charge() -> Promise ; essaims.trains -> [{chef, L, qui, arc}] ; essaims.tous() -> Promise
   essaims.ciel(date, lieu, soleil, suite) appelle suite(nord, -est, haut, éclairé, réseau) pour chaque satellite levé
   SPDX-License-Identifier: MIT */
{
const R = Math.PI / 180, RT = 6378.137, MU = 398600.4418, J2 = 1.08263e-3;
// même ordre que GROUPES dans outils/rafraichir-trains.py : [clé, début du nom chez CelesTrak, nom, couleur au soleil, couleur à l'ombre]
const RESEAUX = [['starlink', 'STARLINK', 'Starlink', '#9cc9ff', '#5c7896'], ['leo', 'KUIPER', 'Amazon Leo', '#ffc46b', '#8f7a58'], ['oneweb', 'ONEWEB', 'OneWeb', '#9df0b4', '#5a8468'], ['qianfan', 'QIANFAN', 'Qianfan', '#ff9ecb', '#8c5f77'], ['guowang', 'HULIANWANG', 'Guowang', '#ff8d78', '#8a5449']];
let attente = null, attente2 = null, E = null;
const API = window.essaims = {
  RESEAUX, trains: [], date: null,
  charge: (v = '') => attente ??= Promise.all([fetch('trains.csv' + v, { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(r.status); return r.text() }), satellites.charge(v)]).then(([t]) => {
    const m = /^# .*, (\d{4}-\S+)/.exec(t); if (!m) throw Error('format'); API.date = new Date(m[1] + 'Z');
    const G = new Map(); for (const s of satellites.lit(t.slice(t.indexOf('\n') + 1))) { const k = s.code.slice(0, 8); G.has(k) ? G.get(k).push(s) : G.set(k, [s]) }
    API.trains = [...G].map(([code, L]) => {
      const chef = L[L.length >> 1], q = RESEAUX.find(r => chef.brut.startsWith(r[1])) || RESEAUX[0]; // le satellite du milieu porte la fiche du train
      const T = { code, L, chef, qui: q[0] };
      Object.assign(chef, { train: T, star: 1, fr: 'Train ' + q[2], en: q[2] + ' train', es: 'Tren ' + q[2] });
      satellites.liste.push(chef); satellites.parId.set(chef.id, chef); return T;
    }).reverse();
    return API.trains;
  }).catch(e => { attente = null; throw e }),
  // après quatre jours, un train a changé d'orbite : il n'est plus montré
  bon: d => !!API.date && Math.abs(d - API.date) < 4 * 864e5,
  tous: (v = '') => attente2 ??= fetch('essaims.bin' + v, { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer() }).then(b => {
    const D = new DataView(b), nr = D.getUint32(8, true); if (D.getUint32(0, true) !== 0x32535345 || nr > RESEAUX.length) throw Error('format');
    const n = Array.from({ length: nr }, (_, i) => D.getUint32(12 + 4 * i, true)), N = n.reduce((a, b) => a + b, 0), debut = 12 + 4 * nr; if (b.byteLength !== debut + 8 * N) throw Error('format');
    const q = new Uint16Array(b, debut), qui = new Uint8Array(N); { let k = 0; n.forEach((x, i) => { qui.fill(i, k, k + x); k += x }) }
    const F = () => new Float64Array(N); E = { t0: D.getUint32(4, true) * 1e3, n, N, qui, ci: F(), si: F(), no: F(), dn: F(), u: F(), du: F(), a: F() };
    for (let k = 0; k < N; k++) {
      const i = q[4 * k] / 65536 * 180 * R, n = 12 + q[4 * k + 3] / 65535 * 5, a = (MU / (n * 2 * Math.PI / 86400) ** 2) ** (1 / 3), w = 1.5 * J2 * (RT / a) ** 2 * n * 2 * Math.PI;
      E.ci[k] = Math.cos(i); E.si[k] = Math.sin(i); E.no[k] = q[4 * k + 1] / 65536 * 2 * Math.PI; E.dn[k] = -w * Math.cos(i); E.u[k] = q[4 * k + 2] / 65536 * 2 * Math.PI; E.du[k] = n * 2 * Math.PI + w * (2 - 2.5 * Math.sin(i) ** 2); E.a[k] = a;
    }
    return API.nombre = n;
  }).catch(e => { attente2 = null; throw e }),
  // au-delà de six jours, les positions dériveraient trop
  bonTous: d => !!E && Math.abs(d - E.t0) < 6 * 864e5, releve: () => E && new Date(E.t0),
  // positions en kilomètres dans le repère de la Terre, à la date d
  chaque: (d, f) => {
    const j = (d - E.t0) / 864e5, g = orbites.gstime(d);
    for (let k = 0; k < E.N; k++) { const u = E.u[k] + E.du[k] * j, o = E.no[k] + E.dn[k] * j - g, c = Math.cos(u), s = Math.sin(u), co = Math.cos(o), so = Math.sin(o), a = E.a[k]; f(a * (co * c - so * s * E.ci[k]), a * (so * c + co * s * E.ci[k]), a * s * E.si[k], E.qui[k]) }
  },
  ciel: (d, o, so, f) => {
    const g = orbites.gstime(d), cg = Math.cos(g), sg = Math.sin(g), sx = so[0] * cg + so[1] * sg, sy = -so[0] * sg + so[1] * cg, sz = so[2], sf = Math.sin(o.f), cf = Math.cos(o.f), sl = Math.sin(o.l), cl = Math.cos(o.l);
    API.chaque(d, (px, py, pz, q) => {
      const x = px - o.x, y = py - o.y, z = pz - o.z, u = cf * cl * x + cf * sl * y + sf * z; if (u <= 0) return;
      const e = -sl * x + cl * y, n = -sf * cl * x - sf * sl * y + cf * z, km = Math.hypot(e, n, u), r = Math.hypot(px, py, pz), cs = -(px * sx + py * sy + pz * sz) / r;
      f(n / km, -e / km, u / km, !(cs > 0 && Math.acos(Math.min(1, cs)) < Math.asin(RT / r) - .0046), q);
    });
  }
};
}
