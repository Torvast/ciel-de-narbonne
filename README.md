# Le ciel de Narbonne

*[Read this in English](README.en.md) · [Leer en español](README.es.md)*

[![Licence MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE) [![Orbites et décollages](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/satellites.yml/badge.svg)](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/satellites.yml) [![Gardien des données](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/gardien.yml/badge.svg)](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/gardien.yml) [![Nuages et aurores](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/nuages.yml/badge.svg)](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/nuages.yml) [![Villes et communes](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/communes.yml/badge.svg)](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/communes.yml) [![Banc d'essai](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/essais.yml/badge.svg)](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/essais.yml) [![Soutenir](https://img.shields.io/badge/Soutenir-%E2%99%A5-a8325f?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/Torvast)

Un petit planétarium dans le navigateur : le ciel nocturne au-dessus de Narbonne, ou d'ailleurs, calculé pour la nuit de ton choix.

**[Ouvrir le ciel](https://torvast.github.io/ciel-de-narbonne/)**

[![La pleine Lune au-dessus des pins, parmi les constellations d'hiver](apercu.png)](https://torvast.github.io/ciel-de-narbonne/)

Il est né la nuit du 23 au 24 décembre 2026, celle de la pleine lune la plus proche de la Terre de l'année.

## Les nouveautés

Tout a été fait en cinq jours, du 23 au 27 décembre 2026. Du plus récent au plus ancien :

- **L'alerte aurore de Narbonne** : quatre fois par jour, le robot des aurores regarde si une très forte tempête magnétique est annoncée ou mesurée (niveau G4 de la NOAA). Ce jour-là, il ouvre un ticket qui dit quand regarder et combien de nuages sont prévus, puis le referme seul. GitHub saute parfois un passage : l'alerte peut avoir plusieurs heures de retard. La page « Les aurores » le dit aussi, pour chaque lieu où la prudence la ferait taire. Une idée née d'une question de Torvast.
- **Les grandes aurores dans le ciel** : chacune a son bouton « Voir cette aurore dans le ciel ». La page part à l'endroit et à l'heure des témoins, avec la Lune, les planètes et les étoiles de cette nuit-là ; le voile coloré est une évocation, et la page dit quand l'heure est choisie. De là, on ouvre ses photos ou ses films quand il en existe, on passe à la suivante, on revient chez soi. Dans la prévision, chaque ville où une aurore est possible mène à son ciel, à la meilleure heure. Une idée de Torvast.
- **Vingt-huit associations d'astronomie** dans « Où observer », de Tarbes à Nîmes et de Rodez à Collioure, chacune confirmée par deux sources le 27 décembre 2026, avec un lien vers ses dates. Une demande de Torvast.
- **Les aurores des autres planètes**, de Mercure à Neptune : chacune a sa partie « Ses aurores » dans la fiche ouverte depuis la carte du ciel, avec un bouton qui y mène tout droit, et sa rubrique dans la page « Les aurores ». Trois films des sondes MAVEN, Juno et Cassini, la première aurore photographiée du sol de Mars, Uranus par Hubble, Neptune par Webb. Pour Mercure et Vénus, aucune image réelle et libre n'a été trouvée : la page le dit. Une idée de Torvast.
- **Les aurores, d'hier à demain** : une page qui réunit la prévision de la nuit, les périodes les plus favorables, sans date promise, et douze grandes aurores du passé, de Gassendi en 1621 à janvier 2026. Trois ont été notées depuis Narbonne en 1780. Avec des photos et deux petits films de la NASA, et l'explication des couleurs. Bouton « Les aurores » du panneau « Plus ». Leurs légendes sont racontées par Le puits de Mímir.
- **Des listes qui se replient** : dans « Plus » et dans « Événements », le prochain rendez-vous reste en vue et le reste est rangé par rubriques, qu'un petit « + » déplie. Dans « Où observer », les associations viennent en premier, puis les endroits, repliés sous leur nom et leur distance.
- **Un ciel qui se lit aussi à l'oreille et au clavier** : pour un lecteur d'écran, la page dit en mots vers où tu regardes, puis où sont la Lune, les planètes et les étoiles les plus brillantes. Une petite croix marque le centre, et Entrée choisit l'astre qui s'y trouve. Sur un téléphone modeste, le ciel se dessine moins finement pendant le mouvement, puis redevient net : il saccade beaucoup moins.
- **Une page qui se protège elle-même** : le navigateur a l'ordre écrit de refuser tout appel à un autre site, et tout script ou style étranger à la page. Et le mode hors ligne est plus solide : téléphone plein, réseau très lent ou page tout juste mise à jour, il ne mélange plus rien et n'oublie plus l'espagnol. Un essai coupe vraiment le réseau à chaque modification.
- **Le ciel contrôlé par le calcul** : plus de 3 000 positions, heures, éclipses et passages comparés à la NASA, au JPL et à un second calcul indépendant, à chaque modification. Ce contrôle a déjà servi : un satellite dont l'orbite est trop vieille n'est plus montré, et la page prévient qu'une station peut avancer ou reculer de dix minutes en une semaine si elle allume ses moteurs.
- **Où observer** : pour chaque lieu du site, trois à cinq endroits plus sombres et bien dégagés, à moins de 60 km, avec la distance, la direction, le parking, le côté des lumières et les fermetures d'été des massifs. Autour de Narbonne, des coins conseillés par quelqu'un d'ici et l'observatoire de l'association d'astronomie ; ailleurs en France, un lien vers l'annuaire des clubs. Une idée de Torvast. Bouton « Où observer » du panneau « Plus ».
- **Pluton et Charon, un couple** : les deux mondes à leur vraie taille et à leur vraie distance, tournant autour de leur point commun, dans le vide entre eux. Sa place est calculée d'après leurs masses.
- **La bonne nuit, toujours** : une page laissée ouverte passe d'elle-même au jour suivant, la visite guidée part de l'heure qu'il est, et chaque nuit porte ses deux dates (« nuit du 25 au 26 »).
- **Pluton et Charon à faire tourner au doigt** : les mêmes cartes sur deux globes en trois dimensions, du cœur de Pluton jusqu'à la face que la sonde n'a vue que de loin. La partie restée dans la nuit est laissée unie et sombre, sans relief inventé.
- **Pluton et Charon, enfin** : la carte tirée des images de New Horizons, classée dans le domaine public par l'USGS, posée sur un globe. Et Pioneer 11 en vrai : la sonde avant son départ, son lancement, puis Jupiter et Saturne telles qu'elle les a photographiées.
- **Tous les récits relus ensemble** : contradictions corrigées (la distance de Deneb et de l'étoile polaire, la forme d'Altaïr, les lunes de Saturne...), et plus aucune fiche appuyée sur une seule source. Les distances des étoiles nommées ont aussi été comparées à un catalogue tiré d'Hipparcos.
- **Les sondes lointaines** : Voyager 1 et 2, Pioneer 10 et 11 et New Horizons à leur vraie place dans le ciel, plus la voiture lancée en 2018. Leur distance défile en direct, avec le jour et l'heure où un bonjour les atteindrait, une vue de haut à l'échelle et un modèle à faire tourner. Bouton « Sondes lointaines » du panneau « Plus ».
- **Images et petits films des sondes** : le disque doré et sa pose, le volcan de Io, le point bleu pâle, les nuages de Jupiter en mouvement, un vol au-dessus de Miranda, le départ de New Horizons, la voiture devant la Terre. Tous libres, crédités, muets, gardés sur ce site.
- **44 récits d'étoiles revus** : ils ne reposaient que sur Wikipédia. Ils ont été comparés aux portraits d'étoiles de Jim Kaler (université de l'Illinois), à des articles scientifiques et à des pages de la NASA ou de l'ESO, puis corrigés et étoffés. Les fiches des sondes gagnent les volcans de Io, le point bleu pâle, les geysers de Triton et le tableau de bord de la voiture.
- **Un calendrier mieux sourcé** : 25 dates de « Ce jour-là dans l'espace » ne reposaient que sur Wikipédia. Elles ont été comparées à des pages de la NASA, de l'ESA, des agences japonaise, indienne et chinoise, du CNRS ou à des articles scientifiques, puis corrigées et étoffées.
- **Les constellations au fil des siècles** : pour chacune des 88, une photo réelle de son coin de ciel, ce qu'y voyaient les Babyloniens, les Arabes ou les navigateurs, et ses étoiles à écouter une à une. Pour la plupart, la gravure de 1690 se pose sur la photo ; pour 44, une page d'un manuscrit iranien du XVe siècle.
- **Jupiter, Mars et Saturne au plus beau** : la nuit où chacune passe au plus près de la Terre, dans « Événements » et dans le panneau « Plus », avec un rendez-vous pour ton agenda. Jupiter le 11 février 2027, Mars le 19.
- **Le carnet « Je l'ai vu »** : touche un astre, note-le, et retrouve la liste dans « Mon carnet », panneau « Plus ». Il reste sur ton appareil.
- **L'alerte T Coronae Borealis** : un robot demande quatre fois par jour à la NASA si l'étoile a explosé. Ce jour-là, la page l'annonce et l'allume dans le ciel.
- **La neige des fêtes** : une fine couche posée sur les rebords de l'interface, qui gagne quelques pixels en une dizaine de minutes, et du blanc sur l'horizon, pour les nuits du 1er décembre au 6 janvier. Plus aucun flocon devant le ciel : on les prenait pour des étoiles ou des satellites. Un bouton du panneau « Plus » l'arrête. Une idée de Torvast.
- **Toutes les communes de France**, comme dans Le puits de Mímir : écris le nom de ton village dans la recherche. Les nuages suivent, même loin des villes.
- **Une erreur, une idée ?** : un lien en bas du menu pour nous écrire, par mail ou sur GitHub.
- **Le ciel à venir** : la comète Encke de janvier 2027, les rapprochements de la Lune et des planètes, et le compte à rebours de l'éclipse du 2 août 2027, dans « Événements ».
- **La meilleure nuit de la semaine** : sept soirées comparées, nuages, Lune et choses à voir.
- **Les aurores**, prévues d'après la NOAA et dessinées dans le ciel quand elles sont possibles.
- **Les nuages de la nuit** : dans la phrase du soir et heure par heure, pour les 161 villes, d'après la NOAA.
- **Le ciel à partager** : une image au format story, publication, carré ou paysage, fabriquée sur ton appareil.
- **La soirée en une phrase**, dès l'ouverture : la Lune, puis ce qui vaut la peine de lever les yeux.
- **Narbonne à l'échelle** : l'horizon suit les vraies altitudes, et le Canigou monte à 1,5°.
- **Photos des stations, des fusées et des satellites**, toutes libres de droits ou sous licence ouverte, avec leur auteur, et une fiche pour dix fusées.
- **Ce jour-là dans l'espace** : 79 anniversaires, de l'étoile de 1054 à Artemis II.
- **Agenda** : un passage, une éclipse ou un décollage s'ajoute à l'agenda, avec un lien qui rouvre la page au bon moment. On peut aussi s'abonner à tous les décollages.
- **Banc d'essai** : la page est testée dans les moteurs de Chrome, Firefox et Safari à chaque modification.
- **Espagnol**, et 125 villes de plus, surtout en France et en Espagne.
- **Trains de satellites** Starlink, Amazon Leo et Guowang, et les milliers de satellites de cinq grands réseaux.
- **Robots** qui tiennent les données à jour, se surveillent et préviennent en cas de panne.
- **Événements** : décollages du monde entier, sorties dans l'espace, directs officiels.
- **Stations et vaisseaux** en 3D, de Spoutnik à Tiangong, et satellites en temps réel.
- **Constellations** à toucher, zodiaque et vraies images du Soleil.
- **Visite guidée** de la nuit, éclipses de Soleil, recherche d'astres et pointage au téléphone.
- **Vues en 3D, sons et photos réelles** : vie et mort des étoiles, trous noirs, Lune, planètes et étoiles nommées.
- **Le puits de Mímir**, relié dans les deux sens, dans les trois langues et avec les mêmes 161 villes.

Le site est en bêta. Son numéro de version, en bas du panneau « Plus », mène à la [liste des versions](VERSIONS.md). Le détail, étape par étape, est dans l'[historique](https://github.com/Torvast/ciel-de-narbonne/commits/main/).

## Ce qu'on peut y faire

- Savoir en une phrase si la soirée vaut le coup d'œil : la Lune, les passages de stations, les planètes, les pluies d'étoiles filantes. Les nuages prévus sont annoncés, avec la prochaine éclaircie ; le bouton « Nuages » les donne heure par heure. Il compare aussi les sept prochaines soirées, et si ce soir est bouché, la phrase dit quelle nuit attendre.
- Chercher la comète Encke, visible aux jumelles en janvier 2027 si elle tient ses promesses : le bouton « Événements » mène à la meilleure soirée depuis ton lieu.
- Savoir quand la Lune ou deux planètes se frôlent, et si une aurore est possible cette nuit, là où tu es ou ailleurs.
- Lire l'histoire des grandes aurores, savoir pourquoi elles sont rouges vues d'ici, et quand la chance est la meilleure : « Les aurores », dans le panneau « Plus ».
- Suivre la visite guidée « À voir cette nuit » : jusqu'à huit astres choisis selon le lieu, la saison, la Lune et la lumière des villes, avec l'heure, la direction et un conseil pour chacun.
- Faire défiler la nuit avec le curseur, du coucher au lever du Soleil.
- Passer « Dans le puits » : [Le puits de Mímir](https://github.com/Torvast/puits-de-mimir) montre le même ciel, au même instant, reflété dans l'eau.
- Tourner la vue au doigt ou à la souris, zoomer en pinçant ou à la molette.
- Toucher une étoile nommée, une planète ou la Lune pour l'identifier.
- Sauter aux moments de la nuit : levers et couchers des planètes, Lune au plus haut, pleine lune exacte.
- Suivre les satellites, allumés d'office, ou les éteindre : la page s'en souvient. Environ 150 des plus brillants, avec leur fiche : à leur place à la seconde près quand l'orbite vient d'être relevée, et retirés du ciel avant que l'erreur probable n'atteigne une minute. Une station qui vient d'allumer ses moteurs peut s'écarter davantage. Pour chacun, la page donne les prochains passages visibles d'ici, et les rejoue en accéléré.
- Voir passer les trains de satellites dans les jours qui suivent un lancement, avec leurs horaires. En option, montrer d'un coup les milliers de satellites de cinq réseaux internet (Starlink, Amazon Leo, OneWeb, Qianfan et Guowang), dans le ciel et sur un planisphère.
- Toucher la station spatiale internationale, Tiangong ou Hubble pour lire son histoire, en faire le tour en 3D, voir quels vaisseaux y sont amarrés et quelle région elle survole.
- Ouvrir les événements depuis le bouton à la fusée : prochains décollages du monde entier sur un planisphère, triés par agence ou par pays, sorties dans l'espace, passages des stations, avec le lien vers le direct officiel quand il existe.
- Remonter l'histoire, de Spoutnik à Tiangong : Skylab, Mir et la navette spatiale en 3D.
- Ajouter un rendez-vous à son agenda, par la petite icône de calendrier ou le bouton « Ajouter à mon agenda » : passage de station ou de train, éclipse, étoiles filantes, décollage. Le lien du rendez-vous rouvre la page au bon moment, et l'heure d'un passage y est recalculée.
- S'abonner à tous les décollages dont l'heure est connue, depuis le bas du calendrier des événements ou avec l'adresse `https://torvast.github.io/ciel-de-narbonne/decollages.ics` : quand une date glisse, l'agenda se corrige à sa prochaine lecture.
- Faire défiler le temps à la vitesse voulue, du temps réel à la nuit en une minute, et suivre un satellite du regard.
- Toucher une constellation, son nom ou ses traits, pour ouvrir sa carte, son histoire et les astres qu'elle contient. Les 88 y sont, avec une photo réelle, l'origine de la figure et des images d'autrefois.
- Écouter une constellation : ses étoiles sonnent une à une pendant que le tracé se dessine.
- Se faire lire les histoires à voix haute : constellations, étoiles, planètes, satellites, fusées et « Ce jour-là dans l'espace ». Le paragraphe lu s'éclaire. Dans « À voir cette nuit », « Écouter la visite » lit chaque étape, pour garder les yeux au ciel. Il faut une voix de ta langue installée sur ton appareil ; le texte n'en sort pas.
- Vérifier par toi-même : sous les récits et sous chaque date de « Ce jour-là dans l'espace », « Les sources de ce récit » ouvre les pages auxquelles ils ont été comparés, celles de la NASA, de l'ESA et de l'ESO d'abord.
- Éteindre la Lune, pour voir la Voie lactée et les étoiles que son éclat noie.

Et dans le panneau « Plus » :

- Changer de ciel : 161 lieux, dont 71 en France métropolitaine, 8 outre-mer et 66 en Espagne, ta position, ou n'importe laquelle des 34 963 communes de France par la recherche (« Saint-Denis 11 » précise le département). Narbonne, Perpignan, Nice, Grenoble, Chamonix, Pau, La Réunion et Grenade ont leur propre paysage.
- Chercher une ville, ou n'importe quel astre par son nom, même courant (« Grande Casserole », « étoile du Berger »). S'il est couché, la page saute à sa prochaine bonne nuit ; s'il n'est jamais visible d'ici, elle t'emmène là où il l'est. Juste dessous, une liste donne tout ce qui est levé à l'heure affichée.
- Pointer le ciel avec le téléphone : la vue suit l'appareil, et une flèche mène à l'astre choisi. Un glissement du doigt recale la boussole. L'écran reste allumé pendant qu'on se sert de la page, et jusqu'à dix minutes après le dernier geste.
- Choisir la lumière des villes, de la campagne noire à la grande ville, et voir combien d'étoiles il reste.
- Repérer ce qu'il ne faut pas manquer : éclipses de Soleil et de Lune, pleine et nouvelle lune, étoiles filantes, planètes côte à côte, planètes au plus près de la Terre.
- Suivre une éclipse de Soleil à venir, vue du lieu choisi, du début à la fin, avec les précautions pour les yeux.
- Mettre en valeur le zodiaque, avec le chemin du Soleil et les vraies dates où il traverse chaque constellation.
- Trouver où observer : quelques endroits dégagés près du lieu choisi, village compris, du plus proche au plus sombre, un lien vers la carte et quelques conseils avant de partir. S'il n'y a rien de sûr à proximité, la page le dit.
- Tenir ton carnet « Je l'ai vu » : douze astres pour commencer, puis tout ce que tu veux noter, avec la nuit et le lieu. Tu peux en enregistrer une copie et la reprendre sur un autre appareil.
- Arrêter la neige des fêtes, ou la rallumer. C'est un décor : elle n'annonce pas la météo, et s'efface en mode rouge.
- Passer en mode rouge, qui ménage la vision nocturne quand on observe dehors.
- Découvrir la vie des étoiles : 23 symboles à toucher, pour les pouponnières d'étoiles, les étoiles mortes, les explosions, les naines rouges et les trous noirs, à leur vraie position.
- Retrouver dans le ciel les cinq sondes qui quittent le Système solaire et la voiture de l'espace, voir leur distance défiler et lire leur histoire. Voyager 2 ne se lève jamais en métropole : la page t'emmène à La Réunion.
- Lire « Ce jour-là dans l'espace » : ce qui s'est passé à la date choisie, avec un lien vers la fiche de l'astre ou de l'engin.
- Voir en photo les stations, dix fusées et quelques satellites, avec les prochains départs de chaque fusée.
- Ouvrir le récit de chacun d'eux, avec de vraies photos de la NASA et des télescopes européens (ESO) quand il en existe, et une animation en quatre étapes de ce qui s'y passe.
- Ouvrir de la même façon la fiche du Soleil, de la Lune, des sept autres planètes et des 45 étoiles nommées.
- Voir la Lune et les planètes telles qu'un télescope les montrerait à l'heure affichée : vraie face, vraie phase, anneaux de Saturne et lunes de Jupiter à leur place.
- Faire tourner 110 vues en trois dimensions : stations, vaisseaux et sondes, planètes et lunes d'après les cartes des sondes, nébuleuses reconstruites à partir de leur photo, étoiles à leur vraie température, couples d'étoiles et trous noirs calculés, étoile S2 sur sa vraie orbite, éclipses d'Algol, étoiles aplaties par leur vitesse.
- Écouter ces astres : la cadence réelle du pulsar du Crabe, la courbe d'éclat des explosions, la note d'une étoile, les quatre lunes de Jupiter à l'octave, une photo balayée de gauche à droite.
- Revoir six explosions d'étoiles, à leur date : T Coronae Borealis en 1866 et 1946, les novas de 1901, 1918 et 1975, et la supernova de 1987, vue de La Réunion. Et une septième, imaginaire : Bételgeuse.
- Voir passer des étoiles filantes, au rythme de la nuit choisie.
- Partager le ciel affiché : story (1080 × 1920), publication (1080 × 1350), carré (1080 × 1080) ou paysage (1600 × 900), avec le lieu, la date, l'heure et la soirée en une phrase. Au téléphone, l'image part vers l'application de ton choix.

  ![Le même ciel en story, en publication, en paysage et en carré](images/partage.webp)

- Copier un lien vers un instant précis, par exemple [l'éclipse totale du 31 décembre 2028](https://torvast.github.io/ciel-de-narbonne/#narbonne-2028-12-31-1752). Si une station spatiale passe à cette heure-là, le lien la montre ; ouvert pendant le passage, il la suit en direct.

La page existe en français, en anglais et en espagnol. Elle suit la langue du navigateur, et le panneau « Plus » permet d'en changer.

Au clavier, les flèches tournent la vue, `+` et `-` zooment, et Entrée choisit l'astre au centre. Un lecteur d'écran reçoit une description du ciel en mots ; elle suit les règles du web, et les boutons N, E, S et O disent vers où tu regardes, mais personne ne l'a encore essayée avec un vrai lecteur d'écran.

Il faut un navigateur de 2022 ou plus récent : Safari 15.4, Firefox 98, Chrome 87 ou leurs équivalents.


La nuit du 24 décembre réserve un détail qui n'a rien de scientifique.

## Sans réseau

Après une première visite, la page s'ouvre aussi sans réseau. On peut l'installer depuis le menu du navigateur (« Ajouter à l'écran d'accueil »).

- **Ce qui est gardé** : la page entière, ses trois langues et ses calculs, soit environ 2 Mo. Les photos, la liste des communes et celle des endroits où observer le sont une fois vues. Les petits films ne le sont pas.
- **Avec du réseau**, tu as toujours la dernière version. Elle se copie à côté de l'ancienne, fichier par fichier, chacun vérifié, et ne la remplace qu'une fois entière. Une mise à jour coupée, un téléphone plein ou deux onglets ouverts ne cassent rien.
- **Les relevés des robots** (orbites, nuages, aurores, décollages) sont ceux de ta dernière visite avec du réseau. Trop vieux, ils ne sont plus montrés.
- **Sur iPhone, iPad et Mac**, Safari peut effacer ce qu'un site a gardé, carnet compris, après sept jours d'utilisation sans y revenir ([explication de WebKit](https://webkit.org/tracking-prevention/), en anglais). Une page installée sur l'écran d'accueil y échappe, mais elle a son propre carnet : emportes-y une copie.
- **Pour tout effacer** : les réglages du navigateur, données du site `torvast.github.io`. Le carnet part avec, et ce que garde Le puits de Mímir, à la même adresse, aussi.

## Vie privée

Aucun compte, aucun traceur. La page interdit elle-même au navigateur d'appeler un autre site : seul un lien que tu touches t'y emmène. La position, si tu la donnes, est arrondie au dixième de degré et reste dans ton navigateur : elle n'est ni envoyée, ni enregistrée, ni incluse dans les liens copiés. L'orientation du téléphone, si tu pointes le ciel, ne quitte pas non plus la page. Garder l'écran allumé n'envoie rien : la page le demande au navigateur, qui peut refuser, par exemple en économie de batterie. « Dans le puits » emporte la ville ou la commune choisie ; avec « Ma position », seulement la ville la plus proche de la liste. La page ne charge rien depuis un autre site : les photos et les petits films des sondes sont gardés avec elle, et un film ne se charge que si tu le lances. Les prévisions de nuages et d'aurores non plus : un robot les prépare d'avance pour toutes les villes, et la NOAA ne sait rien de tes visites. Le fichier d'agenda est fabriqué dans le navigateur ; le bouton « Google Agenda » transmet le rendez-vous à Google, avec le nom de la ville, seulement quand on le touche. « Une erreur, une idée ? » prépare un message avec le ciel affiché, la version, le navigateur et la taille de l'écran : tu le relis, et rien ne part sans toi. Les sondes lointaines n'y changent rien : leur position est calculée sur ton appareil, et la NASA n'est jamais contactée.

« Où observer » choisit ses endroits sur ton appareil, dans une liste livrée avec la page. Ta position n'est envoyée à personne. Si tu touches « Voir sur la carte », le site OpenStreetMap s'ouvre avec la position de l'endroit, pas la tienne ; comme tout site, il voit alors ta visite. De même pour « Carte officielle des massifs », qui ouvre le site des préfectures, et pour les liens vers les clubs d'astronomie. « Ouvrir dans mon appli de cartes » donne cette même position à l'application de ton téléphone.

Le carnet « Je l'ai vu » est écrit dans ton navigateur et n'en sort que si tu enregistres une copie. Avec « Ma position », il note l'astre et la nuit, mais pas l'endroit.

Les images à partager sont fabriquées sur ton appareil. Rien ne part avant que tu choisisses une application, aucun module de réseau social n'est chargé, et ta position exacte n'y figure pas : seule la ville la plus proche entre dans le lien.

## Ce qui est exact, ce qui ne l'est pas

| Élément | Statut |
| --- | --- |
| Position de la Lune, des planètes et des 5 044 étoiles | Calculée. Lune et planètes : moins de 0,01° d'écart avec le JPL de 1800 à 2050. Les étoiles gardent leur place de l'an 2000 : l'écart est invisible aujourd'hui, mais les plus rapides, comme Alpha du Centaure, sont à 0,2° de leur place de 1800 |
| Horaires de lever, de coucher et de phase | Calculés, affichés à l'heure du lieu choisi |
| Éclipses de Lune | Calculées, couleur de l'ombre stylisée |
| Éclipses de Soleil | Calculées pour le lieu choisi, à une minute près environ : 73,9 % à Narbonne le 2 août 2027, comme les éphémérides publiées. Relief et nuages ignorés, teinte du ciel stylisée |
| Lumière des villes | Quatre paliers d'après l'[échelle de Bortle](https://skyandtelescope.org/astronomy-resources/the-bortle-dark-sky-scale/) : étoiles visibles jusqu'à la magnitude 6, 5,7, 5 ou 4. La couleur du halo est stylisée, et le palier ne dépend pas de la ville choisie |
| Où observer | 1 466 endroits choisis par le calcul (`endroits.txt`), dont 1 311 en France où une route ouverte aux voitures passe à moins de 250 m d'après l'IGN. Ailleurs, l'accès n'est pas contrôlé, et la page le dit. La noirceur est estimée d'après les lumières vues par la NASA en 2016 : elle classe les endroits entre eux, ce n'est pas une mesure. Dans quinze départements où des massifs ferment l'été pour risque d'incendie, la fiche le rappelle et mène à la carte officielle ; elle ne sait pas si le massif est ouvert ce jour-là. Arbres, bâtiments, barrières et fermetures de nuit ne sont pas connus. Personne n'est allé vérifier sur place. Distances à vol d'oiseau, à quelques kilomètres près pour un village |
| Satellites | Positions calculées (SGP4) d'après les orbites de [CelesTrak](https://celestrak.org/), gardées dans `satellites.csv` et rafraîchies quatre fois par jour. Écart de 0,005° au plus avec un second calcul, à orbites égales. Une orbite vieillit : en dix jours, l'erreur reste de quelques kilomètres pour la plupart. Chaque satellite est donc retiré dix jours après son relevé, plus tôt s'il est bas et que l'air le freine. Un moteur allumé ne se prévoit pas : en décembre 2026, Tiangong a pris dix minutes d'écart en neuf jours. L'éclat n'est pas prévu |
| Nuages | Nébulosité totale du modèle [GFS de la NOAA](https://registry.opendata.aws/noaa-gfs-bdp-pds/), mailles d'environ 28 km, une valeur toutes les trois heures pendant deux jours et demi, puis toutes les six heures jusqu'à une semaine, moyenne des quatre points voisins (`nuages.json`, quatre fois par jour). Pour un village, le point le plus proche d'une grille d'un demi-degré (`nuages-france.json`), à une trentaine de kilomètres au plus. C'est une tendance. Les voiles fins comptent comme des nuages. Une prévision de plus d'un jour et demi n'est plus montrée |
| Trains de satellites | Orbites de CelesTrak, relevées deux fois par jour (`trains.csv`). Un lancement compte comme un train tant que ses satellites se suivent sur moins d'un huitième de tour. Ils montent peu à peu : au-delà de quatre jours, la page ne montre plus rien |
| Tous les satellites des grands réseaux | Positions approchées : orbite supposée ronde, relevée une fois par jour (`essaims.bin`). L'écart est d'une dizaine de kilomètres le premier jour pour la plupart, davantage ensuite ou pour ceux qui changent d'orbite |
| Constellations | Tracés usuels, limites officielles de l'Union astronomique internationale pour savoir ce qu'elles contiennent. Les récits résument les versions les plus connues des mythes. Les notes suivent la place des étoiles sur la carte et leur éclat : c'est une traduction, pas un son du ciel |
| Décollages | Calendrier de [Launch Library 2](https://thespacedevs.com/llapi), gardé dans `lancements.json` et rafraîchi quatre fois par jour. Les dates glissent souvent |
| Stations et vaisseaux en 3D | Station internationale, Hubble, navette, Mir, Skylab et Apollo-Soyouz : modèles de la NASA, allégés et recolorés. Même chose pour Voyager et Pioneer. Tiangong, Saliout 1, Spoutnik 1, New Horizons, la voiture de 2018 et l'étage de Falcon 9 : maquettes simplifiées, construites pour cette page |
| Photos du Soleil | Observations brutes du satellite SDO, mises en couleurs pour cette page : cette lumière ultraviolette est invisible à l'œil |
| Pointage au téléphone | Dépend de la boussole de l'appareil, souvent fausse de quelques degrés, surtout près du métal. Elle donne le nord magnétique |
| Le Soleil en 3D | Couleur tirée de la température mesurée, taches et bouillons inventés |
| Nuits d'étoiles filantes | Calculées d'après la longitude du Soleil, valeurs du [calendrier 2027 de l'IMO](https://imo.net/files/meteor-shower/cal2027.pdf) |
| Vies d'étoiles | Position exacte, symbole inventé : la plupart sont invisibles à l'œil nu, et la page le dit. Distances approximatives |
| Explosions passées | Dates et éclat maximal réels, déclin simplifié |
| Photos | Réelles, sauf trois vues d'artiste et un montage, signalés sous l'image. Les couleurs traduisent souvent une lumière que l'œil ne voit pas |
| Animations | Simplifiées : ni les tailles ni les durées ne sont à l'échelle |
| Nébuleuses en 3D | Couleurs et contours de la vraie photo. La profondeur suit une forme publiée quand elle existe (Lyre, Hélice, Crabe, Persée), sinon une forme supposée. Orion, l'Aigle et la Carène : relief seulement estimé, donc rotation limitée |
| Étoiles en 3D | Couleur tirée de la température mesurée, un peu renforcée ; durée du tour mesurée pour les naines rouges. Taches et bulles inventées |
| Couples d'étoiles en 3D | Forme de l'étoile (lobe de Roche) et chute du gaz calculées à partir des masses publiées. Disque simplifié |
| Trous noirs en 3D | Trajets de lumière calculés selon la relativité générale, sans rotation du trou noir. Le fond est le ciel de la page. Couleur du disque inventée |
| Comète Encke | Position calculée d'après les éléments orbitaux du [JPL](https://ssd.jpl.nasa.gov/horizons/), à 1,1 seconde d'arc près sur quinze dates contrôlées entre décembre 2026 et mars 2027. L'éclat suit la formule de la [British Astronomical Association](https://britastro.org/) : c'est une prévision, à une ou deux magnitudes près. Sa queue est dessinée du bon côté, à l'opposé du Soleil, mais bien plus visible que la vraie |
| Sondes lointaines et voiture de l'espace | Position et vitesse du 1er janvier 2027 d'après [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/), prolongées par le calcul. Écart avec Horizons sur 22 dates : moins de 0,01° pour les sondes de 2020 à 2050, moins de 0,1° pour la voiture de 2021 à 2033. Avant 2020, après 2060, et après 2034 pour la voiture, la page ne les montre pas. Le symbole est inventé : aucune n'est visible, même au télescope |
| Rapprochements | Calculés vus de ton lieu, pendant la nuit et astres levés. Lune à moins de 5°, planètes entre elles à moins de 2° |
| Meilleure nuit de la semaine | Une note du projet : surtout les nuages, puis la Lune et ce qu'il y a à voir. Au-delà de trois jours, une prévision de nuages est fragile |
| Aurores | Indice Kp prévu par la [NOAA](https://www.swpc.noaa.gov/products/planetary-k-index) (`aurores.json`, quatre fois par jour), comparé à la latitude magnétique de chaque lieu (modèle IGRF). Les seuils sont prudents et propres au projet. Le voile dessiné est inventé, sauf sa direction et sa hauteur |
| La Lune et les planètes en 3D | Face visible, éclairage, inclinaison et anneaux calculés pour l'heure affichée. Surfaces d'après les cartes de LRO, MESSENGER, Magellan, Viking, Cassini, Voyager et Galileo. Les nuages de Jupiter datent de décembre 2000 |
| Saturne en 3D | Éclat des anneaux et bandes mesurés sur des photos de Cassini, opacité des anneaux approchée. Pas de petits nuages : aucune carte libre et réelle n'existe |
| Vénus, Uranus et Neptune en 3D | Couleur réaliste, dessin des nuages inventé |
| Étoiles nommées en 3D | Températures, tailles, aplatissement et orbites mesurés, repris des fiches de Wikipédia en anglais, qui citent les études. Surfaces inventées. Pour Deneb et l'étoile polaire, la distance vient d'études de 2026 et de 2024. La taille de Deneb, de Hadar et d'Alphératz est déduite de leur éclat |
| Pluton et Charon, en photo et en 3D | Cartes de l'USGS, faites avec les images de New Horizons, en noir et blanc. Le globe est calculé pour cette page. La face vue de loin est floue ; ce que la sonde n'a pas vu reste noir sur les photos, uni et sombre en 3D. Les deux globes ont la même taille à l'écran, alors que Charon est moitié moins large. La vue du couple, elle, est à l'échelle : tailles, masses et distance de la [fiche de la NASA](https://nssdc.gsfc.nasa.gov/planetary/factsheet/plutofact.html), orbite prise circulaire, lumière choisie |
| Éclipses d'Algol | Calculées à partir des tailles et des températures : magnitude 3,3 au plus creux, contre 3,4 observée |
| Orbite de S2 | Calculée avec les mesures de la collaboration GRAVITY |
| Sons | Calculés à partir de mesures, souvent montés de plusieurs octaves, et la page dit de combien. Le bruit des explosions est inventé : l'espace est silencieux |
| Étoiles filantes à l'écran | Tirées au hasard, 30 fois plus vite que dans la réalité. Leur fréquence suit l'essaim du moment, et elles partent bien de son radiant |
| Supernova de Bételgeuse | Imaginaire, avec l'éclat que prévoient les simulations |
| Lune | Agrandie 5 fois. Face d'après la carte de la sonde LRO (NASA), avec le balancement et l'inclinaison du moment, contraste renforcé |
| Visite guidée | Heures et directions calculées. L'intérêt de chaque astre est un choix de l'auteur, et la visibilité une estimation |
| Voie lactée | Stylisée, le long du vrai plan galactique |
| Relief de Grenoble, Perpignan, Chamonix, Pau, Grenade et La Réunion | Stylisé, mais les sommets nommés sont dans leur vraie direction et à leur vraie hauteur. La page signale un astre qu'il cache |
| Relief de Narbonne | À l'échelle : horizon calculé tous les 4° d'après les altitudes de l'IGN, avec la courbure de la Terre et la réfraction. Bâtiments et arbres réels ignorés ; les pins sont décoratifs |
| Relief de Nice | Stylisé : collines au nord, mer au sud |
| Relief ailleurs | Collines inventées |
| Heures de lever et de coucher | Pour un horizon dégagé : en montagne, l'astre apparaît plus tard |
| Pins, sapins et palmiers | Inventés |
| Météo | Ignorée |

`outils/verifier-science.cjs` compare les calculs de la page à des références figées, à chaque modification. Pires écarts mesurés le 27 décembre 2026 :

| Ce qui est comparé | À quoi | Pire écart |
| --- | --- | --- |
| Soleil, Lune et planètes, de 1800 à 2050, vus de cinq lieux | [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) | 0,006° |
| Sondes et comète Encke | JPL Horizons | 0,002° |
| Instant des 452 éclipses de 2001 à 2100 | [Catalogues de la NASA](https://eclipse.gsfc.nasa.gov/) | 15 secondes |
| Éclipses de Soleil vues d'une ville, début, maximum et fin | [Skyfield](https://rhodesmill.org/skyfield/) | 15 secondes, une minute au ras de l'horizon |
| Levers et couchers | Skyfield | 3 secondes |
| Quartiers de Lune | Skyfield | 50 secondes |
| Satellites : direction dans le ciel | [sgp4](https://pypi.org/project/sgp4/) et Skyfield | 0,001° |
| Satellites : entrée dans l'ombre de la Terre | géométrie d'une Terre aplatie | 16 secondes |

Vers 2100, personne ne sait prévoir la rotation de la Terre à la minute : l'écart avec le JPL monte à 0,03° pour la Lune. Pour les vues en 3D, la longitude visible de Mercure, de Mars et de Jupiter tombe à 0,1° près sur celle du JPL (Horizons, 24 décembre 2026). `outils/verifier-planetes.py` contrôle, avec [PyEphem](https://rhodesmill.org/pyephem/), la Lune, les anneaux de Saturne et les lunes de Jupiter.

## L'essayer sur un vrai téléphone

Les essais automatiques ouvrent la page dans les moteurs de Chrome, Firefox et Safari, mais sur un ordinateur. Personne ne l'a encore essayée sur un iPhone, sur un téléphone Android modeste (3 ou 4 Go de mémoire), ni avec VoiceOver ou TalkBack : c'est l'aide la plus utile aujourd'hui.

1. Ouvre la page, attends trente secondes, recharge-la, puis coupe le réseau et rouvre-la.
2. Avec un lecteur d'écran, parcours les boutons un par un : chacun doit dire son nom.
3. [Raconte](https://github.com/Torvast/ciel-de-narbonne/issues/new) : le modèle du téléphone, sa version, ce que tu as fait, ce que tu attendais, ce qui s'est passé.

## Le lancer chez soi

Aucune compilation. Il faut seulement un petit serveur local, car la page charge ses données avec `fetch` :

```sh
python3 -m http.server 8000
```

Puis ouvrir <http://localhost:8000>.

Pour ajouter une ville, ajoute une ligne dans `lieux.js` : identifiant, nom, titre, latitude, longitude, fuseau horaire, puis noms anglais et espagnol s'ils diffèrent. Pour lui donner un paysage, ajoute une entrée dans `LAND`, dans `index.html`.

`python3 outils/essais.py chromium` (ou `firefox`, `webkit`) ouvre la page dans un vrai navigateur et la secoue : langues, liens directs, agenda, tailles d'écran, gestes au hasard. GitHub le fait dans les trois moteurs à chaque modification et une fois par semaine (`.github/workflows/essais.yml`).

Après un changement de texte, `node outils/verifier-espagnol.cjs` dit ce qui manque en espagnol. Avant d'envoyer, `node outils/avant-envoi.cjs` fait les vérifications rapides en deux secondes, sans navigateur.

## Fichiers

- `index.html` : toute l'application
- `textes.js` : les textes de l'interface, en français et en anglais, avec les mêmes clés
- `espagnol.js` : tout l'espagnol, interface et fiches, chargé seulement quand on le choisit
- `lieux.js` : les villes, leurs coordonnées et leurs noms dans les trois langues
- `communes.js` et `communes.txt` : les communes de France, lues seulement quand on cherche un nom. Une fois par semaine, un robot (`.github/workflows/communes.yml`, `outils/rafraichir-communes.py`) vérifie que les 161 villes sont les mêmes que dans [Le puits de Mímir](https://github.com/Torvast/puits-de-mimir) et reprend sa liste de communes ; une différence ouvre un ticket
- `merveilles.js` : naissances, morts et explosions d'étoiles, naines rouges et trous noirs, avec leurs textes
- `recits.js` : les récits, les crédits des photos et les étapes des animations
- `sources.js` : les pages auxquelles chaque récit a été comparé, et la date de la dernière relecture
- `outils/relecture.cjs` et `outils/relecture.json` : le registre des relectures. Chaque texte y a son empreinte et ses jours de vérification. Un texte nouveau ou modifié passe en tête ; ce qui se périme est revu toutes les deux semaines ; un texte confirmé trois fois sur près de trois mois n'est plus revu que deux fois par an, puis une
- `outils/verifier-lisezmoi.cjs` et `.github/workflows/lisezmoi.yml` : à chaque modification et une fois par semaine, un robot recompte les nombres annoncés dans les trois README et vérifie que chaque fichier y est présenté et que chaque image a son auteur et sa licence
- `outils/verifier-science.cjs` et `outils/references.json` : le contrôle scientifique et ses références figées. `outils/fabriquer-references.py` dit d'où elles viennent et comment les refaire
- `films.js` : les animations, dessinées en direct
- `vue3d.js` : le moteur des vues en trois dimensions (WebGL, sans bibliothèque)
- `modeles.js` : les mesures, les sources et les textes de ces vues, des sons et des vidéos
- `astres.js` : la Lune, les planètes et les étoiles nommées : mesures, récits, et calcul de la face tournée vers nous
- `neige.js` : la neige des fêtes, posée sur les rebords de l'interface
- `sons.js` : les sons, calculés en direct, sans fichier audio
- `satellites.js`, `orbites.min.js` et `satellites.csv` : les satellites, le calcul de leurs orbites et leurs données. Un robot GitHub (`.github/workflows/satellites.yml`) télécharge les nouvelles orbites et le calendrier des décollages quatre fois par jour, les contrôle (`outils/rafraichir-satellites.py`, `outils/rafraichir-lancements.py`) et les enregistre. Pour l'arrêter : onglet Actions, « Orbites des satellites », puis « Disable workflow »
- `essaims.js`, `trains.csv` et `essaims.bin` : les trains de satellites et l'ensemble des grands réseaux, tenus à jour par le même robot (`outils/rafraichir-trains.py`)
- `nuages.js`, `nuages.json` et `nuages-france.json` : les nuages prévus, pour les villes et, tous les demi-degrés, pour les villages de France. Un robot à part (`.github/workflows/nuages.yml`, `outils/rafraichir-nuages.py`) les prépare quatre fois par jour, sans aucun paquet à installer
- `aurores.js` et `aurores.json` : où une aurore est possible. Le même robot relève l'indice magnétique (`outils/rafraichir-aurores.py`) ; `outils/latitudes-magnetiques.py` a servi à calculer la latitude magnétique des villes. `outils/guetter-aurores.py` ouvre un ticket quand une aurore est à guetter à Narbonne ; `--essai` rejoue les tempêtes de mai 2024, juin 2025 et janvier 2026
- `tcrb.js` et `tcrb.json` : T Coronae Borealis a-t-elle explosé ? Le même robot le demande à la NASA (`outils/surveiller-tcrb.py`) : rayons gamma du satellite Fermi, et circulaires des astronomes. Une source sur deux, la page dit « peut-être » ; les deux, elle l'annonce. Un ticket prévient alors le propriétaire. L'éclat affiché suit l'explosion de 1946
- `carnet.js` : le carnet « Je l'ai vu », gardé dans le navigateur
- `endroits.js` et `endroits.txt` : « Où observer », le choix et la liste des endroits, lue seulement à l'ouverture. `outils/choisir-endroits.py` l'a préparée ; `outils/endroits-ailleurs.txt` est la liste relue pour l'Espagne et le reste du monde, `outils/endroits-locaux.txt` celle des coins conseillés sur place
- `cometes.js` : l'orbite et l'éclat prévu de la comète Encke
- `clubs.js` : les associations d'astronomie montrées dans « Où observer », avec la date de leur vérification
- `grandes-aurores.js` : la page « Les aurores » : les grandes aurores du passé et ce que le ciel en montre, les périodes favorables, les couleurs et les autres planètes. Les légendes sont dans Le puits de Mímir
- `voyageurs.js` : les sondes lointaines et la voiture de l'espace, leur position et leurs récits. `outils/verifier-voyageurs.cjs` compare le calcul aux positions publiées par la NASA
- `.github/FUNDING.yml` : le bouton « Sponsor » du dépôt
- `.github/workflows/essais.yml` et `outils/essais.py` : le banc d'essai dans trois navigateurs
- `.github/workflows/publier.yml` et `outils/publier.py` : la mise en ligne. Le site sert la dernière version dont les essais ont réussi, avec les relevés les plus frais des robots : une version en cours d'essai n'est pas en ligne, et les orbites ou les nuages ne l'attendent pas
- `.github/workflows/gardien.yml` et `outils/gardien.py` : un second robot. Toutes les deux heures, il vérifie l'âge et la forme de ces données, que le site les sert bien et que chaque robot démarre encore seul. Il relance ce qui a pris du retard
- `outils/alerte.py` : l'alerte commune aux robots. Un robot en panne est relancé seul une fois. Une seconde panne, un retard qui gênerait la page ou un robot muet ouvre un ticket au nom du propriétaire, que GitHub prévient ; le ticket se referme seul. Pour essayer l'alerte : onglet Actions, « Gardien des données », « Run workflow », case « Envoyer une alerte d'essai ». `outils/essai-alerte.py` vérifie qu'une première panne n'ouvre pas de ticket
- `lancements.js`, `lancements.json` et `terres.json` : les décollages, leur calendrier et les côtes du planisphère
- `espace.js` : les photos de l'espace et leurs crédits, les fiches des fusées et l'éphéméride « Ce jour-là dans l'espace »
- `agenda.js` : les rendez-vous à ajouter à son agenda. `decollages.ics`, l'agenda auquel on s'abonne, est refait à chaque relevé par `outils/agenda_decollages.py`
- `stations.js` et `images/*.bin` : les fiches des stations et des vaisseaux, et leurs modèles 3D (fabriqués par `outils/generer-modeles.py` et `outils/generer-modeles-histoire.py`)
- `figures.js` : l'histoire des 88 constellations
- `epoques.js` : leur passé, trois langues ensemble, et la liste de leurs images ; lu seulement à l'ouverture d'une fiche de constellation
- `guide.js` : les astres de la visite guidée et leurs conseils
- `eclipses.js` : les éclipses de Soleil vues d'un lieu, et la fiche du Soleil
- `images/` : les photos, réduites, les petits films des sondes (`film-*`) et les cartes des planètes (`carte-*.webp`)
- `etoiles.json` : une étoile par ligne, `[ascension droite, déclinaison, magnitude, indice de couleur, nom]`, en degrés J2000
- `constellations.json` : nom, position, rang et tracé de chaque constellation
- `astronomy.browser.min.js` : la bibliothèque de calcul, version 2.1.19
- `polices/` : Alegreya et Alegreya Sans
- `hors-ligne.js` et `manifest.webmanifest` : fonctionnement sans réseau et installation. `empreintes.json` : l'empreinte de chaque fichier gardé, pour refuser un fichier périmé et ne pas retélécharger ce qui n'a pas changé
- `outils/politique.cjs` : la politique de sécurité et l'empreinte de la version (« ?v= ») écrites dans `index.html`, et `empreintes.json`, calculés d'après le contenu des fichiers. À relancer avec `--ecrire` après chaque retouche de la page ou d'un de ses scripts ; les essais le rappellent en cas d'oubli
- `VERSIONS.md` et `outils/verifier-version.cjs` : la liste des versions, dans les trois langues, et le contrôle qui refuse une page modifiée dont le numéro n'a pas monté
- `outils/avant-envoi.cjs` : lance d'un coup, à la main, les vérifications rapides avant d'envoyer une modification
- `CLAUDE.md` et `.claude/skills/publier/SKILL.md` : les règles du projet et la marche à suivre pour le mettre en ligne, lues par Claude
- `outils/essais-hors-ligne.py` : l'essai du mode hors ligne, serveur coupé, dans les trois navigateurs
- `outils/essais-voisins.py` : l'essai des deux sites ensemble, ce ciel et le puits, qui partagent la même adresse : première visite, serveur coupé, mises à jour simultanées ou ratées
- `outils/generer-donnees.cjs` : régénère les deux fichiers de données

## Son jumeau

[Le puits de Mímir](https://torvast.github.io/puits-de-mimir/) ([code](https://github.com/Torvast/puits-de-mimir)) montre le même ciel, mais reflété dans l'eau d'un puits, où chaque étoile donne l'année où sa lumière est partie. Les deux pages se renvoient l'une à l'autre en gardant le lieu, la nuit et la minute.

Elles partagent pour cela le même format de lien, `#ville-AAAA-MM-JJ-HHMM`, à garder identique des deux côtés, comme la liste des lieux. Le choix de la langue est partagé : français, anglais ou espagnol. La date est celle du soir : une heure d'avant midi désigne le lendemain matin. Le puits couvre les années 1800 à 2050, le ciel 1800 à 2100.

## Soutenir ce ciel

Le site est gratuit et sans publicité. Pour aider Torvast à continuer, on peut le soutenir sur [GitHub Sponsors](https://github.com/sponsors/Torvast), une seule fois ou chaque mois. Il faut un compte GitHub.

## Licence

Le projet est sous [licence MIT](LICENSE) : tu peux le réutiliser et en faire le ciel de ta ville. Les données d'étoiles, les polices et les photos gardent leur propre licence, voir ci-dessous.

## Crédits

### Contributeurs

- **[Torvast](https://github.com/Torvast)** : la carte blanche, la direction, les essais sur téléphone et sur Firefox, la publication et bien des idées : étoiles filantes, vie et mort des étoiles, trous noirs, vraies photos, vues en trois dimensions, sons, zodiaque, satellites et stations, décollages et leur bouton « Événements », vitesses du temps, trains Starlink et Amazon Leo, robots, espagnol, choix des villes, rendez-vous à mettre dans son agenda, photos des stations et des fusées, images à partager, relief de Narbonne à l'échelle, nuages de la nuit dans le respect de la vie privée, alertes quand un robot tombe en panne, mêmes lieux que dans Le puits de Mímir, et neige des fêtes.
- **[Claude](https://github.com/claude)**, l'IA d'Anthropic : l'idée de départ, le dessin, les calculs, les textes dans les trois langues, le code, les robots, les essais, la veille, et les idées du ciel à venir : comète, rapprochements, meilleure nuit, aurores, compte à rebours, planètes au plus beau, carnet et alerte T Coronae Borealis.

Les enregistrements signés `github-actions[bot]` sont ceux du robot qui rafraîchit les données.

### Sources

- Calculs : [Astronomy Engine](https://github.com/cosinekitty/astronomy) de Don Cross, licence MIT, reproduite dans [LICENCES-TIERCES.md](LICENCES-TIERCES.md)
- Photos des constellations : Eckhard Slawik, NOIRLab/NSF/AURA, M. Zamani, licence CC BY 4.0, avec les gravures de Johannes Hevelius (1690). Manuscrit d'al-Sufi : The Metropolitan Museum of Art, New York, CC0
- Origine des constellations : textes écrits pour la page, comparés à [Star Tales](http://www.ianridpath.com/startales/contents.html) d'Ian Ridpath
- Récits des étoiles, des nébuleuses, des planètes et des stations : textes écrits pour la page, relus les 24 et 25 décembre 2026 et comparés à des pages de la NASA, de l'ESA, de l'ESO, aux portraits d'étoiles de Jim Kaler, à des articles et à Wikipédia. Chaque fiche relue donne ses liens, rangés dans `sources.js`
- Étoiles et constellations : données adaptées de [d3-celestial](https://github.com/ofrohn/d3-celestial) d'Olaf Frohn, licence BSD 3 clauses, reproduite dans [LICENCES-TIERCES.md](LICENCES-TIERCES.md)
- Photos : NASA, ESA, CSA, ESO et la collaboration Event Horizon Telescope. Le crédit exact est affiché sous chaque image, et la liste complète est dans [LICENCES-TIERCES.md](LICENCES-TIERCES.md). Aucun de ces organismes n'a participé au projet ni ne le cautionne
- Décollages : [Launch Library 2](https://thespacedevs.com/llapi), de The Space Devs
- Coordonnées des villes ajoutées en décembre 2026 : [GeoNames](https://www.geonames.org/), licence CC BY 4.0
- Communes de France : noms et ordre d'après l'[Insee](https://www.insee.fr/fr/statistiques/1893255), centres d'après l'IGN ([API Découpage administratif](https://www.data.gouv.fr/dataservices/api-decoupage-administratif-api-geo)), Licence Ouverte 2.0 ; collectivités d'outre-mer d'après [Wikidata](https://www.wikidata.org/), domaine public (CC0)
- Où observer : points de vue, plages, routes et parkings de la [BD TOPO de l'IGN](https://geoservices.ign.fr/bdtopo), Licence Ouverte 2.0 ; autres lieux d'après [Wikidata](https://www.wikidata.org/) (CC0) et [GeoNames](https://www.geonames.org/) (CC BY 4.0) ; lumières de nuit [Black Marble 2016](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/) de la NASA ; relief Copernicus GLO-90, mention complète dans [LICENCES-TIERCES.md](LICENCES-TIERCES.md)
- Horizon de Narbonne : altitudes [RGE ALTI de l'IGN](https://geoservices.ign.fr/rgealti), Licence Ouverte 2.0
- Côtes du planisphère : [Natural Earth](https://www.naturalearthdata.com/), domaine public
- Nuages : calculés d'après le [Global Forecast System de la NOAA](https://registry.opendata.aws/noaa-gfs-bdp-pds/), données d'utilisation libre. La NOAA ne cautionne pas ce projet
- Aurores : indice Kp prévu par le [centre de météo de l'espace de la NOAA](https://www.swpc.noaa.gov/), domaine public ; champ magnétique d'après le modèle [IGRF](https://www.ncei.noaa.gov/products/international-geomagnetic-reference-field), calculé avec [ppigrf](https://github.com/IAGA-VMOD/ppigrf), licence MIT
- Comète : éléments orbitaux de [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/), formule d'éclat de la [British Astronomical Association](https://britastro.org/)
- Sondes lointaines : positions de [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) (NASA) ; modèles de Voyager et de Pioneer : [NASA 3D Resources](https://github.com/nasa/NASA-3D-Resources) ; photos et films : NASA, JPL-Caltech, Ames, centres Kennedy et Marshall ; photo de la voiture : SpaceX, CC0. Pluton et Charon : NASA/Johns Hopkins APL/SwRI/LPI, [cartes de l'USGS](https://astrogeology.usgs.gov/search/map/pluto_new_horizons_lorri_mvic_global_mosaic_300m), domaine public. Les images du site de l'université Johns Hopkins, réservées à un usage non commercial, ne sont pas utilisées
- Satellites : orbites de [CelesTrak](https://celestrak.org/) (T.S. Kelso), calcul par [satellite.js](https://github.com/shashwatak/satellite-js), licence MIT
- Polices : Alegreya et Alegreya Sans, de Juan Pablo del Peral (Huerta Tipográfica), licence OFL 1.1, reproduite dans [polices/](polices/)
