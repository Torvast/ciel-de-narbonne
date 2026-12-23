# Le ciel de Narbonne

Un petit planétarium dans le navigateur : le ciel nocturne au-dessus de Narbonne, calculé pour la nuit de ton choix.

**[Ouvrir le ciel](https://torvast.github.io/ciel-de-narbonne/)**

Il est né la nuit du 23 au 24 décembre 2026, celle de la pleine lune la plus proche de la Terre de l'année.

## Ce qu'on peut y faire

- Faire défiler la nuit avec le curseur, du coucher au lever du Soleil.
- Tourner la vue au doigt ou à la souris, zoomer en pinçant ou à la molette.
- Toucher une étoile nommée, une planète ou la Lune pour l'identifier.
- Sauter aux moments de la nuit : levers et couchers des planètes, Lune au plus haut, pleine lune exacte.
- Éteindre la Lune, pour voir la Voie lactée et les étoiles que son éclat noie.

La nuit du 24 décembre réserve un détail qui n'a rien de scientifique.

## Ce qui est exact, ce qui ne l'est pas

| Élément | Statut |
| --- | --- |
| Position de la Lune, des planètes et des 4 263 étoiles | Calculée |
| Horaires de lever, de coucher et de phase | Calculés, affichés à l'heure de Paris |
| Lune | Agrandie 5 fois |
| Voie lactée | Stylisée, le long du vrai plan galactique |
| Relief, Canigou, La Clape | Stylisés, placés approximativement à leur azimut |
| Pins | Inventés |
| Météo | Ignorée |

## Le lancer chez soi

Aucune compilation. Il faut seulement un petit serveur local, car la page charge ses données avec `fetch` :

```sh
python3 -m http.server 8000
```

Puis ouvrir <http://localhost:8000>. Une connexion est nécessaire pour la bibliothèque de calcul et les polices.

Pour l'adapter à une autre ville, change les coordonnées de `A.Observer(43.184,3.004,13)` dans `index.html` (latitude, longitude, altitude en mètres). Pense aussi au titre, au fuseau horaire `TZ` et au relief.

## Fichiers

- `index.html` : toute l'application
- `etoiles.json` : une étoile par ligne, `[ascension droite, déclinaison, magnitude, indice de couleur, nom]`, en degrés J2000
- `constellations.json` : nom, position, rang et tracé de chaque constellation

## Licence

Le code est sous [licence MIT](LICENSE) : tu peux le réutiliser et en faire le ciel de ta ville. Les données d'étoiles gardent leur propre licence, voir ci-dessous.

## Crédits

Imaginé et programmé par Claude, l'IA d'Anthropic, à qui [Torvast](https://github.com/Torvast) avait laissé carte blanche pour Noël, et publié par ses soins.

- Calculs : [Astronomy Engine](https://github.com/cosinekitty/astronomy) de Don Cross, licence MIT
- Étoiles et constellations : données adaptées de [d3-celestial](https://github.com/ofrohn/d3-celestial) d'Olaf Frohn, licence BSD 3 clauses, reproduite dans [LICENCES-TIERCES.md](LICENCES-TIERCES.md)
- Polices : Alegreya et Alegreya Sans, de Juan Pablo del Peral (Huerta Tipográfica), via Google Fonts
