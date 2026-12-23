// Régénère etoiles.json et constellations.json à la racine du dépôt.
// npm i d3-celestial, puis : node outils/generer-donnees.cjs
const fs=require('fs'),D='d3-celestial/data/';
const s=require(D+'stars.6.json').features,L=require(D+'constellations.lines.json').features,C=require(D+'constellations.json').features;
const N={677:'Alphératz',9884:'Hamal',11767:'Étoile polaire',14576:'Algol',15863:'Mirfak',21421:'Aldébaran',24436:'Rigel',24608:'Capella',25336:'Bellatrix',26311:'Alnilam',27366:'Saïph',27989:'Bételgeuse',28360:'Menkalinan',31681:'Alhéna',32349:'Sirius',33579:'Adhara',36850:'Castor',37279:'Procyon',37826:'Pollux',46390:'Alphard',49669:'Régulus',54061:'Dubhé',57632:'Dénébola',62956:'Alioth',65378:'Mizar',65474:'Spica',67301:'Alkaïd',69673:'Arcturus',76267:'Alphecca',80763:'Antarès',91262:'Véga',97649:'Altaïr',102098:'Deneb',113368:'Fomalhaut',3419:'Diphda',5447:'Mirach',9640:'Almach',3179:'Schedar',30438:'Canopus',71683:'Alpha du Centaure',68702:'Hadar',7588:'Achernar',60718:'Acrux',62434:'Mimosa',61084:'Gacrux'};
const r=x=>+x.toFixed(2);
const a=s.slice().sort((p,q)=>p.properties.mag-q.properties.mag).map(x=>{const v=[...x.geometry.coordinates.map(r),r(x.properties.mag),r(+x.properties.bv||0)];if(N[x.id])v.push(N[x.id]);return JSON.stringify(v)});
fs.writeFileSync('etoiles.json','[\n'+a.join(',\n')+'\n]');
const nm={};C.forEach(c=>nm[c.id]=[c.properties.fr.replace('Eridan','Éridan').replace(/\s/g,' '),c.geometry.coordinates.map(r),+c.properties.rank]);
const k=L.filter(l=>nm[l.id]).map(l=>JSON.stringify([nm[l.id][0],nm[l.id][1],nm[l.id][2],l.geometry.coordinates.map(q=>q.map(p=>p.map(r)))]));
fs.writeFileSync('constellations.json','[\n'+k.join(',\n')+'\n]');
console.log(a.length,k.length,Object.values(nm).map(n=>n[0]).join(', '));
