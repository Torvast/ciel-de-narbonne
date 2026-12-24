/* Prévisions de nuages (nuages.json, d'après le modèle GFS de la NOAA). Le fichier est préparé par un robot du projet :
   la page ne demande rien à la NOAA ni à personne d'autre.
   SPDX-License-Identifier: MIT */
(() => {
let attente = null, quand = 0;
const API = window.nuages = {
  donnees: null, fin: null, pret: false, // pret : on sait ce qu'il en est, que le fichier soit arrivé ou non
  charge: (v = '') => {
    if (attente && Date.now() - quand < 3 * 36e5) return attente; // la page reste parfois ouverte toute la journée
    quand = Date.now();
    return attente = fetch('nuages.json' + v, { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(r.status); return r.json() }).then(j => {
      j.passe = new Date(j.passe); j.debut = new Date(j.debut);
      if (!(j.pas > 0) || isNaN(j.passe) || isNaN(j.debut) || !Object.keys(j.villes).length) throw Error('format');
      API.fin = null; return API.donnees = j;
    }).catch(e => { attente = null; throw e }).finally(() => { API.pret = true });
  },
  // hors des villes : une grille d'un demi-degré sur toute la France, lue seulement quand on en a besoin. fin : null tant qu'on ne l'a pas demandée
  chargeFin: v => {
    API.fin = {};
    return fetch('nuages-france.json' + v, { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(r.status); return r.json() }).then(j => {
      if (+new Date(j.passe) !== +API.donnees?.passe) throw Error('un autre calcul que celui des villes');
      Object.assign(API.donnees.villes, API.fin = j.points);
    });
  },
  point: (la, lo) => { const a = Math.round(la * 2), b = Math.round(lo * 2), id = a + '_' + b; return API.fin?.[id] ? { id, la: a / 2, lo: b / 2, grille: true } : null },
  // la prévision sert un jour et demi ; ensuite, mieux vaut ne rien dire
  bon: () => !!API.donnees && Date.now() - API.donnees.passe < 36 * 36e5,
  // pourcentage de ciel couvert à un instant, entre deux valeurs voisines ; null hors de la prévision
  a: (id, x) => {
    const d = API.donnees, L = d?.villes[id]; if (!L) return null;
    const n = (d.nombre || L.length) - 1, h = (x - d.debut) / 36e5, k = h <= n * d.pas ? h / d.pas : n + (h - n * d.pas) / (d.pas2 || 6); // toutes les 3 h, puis toutes les 6 h
    const i = Math.floor(k); if (k < 0 || k > L.length - 1) return null;
    return L[i] + (L[Math.min(i + 1, L.length - 1)] - L[i]) * (k - i);
  }
};
})();
