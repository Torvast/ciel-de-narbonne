/* Naissances, morts et explosions d'étoiles, naines rouges et trous noirs, à leur vraie position (J2000, en degrés).
   type : naissance, fin, explosion, naine, trou. Les distances sont approximatives.
   eclat : [jour depuis la découverte, magnitude], courbe simplifiée des explosions vues à l'œil nu depuis 1800.
   SPDX-License-Identifier: MIT */
{
const h = (a, m, s = 0) => (a + m / 60 + s / 3600) * 15, d = (a, m, s = 0) => (a < 0 ? -1 : 1) * (Math.abs(a) + m / 60 + s / 3600);
window.MERVEILLES = [
  // --- là où naissent les étoiles
  { id: 'M42', type: 'naissance', ra: h(5, 35, 17), de: d(-5, 23), fr: 'Nébuleuse d\'Orion', en: 'Orion Nebula',
    tfr: 'Une pouponnière d\'étoiles, à environ 1 350 années-lumière. Des centaines d\'étoiles y naissent en ce moment. Visible à l\'œil nu, comme une petite tache floue sous la ceinture d\'Orion.',
    ten: 'A stellar nursery, about 1,350 light-years away. Hundreds of stars are being born there right now. Visible to the naked eye, as a small blurry patch below Orion\'s belt.' },
  { id: 'M16', type: 'naissance', ra: 274.7, de: -13.783, fr: 'Nébuleuse de l\'Aigle', en: 'Eagle Nebula',
    tfr: 'Ses « Piliers de la création » sont des colonnes de gaz où se forment des étoiles, à environ 6 000 années-lumière. À chercher aux jumelles.',
    ten: 'Its “Pillars of Creation” are columns of gas where stars are forming, about 6,000 light-years away. Look for it with binoculars.' },
  { id: 'NGC 3372', type: 'naissance', ra: 161.28, de: -59.867, fr: 'Nébuleuse de la Carène', en: 'Carina Nebula',
    tfr: 'Plus étendue dans le ciel que celle d\'Orion. Elle abrite Eta Carinae, un couple d\'étoiles géantes dont la plus lourde finira en supernova. Visible à l\'œil nu depuis le sud.',
    ten: 'Wider in the sky than the Orion Nebula. It holds Eta Carinae, a pair of giant stars, the heavier of which will end as a supernova. Visible to the naked eye from the south.' },
  { id: 'M45', type: 'naissance', ra: 56.75, de: 24.117, fr: 'Les Pléiades', en: 'The Pleiades',
    tfr: 'Des étoiles tout juste sorties du berceau : une centaine de millions d\'années, contre 4,6 milliards pour le Soleil. À environ 440 années-lumière, faciles à voir à l\'œil nu.',
    ten: 'Stars barely out of the cradle: about a hundred million years old, against 4.6 billion for the Sun. About 440 light-years away, and easy to see with the naked eye.' },
  // --- fins de vie
  { id: 'M57', type: 'fin', ra: 283.4, de: 33.033, fr: 'Nébuleuse de la Lyre', en: 'Ring Nebula',
    tfr: 'Une étoile semblable au Soleil a expiré ses couches de gaz et laissé une naine blanche au centre. Le Soleil finira ainsi, dans plus de 5 milliards d\'années. Visible au télescope.',
    ten: 'A star much like the Sun breathed out its layers of gas and left a white dwarf in the middle. The Sun will end this way, in more than 5 billion years. Needs a telescope.' },
  { id: 'M27', type: 'fin', ra: 299.9, de: 22.717, fr: 'Nébuleuse de l\'Haltère', en: 'Dumbbell Nebula',
    tfr: 'Le dernier souffle d\'une étoile mourante, à environ 1 300 années-lumière. La plus facile de son genre à trouver avec des jumelles.',
    ten: 'The last breath of a dying star, about 1,300 light-years away. The easiest of its kind to find with binoculars.' },
  { id: 'NGC 7293', type: 'fin', ra: 337.411, de: -20.837, fr: 'Nébuleuse de l\'Hélice', en: 'Helix Nebula',
    tfr: 'L\'une des étoiles mortes de ce type les plus proches, à environ 650 années-lumière. Son gaz s\'étale sur presque la largeur de la Lune, mais il est trop pâle pour l\'œil nu.',
    ten: 'One of the nearest dead stars of its kind, about 650 light-years away. Its gas spreads almost as wide as the Moon, but is too faint for the naked eye.' },
  // --- explosions
  { id: 'M1', type: 'explosion', ra: h(5, 34, 32), de: d(22, 0, 52), fr: 'Nébuleuse du Crabe', en: 'Crab Nebula',
    tfr: 'Les débris d\'une étoile qui a explosé en 1054. Les astronomes chinois l\'ont vue briller en plein jour. Au centre, il reste un pulsar. Visible au télescope.',
    ten: 'The debris of a star that exploded in 1054. Chinese astronomers saw it shine in broad daylight. A pulsar remains in the middle. Needs a telescope.' },
  { id: 'SN 1572', type: 'explosion', ra: h(0, 25, 21), de: d(64, 8, 27), fr: 'Supernova de Tycho', en: 'Tycho\'s supernova',
    tfr: 'Une naine blanche a explosé ici en novembre 1572, aussi brillante que Vénus. Tycho Brahe y vit la preuve que le ciel pouvait changer. Il n\'en reste rien de visible à l\'œil nu.',
    ten: 'A white dwarf exploded here in November 1572, as bright as Venus. Tycho Brahe took it as proof that the heavens could change. Nothing is left for the naked eye.' },
  { id: 'SN 1604', type: 'explosion', ra: h(17, 30, 36), de: d(-21, 28, 56), fr: 'Supernova de Kepler', en: 'Kepler\'s supernova',
    tfr: 'La dernière supernova de notre galaxie vue à l\'œil nu, en octobre 1604. On attend la suivante depuis plus de quatre siècles.',
    ten: 'The last supernova in our galaxy seen with the naked eye, in October 1604. We have been waiting for the next one for more than four centuries.' },
  { id: 'SN 1987A', type: 'explosion', ra: h(5, 35, 28), de: d(-69, 16, 12), fr: 'Supernova 1987A', en: 'Supernova 1987A', le: '1987-02-24T05:30Z', beau: 85,
    eclat: [[0, 4.8], [1, 4.5], [25, 4.1], [50, 3.5], [85, 2.9], [105, 3.3], [125, 4.3], [200, 5.2], [300, 6.3]],
    tfr: 'Une étoile géante bleue a explosé dans le Grand Nuage de Magellan, à environ 168 000 années-lumière. Sa lumière est arrivée en février 1987. C\'est la plus proche observée depuis 1604.',
    ten: 'A blue giant star exploded in the Large Magellanic Cloud, about 168,000 light-years away. Its light arrived in February 1987. It is the closest one observed since 1604.' },
  { id: 'T CrB', type: 'explosion', ra: h(15, 59, 30), de: d(25, 55, 13), fr: 'T Coronae Borealis', en: 'T Coronae Borealis', le: '1866-05-12T20:00Z', beau: 0.1,
    eclat: [[-0.3, 9], [0, 2], [2, 3.2], [8, 6.2]], bis: { le: '1946-02-09T02:00Z', beau: 0.1, eclat: [[-0.3, 9], [0, 2], [2, 3.2], [8, 6.2]] },
    tfr: 'Une naine blanche vole le gaz de sa voisine, puis explose tous les 80 ans environ : en 1866, en 1946, et bientôt. Fin 2026, les astronomes l\'attendent toujours. Elle brillerait quelques jours comme l\'étoile polaire.',
    ten: 'A white dwarf steals gas from its neighbour, then explodes every 80 years or so: in 1866, in 1946, and soon. At the end of 2026, astronomers are still waiting. For a few days it would shine like the Pole Star.' },
  { id: 'GK Per', type: 'explosion', ra: h(3, 31, 12), de: d(43, 54, 17), fr: 'Nova de Persée', en: 'Nova Persei', le: '1901-02-22T02:40Z', beau: 1.6,
    eclat: [[-1, 9], [0, 2.7], [1.5, 0.2], [6, 1.8], [13, 3.2], [40, 4.2], [100, 5.2], [200, 6.3]],
    tfr: 'Dans la nuit du 21 au 22 février 1901, un amateur d\'Édimbourg découvre une étoile nouvelle. Le lendemain, elle rivalise avec Capella. À environ 1 440 années-lumière.',
    ten: 'On the night of 21 to 22 February 1901, an amateur astronomer in Edinburgh discovered a new star. A day later it rivalled Capella. About 1,440 light-years away.' },
  { id: 'V603 Aql', type: 'explosion', ra: h(18, 48, 55), de: d(0, 35, 3), fr: 'Nova de l\'Aigle', en: 'Nova Aquilae', le: '1918-06-08T20:00Z', beau: 1.1,
    eclat: [[-1, 6], [0, 0.8], [1, -1.1], [4, 0.5], [9, 2.4], [30, 3.8], [100, 5], [250, 6.3]],
    tfr: 'En juin 1918, elle devient la « nouvelle étoile » la plus brillante depuis celle de Kepler : seules Sirius et, peut-être, Canopus brillaient plus qu\'elle.',
    ten: 'In June 1918 it became the brightest “new star” since Kepler\'s: only Sirius and perhaps Canopus shone brighter.' },
  { id: 'V1500 Cyg', type: 'explosion', ra: h(21, 11, 37), de: d(48, 9, 2), fr: 'Nova du Cygne', en: 'Nova Cygni', le: '1975-08-29T12:00Z', beau: 1.4,
    eclat: [[-1, 9], [0, 3], [1.4, 1.7], [4, 3.9], [5, 4.7], [8, 6.3]],
    tfr: 'Fin août 1975, une étoile en plus déforme la croix du Cygne pendant une semaine environ. Elle était à peu près aussi brillante que Deneb, sa voisine.',
    ten: 'In late August 1975, one star too many bent the cross of Cygnus for about a week. It was roughly as bright as Deneb, its neighbour.' },
  // --- naines rouges
  { id: 'Proxima', type: 'naine', ra: h(14, 29, 43), de: d(-62, 40, 46), fr: 'Proxima du Centaure', en: 'Proxima Centauri',
    tfr: 'L\'étoile la plus proche du Soleil, à 4,2 années-lumière, est une naine rouge. Elle est pourtant une centaine de fois trop faible pour l\'œil nu, et possède au moins deux planètes.',
    ten: 'The star closest to the Sun, 4.2 light-years away, is a red dwarf. It is still about a hundred times too faint for the naked eye, and has at least two planets.' },
  { id: 'Barnard', type: 'naine', ra: h(17, 57, 48), de: d(4, 41, 36), fr: 'Étoile de Barnard', en: 'Barnard\'s Star',
    tfr: 'À 6 années-lumière, c\'est l\'étoile qui se déplace le plus vite dans notre ciel : la largeur de la Lune en 180 ans environ. Invisible à l\'œil nu.',
    ten: 'Six light-years away, it is the star that moves fastest across our sky: the width of the Moon in about 180 years. Invisible to the naked eye.' },
  { id: 'Lalande', type: 'naine', ra: h(11, 3, 20), de: d(35, 58, 12), fr: 'Lalande 21185', en: 'Lalande 21185',
    tfr: 'Une naine rouge à 8,3 années-lumière, sous les pattes de la Grande Ourse. De simples jumelles suffisent, si l\'on sait où regarder.',
    ten: 'A red dwarf 8.3 light-years away, below the paws of the Great Bear. Plain binoculars are enough, if you know where to look.' },
  { id: 'Lacaille', type: 'naine', ra: h(21, 17, 15), de: d(-38, 52, 3), fr: 'Lacaille 8760', en: 'Lacaille 8760',
    tfr: 'La naine rouge la plus brillante du ciel, à 12,9 années-lumière. Même elle reste juste au-delà de ce que voit l\'œil : aucune naine rouge ne se voit à l\'œil nu, alors que ce sont les étoiles les plus nombreuses.',
    ten: 'The brightest red dwarf in the sky, 12.9 light-years away. Even this one is just beyond what the eye can see: no red dwarf is visible to the naked eye, though they are the most common stars of all.' },
  // --- trous noirs
  { id: 'Sgr A*', type: 'trou', ra: h(17, 45, 40), de: d(-29, 0, 28), fr: 'Sagittarius A*', en: 'Sagittarius A*',
    tfr: 'Le trou noir au centre de notre galaxie : plus de 4 millions de fois la masse du Soleil, à environ 26 000 années-lumière. Totalement invisible, mais on voit les étoiles tourner autour.',
    ten: 'The black hole at the centre of our galaxy: more than 4 million times the mass of the Sun, about 26,000 light-years away. Completely invisible, but we can see stars circling it.' },
  { id: 'Cyg X-1', type: 'trou', ra: h(19, 58, 22), de: d(35, 12, 6), fr: 'Cygnus X-1', en: 'Cygnus X-1',
    tfr: 'Le premier trou noir largement reconnu : 14 à 21 fois la masse du Soleil selon les mesures, à environ 7 000 années-lumière. Il arrache le gaz de l\'étoile bleue qui l\'accompagne. Stephen Hawking avait parié qu\'il n\'en était pas un, et a perdu.',
    ten: 'The first widely accepted black hole: 14 to 21 times the mass of the Sun depending on the measurement, about 7,000 light-years away. It tears gas from its blue companion star. Stephen Hawking bet that it was not one, and lost.' },
  { id: 'Gaia BH1', type: 'trou', ra: h(17, 28, 41), de: d(0, 34, 52) * -1, fr: 'Gaia BH1', en: 'Gaia BH1',
    tfr: 'Le trou noir connu le plus proche de nous, à environ 1 560 années-lumière. Environ dix fois la masse du Soleil, et rien à craindre : il dort, et il est très loin.',
    ten: 'The closest known black hole to us, about 1,560 light-years away. Around ten times the mass of the Sun, and nothing to fear: it is asleep, and very far away.' },
  { id: 'M87*', type: 'trou', ra: 187.7, de: 12.4, fr: 'M87*', en: 'M87*',
    tfr: 'Le premier trou noir dont on ait montré une image, en avril 2019. Des milliards de fois la masse du Soleil, au cœur d\'une galaxie à environ 55 millions d\'années-lumière.',
    ten: 'The first black hole ever pictured, in April 2019. Billions of times the mass of the Sun, at the heart of a galaxy about 55 million light-years away.' }
];
// étoiles déjà nommées dans la page, avec leur destin
window.DESTINS = {
  'Bételgeuse': { fr: 'Une supergéante rouge en fin de vie : elle explosera sans doute d\'ici 100 000 ans.', en: 'A red supergiant near the end of its life: it will probably explode within 100,000 years.' },
  'Antarès': { fr: 'Une supergéante rouge en fin de vie, qui finira elle aussi en supernova.', en: 'A red supergiant near the end of its life, which will also end as a supernova.' }
};
}
