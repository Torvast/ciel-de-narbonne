/* Tous les textes du ciel, en français et en anglais. Chaque clé existe dans les deux langues.
   SPDX-License-Identifier: MIT */
window.TEXTES = {
  fr: {
    locale: 'fr-FR',
    autre: 'English',
    heure: h => h.replace(':', ' h '),
    description: 'Planétarium interactif du ciel nocturne, calculé pour la nuit et la ville choisies, de Narbonne à La Réunion. On fait défiler la nuit, on tourne la vue au doigt, on touche un astre pour l\'identifier et on repère les éclipses, pleines lunes et étoiles filantes à venir.',
    titre: p => 'Le ciel ' + p.de,
    titreIci: 'Le ciel au-dessus de toi',
    lieu: p => p.n,

    // textes fixes de la page
    puits: 'Dans le puits', constellations: 'Constellations', plus: 'Plus', choisir: 'Choisir son ciel', fermer: 'Fermer',
    libLieu: 'Lieu', libNuit: 'Nuit du', libAstre: 'Trouver un astre levé', position: 'Utiliser ma position', rouge: 'Mode rouge',
    partager: 'Copier le lien de cet instant', maintenant: 'Revenir à maintenant', nuits: 'Nuits à ne pas manquer', o: 'O',
    // textes lus par les lecteurs d'écran
    alCiel: 'Ciel à l\'heure choisie. Les flèches tournent la vue, plus et moins zooment.',
    alPuits: 'Dans le puits : le même ciel, reflété dans Le puits de Mímir',
    alCommandes: 'Commandes', alLecture: 'Faire défiler la nuit', alHeure: 'Heure de la nuit', alAvant: 'Nuit précédente', alApres: 'Nuit suivante',
    alN: 'Regarder au nord', alE: 'Regarder à l\'est', alS: 'Regarder au sud', alO: 'Regarder à l\'ouest',

    chargement: 'Les étoiles n’ont pas pu se charger. Recharge la page.',
    eteindre: 'Éteindre la Lune', rallumer: 'Rallumer la Lune',
    nuitDu: d => 'Nuit du ' + d,
    jour: (h, ici, debut) => `Il fait jour ${ici ? 'ici ' : ''}à ${h} : voici ${debut ? 'le début' : 'la fin'} de la nuit. `,
    cardinaux: ['Nord', 'Nord-est', 'Est', 'Sud-est', 'Sud', 'Sud-ouest', 'Ouest', 'Nord-ouest'],
    vers: ['au nord', 'au nord-est', 'à l\'est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l\'ouest', 'au nord-ouest'],
    sous: 'sous l\'horizon',
    ras: d => `${d}, au ras de l'horizon`,
    haut: (d, h) => `${d}, à ${h}° de hauteur`,
    cache: ' (caché par le relief)',
    eclairee: x => `Éclairée à ${x} %`, eclTotale: 'En éclipse totale, dans l’ombre de la Terre', eclPartielle: 'En éclipse partielle',
    lune: (etat, ou, km, s) => `${etat}, ${ou}. Elle est à ${km} km de toi : sa lumière a mis ${s} s à venir. Dessinée 5 fois plus grande que nature.`,
    planete: (ou, mag, duree) => `${ou}. Magnitude ${mag}. Sa lumière a voyagé ${duree} avant d'arriver.`,
    heures: x => x + ' heures', minutes: x => x + ' minutes',
    etoile: (ou, mag) => `${ou}. Magnitude ${mag}.`,
    constellation: ou => `Constellation, ${ou}.`,

    // moments de la nuit
    leverLune: 'Lever de Lune', coucherLune: 'Coucher de Lune', luneHaute: 'Lune au plus haut',
    quartiers: ['Nouvelle lune', 'Premier quartier', 'Pleine lune exacte', 'Dernier quartier'],
    lever: n => 'Lever de ' + n, coucher: n => 'Coucher de ' + n,
    maxEclipse: 'Maximum de l’éclipse', passage: 'Passage non répertorié',

    // panneau
    choix: 'Choisir…', gLune: 'Lune et planètes', gEtoiles: 'Étoiles', gConst: 'Constellations',
    groupes: ['France métropolitaine', 'Outre-mer', 'Ailleurs'], maPosition: 'Ma position',
    affiche: t => t + ' est affiché, à l’heure locale.',
    posAbsente: 'Position indisponible ici. Choisis une ville dans la liste.', posCherche: 'Recherche de ta position…',
    posOk: 'Ta position reste dans ton navigateur : elle n’est ni envoyée ni enregistrée.',
    posNon: 'Position refusée ou indisponible. Choisis une ville dans la liste.',
    copie: 'Lien copié.', copieIci: 'Lien copié, avec Narbonne à la place de ta position.',

    // nuits à ne pas manquer
    pleine: 'Pleine lune', pleineKm: km => `À ${km} km de la Terre`,
    nouvelle: 'Nouvelle lune', nouvelleAide: 'Nuit la plus noire, idéale pour la Voie lactée',
    filantes: (h, bas, gene) => `Étoiles filantes, surtout vers ${h} h. ${bas ? 'Radiant bas ici, elles seront rares. ' : ''}${gene ? 'La Lune gênera.' : 'Pas de Lune gênante.'}`,
    totale: 'Éclipse totale de Lune', partielle: 'Éclipse partielle de Lune', maximumA: h => 'Maximum à ' + h,
    duo: (a, b) => `${a} et ${b} côte à côte`, duoAide: (d, soir) => `Séparées de ${d}°, ${soir ? 'le soir' : 'avant l’aube'}`,

    // vies d'étoiles
    vies: 'Vies d’étoiles', meteores: 'Étoiles filantes', explosions: 'Quand des étoiles ont explosé',
    types: { naissance: 'Naissances d’étoiles', fin: 'Étoiles mortes', explosion: 'Explosions', naine: 'Naines rouges', trou: 'Trous noirs' },
    alors: m => `Visible à l’œil nu ce soir-là, magnitude ${m}.`, auMieux: m => 'Magnitude ' + m + ' au plus fort',
    ailleurs: (a, b) => `Trop bas depuis ${a} : te voici à ${b}. `,
    imaginaire: 'Imaginaire', etSi: 'Et si Bételgeuse explosait ?', etSiAide: 'Aussi brillante qu’une demi-Lune pendant trois mois',
    boom: 'Et si elle explosait ?', paix: 'Revenir à la réalité',
    boomTexte: 'Scène imaginaire. Bételgeuse vient d’exploser : elle brille comme une demi-Lune, réunie en un seul point, et se voit même en plein jour. La vie sur Terre ne risque rien.',

    // récits, photos et animations
    photoRecit: 'Photo et récit', recitSeul: 'Récit et animation', recit: 'Son histoire', film: 'Ce qui se passe',
    filmAide: 'Animation simplifiée : ni les tailles ni les durées ne sont à l’échelle.',
    sansPhoto: 'Pas de photo ici : je n’en ai trouvé aucune, libre et parlante, de cet astre.',
    credit: 'Crédit : ', nasa: 'Image publiée par la NASA, réduite pour cette page', eso: 'Licence CC BY 4.0, image réduite pour cette page', photoAbsente: 'La photo n’a pas pu se charger. Elle demande du réseau la première fois.',
    lire: 'Lire l’animation', pause: 'Mettre en pause', revoir: d => 'Voir ce ciel du ' + d,
    dans: x => x < .5 ? 'Aujourd’hui' : `Dans ${x.toLocaleString('fr-FR')} milliard${x < 2 ? '' : 's'} d’années`, soleil: 'Soleil', naineRouge: 'Naine rouge',

    // les noms français servent d'identifiants dans les données
    noms: { Moon: 'La Lune', Mercury: 'Mercure', Venus: 'Vénus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturne' }
  },

  en: {
    locale: 'en-GB',
    autre: 'Français',
    heure: h => h,
    description: 'An interactive planetarium of the night sky, worked out for the night and the city you choose, from Narbonne to Réunion. Scroll through the night, turn the view with a finger, touch a star or planet to name it, and find the coming eclipses, full moons and shooting stars.',
    titre: p => 'The sky over ' + (p.en || p.n).replace(/ \(.*/, ''),
    titreIci: 'The sky above you',
    lieu: p => p.en || p.n,

    puits: 'In the well', constellations: 'Constellations', plus: 'More', choisir: 'Choose your sky', fermer: 'Close',
    libLieu: 'Place', libNuit: 'Night of', libAstre: 'Find something that has risen', position: 'Use my location', rouge: 'Red mode',
    partager: 'Copy a link to this moment', maintenant: 'Back to now', nuits: 'Nights not to miss', o: 'W',
    alCiel: 'The sky at the chosen time. Arrow keys turn the view, plus and minus zoom.',
    alPuits: 'In the well: the same sky, reflected in Mímir\'s well',
    alCommandes: 'Controls', alLecture: 'Play through the night', alHeure: 'Time of night', alAvant: 'Previous night', alApres: 'Next night',
    alN: 'Look north', alE: 'Look east', alS: 'Look south', alO: 'Look west',

    chargement: 'The stars could not be loaded. Reload the page.',
    eteindre: 'Turn off the Moon', rallumer: 'Turn on the Moon',
    nuitDu: d => 'Night of ' + d,
    jour: (h, ici, debut) => `It is daytime ${ici ? 'here ' : ''}at ${h}: this is the ${debut ? 'start' : 'end'} of the night. `,
    cardinaux: ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'],
    vers: ['in the north', 'in the north-east', 'in the east', 'in the south-east', 'in the south', 'in the south-west', 'in the west', 'in the north-west'],
    sous: 'below the horizon',
    ras: d => `${d}, right on the horizon`,
    haut: (d, h) => `${d}, ${h}° up`,
    cache: ' (hidden by the hills)',
    eclairee: x => `${x}% lit`, eclTotale: 'Totally eclipsed, in the Earth’s shadow', eclPartielle: 'Partially eclipsed',
    lune: (etat, ou, km, s) => `${etat}, ${ou}. It is ${km} km from you: its light took ${s} s to arrive. Drawn 5 times larger than life.`,
    planete: (ou, mag, duree) => `${ou}. Magnitude ${mag}. Its light travelled for ${duree} to get here.`,
    heures: x => x + ' hours', minutes: x => x + ' minutes',
    etoile: (ou, mag) => `${ou}. Magnitude ${mag}.`,
    constellation: ou => `Constellation, ${ou}.`,

    leverLune: 'Moonrise', coucherLune: 'Moonset', luneHaute: 'Moon at its highest',
    quartiers: ['New moon', 'First quarter', 'Exact full moon', 'Last quarter'],
    lever: n => n + ' rises', coucher: n => n + ' sets',
    maxEclipse: 'Peak of the eclipse', passage: 'Unlisted passage',

    choix: 'Choose…', gLune: 'Moon and planets', gEtoiles: 'Stars', gConst: 'Constellations',
    groupes: ['Mainland France and Corsica', 'French overseas', 'Elsewhere'], maPosition: 'My location',
    affiche: t => t + ' is now showing, in local time.',
    posAbsente: 'Location is not available here. Choose a city from the list.', posCherche: 'Finding your location…',
    posOk: 'Your location stays in your browser: it is neither sent nor saved.',
    posNon: 'Location refused or unavailable. Choose a city from the list.',
    copie: 'Link copied.', copieIci: 'Link copied, with Narbonne instead of your location.',

    pleine: 'Full moon', pleineKm: km => `${km} km from the Earth`,
    nouvelle: 'New moon', nouvelleAide: 'The darkest night, ideal for the Milky Way',
    filantes: (h, bas, gene) => `Shooting stars, mostly around ${h} am. ${bas ? 'The radiant is low here, so there will be few. ' : ''}${gene ? 'The Moon will get in the way.' : 'No Moon in the way.'}`,
    totale: 'Total lunar eclipse', partielle: 'Partial lunar eclipse', maximumA: h => 'Peak at ' + h,
    duo: (a, b) => `${a} and ${b} side by side`, duoAide: (d, soir) => `${d}° apart, ${soir ? 'in the evening' : 'before dawn'}`,

    vies: 'Lives of stars', meteores: 'Shooting stars', explosions: 'When stars exploded',
    types: { naissance: 'Stars being born', fin: 'Dead stars', explosion: 'Explosions', naine: 'Red dwarfs', trou: 'Black holes' },
    alors: m => `Visible to the naked eye that night, magnitude ${m}.`, auMieux: m => 'Magnitude ' + m + ' at its brightest',
    ailleurs: (a, b) => `Too low from ${a}: you are now in ${b}. `,
    imaginaire: 'Imaginary', etSi: 'What if Betelgeuse exploded?', etSiAide: 'As bright as a half Moon for three months',
    boom: 'What if it exploded?', paix: 'Back to reality',
    boomTexte: 'An imaginary scene. Betelgeuse has just exploded: it shines like a half Moon packed into a single point, and shows even in daylight. Life on Earth is in no danger.',

    photoRecit: 'Photo and story', recitSeul: 'Story and animation', recit: 'Its story', film: 'What happens',
    filmAide: 'Simplified animation: neither sizes nor durations are to scale.',
    sansPhoto: 'No photo here: I found none of this one that was both free to use and telling.',
    credit: 'Credit: ', nasa: 'Image released by NASA, reduced for this page', eso: 'CC BY 4.0 licence, image reduced for this page', photoAbsente: 'The photo could not be loaded. It needs a connection the first time.',
    lire: 'Play the animation', pause: 'Pause', revoir: d => 'See the sky of ' + d,
    dans: x => x < .5 ? 'Today' : `In ${x.toLocaleString('en-GB')} billion years`, soleil: 'Sun', naineRouge: 'Red dwarf',

    noms: {
      Moon: 'The Moon', Mercury: 'Mercury', Venus: 'Venus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturn',
      // étoiles
      'Alphératz': 'Alpheratz', 'Étoile polaire': 'Polaris', 'Aldébaran': 'Aldebaran', 'Saïph': 'Saiph', 'Bételgeuse': 'Betelgeuse', 'Alhéna': 'Alhena',
      'Régulus': 'Regulus', 'Dubhé': 'Dubhe', 'Dénébola': 'Denebola', 'Alkaïd': 'Alkaid', 'Antarès': 'Antares', 'Véga': 'Vega', 'Altaïr': 'Altair',
      'Alpha du Centaure': 'Alpha Centauri',
      // constellations, sous leur nom international
      'Andromède': 'Andromeda', 'Machine Pneumatique': 'Antlia', 'Oiseau de Paradis': 'Apus', 'Verseau': 'Aquarius', 'Aigle': 'Aquila', 'Autel': 'Ara',
      'Bélier': 'Aries', 'Cocher': 'Auriga', 'Bouvier': 'Boötes', 'Burin': 'Caelum', 'Girafe': 'Camelopardalis', 'Chiens de Chasse': 'Canes Venatici',
      'Grand Chien': 'Canis Major', 'Petit Chien': 'Canis Minor', 'Capricorne': 'Capricornus', 'Carène': 'Carina', 'Cassiopée': 'Cassiopeia',
      'Centaure': 'Centaurus', 'Céphée': 'Cepheus', 'Baleine': 'Cetus', 'Caméléon': 'Chamaeleon', 'Compas': 'Circinus', 'Colombe': 'Columba',
      'Chevelure de Bérénice': 'Coma Berenices', 'Couronne Australe': 'Corona Australis', 'Couronne Boréale': 'Corona Borealis', 'Corbeau': 'Corvus',
      'Coupe': 'Crater', 'Croix du Sud': 'Crux', 'Cygne': 'Cygnus', 'Dauphin': 'Delphinus', 'Dorade': 'Dorado', 'Dragon': 'Draco', 'Petit Cheval': 'Equuleus',
      'Éridan': 'Eridanus', 'Fourneau': 'Fornax', 'Gémeaux': 'Gemini', 'Grue': 'Grus', 'Hercule': 'Hercules', 'Horloge': 'Horologium', 'Hydre Femelle': 'Hydra',
      'Hydre Mâle': 'Hydrus', 'Indien': 'Indus', 'Lézard': 'Lacerta', 'Lion': 'Leo', 'Petit Lion': 'Leo Minor', 'Lièvre': 'Lepus', 'Balance': 'Libra',
      'Loup': 'Lupus', 'Lyre': 'Lyra', 'Table': 'Mensa', 'Microscope': 'Microscopium', 'Licorne': 'Monoceros', 'Mouche': 'Musca', 'Règle': 'Norma',
      'Octant': 'Octans', 'Paon': 'Pavo', 'Pégase': 'Pegasus', 'Persée': 'Perseus', 'Phénix': 'Phoenix', 'Peintre': 'Pictor', 'Poissons': 'Pisces',
      'Poisson Austral': 'Piscis Austrinus', 'Poupe': 'Puppis', 'Boussole': 'Pyxis', 'Réticule': 'Reticulum', 'Flèche': 'Sagitta', 'Sagittaire': 'Sagittarius',
      'Scorpion': 'Scorpius', 'Sculpteur': 'Sculptor', 'Écu de Sobieski': 'Scutum', 'Serpent': 'Serpens', 'Sextant': 'Sextans', 'Taureau': 'Taurus',
      'Télescope': 'Telescopium', 'Triangle': 'Triangulum', 'Triangle Austral': 'Triangulum Australe', 'Toucan': 'Tucana', 'Grande Ourse': 'Ursa Major',
      'Petite Ourse': 'Ursa Minor', 'Voiles': 'Vela', 'Vierge': 'Virgo', 'Poisson Volant': 'Volans', 'Petit Renard': 'Vulpecula',
      // essaims d'étoiles filantes
      'Quadrantides': 'Quadrantids', 'Lyrides': 'Lyrids', 'Êta-Aquarides': 'Eta Aquariids', 'Perséides': 'Perseids', 'Orionides': 'Orionids', 'Géminides': 'Geminids',
      // paysages
      'Océan Indien': 'Indian Ocean', 'Baie des Anges': 'Baie des Anges'
    }
  }
};
