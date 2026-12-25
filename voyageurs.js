/* Les sondes parties pour toujours et la voiture de 2018 : où elles sont dans le ciel, et à quelle distance.
   Départ du calcul : positions et vitesses du 1er janvier 2027, JPL Horizons (NASA), autour du Soleil, équateur J2000, en unités astronomiques et par jour.
   La suite est calculée ici. Écart avec Horizons de 2020 à 2050 : voir outils/verifier-voyageurs.cjs.
   SPDX-License-Identifier: MIT */
{
const JD0 = 2461406.5, GS = 2.959122082855911e-4, GT = GS * 1.0013418, JOUR = 173.1446326742403; // GS : le Soleil seul ; GT : avec ses planètes ; JOUR : distance que la lumière franchit en un jour
const O = {
  'Voyager 1': { p: [-32.27297982113355, -165.7835044766208, 36.59225013336464], v: [-.001194816646505571, -.009471116112201909, .002082342474389048], fin: '2060-12-31', parle: 1 },
  'Voyager 2': { p: [40.11361941555709, -61.2958791785603, -125.0015583469204], v: [.002427779606147776, -.002349667530354184, -.008141672615278581], fin: '2060-12-31', parle: 1 },
  'Pioneer 10': { p: [24.13626626053215, 125.7717241898962, 62.62092834829912], v: [.0007088577000962004, .006096690555660826, .003022759463620102], fin: '2060-12-31' },
  'Pioneer 11': { p: [29.3015308932581, -113.4005410927589, -18.25622874200957], v: [.00233181661655581, -.005907191380353588, -.001031063531545037], fin: '2060-12-31' },
  'New Horizons': { p: [21.12912305683463, -58.66711572324139, -22.91032527061245], v: [.00306398114542112, -.006726155327156026, -.002606985031863515], fin: '2060-12-31', parle: 1 },
  // la voiture tourne autour du Soleil ; Mars la dévie en avril 2035, on s'arrête avant
  Roadster: { p: [.8215001148315539, .820224134736528, .3805839886910868], v: [-.0142530177003677, .007018296961536846, .002957210156452778], fin: '2034-12-31', pres: 1 }
};
const plus = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), pt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], long = a => Math.hypot(...a);
const bary = (A, corps, jd) => { const s = A.BaryState(corps, A.MakeTime(jd - 2451545)); return [[s.x, s.y, s.z], [s.vx, s.vy, s.vz]] };
const tt = (A, d) => 2451545 + A.MakeTime(d).tt;
// mouvement autour d'un seul astre central, de proche en proche ; pas court pour l'orbite, long pour les sondes lointaines
const avance = (p, v, dt, GM) => {
  const n = Math.ceil(Math.abs(dt) / Math.min(400, 3 * long(p) ** 1.5)) || 1, h = dt / n, a = p => p.map(x => -GM * x / long(p) ** 3);
  for (let i = 0; i < n; i++) { const a1 = a(p), v2 = plus(v, a1, h / 2), a2 = a(plus(p, v, h / 2)), v3 = plus(v, a2, h / 2), a3 = a(plus(p, v2, h / 2)), v4 = plus(v, a3, h), a4 = a(plus(p, v3, h));
    p = p.map((x, k) => x + h / 6 * (v[k] + 2 * v2[k] + 2 * v3[k] + v4[k])); v = v.map((x, k) => x + h / 6 * (a1[k] + 2 * a2[k] + 2 * a3[k] + a4[k])) }
  return [p, v];
};
window.voyageurs = {
  LISTE: Object.keys(O), est: id => id in O, parle: id => !!O[id].parle, visible: (id, jour) => jour >= '2020-01-01' && jour <= O[id].fin, JOUR,
  // vue de la Terre : direction (vecteur unité), distances à la Terre et au Soleil, en unités astronomiques, et vitesse par rapport au Soleil, en km/s
  ou(A, id, d) {
    const o = O[id], jd = tt(A, d), [t] = bary(A, 'Earth', jd), [s, sv] = bary(A, 'Sun', jd);
    // de près, le Soleil seul compte et on tourne autour de lui ; de loin, tout le Système solaire tire ensemble, depuis son centre de masse
    if (!o.b) { const [p, v] = o.pres ? [[0, 0, 0], [0, 0, 0]] : bary(A, 'Sun', JD0); o.b = [plus(o.p, p), plus(o.v, v)] }
    let [p, v] = avance(...o.b, jd - JD0, o.pres ? GS : GT); if (o.pres) { p = plus(p, s); v = plus(v, sv) }
    const q = plus(p, t, -1), D = long(q), r = plus(p, s, -1);
    return { v: q.map(x => x / D), d: D, r: long(r), h: r, vit: long(plus(v, sv, -1)) * 1731.45684, fuite: pt(plus(v, sv, -1), r) / long(r) * 1731.45684 };
  }
};
if (window.MERVEILLES) { // dans la page : les sondes rejoignent les objets à toucher, à une place recalculée à chaque instant
  const N3 = 'https://github.com/nasa/NASA-3D-Resources', HZ = 'https://ssd.jpl.nasa.gov/horizons/';
  const ANGLES = ['Vue sous tous les angles', 'Seen from every side'], JOURNEE = ['Si loin, le Soleil n’est plus qu’une étoile très brillante. On l’a éclairée ici comme près de la Terre, pour la voir.', 'So far away, the Sun is just a very bright star. Here it is lit as if near the Earth, so you can see it.'];
  const vue = (objet, faits, note, o = {}) => ({ sorte: 'objet', objet, loin: 1, tour: 46, tang: 20, face: -.6, globe: 1, titre: ANGLES, faits, note, note2: JOURNEE, ...o });
  const NASA3 = { credit: ['Modèle : NASA 3D Resources', 'Model: NASA 3D Resources', N3] }, MA = ['Maquette simplifiée, construite pour cette page d’après les dimensions publiées.', 'Simplified scale model, built for this page from the published dimensions.'];
  const VOY = [['L’antenne blanche, large de 3,7 mètres, reste pointée vers la Terre. Le long bras fin porte le magnétomètre, loin de l’électronique. De l’autre côté, trois générateurs au plutonium remplacent les panneaux solaires.', 'The white dish, 3.7 metres across, stays pointed at the Earth. The long thin boom holds the magnetometer, away from the electronics. On the other side, three plutonium generators stand in for solar panels.']], VN = ['Modèle de la NASA, allégé et recoloré pour cette page. Les deux Voyager sont jumelles.', 'NASA model, lightened and recoloured for this page. The two Voyagers are twins.'];
  const PIO = [['La grande antenne mesure 2,7 mètres. Au bout des deux bras, des générateurs au plutonium. Le troisième bras porte le magnétomètre.', 'The large dish is 2.7 metres across. At the end of the two arms are plutonium generators. The third arm holds the magnetometer.']], PN = ['Modèle de la NASA, couleurs simplifiées pour cette page. Pioneer 10 et 11 sont jumelles.', 'NASA model, colours simplified for this page. Pioneer 10 and 11 are twins.'];
  const F = {
  'Voyager 1': { depart: ['5 septembre 1977', '5 September 1977'], vues: [vue('voyager', VOY, VN, { ...NASA3, zoom: 2.3 })],
    photos: [['voyager-disque', 981, 552, 'NASA/JPL-Caltech', 'https://images.nasa.gov/details/PIA14113', 'nasa', 'Le disque doré et son étui gravé, à côté d’une Voyager. L’étui porte le mode d’emploi, en dessins. Montage de la NASA.', 'The golden record and its engraved cover, beside a Voyager. The cover carries the instructions, in drawings. NASA montage.'],
      ['voyager-io', 600, 460, 'NASA/JPL', 'https://images.nasa.gov/details/PIA01971', 'nasa', 'La lune Io, photographiée par Voyager 1 en mars 1979. Au bord, en haut à gauche, le panache bleuté d’un volcan.', 'The moon Io, photographed by Voyager 1 in March 1979. On the edge, top left, the bluish plume of a volcano.'],
      ['voyager-point-bleu', 800, 800, 'NASA/JPL-Caltech', 'https://images.nasa.gov/details/PIA23645', 'nasa', 'La Terre à six milliards de kilomètres, le 14 février 1990 : le petit point clair au milieu du rayon. Le rayon n’est qu’un reflet du Soleil dans l’appareil. Image recadrée.', 'The Earth from six billion kilometres away, on 14 February 1990: the small bright dot in the middle of the beam. The beam is only sunlight scattered inside the camera. Cropped picture.']],
    films: [['film-voyager-depart', 640, 478, 'NASA/JPL-Caltech', 'https://commons.wikimedia.org/wiki/File:JPL-19770905-VOYAGEf-0001-AVC2002151_Voyager_1_Launches.webm', 'nasaFilm', 'Le départ de Voyager 1, le 5 septembre 1977, en Floride.', 'Voyager 1 leaves, on 5 September 1977, in Florida.'],
      ['film-voyager-disque', 640, 476, 'NASA/JPL-Caltech', 'https://commons.wikimedia.org/wiki/File:JPL-19770905-VOYAGEf-0001-AVC2002151_Voyager_1_Launches.webm', 'nasaFilm', 'Le disque doré, puis sa pose sur la sonde, avant le départ.', 'The golden record, then its fitting on the probe, before launch.'],
      ['film-voyager-jupiter', 600, 536, 'NASA/JPL-Caltech', 'https://commons.wikimedia.org/wiki/File:JPL-19790305-VOYAGEf-0001-AVC2002151_Voyager_1_Flies_by_Jupiter.webm', 'nasaFilm', 'Les nuages de Jupiter en mouvement, d’après les images des Voyager. L’œil sombre est la Grande Tache rouge, une tempête plus large que la Terre.', 'Jupiter’s clouds in motion, from the Voyagers’ pictures. The dark eye is the Great Red Spot, a storm wider than the Earth.']],
    t: ['L’objet humain le plus lointain. Partie en 1977, elle parle encore.', 'The most distant human-made object. It left in 1977 and is still talking.'],
    fr: ['Partie en 1977 pour visiter Jupiter et Saturne, elle ne s’est jamais arrêtée. Depuis le 25 août 2012, elle voyage entre les étoiles, hors de la bulle que souffle le Soleil.',
      'En mars 1979, elle passe près de Jupiter et photographie sa lune Io. Quelques jours plus tard, une ingénieure, Linda Morabito, remarque sur une image un étrange croissant de lumière, au bord de la lune. C’est le panache d’un volcan, haut de 260 kilomètres : la première éruption vue ailleurs que sur la Terre.',
      'Le 14 février 1990, à six milliards de kilomètres, elle se retourne une dernière fois et photographie sa famille : six planètes et le Soleil. La Terre n’y est qu’un petit point bleu, moins d’un pixel. Trente-quatre minutes plus tard, on éteint ses caméras pour toujours.',
      'Sa voix est faible, et son électricité baisse chaque année. On éteint donc ses instruments un par un : il lui en reste deux. En novembre 2026, ses données se sont tues au moment où elle passait la distance d’un jour de lumière. Les ingénieurs l’ont dépannée à distance, et ses mesures sont revenues le 19 décembre.',
      'Elle emporte un disque doré : 115 images, des saluts en 55 langues, des bruits de la Terre et de la musique, de Bach à Chuck Berry. Dans 40 000 ans environ, elle passera à 1,7 année de lumière d’une petite étoile rouge. Personne n’y attend de visite.'],
    en: ['It left in 1977 to visit Jupiter and Saturn, and never stopped. Since 25 August 2012 it has been travelling between the stars, outside the bubble blown by the Sun.',
      'In March 1979 it passes close to Jupiter and photographs its moon Io. A few days later an engineer, Linda Morabito, notices a strange crescent of light in one picture, on the moon’s edge. It is the plume of a volcano, 260 kilometres high: the first eruption seen anywhere but on the Earth.',
      'On 14 February 1990, six billion kilometres away, it turns round one last time and photographs its family: six planets and the Sun. The Earth is only a small blue dot, less than one pixel. Thirty-four minutes later its cameras are switched off for ever.',
      'Its voice is faint, and its electricity drops every year. So its instruments are being switched off one by one: two are left. In November 2026 its data fell silent just as it was passing the distance of one light-day. Engineers repaired it from afar, and its measurements returned on 19 December.',
      'It carries a golden record: 115 pictures, greetings in 55 languages, sounds of the Earth and music, from Bach to Chuck Berry. In about 40,000 years it will pass 1.7 light-years from a small red star. Nobody there is expecting a visit.'] },
  'Voyager 2': { depart: ['20 août 1977', '20 August 1977'], vues: [vue('voyager', VOY, VN, { ...NASA3, zoom: 2.3 })],
    photos: [['voyager-triton', 1000, 778, 'NASA/JPL/USGS', 'https://images.nasa.gov/details/PIA00317', 'nasa', 'Triton, la grande lune de Neptune, par Voyager 2 en août 1989. Les traînées sombres, en bas, viennent de ses geysers.', 'Triton, Neptune’s large moon, by Voyager 2 in August 1989. The dark streaks at the bottom come from its geysers.'],
      ...RECITS.Uranus.photos,
      ...RECITS.Neptune.photos],
    films: [['film-voyager-miranda', 640, 476, 'NASA/JPL-Caltech', 'https://commons.wikimedia.org/wiki/File:JPL-19860124-VOYAGEf-0001-AVC2002151_First_Spacecraft_at_Uranus.webm', 'nasaFilm', 'Vol au-dessus de Miranda, une petite lune d’Uranus aux falaises vertigineuses. Le relief est reconstruit par ordinateur, à partir des photos de Voyager 2.', 'A flight over Miranda, a small moon of Uranus with dizzying cliffs. The relief is rebuilt by computer from Voyager 2’s photos.'],
      ['film-voyager-neptune', 640, 476, 'NASA/JPL-Caltech', 'https://commons.wikimedia.org/wiki/File:JPL-19890825-VOYAGEf-0001-AVC2002151_First_Spacecraft_at_Neptune.webm', 'nasaFilm', 'Neptune tourne sur elle-même, d’après les images de Voyager 2. L’ovale sombre est une tempête de la taille de la Terre. Elle a disparu depuis.', 'Neptune spinning, from Voyager 2’s pictures. The dark oval is a storm the size of the Earth. It has since vanished.']],
    t: ['La seule à avoir visité les quatre géantes : Jupiter, Saturne, Uranus et Neptune.', 'The only one to have visited all four giants: Jupiter, Saturn, Uranus and Neptune.'],
    fr: ['Au milieu des années 1970, les quatre planètes géantes se rangent d’une façon qui ne revient que tous les 175 ans environ. Chacune peut lancer une sonde vers la suivante, comme une fronde. Voyager 2 en profite : Jupiter en 1979, Saturne en 1981, Uranus en 1986, Neptune en 1989.',
      'Près d’Uranus, elle découvre dix lunes et deux anneaux ; près de Neptune, cinq lunes et quatre anneaux. Sur Triton, la grande lune de Neptune, il fait −235 °C, et pourtant quelque chose bouge : des geysers y crachent une poussière sombre.',
      'Personne n’est retourné voir Uranus ni Neptune. Presque tout ce qu’on sait d’elles de près vient de ces quelques heures de passage.',
      'Neptune l’a envoyée vers le sud. Depuis la métropole, elle ne se lève plus jamais : la page t’emmène à La Réunion pour la voir. Elle est sortie de la bulle du Soleil le 5 novembre 2018, et elle parle encore.'],
    en: ['In the mid-1970s the four giant planets lined up in a way that comes round only about every 175 years. Each can fling a probe on to the next, like a slingshot. Voyager 2 made the most of it: Jupiter in 1979, Saturn in 1981, Uranus in 1986, Neptune in 1989.',
      'At Uranus it discovers ten moons and two rings; at Neptune, five moons and four rings. On Triton, Neptune’s large moon, it is −235 °C, and yet something is moving: geysers there spit out dark dust.',
      'Nobody has been back to Uranus or Neptune. Almost everything we know of them up close comes from those few hours of passing by.',
      'Neptune sent it southwards. From mainland France it never rises any more: the page takes you to Réunion Island to see it. It left the Sun’s bubble on 5 November 2018, and is still talking.'] },
  'Pioneer 10': { depart: ['3 mars 1972', '3 March 1972'], vues: [vue('pioneer', PIO, PN, { ...NASA3, zoom: 1.05, tang: -20 })],
    photos: [['pioneer-jupiter', 1000, 752, 'NASA Ames', 'https://images.nasa.gov/details/ARC-1973-AC73-9341', 'nasa', 'Jupiter vue par Pioneer 10, en décembre 1973. En bas, la planète grossit à l’approche ; en haut, elle n’est plus qu’un croissant, vu en repartant.', 'Jupiter seen by Pioneer 10, in December 1973. Below, the planet grows as the probe draws near; above, only a crescent is left, seen on the way out.'],
      ['pioneer-plaque', 1000, 780, 'NASA Ames', 'https://images.nasa.gov/details/ARC-1972-AC72-1338', 'nasa', 'Le dessin de la plaque, imaginé par Carl Sagan et Frank Drake, tracé par Linda Salzman Sagan. L’étoile de traits situe le Soleil par rapport à quatorze pulsars.', 'The drawing on the plaque, devised by Carl Sagan and Frank Drake and drawn by Linda Salzman Sagan. The star of lines places the Sun relative to fourteen pulsars.'],
      ['pioneer-prete', 950, 790, 'NASA Ames', 'https://images.nasa.gov/details/ARC-1972-AC72-2135', 'nasa', 'Pioneer 10 avant le départ, en février 1972. Le rectangle doré, sous la grande antenne, est la plaque vue de dos.', 'Pioneer 10 before launch, in February 1972. The golden rectangle under the large dish is the plaque, seen from behind.']],
    t: ['La première à traverser la ceinture d’astéroïdes et à voir Jupiter de près. Muette depuis 2003.', 'The first to cross the asteroid belt and see Jupiter up close. Silent since 2003.'],
    fr: ['Avant elle, personne n’avait dépassé Mars. On craignait que la ceinture d’astéroïdes ne la mette en pièces. Elle la traverse sans mal, et survole Jupiter en décembre 1973.',
      'Elle envoie environ cinq cents images de Jupiter et de ses lunes. Le rayonnement y est si violent qu’il brouille ses commandes, et la photo prévue de Io est perdue. Ces mesures serviront à protéger les deux Voyager, qui passeront après elle.',
      'Elle porte une plaque gravée : un homme et une femme, et une carte pour retrouver le Soleil. Son dernier signal, à peine audible, arrive le 23 janvier 2003. Il avait voyagé plus de onze heures.',
      'Depuis, elle dérive en silence, à peu près vers Aldébaran, l’œil rouge du Taureau. Il lui faudrait plus de deux millions d’années pour y arriver. Sa place dans le ciel est calculée : plus personne ne l’entend.'],
    en: ['Before it, nothing had gone beyond Mars. People feared the asteroid belt would tear it to pieces. It crossed without harm, and flew past Jupiter in December 1973.',
      'It sends back about five hundred pictures of Jupiter and its moons. The radiation there is so fierce that it scrambles its commands, and the planned photo of Io is lost. Those measurements will help protect the two Voyagers, which come after it.',
      'It carries an engraved plaque: a man and a woman, and a map for finding the Sun. Its last signal, barely audible, arrived on 23 January 2003. It had been travelling for more than eleven hours.',
      'Since then it has drifted in silence, roughly towards Aldebaran, the red eye of the Bull. It would take more than two million years to get there. Its place in the sky is calculated: nobody can hear it any more.'] },
  'Pioneer 11': { depart: ['6 avril 1973', '6 April 1973'], vues: [vue('pioneer', PIO, PN, { ...NASA3, zoom: 1.05, tang: -20 })],
    t: ['La première à visiter Saturne, en 1979. Muette depuis 1995.', 'The first to visit Saturn, in 1979. Silent since 1995.'],
    fr: ['Jumelle de Pioneer 10, elle frôle Jupiter en décembre 1974. La planète géante la renvoie de l’autre côté du Système solaire, vers Saturne.',
      'Elle y arrive le 1er septembre 1979 : c’est la première visite de la planète aux anneaux. Elle ouvre la voie aux deux Voyager, qui suivent de près.',
      'Autour de Saturne, elle découvre un anneau de plus et deux petites lunes. Elle a failli en heurter une. Elle rapporte 440 images. Titan, la plus grande lune, n’y est qu’une boule orange et floue : son air épais cache tout.',
      'On perd sa voix à l’automne 1995. Elle emporte la même plaque que sa jumelle, et file vers l’Aigle. Dans quatre millions d’années environ, elle passera près d’une de ses étoiles.'],
    en: ['Pioneer 10’s twin skimmed past Jupiter in December 1974. The giant planet flung it back across the Solar System, towards Saturn.',
      'It got there on 1 September 1979, the first visit to the ringed planet. It opened the way for the two Voyagers, close behind.',
      'At Saturn it discovers one more ring and two small moons. It nearly hit one of them. It brings back 440 pictures. Titan, the largest moon, is only a blurry orange ball in them: its thick air hides everything.',
      'Its voice was lost in the autumn of 1995. It carries the same plaque as its twin, and is heading for the Eagle. In about four million years it will pass close to one of its stars.'] },
  'New Horizons': { depart: ['19 janvier 2006', '19 January 2006'], video: [['NASA, survol du cœur de Pluton, d’après les images de la sonde', 'NASA, a flight over the heart of Pluto, from the probe’s pictures', 'https://science.nasa.gov/photojournal/soaring-over-pluto/']], vues: [vue('newhorizons', [['La sonde a la taille d’un petit piano à queue. Au-dessus, l’antenne de 2,1 mètres. Sur le côté, son unique générateur au plutonium.', 'The probe is the size of a baby grand piano. On top, the 2.1-metre dish. To the side, its only plutonium generator.']], MA, { zoom: 1.15 })],
    photos: [['newhorizons-depart', 1000, 656, 'NASA/KSC', 'https://images.nasa.gov/details/KSC-06pd0100', 'nasa', 'Le départ de New Horizons, le 19 janvier 2006, en haut d’une fusée Atlas V.', 'New Horizons leaves, on 19 January 2006, on top of an Atlas V rocket.']],
    films: [['film-newhorizons-depart', 584, 442, 'NASA/KSC', 'https://images.nasa.gov/details/ksc_011906_nh_launch', 'nasaFilm', 'Le même départ, filmé par la NASA : la sonde passera l’orbite de la Lune en neuf heures.', 'The same launch, filmed by NASA: the probe will cross the Moon’s orbit in nine hours.']],
    t: ['Celle qui nous a montré Pluton, en 2015. En route vers les étoiles, et bien réveillée.', 'The one that showed us Pluto, in 2015. On its way to the stars, and wide awake.'],
    fr: ['Lancée en janvier 2006 plus vite qu’aucune autre avant elle, elle met neuf ans et demi pour atteindre Pluton. Le 14 juillet 2015, elle passe à 12 500 kilomètres et découvre des montagnes de glace et une plaine en forme de cœur.',
      'La moitié gauche de ce cœur est un immense glacier d’azote. On l’a nommée Spoutnik, comme le premier satellite.',
      'Le 1er janvier 2019, elle survole Arrokoth, deux boules rouges collées l’une à l’autre : c’est l’objet le plus lointain jamais visité.',
      'Elle emporte une pincée des cendres de Clyde Tombaugh, qui avait découvert Pluton en 1930. Après 321 jours de sommeil, elle s’est réveillée en bonne santé le 23 juin 2026.'],
    en: ['Launched in January 2006 faster than anything before it, it took nine and a half years to reach Pluto. On 14 July 2015 it passed within 12,500 kilometres and found mountains of ice and a plain shaped like a heart.',
      'The left half of that heart is a huge glacier of nitrogen. It was named Sputnik, after the first satellite.',
      'On 1 January 2019 it flew past Arrokoth, two red balls stuck together: the most distant object ever visited.',
      'It carries a pinch of the ashes of Clyde Tombaugh, who discovered Pluto in 1930. After 321 days asleep, it woke up in good health on 23 June 2026.'] },
  Roadster: { nom: ['La voiture de l’espace', 'The car in space'], depart: ['6 février 2018', '6 February 2018'], vues: [vue('voiture', [['Une décapotable rouge, un mannequin en combinaison, le coude à la portière. Dans la réalité, elle est restée fixée au dernier étage de la fusée.', 'A red convertible, a dummy in a spacesuit, elbow on the door. In reality it is still attached to the rocket’s last stage.']], ['Maquette très simplifiée, construite pour cette page : les proportions sont approchées.', 'Very simplified model, built for this page: the proportions are approximate.'], { zoom: 1.1, face: .7, tang: 18, note2: undefined })],
    photos: [['voiture-terre', 1000, 563, 'SpaceX', 'https://commons.wikimedia.org/wiki/File:Elon_Musk%27s_Tesla_Roadster_(40143096241).jpg', 'cc0', 'La voiture et Starman devant la Terre, en février 2018, peu après le lancement.', 'The car and Starman in front of the Earth, in February 2018, shortly after launch.']],
    t: ['Une vraie voiture, lancée en 2018 par la première Falcon Heavy. Elle tourne autour du Soleil.', 'A real car, launched in 2018 by the first Falcon Heavy. It circles the Sun.'],
    fr: ['Pour le premier vol de la Falcon Heavy, il fallait une charge d’essai. Au lieu d’un simple poids mort, Elon Musk a mis sa propre voiture. Au volant, un mannequin en combinaison, surnommé Starman.',
      'Sur l’écran du tableau de bord, on lit « Don’t panic », pas de panique : c’est un clin d’œil au Guide du voyageur galactique, le roman de Douglas Adams. SpaceX a offert ses photos à tout le monde, sans aucun droit réservé.',
      'Elle fait le tour du Soleil en un an et demi, entre l’orbite de la Terre et un peu au-delà de celle de Mars. En octobre 2020, elle est passée à moins de 8 millions de kilomètres de la planète rouge.',
      'Des astronomes ont calculé son avenir : elle a 22 % de chances de retomber un jour sur la Terre, et 12 % sur Vénus, mais dans des millions d’années. En 2035, Mars déviera sa route. Cette page la suit jusqu’à la fin de 2034.'],
    en: ['The first flight of the Falcon Heavy needed a test load. Instead of dead weight, Elon Musk put in his own car. At the wheel sits a dummy in a spacesuit, nicknamed Starman.',
      'The dashboard screen reads “Don’t panic”, a nod to The Hitchhiker’s Guide to the Galaxy, the novel by Douglas Adams. SpaceX gave its photos to everyone, with no rights reserved.',
      'It goes around the Sun in a year and a half, between the Earth’s orbit and a little beyond that of Mars. In October 2020 it passed within 8 million kilometres of the red planet.',
      'Astronomers have worked out its future: it has a 22% chance of falling to the Earth one day, and 12% onto Venus, but in millions of years. In 2035 Mars will bend its path. This page follows it until the end of 2034.'] }
  };
  for (const id in F) { const f = F[id], [fr, en] = f.nom || [id, id];
    MERVEILLES.push({ id, type: 'sonde', ra: 0, de: 0, fr, en, tfr: f.t[0], ten: f.t[1] }); // la vraie place est posée par la page
    RECITS[id] = { photos: f.photos || [], films: f.films, fr: f.fr, en: f.en, depart: f.depart }; MODELES[id] = { source: ['Positions : JPL Horizons (NASA)', HZ, 'Positions: JPL Horizons (NASA)'], vues: f.vues, video: f.video } }
}
}
