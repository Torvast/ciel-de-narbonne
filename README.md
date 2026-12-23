# Le ciel de Narbonne

*[Read this in English](README.en.md)*

[![Licence MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)

Un petit planétarium dans le navigateur : le ciel nocturne au-dessus de Narbonne, ou d'ailleurs, calculé pour la nuit de ton choix.

**[Ouvrir le ciel](https://torvast.github.io/ciel-de-narbonne/)**

[![La pleine Lune au-dessus des pins, parmi les constellations d'hiver](apercu.png)](https://torvast.github.io/ciel-de-narbonne/)

Il est né la nuit du 23 au 24 décembre 2026, celle de la pleine lune la plus proche de la Terre de l'année.

## Ce qu'on peut y faire

- Faire défiler la nuit avec le curseur, du coucher au lever du Soleil.
- Passer « Dans le puits » : [Le puits de Mímir](https://github.com/Torvast/puits-de-mimir) montre le même ciel, au même instant, reflété dans l'eau.
- Tourner la vue au doigt ou à la souris, zoomer en pinçant ou à la molette.
- Toucher une étoile nommée, une planète ou la Lune pour l'identifier.
- Sauter aux moments de la nuit : levers et couchers des planètes, Lune au plus haut, pleine lune exacte.
- Éteindre la Lune, pour voir la Voie lactée et les étoiles que son éclat noie.

Et dans le panneau « Plus » :

- Changer de ciel : 31 lieux, de Tromsø à Ushuaïa, ou ta position. Narbonne, Perpignan, Nice, Grenoble et La Réunion ont leur propre paysage.
- Trouver un astre ou une constellation déjà levés.
- Repérer les nuits à ne pas manquer : pleine et nouvelle lune, éclipses de Lune, étoiles filantes, planètes côte à côte.
- Passer en mode rouge, qui ménage la vision nocturne quand on observe dehors.
- Copier un lien vers un instant précis, par exemple [l'éclipse totale du 31 décembre 2028](https://torvast.github.io/ciel-de-narbonne/#narbonne-2028-12-31-1752).

La page existe en français et en anglais. Elle suit la langue du navigateur, et le panneau « Plus » permet d'en changer.

Au clavier, les flèches tournent la vue ; `+` et `-` zooment.

Après une première visite, la page fonctionne aussi sans réseau. On peut l'installer depuis le menu du navigateur (« Ajouter à l'écran d'accueil »).

La nuit du 24 décembre réserve un détail qui n'a rien de scientifique.

## Vie privée

Aucun compte, aucun traceur. La position, si tu la donnes, est arrondie au dixième de degré et reste dans ton navigateur : elle n'est ni envoyée, ni enregistrée, ni incluse dans les liens copiés. « Dans le puits » n'emporte que la ville la plus proche de la liste. La page ne charge rien depuis un autre site.

## Ce qui est exact, ce qui ne l'est pas

| Élément | Statut |
| --- | --- |
| Position de la Lune, des planètes et des 5 044 étoiles | Calculée |
| Horaires de lever, de coucher et de phase | Calculés, affichés à l'heure du lieu choisi |
| Éclipses de Lune | Calculées, couleur de l'ombre stylisée |
| Nuits d'étoiles filantes | Calculées d'après la longitude du Soleil, valeurs du [calendrier 2027 de l'IMO](https://imo.net/files/meteor-shower/cal2027.pdf) |
| Lune | Agrandie 5 fois, taches dessinées à la main |
| Voie lactée | Stylisée, le long du vrai plan galactique |
| Relief de Grenoble, de Perpignan et de La Réunion | Stylisé, mais les sommets nommés sont dans leur vraie direction et à leur vraie hauteur. La page signale un astre qu'il cache |
| Relief de Narbonne | Stylisé, dans la bonne direction, mais hauteur très exagérée : le Canigou n'y dépasse en vrai que de 1,5° |
| Relief de Nice | Stylisé : collines au nord, mer au sud |
| Relief ailleurs | Collines inventées |
| Heures de lever et de coucher | Pour un horizon dégagé : en montagne, l'astre apparaît plus tard |
| Pins, sapins et palmiers | Inventés |
| Météo | Ignorée |

Les positions ont été recoupées avec [PyEphem](https://rhodesmill.org/pyephem/) sur 45 cas (3 lieux, 3 dates, 5 astres) : l'écart maximal est de 0,004°.

## Le lancer chez soi

Aucune compilation. Il faut seulement un petit serveur local, car la page charge ses données avec `fetch` :

```sh
python3 -m http.server 8000
```

Puis ouvrir <http://localhost:8000>.

Pour ajouter une ville, complète la liste `PL` dans `index.html` : identifiant, nom, titre, latitude, longitude, fuseau horaire, groupe du menu et nom anglais s'il diffère. Pour lui donner un paysage, ajoute une entrée dans `LAND`.

## Fichiers

- `index.html` : toute l'application
- `textes.js` : tous les textes, en français et en anglais, avec les mêmes clés
- `etoiles.json` : une étoile par ligne, `[ascension droite, déclinaison, magnitude, indice de couleur, nom]`, en degrés J2000
- `constellations.json` : nom, position, rang et tracé de chaque constellation
- `astronomy.browser.min.js` : la bibliothèque de calcul, version 2.1.19
- `polices/` : Alegreya et Alegreya Sans
- `hors-ligne.js` et `manifest.webmanifest` : fonctionnement sans réseau et installation
- `outils/generer-donnees.cjs` : régénère les deux fichiers de données

## Son jumeau

[Le puits de Mímir](https://torvast.github.io/puits-de-mimir/) ([code](https://github.com/Torvast/puits-de-mimir)) montre le même ciel, mais reflété dans l'eau d'un puits, où chaque étoile donne l'année où sa lumière est partie. Les deux pages se renvoient l'une à l'autre en gardant le lieu, la nuit et la minute.

Elles partagent pour cela le même format de lien, `#ville-AAAA-MM-JJ-HHMM`, à garder identique des deux côtés, comme la liste des lieux. Un lieu que le puits ne connaît pas encore y ouvre la ville la plus proche. Le choix de la langue est partagé. La date est celle du soir : une heure d'avant midi désigne le lendemain matin. Le puits couvre les années 1800 à 2050, le ciel 1800 à 2100.

## Licence

Le projet est sous [licence MIT](LICENSE) : tu peux le réutiliser et en faire le ciel de ta ville. Les données d'étoiles gardent leur propre licence, voir ci-dessous.

## Crédits

Imaginé et programmé par Claude, l'IA d'Anthropic, à qui [Torvast](https://github.com/Torvast) avait laissé carte blanche pour Noël, et publié par ses soins.

- Calculs : [Astronomy Engine](https://github.com/cosinekitty/astronomy) de Don Cross, licence MIT, reproduite dans [LICENCES-TIERCES.md](LICENCES-TIERCES.md)
- Étoiles et constellations : données adaptées de [d3-celestial](https://github.com/ofrohn/d3-celestial) d'Olaf Frohn, licence BSD 3 clauses, reproduite dans [LICENCES-TIERCES.md](LICENCES-TIERCES.md)
- Polices : Alegreya et Alegreya Sans, de Juan Pablo del Peral (Huerta Tipográfica), licence OFL 1.1, reproduite dans [polices/](polices/)
