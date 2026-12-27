# Licences tierces

`etoiles.json` et `constellations.json` sont adaptés des données de d3-celestial
(https://github.com/ofrohn/d3-celestial) : étoiles triées par éclat, valeurs arrondies et noms traduits.

```text
Copyright (c) 2015, Olaf Frohn
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

`astronomy.browser.min.js` est la bibliothèque Astronomy Engine 2.1.19, non modifiée
(https://github.com/cosinekitty/astronomy).

```text
MIT License

Copyright (c) 2019-2023 Don Cross <cosinekitty@gmail.com>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

`outils/references.json` contient des valeurs numériques, pas de code : positions de [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) (NASA/JPL),
instants des [catalogues d'éclipses de la NASA](https://eclipse.gsfc.nasa.gov/) (« Eclipse Predictions by Fred Espenak and Jean Meeus (NASA's GSFC) »),
orbites publiques de [CelesTrak](https://celestrak.org/), cas de vérification de SGP4 publiés avec l'article AIAA 2006-6753 (D. Vallado et autres),
et résultats calculés avec Skyfield et sgp4 pour Python (licence MIT, B. Rhodes). Ces deux bibliothèques ne sont pas dans le dépôt.

`orbites.min.js` contient trois fonctions de satellite.js 7.2.0, assemblées et réduites avec esbuild
(https://github.com/shashwatak/satellite-js).

```text
MIT License

Copyright (C) 2013 Shashwat Kandadai, UCSC Jack Baskin School of Engineering

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

`index.html` : l'horizon de Narbonne est calculé d'après les altitudes RGE ALTI de l'IGN (https://geoservices.ign.fr/rgealti), relevées le 24 décembre 2026,
Licence Ouverte 2.0 (https://www.etalab.gouv.fr/licence-ouverte-open-licence/).

`lieux.js` : les coordonnées des villes ajoutées en décembre 2026 viennent de GeoNames (https://www.geonames.org/),
sous licence CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/), arrondies au millième de degré.

`satellites.csv`, `trains.csv` et `essaims.bin` (abrégé) viennent de CelesTrak (https://celestrak.org/), qui diffuse les orbites publiées par l'armée américaine.

`polices/` contient Alegreya et Alegreya Sans, sous SIL Open Font License 1.1, reproduite dans
[polices/OFL.txt](polices/OFL.txt). Seuls les caractères latins sont inclus.

## Photos

Les images du dossier `images/` ne sont pas sous la licence MIT du projet, sauf les quelques lignes marquées MIT, faites pour cette page. Elles ont été réduites et converties
en WebP, et celle de la nébuleuse de l'Aigle a été recadrée, comme plusieurs photos de stations, de fusées et de sondes. Les deux images du Soleil ont été développées à partir de mesures brutes. Rien d'autre n'a été modifié.

- **NASA** : images diffusées par la NASA, en général libres de droits aux États-Unis et utilisables à des fins
  d'information, avec mention de la source ([règles d'usage](https://www.nasa.gov/nasa-brand-center/images-and-media/)).
  Celles du JPL peuvent servir à tout usage sans autorisation, avec mention de la source ([règles du JPL](https://www.jpl.nasa.gov/jpl-image-use-policy/)).
- **Films des sondes et des aurores** (`film-*.mp4`, `film-*.webm` et leur image d'attente `.webp`) : extraits de films de la NASA et du JPL, raccourcis, recadrés, réduits.
  Le son est retiré : une musique ou une voix peut appartenir à quelqu'un d'autre. Le contenu du disque doré (musiques, photos) n'est pas repris non plus.
- **CC BY 4.0** : images diffusées par l'ESO sous
  [licence Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr)
  ([règles d'usage](https://www.eso.org/public/outreach/copyright/)), trois photos d'autres auteurs, nommés dans le tableau,
  et `aurore-uranus.webp`, de l'ESA/Hubble ([règles d'usage](https://esahubble.org/copyright/)).
- **CC BY-SA** : `spoutnik.webp` ([version 3.0](https://creativecommons.org/licenses/by-sa/3.0/deed.fr)) et `starship.webp`
  ([version 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr)). Les versions réduites publiées ici restent sous ces mêmes licences.
- **Constellations, photos et gravures** (`ciel-*.webp`, `hevelius-*.webp`) : diffusées par le NOIRLab sous
  [licence Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr)
  ([règles d'usage](https://noirlab.edu/public/copyright/)). Réduites et converties, rien d'autre.
- **Constellations, manuscrit** (`sufi-*.webp`) : [Open Access du Metropolitan Museum](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access),
  CC0. Pages recadrées et réduites ; celles de la Grande Ourse et du Navire ont été tournées d'un quart de tour.
  Le célèbre manuscrit d'Ulugh Beg (BnF, Arabe 5036) n'est pas utilisé : Gallica fait payer la réutilisation commerciale de ses images.
- **CC0 et domaine public** : images sans restriction d'auteur, créditées quand même.
- **ISRO** : images de l'agence spatiale indienne, reproductibles gratuitement avec mention de la source
  ([règles d'usage](https://www.isro.gov.in/Copyright_Policy.html)).

Aucune personne reconnaissable ne figure sur les photos de stations, de fusées et de sondes. Pluton et Charon viennent des cartes
globales faites avec les images de New Horizons et distribuées par l'USGS, qui classe la [carte de Pluton](https://www.usgs.gov/media/images/pluto-global-mosaic-new-horizons-july-2017) dans le domaine public et demande
seulement de citer les auteurs. L'université Johns Hopkins, qui mène la mission, réserve les images de son propre site à un usage
[non commercial](https://pluto.jhuapl.edu/Galleries/Usage-Policy.php) : aucune n'est utilisée, et Arrokoth n'est donc pas montré. La photo de la voiture de 2018 fait partie de celles que SpaceX a versées dans le domaine public (CC0). Ses photos de presse actuelles (licence non commerciale
depuis 2019), de l'ESA (licence propre) et de l'agence spatiale chinoise ne sont pas utilisées.

Ni la NASA, ni l'ESA, ni la CSA, ni l'ISRO, ni l'ESO, ni le NOIRLab, ni le Metropolitan Museum, ni la collaboration Event Horizon Telescope n'ont participé au projet,
et aucune ne le cautionne. Les animations sont dessinées par le programme et ne viennent d'aucun de ces organismes.

| Fichier | Crédit | Licence | Page d'origine |
| --- | --- | --- | --- |
| `ciel-*.webp` (89 photos) | E. Slawik/NOIRLab/NSF/AURA/M. Zamani | CC BY 4.0 | `https://noirlab.edu/public/images/` suivi du nom de la constellation (`arah`, `leoh` et `coronaAustralis` pour l'Autel, le Lion et la Couronne australe) |
| `hevelius-*.webp` (73 gravures) | E. Slawik/NOIRLab/NSF/AURA/M. Zamani/J. Hevelius/NASA Universe of Learning/USNO/STScI | CC BY 4.0 | la même adresse, terminée par `-hevelius` |
| `sufi-*.webp` (41 pages) | The Metropolitan Museum of Art, New York, Rogers Fund, 1913, 13.160.10 | CC0 | <https://www.metmuseum.org/art/collection/search/446297> |
| `m42.webp` | NASA/JPL-Caltech/STScI | NASA | <https://images.nasa.gov/details/PIA01322> |
| `m16.webp` | J. Hester and P. Scowen (Arizona State Univ.), NASA | NASA | <https://images.nasa.gov/details/9514774> |
| `ngc3372.webp` | NASA, ESA, CSA, STScI | NASA | <https://images.nasa.gov/details/carina_nebula> |
| `m45.webp` | NASA/JPL-Caltech | NASA | <https://images.nasa.gov/details/PIA09262> |
| `m57.webp` | NASA, ESA, C.R. O'Dell (Vanderbilt University), G.J. Ferland (University of Kentucky), W.J. Henney and M. Peimbert (National Autonomous University of Mexico). Large Binocular Telescope data: David Thompson (University of Arizona) | NASA | <https://images.nasa.gov/details/GSFC_20171208_Archive_e001464> |
| `m27.webp` | NASA/JPL-Caltech/Harvard-Smithsonian CfA | NASA | <https://images.nasa.gov/details/PIA14417> |
| `ngc7293.webp` | NASA/STScI | NASA | <https://images.nasa.gov/details/PIA18164> |
| `m1.webp` | NASA/ESA/JPL/Arizona State Univ. | NASA | <https://images.nasa.gov/details/PIA03606> |
| `sn1572.webp` | NASA (Chandra X-ray Observatory) | NASA | <https://images.nasa.gov/details/0301839> |
| `sn1604.webp` | NASA/ESA/Johns Hopkins University | NASA | <https://images.nasa.gov/details/PIA06907> |
| `sn1987a.webp` | NASA, ESA, K. France (University of Colorado, Boulder), and P. Challis and R. Kirshner (Harvard-Smithsonian Center for Astrophysics) | NASA | <https://images.nasa.gov/details/GSFC_20171208_Archive_e001986> |
| `sn1987a-anneau.webp` | NASA, ESA, and P. Challis (Harvard-Smithsonian Center for Astrophysics) | NASA | <https://images.nasa.gov/details/GSFC_20171208_Archive_e001896> |
| `gkper.webp` | NASA / Chandra X-ray Observatory Center | NASA | <https://images.nasa.gov/details/firework-nova_19362366701_o> |
| `proxima.webp` | ESO/M. Kornmesser | CC BY 4.0 | <https://www.eso.org/public/images/eso1629a/> |
| `barnard.webp` | ESO/M. Kornmesser | CC BY 4.0 | <https://www.eso.org/public/images/eso2414a/> |
| `naine-rouge.webp` | NASA's Goddard Space Flight Center/S. Wiessinger | NASA | <https://images.nasa.gov/details/GSFC_20171208_Archive_e000968> |
| `sgra-eht.webp` | EHT Collaboration | CC BY 4.0 | <https://www.eso.org/public/images/eso2208-eht-mwa/> |
| `sgra-centre.webp` | NASA, ESA, and G. Brammer | NASA | <https://images.nasa.gov/details/GSFC_20171208_Archive_e001362> |
| `cygx1.webp` | NASA | NASA | <https://images.nasa.gov/details/8003548> |
| `m87-eht.webp` | EHT Collaboration | CC BY 4.0 | <https://www.eso.org/public/images/eso1907a/> |
| `m87.webp` | NASA/JPL-Caltech/IPAC/Event Horizon Telescope Collaboration | NASA | <https://images.nasa.gov/details/PIA23122> |
| `betelgeuse.webp` | ESO/M. Montargès et al. | CC BY 4.0 | <https://www.eso.org/public/images/eso2109a/> |
| `antares.webp` | ESO/K. Ohnaka | CC BY 4.0 | <https://www.eso.org/public/images/eso1726a/> |
| `lune.webp` | NASA/GSFC/Arizona State University | NASA | <https://images.nasa.gov/details/PIA14011> |
| `mercure.webp` | NASA/Johns Hopkins University Applied Physics Laboratory/Carnegie Institution of Washington | NASA | <https://images.nasa.gov/details/GSFC_20171208_Archive_e001544> |
| `venus.webp` | NASA/JPL-Caltech | NASA | <https://images.nasa.gov/details/PIA23791> |
| `mars.webp` | NASA/JPL/USGS | NASA | <https://images.nasa.gov/details/PIA00407> |
| `jupiter.webp` | NASA/JPL/Space Science Institute | NASA | <https://images.nasa.gov/details/PIA04866> |
| `saturne.webp` | NASA/JPL/Space Science Institute | NASA | <https://images.nasa.gov/details/PIA11141> |
| `uranus.webp` | NASA/JPL-Caltech | NASA | <https://images.nasa.gov/details/PIA18182> |
| `neptune.webp` | NASA/JPL | NASA | <https://images.nasa.gov/details/PIA01492> |
| `alpha-centauri.webp` | ESA/NASA | NASA | <https://images.nasa.gov/details/GSFC_20171208_Archive_e000214> |
| `fomalhaut.webp` | ESA/Herschel/PACS/Bram Acke, KU Leuven, Belgium | NASA | <https://images.nasa.gov/details/PIA15425> |
| `soleil.webp` | NASA/SDO et l'équipe scientifique AIA, 7 juin 2011, 17,1 nm. Fichier brut du [projet SunPy](https://github.com/sunpy/data), mis en couleurs ici | NASA | <https://sdo.gsfc.nasa.gov/> |
| `transit-venus.webp` | NASA/SDO et l'équipe scientifique AIA, 6 juin 2012, 160 nm. Fichier brut du [projet SunPy](https://github.com/sunpy/data), mis en couleurs et recadré ici | NASA | <https://sdo.gsfc.nasa.gov/> |
| `iss.webp` | NASA | NASA | <https://images.nasa.gov/details/iss066e081311> |
| `tiangong.webp` | Xiang Wang et al., Space: Science & Technology (2023), China Manned Space Engineering Office | CC BY 4.0 | <https://doi.org/10.34133/space.0035> |
| `hubble.webp` | NASA | NASA | <https://images.nasa.gov/details/s125e012033> |
| `mir.webp` | NASA | NASA | <https://images.nasa.gov/details/sts081-736-034> |
| `skylab.webp` | NASA | NASA | <https://images.nasa.gov/details/sl4-143-4706> |
| `soyouz-1975.webp` | NASA | NASA | <https://images.nasa.gov/details/ast-01-053> |
| `navette.webp` | NASA | NASA | <https://images.nasa.gov/details/KSC-08pd0221> |
| `spoutnik.webp` | Andrey Butko | CC BY-SA 3.0 | <https://commons.wikimedia.org/wiki/File:Первый_в_мире_искусственный_спутник_Земли.jpg> |
| `falcon-retour.webp` | NASA/John Kraus | NASA | <https://images.nasa.gov/details/NHQ20261001_admin_0012> |
| `falcon-9.webp` | NASA/Joel Kowsky | NASA | <https://images.nasa.gov/details/NHQ202112090012> |
| `falcon-heavy.webp` | NASA/Aubrey Gemignani | NASA | <https://images.nasa.gov/details/NHQ202310130021> |
| `starship.webp` | Shujianyang | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:Starship_lifted_off_from_Starbase_during_flight_test_11.jpg> |
| `soyouz.webp` | NASA/Bill Ingalls | NASA | <https://images.nasa.gov/details/NHQ202409110009> |
| `ariane-5.webp` | NASA/Bill Ingalls | NASA | <https://images.nasa.gov/details/NHQ202112250014> |
| `new-glenn.webp` | U.S. Space Force/Gwendolyn Kurzen | Domaine public | <https://commons.wikimedia.org/wiki/File:New_Glenn_-_BlueBird_7_Launch_(9628276).jpg> |
| `atlas-v.webp` | NASA/Kim Shiflett | NASA | <https://images.nasa.gov/details/KSC-20170816-PH_KLS01_0214> |
| `electron.webp` | Blervis | CC0 | <https://commons.wikimedia.org/wiki/File:RocketLab_Electron_California_Science_Center.jpg> |
| `pslv.webp` | ISRO | ISRO | <https://commons.wikimedia.org/wiki/File:PSLV-C50,_CMS-01-_Midflight_vapor_cone_005.jpg> |
| `lvm3.webp` | ISRO | ISRO | <https://commons.wikimedia.org/wiki/File:GSLV_Mk_III_M1,_Chandrayaan-2_Lifting_off_03.jpg> |
| `starlink-train.webp` | Dktue | CC0 | <https://commons.wikimedia.org/wiki/File:Starlink_über_dem_Rathaus_in_Tübingen.jpg> |
| `starlink-pile.webp` | SpaceX | CC0 | <https://commons.wikimedia.org/wiki/File:Starlink_Mission_(47926144123).jpg> |
| `bluewalker.webp` | A. Block/IAU CPS | CC BY 4.0 | <https://commons.wikimedia.org/wiki/File:BlueWalker_3_near_Vega_on_20_November_2022_(ann22033d).jpg> |
| `oao-2.webp` | NASA | NASA | <https://commons.wikimedia.org/wiki/File:Orbiting_Astronomical_Observatory_2.jpg> |
| `terra-neige.webp` | NASA/Jeff Schmaltz, MODIS Rapid Response Team | NASA | <https://earthobservatory.nasa.gov/images/42237/snow-across-great-britain> |
| `encke.webp` | NASA/JPL-Caltech/M. Kelley (Univ. of Minnesota) | NASA | <https://images.nasa.gov/details/PIA07222> |
| `voyager-disque.webp` | NASA/JPL-Caltech | NASA | <https://images.nasa.gov/details/PIA14113> |
| `voyager-io.webp` | NASA/JPL | NASA | <https://images.nasa.gov/details/PIA01971> |
| `voyager-point-bleu.webp` | NASA/JPL-Caltech | NASA | <https://images.nasa.gov/details/PIA23645> |
| `film-voyager-depart.mp4`, `.webm` et `.webp` | NASA/JPL-Caltech | NASA | <https://commons.wikimedia.org/wiki/File:JPL-19770905-VOYAGEf-0001-AVC2002151_Voyager_1_Launches.webm> |
| `film-voyager-disque.mp4`, `.webm` et `.webp` | NASA/JPL-Caltech | NASA | <https://commons.wikimedia.org/wiki/File:JPL-19770905-VOYAGEf-0001-AVC2002151_Voyager_1_Launches.webm> |
| `film-voyager-jupiter.mp4`, `.webm` et `.webp` | NASA/JPL-Caltech | NASA | <https://commons.wikimedia.org/wiki/File:JPL-19790305-VOYAGEf-0001-AVC2002151_Voyager_1_Flies_by_Jupiter.webm> |
| `voyager-triton.webp` | NASA/JPL/USGS | NASA | <https://images.nasa.gov/details/PIA00317> |
| `film-voyager-miranda.mp4`, `.webm` et `.webp` | NASA/JPL-Caltech | NASA | <https://commons.wikimedia.org/wiki/File:JPL-19860124-VOYAGEf-0001-AVC2002151_First_Spacecraft_at_Uranus.webm> |
| `film-voyager-neptune.mp4`, `.webm` et `.webp` | NASA/JPL-Caltech | NASA | <https://commons.wikimedia.org/wiki/File:JPL-19890825-VOYAGEf-0001-AVC2002151_First_Spacecraft_at_Neptune.webm> |
| `pioneer-jupiter.webp` | NASA Ames | NASA | <https://images.nasa.gov/details/ARC-1973-AC73-9341> |
| `pioneer-plaque.webp` | NASA Ames | NASA | <https://images.nasa.gov/details/ARC-1972-AC72-1338> |
| `pioneer-prete.webp` | NASA Ames | NASA | <https://images.nasa.gov/details/ARC-1972-AC72-2135> |
| `pioneer11-coiffe.webp` | NASA/KSC | NASA | <https://images.nasa.gov/details/KSC-73P-0116> |
| `pioneer11-depart.webp` | NASA/MSFC | NASA | <https://images.nasa.gov/details/9139575> |
| `jupiter-pioneer11.webp` | NASA Ames | NASA | <https://science.nasa.gov/resource/pioneer-11s-jupiter/> |
| `saturne-pioneer11.webp` | NASA Ames | NASA | <https://science.nasa.gov/resource/pioneer-11-at-saturn/> |
| `pluton-newhorizons.webp` | NASA/Johns Hopkins APL/SwRI/LPI, carte de l’USGS, posée ici sur un globe | Domaine public (USGS) | <https://astrogeology.usgs.gov/search/map/pluto_new_horizons_lorri_mvic_global_mosaic_300m> |
| `pluton-montagnes.webp` | NASA/Johns Hopkins APL/SwRI/LPI, carte de l’USGS, recadrée ici | Domaine public (USGS) | <https://astrogeology.usgs.gov/search/map/pluto_new_horizons_lorri_mvic_global_mosaic_300m> |
| `charon-newhorizons.webp` | NASA/Johns Hopkins APL/SwRI/LPI, carte de l’USGS, posée ici sur un globe | Domaine public (USGS) | <https://astrogeology.usgs.gov/search/map/charon_new_horizons_lorri_mvic_global_mosaic_300m> |
| `newhorizons-depart.webp` | NASA/KSC | NASA | <https://images.nasa.gov/details/KSC-06pd0100> |
| `film-newhorizons-depart.mp4`, `.webm` et `.webp` | NASA/KSC | NASA | <https://images.nasa.gov/details/ksc_011906_nh_launch> |
| `voiture-terre.webp` | SpaceX | CC0 | <https://commons.wikimedia.org/wiki/File:Elon_Musk%27s_Tesla_Roadster_(40143096241).jpg> |
| `aurore-europe.webp` | NASA/Chris Williams | NASA | <https://images.nasa.gov/details/iss074e0150285> |
| `aurore-floride.webp` | NASA/Ben Smegelsky | NASA | <https://images.nasa.gov/details/KSC-20251111-PH-JBS01_0013> |
| `aurore-manicouagan.webp` | NASA/Don Pettit | NASA | <https://images.nasa.gov/details/iss006e18372> |
| `aurore-corbeau.webp` | NASA/Ed Lu | NASA | <https://images.nasa.gov/details/iss007e06077> |
| `aurore-couleurs.webp` | NASA | NASA | <https://images.nasa.gov/details/iss072e451060> |
| `aurore-idaho.webp` | NASA/Bill Dunford | NASA | <https://science.nasa.gov/svs/what-happened-during-the-biggest-geomagnetic-storm-in-over-20-years/> |
| `aurore-utah.webp` | NASA/Bill Dunford | NASA | <https://science.nasa.gov/svs/what-happened-during-the-biggest-geomagnetic-storm-in-over-20-years/> |
| `aurore-jupiter.webp` | NASA, ESA | NASA | <https://science.nasa.gov/missions/hubble/hubble-captures-vivid-auroras-in-jupiters-atmosphere/> |
| `aurore-saturne.webp` | NASA/JPL-Caltech/SSI | NASA | <https://images.nasa.gov/details/PIA17668> |
| `aurore-mars.webp` | NASA/University of Colorado/LASP | NASA | <https://science.nasa.gov/photojournal/maven-detects-auroras-during-solar-storm-in-2024/> |
| `film-aurore-mars.mp4`, `.webm` et `.webp` | NASA/University of Colorado/LASP | NASA | <https://science.nasa.gov/photojournal/maven-detects-auroras-during-solar-storm-in-2024/> |
| `aurore-perseverance.webp` | NASA/JPL-Caltech/ASU/MSSS/SSI | NASA | <https://science.nasa.gov/solar-system/planets/mars/nasa-observes-first-visible-light-auroras-at-mars/> |
| `film-aurore-jupiter.mp4`, `.webm` et `.webp` | NASA/JPL-Caltech/SwRI | NASA | <https://science.nasa.gov/photojournal/jupiters-southern-lights/> |
| `film-aurore-saturne.mp4`, `.webm` et `.webp` | NASA/JPL-Caltech/Space Science Institute | NASA | <https://science.nasa.gov/photojournal/southern-auroras-over-saturn/> |
| `aurore-uranus.webp` | ESA/Hubble & NASA, L. Lamy / Observatoire de Paris | CC BY 4.0 | <https://images.nasa.gov/details/GSFC_20171208_Archive_e000100> |
| `aurore-neptune.webp` | NASA, ESA, CSA, STScI, Heidi Hammel (AURA), Henrik Melin (Northumbria University), Leigh Fletcher (University of Leicester), Stefanie Milam (NASA-GSFC) | NASA | <https://science.nasa.gov/missions/webb/nasas-webb-captures-neptunes-auroras-for-first-time/> |
| `aurore-church.webp` | Frederic Edwin Church, 1865, Smithsonian American Art Museum, don d’Eleanor Blodgett | CC0 | <https://americanart.si.edu/artwork/aurora-borealis-4806> |
| `film-aurore-lac.mp4`, `.webm` et `.webp` | NASA/Bill Dunford | NASA | <https://science.nasa.gov/svs/what-happened-during-the-biggest-geomagnetic-storm-in-over-20-years/> |
| `film-aurore-rideaux.mp4`, `.webm` et `.webp` | NASA/Bill Dunford | NASA | <https://science.nasa.gov/svs/what-happened-during-the-biggest-geomagnetic-storm-in-over-20-years/> |
| `lever-de-terre.webp` | NASA/Bill Anders | NASA | <https://images.nasa.gov/details/as08-14-2383> |
| `carte-lune.webp` | NASA/GSFC Scientific Visualization Studio, sonde LRO | NASA | <https://svs.gsfc.nasa.gov/4720> |
| `carte-mercure.webp` | NASA/Johns Hopkins University Applied Physics Laboratory/Carnegie Institution of Washington | NASA | <https://images.nasa.gov/details/PIA16298> |
| `carte-venus.webp` | Caltech/JPL/USGS, sonde Magellan | NASA | <https://maps.jpl.nasa.gov/tmaps/venus.html> |
| `carte-mars.webp` | Caltech/JPL/USGS, sondes Viking | NASA | <https://maps.jpl.nasa.gov/tmaps/mars.html> |
| `carte-jupiter.webp` | NASA/JPL/Space Science Institute | NASA | <https://images.nasa.gov/details/PIA07782> |
| `carte-saturne.webp` | Profils tirés de deux photos NASA/JPL/Space Science Institute | NASA | <https://images.nasa.gov/details/PIA06175> |
| `carte-io.webp` | JPL/Caltech, sondes Voyager et Galileo | NASA | <https://maps.jpl.nasa.gov/tmaps/jupiter.html> |
| `carte-europe.webp` | Caltech/JPL/USGS, sondes Voyager, teinte ajoutée | NASA | <https://maps.jpl.nasa.gov/tmaps/jupiter.html> |
| `carte-ganymede.webp` | Caltech/JPL/USGS, sondes Voyager, teinte ajoutée | NASA | <https://maps.jpl.nasa.gov/tmaps/jupiter.html> |
| `carte-callisto.webp` | Caltech/JPL/USGS, sondes Voyager, teinte ajoutée | NASA | <https://maps.jpl.nasa.gov/tmaps/jupiter.html> |
| `carte-pluton.webp` | NASA/Johns Hopkins APL/SwRI/LPI, carte de l’USGS, réduite ici, zone jamais vue remplie d’un gris uni | Domaine public (USGS) | <https://astrogeology.usgs.gov/search/map/pluto_new_horizons_lorri_mvic_global_mosaic_300m> |
| `carte-charon.webp` | NASA/Johns Hopkins APL/SwRI/LPI, carte de l’USGS, réduite ici, zone jamais vue remplie d’un gris uni | Domaine public (USGS) | <https://astrogeology.usgs.gov/search/map/charon_new_horizons_lorri_mvic_global_mosaic_300m> |
| `iss.bin` | NASA, modèle « International Space Station (ISS) (B) », allégé et recoloré ici | NASA | <https://github.com/nasa/NASA-3D-Resources> |
| `hubble.bin` | NASA, modèle « Hubble Space Telescope (A) », couleurs simplifiées ici | NASA | <https://github.com/nasa/NASA-3D-Resources> |
| `navette.bin` | NASA, modèle « Space Shuttle (D) », couleurs simplifiées ici | NASA | <https://github.com/nasa/NASA-3D-Resources> |
| `mir.bin` | NASA, modèle « Mir », couleurs simplifiées ici | NASA | <https://github.com/nasa/NASA-3D-Resources> |
| `skylab.bin` | NASA, modèle « Skylab », couleurs simplifiées ici | NASA | <https://github.com/nasa/NASA-3D-Resources> |
| `apollosoyouz.bin` | NASA, modèle « Apollo Soyuz », couleurs simplifiées ici | NASA | <https://github.com/nasa/NASA-3D-Resources> |
| `voyager.bin` | NASA, modèle « Voyager Probe (A) », allégé et recoloré ici | NASA | <https://github.com/nasa/NASA-3D-Resources> |
| `pioneer.bin` | NASA, modèle « Pioneer 10 », couleurs simplifiées ici | NASA | <https://github.com/nasa/NASA-3D-Resources> |
| `tiangong.bin` | Maquette simplifiée construite pour cette page (station Tiangong) | MIT | `outils/generer-modeles.py` |
| `spoutnik.bin` | Maquette simplifiée construite pour cette page (Spoutnik 1) | MIT | `outils/generer-modeles-histoire.py` |
| `saliout.bin` | Maquette simplifiée construite pour cette page (Saliout 1) | MIT | `outils/generer-modeles-histoire.py` |
| `falcon.bin` | Maquette simplifiée construite pour cette page (étage de Falcon 9) | MIT | `outils/generer-modeles-histoire.py` |
| `newhorizons.bin` | Maquette simplifiée construite pour cette page (New Horizons) | MIT | `outils/generer-modeles-histoire.py` |
| `voiture.bin` | Maquette simplifiée construite pour cette page (voiture de 2018, sans marque) | MIT | `outils/generer-modeles-histoire.py` |
| `partage.webp` | Captures de la page elle-même, Lune : NASA, sonde LRO | MIT, et NASA pour la Lune | la page |

## Données

- `lancements.json` : calendrier spatial tiré de [Launch Library 2](https://thespacedevs.com/llapi), de The Space Devs. Leurs [conditions d'usage](https://github.com/TheSpaceDevs/Tutorials/blob/main/faqs/faq_TSD.md#terms-of-use), lues le 27 décembre 2026, laissent les données libres sous toute forme et demandent de ne pas les redistribuer sans rien y ajouter. Les citer n'est pas obligatoire, mais apprécié : la page le fait sous le calendrier et dans les fiches des stations. Seuls les faits sont gardés (dates, noms, lieux).
- `communes.txt` : les communes de France. Noms et classement d'après les [naissances par commune](https://www.insee.fr/fr/statistiques/1893255) de l'Insee ; centres d'après l'[API Découpage administratif](https://www.data.gouv.fr/dataservices/api-decoupage-administratif-api-geo) (Etalab, IGN), arrondis au dixième de degré, le tout sous [Licence Ouverte 2.0](https://www.data.gouv.fr/pages/legal/licences/etalab-2.0). Le fichier vient des robots du [puits de Mímir](https://github.com/Torvast/puits-de-mimir), du même auteur ; aucun code n'en est repris. Les centres des 88 communes des collectivités d'outre-mer, qui y viennent d'OpenStreetMap (ODbL), sont remplacés ici par ceux de [Wikidata](https://www.wikidata.org/), sous [CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.fr) : rien dans ce dépôt n'est sous ODbL. Ni l'Insee, ni l'IGN n'ont relu ce projet.
- `endroits.txt` et `outils/endroits-ailleurs.txt` : les endroits de « Où observer », choisis par `outils/choisir-endroits.py`. Seuls des noms, des positions et des valeurs calculées sont gardés.
  - Points de vue, plages, routes et parkings de France : [BD TOPO de l'IGN](https://geoservices.ign.fr/bdtopo), lue le 25 décembre 2026, sous [Licence Ouverte 2.0](https://www.data.gouv.fr/pages/legal/licences/etalab-2.0).
  - Cols, plages, caps et châteaux : [Wikidata](https://www.wikidata.org/), sous [CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.fr), et [GeoNames](https://www.geonames.org/), sous [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), positions arrondies.
  - Lumières de nuit : Black Marble 2016, NASA Earth Observatory, images de Joshua Stevens d'après les données Suomi NPP VIIRS de Miguel Román (NASA GSFC). La page n'en montre pas l'image, seulement une valeur calculée.
  - Relief : Copernicus DEM GLO-90. Produced using Copernicus WorldDEM-90 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Les organismes chargés du programme Copernicus ne répondent pas de l'usage qui en est fait ici.
  - Aucune donnée d'OpenStreetMap n'est reprise : la page donne seulement un lien vers ce site.
- `nuages.json` et `nuages-france.json` : nébulosité calculée pour chaque lieu d'après le [Global Forecast System de la NOAA](https://registry.opendata.aws/noaa-gfs-bdp-pds/), données ouvertes à tous et utilisables librement. Ce sont des valeurs dérivées (interpolées et arrondies), pas les données d'origine. La NOAA n'est ni partenaire ni garante de ce projet.
- `aurores.json` : indice Kp prévu par le [centre de météo de l'espace de la NOAA](https://www.swpc.noaa.gov/), domaine public. La NOAA n'est ni partenaire ni garante de ce projet.
- `aurores.js` : latitudes magnétiques calculées par `outils/latitudes-magnetiques.py` d'après le modèle international [IGRF](https://www.ncei.noaa.gov/products/international-geomagnetic-reference-field), avec [ppigrf](https://github.com/IAGA-VMOD/ppigrf) (MIT), qui n'est pas inclus ici.
- `cometes.js` : éléments orbitaux de [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) (NASA) et formule d'éclat publiée par la British Astronomical Association. Seuls des faits et des nombres sont repris.
- `voyageurs.js` : positions et vitesses de [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) (NASA). Seuls des faits et des nombres sont repris. Les maquettes de New Horizons (`newhorizons.bin`) et de la voiture de 2018 (`voiture.bin`) ont été construites pour cette page et suivent sa licence MIT ; aucune marque n'y figure.
- `terres.json` : côtes de [Natural Earth](https://www.naturalearthdata.com/), domaine public, d'après le paquet [world-atlas](https://github.com/topojson/world-atlas) (ISC), arrondies au demi-degré.
