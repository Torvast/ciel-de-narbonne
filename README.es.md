# El cielo de Narbona

*[Lire en français](README.md) · [Read this in English](README.en.md)*

[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-blue)](LICENSE) [![Órbitas y despegues](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/satellites.yml/badge.svg)](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/satellites.yml) [![Guardián de los datos](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/gardien.yml/badge.svg)](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/gardien.yml) [![Nubes y auroras](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/nuages.yml/badge.svg)](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/nuages.yml) [![Ciudades y municipios](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/communes.yml/badge.svg)](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/communes.yml) [![Pruebas](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/essais.yml/badge.svg)](https://github.com/Torvast/ciel-de-narbonne/actions/workflows/essais.yml) [![Apoyar](https://img.shields.io/badge/Apoyar-%E2%99%A5-a8325f?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/Torvast)

Un pequeño planetario en el navegador: el cielo nocturno sobre Narbona, o sobre otro lugar, calculado para la noche que elijas.

**[Abrir el cielo en español](https://torvast.github.io/ciel-de-narbonne/?lang=es)** · [Madrid](https://torvast.github.io/ciel-de-narbonne/?lang=es#madrid-2026-12-25-2200) · [Barcelona](https://torvast.github.io/ciel-de-narbonne/?lang=es#barcelona-2026-12-25-2200) · [Sevilla](https://torvast.github.io/ciel-de-narbonne/?lang=es#sevilla-2026-12-25-2200) · [Las Palmas](https://torvast.github.io/ciel-de-narbonne/?lang=es#las-palmas-de-gran-canaria-2026-12-25-2200)

[![La Luna llena sobre los pinos, entre las constelaciones de invierno](apercu.png)](https://torvast.github.io/ciel-de-narbonne/?lang=es)

Nació la noche del 23 al 24 de diciembre de 2026, la de la luna llena más cercana a la Tierra del año.

## Novedades

Todo se hizo en cinco días, del 23 al 27 de diciembre de 2026. De lo más reciente a lo más antiguo:

- **La alerta de auroras de Narbona**: cuatro veces al día, el robot de las auroras mira si se anuncia o se mide una tormenta magnética muy fuerte (nivel G4 de la NOAA). Ese día abre un aviso en GitHub que dice cuándo mirar y cuántas nubes se esperan, y luego lo cierra solo. GitHub se salta a veces una pasada: el aviso puede llegar con varias horas de retraso. La página «Las auroras» también lo dice, para cada lugar donde la prudencia la haría callar. Nació de una pregunta de Torvast.
- **Las grandes auroras en el cielo**: cada una tiene su botón «Ver esta aurora en el cielo». La página va al lugar y a la hora de los testigos, con la Luna, los planetas y las estrellas de aquella noche; el velo de color es una evocación, y la página dice cuándo la hora es elegida. Desde ahí se abren sus fotos o sus películas cuando existen, se pasa a la siguiente o se vuelve a casa. En la previsión, cada ciudad donde es posible una aurora lleva a su cielo, a la mejor hora. Una idea de Torvast.
- **Veintiocho asociaciones de astronomía** en «Dónde observar», en el sur de Francia, de Tarbes a Nimes y de Rodez a Collioure, cada una confirmada por dos fuentes el 27 de diciembre de 2026, con un enlace a sus fechas. Una petición de Torvast.
- **Las auroras de los demás planetas**, de Mercurio a Neptuno: cada uno tiene su parte «Sus auroras» en la ficha que se abre desde el mapa del cielo, con un botón que lleva directamente a ella, y su sección en la página «Las auroras». Tres películas de las sondas MAVEN, Juno y Cassini, la primera aurora fotografiada desde el suelo de Marte, Urano por el Hubble, Neptuno por el Webb. Para Mercurio y Venus no se ha encontrado ninguna imagen a la vez real y libre, y la página lo dice. Una idea de Torvast.
- **Las auroras, de ayer a mañana**: una página reúne la previsión de la noche, las épocas más favorables, sin fecha prometida, y doce grandes auroras del pasado, desde Gassendi en 1621 hasta enero de 2026. Tres se anotaron desde Narbona en 1780. Con fotos y dos pequeñas películas de la NASA y el porqué de los colores. Botón «Las auroras» del panel «Más». Sus leyendas las cuenta El pozo de Mímir.
- **Listas que se pliegan**: en «Más» y en «Eventos», la próxima cita queda a la vista y lo demás se ordena en secciones que un pequeño «+» despliega. En «Dónde observar», las asociaciones van primero y después los lugares, plegados bajo su nombre y su distancia.
- **Un cielo que también se sigue de oído y con el teclado**: para un lector de pantalla, la página dice con palabras hacia dónde miras y dónde están la Luna, los planetas y las estrellas más brillantes. Una pequeña cruz marca el centro, e Intro elige el astro que hay ahí. En un móvil modesto, el cielo se dibuja con menos detalle mientras se mueve y luego vuelve a ser nítido: va mucho menos a tirones.
- **Una página que se protege sola**: el navegador tiene la orden escrita de rechazar cualquier llamada a otro sitio y cualquier script o estilo ajeno a la página. El modo sin conexión también es más sólido: teléfono lleno, red muy lenta o página recién actualizada, ya no mezcla archivos ni olvida el español. Una prueba corta de verdad la red en cada cambio.
- **Un cielo comprobado con cálculos**: más de 3000 posiciones, horas, eclipses y pasos comparados con la NASA, el JPL y un segundo cálculo independiente, en cada cambio (`outils/verifier-science.cjs`). Ya ha servido: un satélite cuya órbita es demasiado antigua deja de mostrarse, y la página avisa de que una estación puede adelantarse o retrasarse diez minutos en una semana si enciende sus motores.
- **Dónde observar**: para cada lugar del sitio, de tres a cinco rincones más oscuros y despejados a menos de 60 km, con la distancia, la dirección, el aparcamiento, el lado de las luces y los cierres de los montes en verano. Alrededor de Narbona, rincones recomendados por alguien de allí y el observatorio de la asociación de astronomía; en el resto de Francia, un enlace al directorio de clubes. Una idea de Torvast. Botón «Dónde observar» del panel «Más».
- **Plutón y Caronte, una pareja**: los dos mundos a su tamaño y a su distancia reales, girando alrededor de su punto común, en el vacío que los separa. Su posición se calcula a partir de las masas, según la [ficha de la NASA](https://nssdc.gsfc.nasa.gov/planetary/factsheet/plutofact.html).
- **Siempre la noche correcta**: una página que se deja abierta pasa sola al día siguiente, la visita guiada empieza a la hora que es y cada noche lleva sus dos fechas («noche del 25 al 26»).
- **Plutón y Caronte, para girar con el dedo**: los mismos mapas en dos globos en tres dimensiones, desde el corazón de Plutón hasta la cara que la sonda solo vio de lejos. La parte que quedó en la noche se deja lisa y oscura, sin relieve inventado.
- **Plutón y Caronte, por fin**: el mapa hecho con las imágenes de New Horizons, que el USGS clasifica como dominio público, puesto sobre un globo. Y la Pioneer 11 de verdad: la sonda antes de partir, su despegue, y Júpiter y Saturno tal como los fotografió. Mapas: NASA/Johns Hopkins APL/SwRI/LPI, [USGS](https://astrogeology.usgs.gov/search/map/pluto_new_horizons_lorri_mvic_global_mosaic_300m).
- **Todos los relatos releídos juntos**: contradicciones corregidas (la distancia de Deneb y de la estrella polar, la forma de Altair, las lunas de Saturno...), y ninguna ficha se apoya ya en una sola fuente. Las distancias de las estrellas con nombre también se han comparado con un catálogo basado en Hipparcos.
- **Las sondas lejanas**: Voyager 1 y 2, Pioneer 10 y 11 y New Horizons en su verdadero lugar en el cielo, más el coche lanzado en 2018. Su distancia avanza en directo, con el día y la hora en que les llegaría un saludo, una vista desde arriba a escala y un modelo que se puede girar. Botón «Sondas lejanas» del panel «Más». Posiciones: JPL Horizons (NASA). Modelos de Voyager y Pioneer: NASA 3D Resources.
- **Imágenes y pequeñas películas de las sondas**: el disco dorado y su montaje, el volcán de Ío, el punto azul pálido, las nubes de Júpiter en movimiento, un vuelo sobre Miranda, la partida de New Horizons, el coche delante de la Tierra. Todas libres, con su autor, mudas y guardadas en este sitio. Las imágenes del sitio de la Universidad Johns Hopkins, reservadas a un uso no comercial, no se usan.
- **44 relatos de estrellas revisados**: solo se apoyaban en Wikipedia. Se han comparado con los retratos de estrellas de Jim Kaler (Universidad de Illinois), con artículos científicos y con páginas de la NASA o de la ESO, y se han corregido y ampliado. Las fichas de las sondas ganan los volcanes de Ío, el punto azul pálido, los géiseres de Tritón y el salpicadero del coche.
- **Un calendario con mejores fuentes**: 25 fechas de «Tal día como hoy en el espacio» solo se apoyaban en Wikipedia. Se han comparado con páginas de la NASA, la ESA, las agencias japonesa, india y china, el CNRS o artículos científicos, y se han corregido y ampliado.
- **Las constelaciones a lo largo de los siglos**: para cada una de las 88, una foto real de su rincón de cielo, lo que veían allí los babilonios, los árabes o los navegantes, y sus estrellas para escucharlas una a una. En la mayoría, el grabado de 1690 se posa sobre la foto; en 44, una página de un manuscrito iraní del siglo XV. Fotos: Eckhard Slawik, NOIRLab/NSF/AURA, M. Zamani, CC BY 4.0. Manuscrito: The Metropolitan Museum of Art, CC0.
- **Júpiter, Marte y Saturno en su mejor momento**: la noche en que cada uno pasa más cerca de la Tierra, en «Eventos» y en el panel «Más», con una cita para tu calendario. Júpiter el 11 de febrero de 2027, Marte el 19.
- **El cuaderno «Lo he visto»**: toca un astro, anótalo y encuentra la lista en «Mi cuaderno», en el panel «Más». Se queda en tu dispositivo: no se envía nada, y con «Mi ubicación» no se anota el lugar. Puedes guardar una copia y recuperarla en otro dispositivo.
- **La alerta T Coronae Borealis**: cuatro veces al día, un robot pregunta a la NASA si la estrella ha explotado. Ese día, la página lo anuncia y la enciende en el cielo. Su brillo se estima a partir del de 1946.
- **La nieve de las fiestas**: una capa fina sobre los bordes de la interfaz, que gana unos píxeles en unos diez minutos, y algo de blanco en el horizonte, para las noches del 1 de diciembre al 6 de enero. Ya no hay copos delante del cielo: se confundían con estrellas o satélites. Un botón del panel «Más» la apaga. Es un adorno: no anuncia el tiempo. Una idea de Torvast.
- **Todos los municipios de Francia**, como en El pozo de Mímir: escribe el nombre en el buscador. Las nubes también, incluso lejos de las ciudades.
- **¿Un error, una idea?**: un enlace al final del menú para escribirnos, por correo o en GitHub.
- **El cielo que viene**: el cometa Encke en enero de 2027, los acercamientos de la Luna y los planetas, y la cuenta atrás del eclipse del 2 de agosto de 2027, en «Eventos».
- **La mejor noche de la semana**: siete noches comparadas, con las nubes, la Luna y lo que hay que ver.
- **Las auroras**, previstas según datos de la NOAA y dibujadas en el cielo cuando son posibles.
- **Las nubes de la noche**: en la frase de la noche y hora a hora, para las 161 ciudades, según datos de la NOAA.
- **Compartir el cielo**: una imagen en formato historia, publicación, cuadrado u horizontal, creada en tu dispositivo.
- **La noche en una frase**, nada más abrir la página: la Luna y lo que merece la pena mirar.
- **Narbona a escala**: el horizonte sigue las altitudes reales, y el Canigó sube 1,5°.
- **Fotos de las estaciones, los cohetes y los satélites**, todas libres de derechos o con licencia abierta, con su autor, y una ficha para diez cohetes.
- **Tal día como hoy en el espacio**: 79 aniversarios, desde la estrella de 1054 hasta Artemis II.
- **Calendario**: un paso, un eclipse o un despegue se añade a tu calendario, con un enlace que vuelve a abrir la página en el momento justo. También puedes suscribirte a todos los despegues.
- **Banco de pruebas**: la página se prueba en los motores de Chrome, Firefox y Safari después de cada cambio.
- **Español**, y 125 ciudades más, sobre todo en Francia y España.
- **Trenes de satélites** de Starlink, Amazon Leo y Guowang, y los miles de satélites de cinco grandes redes.
- **Robots** que mantienen los datos al día, se vigilan entre ellos y avisan si algo falla.
- **Eventos**: despegues de todo el mundo, paseos espaciales y directos oficiales.
- **Estaciones y naves** en 3D, del Sputnik a Tiangong, y satélites en tiempo real.
- **Constelaciones** que se tocan, el zodiaco e imágenes reales del Sol.
- **Visita guiada** de la noche, eclipses de Sol, búsqueda de astros y apuntado con el móvil.
- **Vistas en 3D, sonidos y fotos reales**: vida y muerte de las estrellas, agujeros negros, la Luna, los planetas y las estrellas con nombre.
- **El pozo de Mímir**, enlazado en los dos sentidos, en los tres idiomas y con las mismas 161 ciudades.

El sitio está en beta. Su número de versión, al final del panel «Más», lleva a la [lista de versiones](VERSIONS.md). Cada paso está en el [historial](https://github.com/Torvast/ciel-de-narbonne/commits/main/) (en francés).

## Qué se puede hacer

- Saber en una frase si la noche merece un vistazo: la Luna, los pasos de las estaciones, los planetas, las lluvias de estrellas. Se anuncian las nubes previstas, con el próximo claro; el botón «Nubes» las da hora a hora. También compara las siete próximas noches y, si hoy está cubierto, la frase dice a qué noche esperar.
- Buscar el cometa Encke, al alcance de unos prismáticos en enero de 2027 si cumple lo previsto: el botón «Eventos» lleva a la mejor noche desde tu lugar.
- Saber cuándo se acercan la Luna o dos planetas, y si esta noche es posible una aurora, donde estás o en otra parte.
- Leer la historia de las grandes auroras, saber por qué se ven rojas desde el sur y cuándo hay más posibilidades: «Las auroras», en el panel «Más».
- Seguir la visita guiada «Qué ver esta noche»: hasta ocho astros elegidos según el lugar, la estación, la Luna y la luz de las ciudades, con la hora, la dirección y un consejo para cada uno.
- Recorrer la noche, de la puesta a la salida del Sol, a la velocidad que quieras: desde el tiempo real hasta la noche entera en un minuto.
- Girar la vista con el dedo o el ratón y tocar una estrella, un planeta, la Luna o una constelación para conocer su historia. Están las 88 constelaciones.
- Escuchar los relatos leídos en voz alta: constelaciones, estrellas, planetas, satélites, cohetes y «Tal día como hoy en el espacio». El párrafo leído se ilumina. En «Qué ver esta noche», «Escuchar la visita» lee cada etapa, para no apartar los ojos del cielo. Hace falta una voz en español instalada en el dispositivo; el texto no sale de él.
- Comprobarlo por ti mismo: bajo los relatos y cada fecha de «Tal día como hoy en el espacio», «Las fuentes de este relato» abre las páginas con las que se han comparado, empezando por las de la NASA, la ESA y el ESO.
- Seguir los satélites, encendidos de entrada, o apagarlos: la página lo recuerda. Unos 150 de los más brillantes, con sus próximos pasos visibles desde tu lugar: en su sitio al segundo cuando la órbita es reciente, y retirados del cielo antes de que el error probable llegue a un minuto. Una estación que acaba de encender sus motores puede desviarse más.
- Ver pasar los trenes de satélites en los días siguientes a un lanzamiento. Como opción, mostrar de golpe los miles de satélites de cinco redes de internet (Starlink, Amazon Leo, OneWeb, Qianfan y Guowang), en el cielo y en un mapa del mundo.
- Leer la historia de la Estación Espacial Internacional, de Tiangong y de Hubble, darles la vuelta en 3D y saber qué naves están acopladas.
- Encontrar en el cielo las cinco sondas que abandonan el Sistema Solar y el coche del espacio, ver avanzar su distancia y leer su historia.
- Leer «Tal día como hoy en el espacio»: lo que ocurrió en la fecha elegida, con un enlace a la ficha del astro o de la nave.
- Ver en fotos las estaciones, diez cohetes y algunos satélites, con los próximos despegues de cada cohete.
- Abrir los eventos con el botón del cohete: próximos despegues de todo el mundo, paseos espaciales y pasos de las estaciones, con el enlace al directo oficial cuando existe.
- Elegir entre 161 lugares, 66 de ellos en España: todas las capitales de provincia, Ceuta, Melilla y otras ciudades conocidas; o cualquiera de los 34 963 municipios de Francia, con el buscador. Granada tiene su propio paisaje, con Sierra Nevada en su dirección y a su altura reales.
- Buscar una ciudad o un astro por su nombre, también los nombres corrientes («el Carro», «lucero del alba», «las Tres Marías»). Justo debajo, una lista muestra todo lo que está visible a la hora indicada.
- Apuntar al cielo con el móvil, con la pantalla encendida mientras usas la página y hasta diez minutos después del último toque, elegir la luz de las ciudades, resaltar el zodiaco o pasar al modo rojo, que cuida la visión nocturna.
- Localizar eclipses, lunas llenas, estrellas fugaces y planetas juntos, y seguir un eclipse de Sol visto desde el lugar elegido.
- Descubrir cómo nacen, mueren y explotan las estrellas, con fotos reales, animaciones, 110 vistas en tres dimensiones y sonidos calculados.
- Añadir una cita a tu calendario (un paso de la estación, un eclipse, un despegue), con un enlace que vuelve a abrir la página en el momento justo, o suscribirte a todos los despegues: `https://torvast.github.io/ciel-de-narbonne/decollages.ics`.
- Compartir el cielo que ves: historia (1080 × 1920), publicación (1080 × 1350), cuadrado (1080 × 1080) u horizontal (1600 × 900), con el lugar, la fecha, la hora y la noche en una frase. En el móvil, la imagen va a la aplicación que elijas.
- Encontrar dónde observar: algunos rincones despejados cerca del lugar elegido, pueblos incluidos, un enlace al mapa y algunos consejos antes de salir. Si no hay nada seguro cerca, la página lo dice.

  ![El mismo cielo como historia, publicación, imagen horizontal y cuadrada](images/partage.webp)


La página existe en francés, inglés y español. Sigue el idioma del navegador, y se puede cambiar en el panel «Más».

Hace falta un navegador de 2022 o más reciente: Safari 15.4, Firefox 98, Chrome 87 o equivalentes.

Con el teclado, las flechas giran la vista, `+` y `-` acercan o alejan, e Intro elige el astro del centro. Un lector de pantalla recibe una descripción del cielo con palabras; sigue las reglas de la web, y los botones N, E, S y O dicen hacia dónde miras, pero nadie la ha probado aún con un lector de pantalla real.

## Sin conexión

Después de una primera visita, la página también se abre sin conexión. Se puede instalar desde el menú del navegador («Añadir a la pantalla de inicio»).

- **Lo que se guarda**: la página entera, sus tres idiomas y sus cálculos, unos 2 MB. Las fotos, la lista de municipios franceses y la de lugares para observar se guardan una vez vistas. Los vídeos cortos, no.
- **Con conexión**, siempre tienes la última versión. Se copia junto a la anterior, archivo por archivo, cada uno comprobado, y solo la sustituye cuando está completa. Una actualización interrumpida, un teléfono lleno o dos pestañas abiertas no rompen nada.
- **Los datos de los robots** (órbitas, nubes, auroras, despegues) son los de tu última visita con conexión. Cuando son demasiado antiguos, ya no se muestran.
- **En iPhone, iPad y Mac**, Safari puede borrar lo que un sitio ha guardado, cuaderno incluido, tras siete días de uso sin volver a él ([explicación de WebKit](https://webkit.org/tracking-prevention/), en inglés). Una página instalada en la pantalla de inicio se libra, pero tiene su propio cuaderno: lleva allí una copia.
- **Para borrarlo todo**: los ajustes del navegador, datos del sitio `torvast.github.io`. También se borran el cuaderno y lo que guarda El pozo de Mímir, en la misma dirección.

## Privacidad

Ninguna cuenta, ningún rastreador. La propia página prohíbe al navegador llamar a otro sitio: solo te lleva a él un enlace que tú toques. Si das tu ubicación, se redondea a una décima de grado y se queda en tu navegador. Mantener la pantalla encendida no envía nada: la página se lo pide al navegador, que puede negarse. La página no carga nada de otro sitio: las fotos y las pequeñas películas de las sondas se guardan con ella, y una película solo se carga si la pones en marcha. Tampoco las nubes ni las auroras: un robot las prepara de antemano para todas las ciudades. El archivo de calendario se crea en tu navegador; el botón «Google Calendar» pasa el evento a Google, con el nombre de la ciudad, solo cuando lo tocas. «¿Un error, una idea?» prepara un mensaje con el cielo mostrado, la versión, el navegador y el tamaño de la pantalla: lo relees, y nada se envía sin ti. Las sondas lejanas no cambian nada: su posición se calcula en tu dispositivo, y nunca se contacta con la NASA.

«Dónde observar» elige los lugares en tu dispositivo, en una lista que viene con la página. Tu ubicación no se envía a nadie. Si tocas «Ver en el mapa», se abre el sitio OpenStreetMap con la posición del lugar, no la tuya; como cualquier sitio, ve entonces tu visita. Lo mismo ocurre con «Mapa oficial de los montes», que abre el sitio de las prefecturas, y con los enlaces a los clubes de astronomía. «Abrir en mi aplicación de mapas» da esa misma posición a la aplicación de tu teléfono.

Las imágenes para compartir se crean en tu dispositivo. Nada sale antes de que elijas una aplicación, no se carga ningún módulo de redes sociales y tu ubicación exacta no aparece: en el enlace solo va la ciudad más cercana.

## Qué es exacto y qué no

| Elemento | Estado |
| --- | --- |
| Posición de la Luna, los planetas y las 5044 estrellas | Calculada |
| Eclipses, salidas, puestas y fases | Calculados para el lugar elegido, sin tener en cuenta el relieve ni las nubes |
| Nubes | Nubosidad total del modelo [GFS de la NOAA](https://registry.opendata.aws/noaa-gfs-bdp-pds/), celdas de unos 28 km, un valor cada tres horas durante dos días y medio y luego cada seis hasta una semana (`nuages.json`, cuatro veces al día). Es una tendencia. Una previsión de más de un día y medio ya no se muestra |
| Cometa Encke | Posición calculada con los elementos orbitales del [JPL](https://ssd.jpl.nasa.gov/horizons/). El brillo sigue la fórmula de la [British Astronomical Association](https://britastro.org/): es una previsión, con una o dos magnitudes de margen |
| Sondas lejanas y coche del espacio | Posición y velocidad del 1 de enero de 2027 según [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/), prolongadas por cálculo. Diferencia con Horizons: menos de 0,01° para las sondas de 2020 a 2050, menos de 0,1° para el coche de 2021 a 2033. El símbolo es inventado: ninguna se ve, ni con telescopio |
| Dónde observar | 1466 lugares elegidos por cálculo (`endroits.txt`), 1311 de ellos en Francia, donde una carretera abierta a los coches pasa a menos de 250 m según el IGN francés. En los demás países, el acceso no está comprobado, y la página lo dice. La oscuridad se estima con las luces vistas por la NASA en 2016: ordena los lugares, no es una medición. En quince departamentos franceses cuyos montes cierran en verano por riesgo de incendio, la página lo recuerda y lleva al mapa oficial; no sabe si el monte está abierto ese día. No se conocen árboles, edificios, barreras ni cierres nocturnos. Nadie ha ido a comprobarlo |
| Mejor noche de la semana | Una nota propia del proyecto: sobre todo las nubes, luego la Luna y lo que hay que ver. Más allá de tres días, una previsión de nubes es frágil |
| Auroras | Índice Kp previsto por la [NOAA](https://www.swpc.noaa.gov/products/planetary-k-index), comparado con la latitud magnética de cada lugar (modelo IGRF). El velo dibujado es inventado, salvo su dirección y su altura |
| Satélites brillantes | Calculados con las órbitas de [CelesTrak](https://celestrak.org/), actualizadas cuatro veces al día. El brillo no se predice |
| Trenes de satélites | Órbitas consultadas dos veces al día. Los satélites van subiendo: pasados cuatro días, la página deja de mostrarlos |
| Todos los satélites de las grandes redes | Posiciones aproximadas, consultadas una vez al día |
| Despegues | Calendario de [Launch Library 2](https://thespacedevs.com/llapi). Las fechas cambian a menudo |
| Fotos | Reales, salvo tres ilustraciones y un montaje, señalados bajo la imagen |
| Vistas en 3D y sonidos | Calculados a partir de mediciones publicadas; las superficies de las estrellas son inventadas. Cada ficha dice qué es real |
| Paisaje | Inventado, salvo las montañas con nombre de Granada, Chamonix, Pau, Grenoble, Perpiñán y Reunión |
| Tiempo meteorológico | No se tiene en cuenta |

La lista completa está en el [README en francés](README.md).

## Probarlo en un teléfono de verdad

Las pruebas automáticas abren la página en los motores de Chrome, Firefox y Safari, pero en un ordenador. Nadie la ha probado todavía en un iPhone, en un Android modesto (3 o 4 GB de memoria), ni con VoiceOver o TalkBack: hoy es la ayuda más útil.

1. Abre la página, espera treinta segundos, recárgala, luego corta la red y vuelve a abrirla.
2. Con un lector de pantalla, recorre los botones uno por uno: cada uno debe decir su nombre.
3. [Cuéntalo](https://github.com/Torvast/ciel-de-narbonne/issues/new): el modelo del teléfono, su versión, lo que hiciste, lo que esperabas y lo que pasó.

## Probarlo en casa y participar

No hay que compilar nada. Basta un pequeño servidor local:

```sh
python3 -m http.server 8000
```

Luego abre <http://localhost:8000/?lang=es>.

Los textos en español están en `espagnol.js`: a la izquierda el inglés, a la derecha el español. Si ves un error o una frase poco natural, usa «¿Un error, una idea?» al final del menú, abre una *issue* o propón un cambio. `node outils/verifier-espagnol.cjs` indica lo que falta. Las ciudades están en `lieux.js`.

Tras cada retoque de la página o de uno de sus scripts, ejecuta `node outils/politique.cjs --ecrire`: calcula, a partir de los propios archivos, la huella de la versión (`?v=`) y la política de seguridad escritas en `index.html`, y la huella de cada archivo guardado sin conexión (`empreintes.json`). Después, sube el número de versión al final de `index.html` y añade una entrada a `VERSIONS.md`; `node outils/verifier-version.cjs` comprueba ambas cosas. Las pruebas avisan si se olvida. Antes de enviar un cambio, `node outils/avant-envoi.cjs` hace las comprobaciones rápidas en dos segundos, sin navegador. `CLAUDE.md` y `.claude/skills/` guardan las reglas del proyecto y los pasos para publicarlo, para Claude. `python3 outils/essais-hors-ligne.py chromium` prueba el modo sin conexión, con el servidor cortado. `python3 outils/essais-voisins.py ../puits-de-mimir chromium` prueba esta página junto a El pozo de Mímir, que comparte su dirección y, por tanto, la memoria del navegador.

Un robot de GitHub descarga las órbitas y el calendario de despegues cuatro veces al día; otro prepara las nubes y las auroras, un tercero comprueba cada semana que esta página y El pozo de Mímir conocen los mismos lugares, y un cuarto comprueba cada dos horas que los datos son recientes y que cada robot sigue arrancando solo. Un robot averiado vuelve a arrancar solo una vez. Una segunda avería, o un retraso que perjudicaría a la página, abre una incidencia a nombre del propietario, a quien GitHub avisa; se cierra sola. `python3 outils/essais.py chromium` (o `firefox`, `webkit`) abre la página en un navegador real y la pone a prueba. Los textos se releen a un ritmo fijo: `node outils/relecture.cjs` guarda la fecha de cada comprobación (`outils/relecture.json`). Lo nuevo o modificado va primero, lo que caduca se revisa cada dos semanas, y un texto confirmado tres veces en casi tres meses se revisa dos veces al año, y más tarde una. Tras cada cambio, otro robot vuelve a contar las cifras de los tres README y comprueba que cada imagen tenga su autor y su licencia.

## Apoyar este cielo

El sitio es gratuito y no lleva publicidad. Para ayudar a Torvast a seguir, puedes apoyar el proyecto en [GitHub Sponsors](https://github.com/sponsors/Torvast), una sola vez o cada mes. Hace falta una cuenta de GitHub.

## Licencia y créditos

El proyecto tiene [licencia MIT](LICENSE): puedes reutilizarlo y hacer con él el cielo de tu ciudad. Los datos, las tipografías y las fotos conservan su propia licencia, detallada en [LICENCES-TIERCES.md](LICENCES-TIERCES.md).

- **[Torvast](https://github.com/Torvast)**: la carta blanca, la dirección, las pruebas, la publicación y muchas de las ideas, entre ellas los satélites, los despegues, los trenes Starlink y Amazon Leo, los robots, el español, las citas para el calendario, las fotos de estaciones y cohetes, las imágenes para compartir, el relieve de Narbona a escala, las nubes de la noche con respeto a la privacidad, los avisos cuando falla un robot, los mismos lugares que en El pozo de Mímir y la nieve de las fiestas.
- **[Claude](https://github.com/claude)**, la IA de Anthropic: la idea inicial, el dibujo, los cálculos, los textos en los tres idiomas, el código, los robots, las pruebas y las ideas del cielo que viene: cometa, acercamientos, mejor noche, auroras y cuenta atrás.

Los cambios firmados por `github-actions[bot]` son del robot que actualiza los datos.

Comprobación científica: [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/), [catálogos de eclipses de la NASA](https://eclipse.gsfc.nasa.gov/) de Fred Espenak y Jean Meeus, [Skyfield](https://rhodesmill.org/skyfield/) y [sgp4](https://pypi.org/project/sgp4/).

Fuentes: [Astronomy Engine](https://github.com/cosinekitty/astronomy) (cálculos), [d3-celestial](https://github.com/ofrohn/d3-celestial) (estrellas y constelaciones), [NOAA GFS](https://registry.opendata.aws/noaa-gfs-bdp-pds/) (nubes, datos de uso libre; la NOAA no respalda este proyecto), [NOAA SWPC](https://www.swpc.noaa.gov/) (auroras, dominio público), [IGRF](https://www.ncei.noaa.gov/products/international-geomagnetic-reference-field) (campo magnético), [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) (cometa), [CelesTrak](https://celestrak.org/) y [satellite.js](https://github.com/shashwatak/satellite-js) (satélites), [Launch Library 2](https://thespacedevs.com/llapi) (despegues), [GeoNames](https://www.geonames.org/) (ciudades), [Insee](https://www.insee.fr/fr/statistiques/1893255) e [IGN](https://www.data.gouv.fr/dataservices/api-decoupage-administratif-api-geo) (municipios de Francia, Licence Ouverte 2.0), [Wikidata](https://www.wikidata.org/) (municipios de ultramar, CC0), [IGN, RGE ALTI](https://geoservices.ign.fr/rgealti) (altitudes alrededor de Narbona, Licence Ouverte 2.0), [Natural Earth](https://www.naturalearthdata.com/) (costas), y fotos de la NASA, la ESA, la CSA, el ESO y el Event Horizon Telescope. Ninguno de estos organismos ha participado en el proyecto ni lo avala.

Dónde observar: [BD TOPO del IGN francés](https://geoservices.ign.fr/bdtopo) (Licence Ouverte 2.0), [Wikidata](https://www.wikidata.org/) (CC0), [GeoNames](https://www.geonames.org/) (CC BY 4.0), luces nocturnas [Black Marble 2016](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/) de la NASA y relieve Copernicus GLO-90; mención completa en [LICENCES-TIERCES.md](LICENCES-TIERCES.md).

Su gemelo, [El pozo de Mímir](https://torvast.github.io/puits-de-mimir/?lang=es), muestra el mismo cielo reflejado en el agua de un pozo, también en español.
