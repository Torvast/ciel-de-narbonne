/* Où l'aurore peut se voir. Prévision de l'activité magnétique (aurores.json) : Centre de prévision de la météo spatiale de la NOAA, préparée
   par un robot du projet : la page ne demande rien à la NOAA ni à personne d'autre.
   Règle de la NOAA (Tips on Viewing the Aurora) : le bord de l'aurore descend de 66° de latitude magnétique (Kp 0) d'environ 2° par degré de Kp,
   et une aurore se voit jusqu'à 1 000 km plus loin, soit 9°. Les seuils plus prudents ci-dessous sont ceux du projet.
   MAG : latitude magnétique de chaque lieu en 2027, en suivant la ligne de champ du modèle IGRF jusqu'à l'équateur (outils/latitudes-magnetiques.py).
   SPDX-License-Identifier: MIT */
{
const MAG = {
'narbonne': 37.4, 'aix-en-provence': 37.9, 'ajaccio': 36, 'albi': 38.3, 'amiens': 45.5, 'angers': 42.6, 'annecy': 40.7, 'arcachon': 39.2, 'arles': 38, 'avignon': 38.4, 'bastia': 37,
'bayonne': 37.8, 'besancon': 42.3, 'beziers': 37.6, 'biarritz': 37.7, 'bordeaux': 39.4, 'bourges': 42.1, 'brest': 43.8, 'caen': 44.7, 'calais': 46.8, 'cannes': 37.9, 'carcassonne': 37.4,
'chambery': 40.3, 'chamonix': 40.8, 'cherbourg': 45.3, 'clermont-ferrand': 40.6, 'colmar': 43.3, 'dijon': 42.4, 'dunkerque': 46.9, 'gap': 39.1, 'grenoble': 39.9, 'gruissan': 37.3, 'jougne':
41.8, 'la-rochelle': 41, 'le-havre': 45.1, 'le-mans': 43.3, 'lille': 46.4, 'limoges': 40.6, 'lorient': 43, 'lyon': 40.6, 'marseille': 37.6, 'metz': 44.6, 'montauban': 38.4, 'montpellier':
37.9, 'mulhouse': 43, 'nancy': 44.1, 'nantes': 42.3, 'nice': 38.1, 'nimes': 38.2, 'orleans': 43.1, 'paris': 44.3, 'pau': 37.5, 'perpignan': 36.8, 'poitiers': 41.5, 'quimper': 43.3, 'reims':
44.7, 'rennes': 43.4, 'rodez': 38.8, 'rouen': 45, 'saint-etienne': 40.1, 'saint-malo': 44.1, 'sete': 37.7, 'strasbourg': 43.9, 'tarbes': 37.4, 'toulon': 37.4, 'toulouse': 37.9, 'tours':
42.5, 'troyes': 43.6, 'valence': 39.5, 'vannes': 42.9, 'versailles': 44.2, 'fort-de-france': 18.8, 'guadeloupe': 20.6, 'guyane': 5.2, 'la-reunion': -30, 'mayotte': -21.6, 'miquelon': 50.6,
'noumea': -28.8, 'papeete': -16.3, 'a-coruna': 37.7, 'albacete': 32.2, 'alicante': 31.4, 'almeria': 29.6, 'avila': 34.3, 'badajoz': 32.1, 'barcelona': 35.2, 'benidorm': 31.7, 'bilbao': 37.5,
'burgos': 36.4, 'caceres': 32.8, 'cadiz': 29.2, 'cartagena': 30.5, 'castellon-de-la-plana': 33.5, 'ceuta': 28.4, 'ciudad-real': 32.2, 'cordoba': 30.8, 'cuenca': 33.5, 'elche': 31.3,
'figueras': 36.3, 'gerona': 35.9, 'gijon': 37.9, 'granada': 30, 'guadalajara': 34.2, 'huelva': 30.1, 'huesca': 36.1, 'ibiza': 32.2, 'jaen': 30.7, 'jerez-de-la-frontera': 29.3,
'las-palmas-de-gran-canaria': 19, 'leon': 36.7, 'lerida': 35.5, 'logrono': 36.5, 'lugo': 37.3, 'madrid': 34, 'mahon': 33.4, 'malaga': 29.4, 'marbella': 29.1, 'melilla': 27.7, 'merida': 32.1,
'murcia': 31, 'orense': 36.4, 'oviedo': 37.6, 'palencia': 35.9, 'palma-de-mallorca': 33, 'pamplona': 36.9, 'pontevedra': 36.6, 'ronda': 29.4, 'salamanca': 34.7, 'san-sebastian': 37.5,
'santa-cruz-de-la-palma': 19.9, 'santa-cruz-de-tenerife': 19.5, 'santander': 37.7, 'santiago-de-compostela': 37.1, 'segovia': 34.6, 'sevilla': 30.2, 'soria': 35.6, 'tarragona': 34.9,
'teruel': 33.9, 'toledo': 33.3, 'valencia': 32.8, 'valladolid': 35.5, 'vigo': 36.3, 'vitoria': 37, 'zamora': 35.3, 'zaragoza': 35.5, 'bogota': 14.4, 'bruxelles': 46.6, 'buenos-aires': -26.1,
'dakar': 3.7, 'geneve': 41.1, 'lima': -2, 'londres': 47.5, 'marrakech': 23.1, 'mexico': 28.3, 'montreal': 53.1, 'new-york': 48.5, 'reykjavik': 63.9, 'santiago': -22.1, 'tokyo': 28.9,
'tromso': 67.1, 'ushuaia': -41.8
};
let attente = null, quand = 0;
const API = window.aurores = {
  donnees: null, mag: id => MAG[id],
  charge: (v = '') => {
    if (attente && Date.now() - quand < 3 * 36e5) return attente;
    quand = Date.now();
    return attente = fetch('aurores.json' + v, { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(r.status); return r.json() }).then(j => {
      j.releve = new Date(j.releve); j.kp = j.kp.map(([t, k]) => [+new Date(t), k]); if (isNaN(j.releve) || !j.kp.length || j.kp.some(k => isNaN(k[0]) || !(k[1] >= 0 && k[1] <= 9))) throw Error('format');
      return API.donnees = j;
    }).catch(e => { attente = null; throw e });
  },
  bon: () => !!API.donnees && Date.now() - API.donnees.releve < 36 * 36e5,
  // indice prévu à un instant, ou null
  kp: x => { const d = API.donnees, k = d?.kp.find(k => x >= k[0] && x < k[0] + d.pas * 36e5); return k ? k[1] : null },
  // 0 : non ; 1 : une lueur basse, surtout en photo ; 2 : possible, vers l'horizon ; 3 : possible au-dessus de soi
  niveau: (id, x) => { const k = API.kp(x), m = Math.abs(MAG[id] ?? 0), b = 66 - 2 * k; return k === null ? 0 : m >= b ? 3 : m >= b - 5 ? 2 : k >= 7 && m >= b - 9 || k >= 8.5 && m >= b - 11 ? 1 : 0 },
  // indice à partir duquel ce lieu a sa chance ; plus de 9 : jamais, ou presque
  seuil: id => { for (let k = 0; k <= 9; k++) { const m = Math.abs(MAG[id] ?? 0), b = 66 - 2 * k; if (m >= b - 5 || k >= 7 && m >= b - 9 || k >= 9 && m >= b - 11) return k } return 10 }
};
}
