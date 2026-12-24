/* T Coronae Borealis, l'étoile qui explose tous les 80 ans environ : a-t-elle recommencé ? La réponse est dans tcrb.json, préparé par un robot du
   projet d'après deux sources publiques de la NASA (outils/surveiller-tcrb.py) : la page ne demande rien à la NASA ni à personne d'autre.
   Une fois l'explosion confirmée, l'étoile s'allume dans le ciel dessiné. Son éclat suit alors celui de 1946 : c'est une estimation.
   SPDX-License-Identifier: MIT */
{
const ETATS = ['calme', 'possible', 'explosion'], JOUR = 864e5;
let attente = null, quand = 0;
const API = window.tcrb = {
  donnees: null,
  charge: (v = '') => {
    if (attente && Date.now() - quand < 3 * 36e5) return attente;
    quand = Date.now();
    return attente = fetch('tcrb.json' + v, { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(r.status); return r.json() }).then(j => {
      const d = { etat: ETATS.indexOf(j.etat), releve: new Date(j.releve), debut: j.debut ? new Date(j.debut) : null };
      if (d.etat < 0 || isNaN(d.releve) || d.etat && (!d.debut || isNaN(d.debut))) throw Error('format');
      const m = window.MERVEILLES?.find(m => m.id === 'T CrB');
      if (m) m.ter = d.etat === 2 ? { ...m.bis, le: d.debut.toISOString() } : undefined;
      return API.donnees = d;
    }).catch(e => { attente = null; throw e });
  },
  // 0 : rien ; 1 : peut-être ; 2 : confirmé. Passé un mois et demi, l'étoile est redevenue invisible à l'œil nu : on n'en parle plus au présent
  etat: () => { const d = API.donnees; return d?.etat && Date.now() - d.debut < 45 * JOUR ? d.etat : 0 },
  // l'état à annoncer pour une nuit donnée (l'instant x) : dix jours, le temps où l'œil peut la voir
  nuit: x => { const d = API.donnees, j = d?.etat ? (x - d.debut) / JOUR : -9; return j > -1 && j < 10 ? d.etat : 0 }
};
}
