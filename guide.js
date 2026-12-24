/* « À voir cette nuit » : ce qu'un débutant peut chercher, avec un conseil pour chaque astre, en français et en anglais.
   [identifiant, intérêt, éclat minimal du ciel (magnitude limite), conseil français, conseil anglais, latitudes où le conseil est vrai]
   SPDX-License-Identifier: MIT */
window.GUIDE = {
  lune: [ // selon la part éclairée
    [.25, 'Un fin croissant. Le reste du disque luit faiblement : c’est la lumière cendrée, renvoyée par la Terre.', 'A thin crescent. The rest of the disc glows faintly: that is earthshine, light sent back by the Earth.'],
    [.85, 'Aux jumelles, regarde la limite entre le jour et la nuit : les cratères y projettent de longues ombres.', 'With binoculars, look along the line between day and night: craters cast long shadows there.'],
    [2, 'Presque pleine : ses mers sombres se voient à l’œil nu. En revanche, elle efface les étoiles faibles.', 'Almost full: its dark seas show to the naked eye. But it hides the faint stars.']],
  planetes: {
    Mercury: ['Discrète et basse : cherche-la dans les lueurs du crépuscule, avec un horizon bien dégagé.', 'Shy and low: look for it in the twilight, with a clear horizon.'],
    Venus: ['Le point le plus brillant du ciel après la Lune. Elle ne scintille presque pas.', 'The brightest point in the sky after the Moon. It hardly twinkles.'],
    Mars: ['Un point orangé, qui ne scintille presque pas.', 'An orange point that hardly twinkles.'],
    Jupiter: ['Très brillante. Des jumelles bien calées suffisent pour voir ses quatre grandes lunes.', 'Very bright. Steady binoculars are enough to see its four large moons.'],
    Saturn: ['Un point jaune pâle, au calme. Ses anneaux demandent une lunette.', 'A calm, pale yellow point. Its rings need a telescope.']
  },
  astres: [
    ['Orion', 9, 3.6, 'Trois étoiles alignées, sa Ceinture, entre l’orange Bételgeuse et la bleue Rigel.', 'Three stars in a row, his Belt, between orange Betelgeuse and blue Rigel.'],
    ['M45', 9, 4, 'Un petit bouquet d’étoiles. On en compte six ou sept à l’œil nu, des dizaines aux jumelles.', 'A small bunch of stars. You can count six or seven by eye, dozens with binoculars.'],
    ['Croix du Sud', 9, 3.6, 'Quatre étoiles serrées. Son grand axe pointe vers le pôle Sud du ciel.', 'Four stars close together. Its long axis points to the south pole of the sky.'],
    ['Grande Ourse', 8, 3.8, 'Sept étoiles en casserole. Prolonge cinq fois le bord opposé au manche : tu arrives à l’étoile Polaire.', 'Seven stars shaped like a saucepan. Follow the edge opposite the handle five times its length: you reach the Pole Star.', [15, 90]],
    ['Antarès', 8, 3.2, 'Le cœur rougeâtre du Scorpion, une étoile des centaines de fois plus grosse que le Soleil.', 'The reddish heart of the Scorpion, a star hundreds of times bigger than the Sun.'],
    ['M42', 7, 4.6, 'Près de la Ceinture d’Orion, une petite tache floue, plus nette aux jumelles : des étoiles y naissent.', 'Near Orion’s Belt, a small fuzzy patch, clearer with binoculars: stars are being born there.'],
    ['Sirius', 7, 2, 'L’étoile la plus brillante de la nuit. Quand elle est basse, elle scintille de toutes les couleurs.', 'The brightest star of the night. When it is low, it flashes in every colour.'],
    ['Véga', 7, 2.4, 'Blanche et éclatante. Avec Deneb et Altaïr, elle dessine un grand triangle.', 'White and brilliant. With Deneb and Altair, it draws a large triangle.'],
    ['Alpha du Centaure', 7, 2.4, 'Le système d’étoiles le plus proche du nôtre, à un peu plus de 4 années-lumière.', 'The star system nearest to ours, a little over 4 light-years away.'],
    ['Cassiopée', 6, 3.8, 'Cinq étoiles en zigzag, comme un W. La Polaire est entre elle et la Grande Ourse.', 'Five stars in a zigzag, like a W. The Pole Star lies between it and the Great Bear.', [15, 90]],
    ['Arcturus', 6, 2.4, 'Une géante orangée. Prolonge la courbe du manche de la Grande Casserole, et tu tombes dessus.', 'An orange giant. Follow the curve of the Big Dipper’s handle and you land on it.', [-10, 90]],
    ['Cygne', 6, 3.8, 'Une grande croix qui vole le long de la Voie lactée.', 'A large cross flying along the Milky Way.'],
    ['Lion', 6, 3.8, 'Régulus, son cœur, marque le bas d’un grand crochet d’étoiles : sa crinière.', 'Regulus, its heart, marks the end of a large hook of stars: its mane.'],
    ['Canopus', 6, 2, 'La deuxième étoile la plus brillante de la nuit, juste après Sirius.', 'The second brightest star of the night, just after Sirius.'],
    ['Capella', 5, 2.4, 'Un point doré. Ce sont en fait deux géantes, trop serrées pour l’œil.', 'A golden point. It is really two giants, too close together for the eye.'],
    ['Pégase', 5, 4, 'Quatre étoiles forment un grand carré presque vide.', 'Four stars make a large, almost empty square.']
  ]
};
