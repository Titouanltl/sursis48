/* SURSIS // 48 — données du festival (exemples pour le projet) */
window.S48 = (function () {
  const START = new Date(2027, 5, 18, 18, 0, 0).getTime(); // ven. 18 juin 2027, 18 h
  const C = { lime: '#39FF14', vio: '#8B53FE', rose: '#F91A7F', ink: '#F2F0EB', noir: '#0E0E0E', red: '#FF2A00' };

  const FLOORS = [
    { id: 'fosse', lvl: '2e étage', n: 'La Fosse', c: C.lime, img: 'img/p/etage-fosse.webp',
      short: 'Techno non-stop, 48 h.',
      d: 'Le cœur du bâtiment. Une ancienne salle des archives vidée, éclairée uniquement aux projecteurs de chantier et aux lasers. Le son ne s’arrête jamais, du vendredi 18 h au Dernier Set du dimanche.' },
    { id: 'chantier', lvl: '1er étage', n: 'Le Chantier', c: C.vio, img: 'img/p/etage-chantier.webp',
      short: '8 graffeurs peignent en direct.',
      d: 'Tout l’étage est ouvert aux artistes : fresques en cours, mur libre, ateliers et battle de graff. La nuit, l’électricité est coupée pour les visites UV à la lampe frontale.' },
    { id: 'hall', lvl: 'Rez-de-chaussée', n: 'Le Hall', c: C.rose, img: 'img/p/etage-hall.webp',
      short: 'Bar, compte à rebours, signatures.',
      d: 'Le Poste de Contrôle, la Consigne, La Bétonnière, le mur des signatures et le compte à rebours géant 48 → 00. Le photomaton « Avis de démolition » et la boutique des Reliques sont là aussi.' },
    { id: 'cour', lvl: 'Extérieur', n: 'La Cour', c: C.ink, img: 'img/p/etage-cour.webp',
      short: 'Food-trucks, braseros, zone calme.',
      d: 'Pour souffler entre deux étages : les food-trucks Gamelle, les braseros, les transats en bâche, des points d’eau et la zone calme.' }
  ];

  /* line-up réel, programmation fictive (projet de partiels) : 20 DJ à la Fosse, 8 graffeurs au Chantier */
  const ARTISTS = [
    { id: 'clara', n: 'Clara Cuvé', g: 'Ouverture', q: '« L’ouverture des portes. »', f: 'fosse', a: 0.0, b: 2.4, img: 'img/p/dj-01-clara-cuve.webp', t: 'son', c: C.lime,
      bio: 'Étoile montante de la scène française, Clara Cuvé joue une techno groovy et percussive, rapide mais toujours dansante. Elle a l’art de faire monter une salle sans la brusquer. Elle ouvre SURSIS // 48 à 18 h précises, au moment où le compteur affiche 48 : le premier set, le premier souffle du bâtiment.' },
    { id: 'azyr', n: 'AZYR', g: 'DJ set', q: '« L’hypnose avant la tempête. »', f: 'fosse', a: 2.4, b: 4.8, img: 'img/p/dj-02-azyr.webp', t: 'son', c: C.vio,
      bio: 'AZYR fait partie de la génération qui a redonné vie à une techno rapide et hypnotique, nourrie de rave et de boucles obsédantes. Ses sets ont une progression implacable, pensée pour amener la foule là où elle ne pensait pas aller. Entre l’ouverture et minuit, AZYR installe la transe dans la Fosse.' },
    { id: 'paula', n: 'Paula Temple', g: 'Minuit', q: '« Le bruit comme manifeste. »', f: 'fosse', a: 4.8, b: 7.2, img: 'img/p/dj-03-paula-temple.webp', t: 'son', c: C.rose, head: 1,
      bio: 'Artiste britannique installée à Berlin, Paula Temple est l’une des voix les plus radicales de la techno. Avec son label Noise Manifesto, elle défend une musique dense, rugueuse et politique, où la distorsion devient un langage. Ses sets sont des expériences physiques, d’une intensité rare. Elle fait basculer la première nuit de SURSIS // 48 à minuit : le moment où le bâtiment cesse d’être un lieu d’exposition pour devenir un club.' },
    { id: 'kobosil', n: 'Kobosil', g: 'DJ set', q: '« Berlin, sans filtre. »', f: 'fosse', a: 7.2, b: 9.6, img: 'img/p/dj-04-kobosil.webp', t: 'son', c: C.lime, head: 1,
      bio: 'Enfant de la scène berlinoise et habitué des cabines les plus mythiques de la ville, Kobosil incarne une techno sombre, rapide et sans compromis. À la tête de sa propre structure de labels, il construit des sets tendus de bout en bout, où chaque transition pousse la salle un cran plus loin. Au cœur de la première nuit, il transforme la Fosse en tunnel de béton et de stroboscopes.' },
    { id: 'vtss', n: 'VTSS', g: 'DJ set', q: '« Sans étiquette. »', f: 'fosse', a: 9.6, b: 12.0, img: 'img/p/dj-05-vtss.webp', t: 'son', c: C.vio,
      bio: 'Née en Pologne et installée à Berlin, VTSS refuse les cases : techno, électro, breakbeat, EBM, tout passe dans ses sets à une vitesse vertigineuse. Imprévisible et ultra-énergique, elle est l’une des DJ les plus excitantes de sa génération. Elle tient la Fosse dans les heures les plus sombres de la nuit, juste avant le lever du jour.' },
    { id: 'ihm', n: 'I Hate Models', g: 'Set sunrise', q: '« L’émotion à 150 BPM. »', f: 'fosse', a: 12.0, b: 14.4, img: 'img/p/dj-06-i-hate-models.webp', t: 'son', c: C.rose, head: 1,
      bio: 'Figure majeure de la nouvelle scène techno française, I Hate Models mélange la puissance de la techno industrielle à des mélodies inspirées de la trance et de la rave des années 90. Ses sets sont à la fois brutaux et profondément mélancoliques, capables de faire lever les bras d’une salle entière au milieu d’un déluge de kicks. À SURSIS // 48, il joue au moment le plus fragile du week-end : le lever du soleil, quand les volets de la Fosse s’ouvrent et que la lumière du jour entre sur le béton. Un set à vivre les yeux grands ouverts.' },
    { id: 'anetha', n: 'Anetha', g: 'DJ set', q: '« Rave au grand jour. »', f: 'fosse', a: 14.4, b: 16.8, img: 'img/p/dj-07-anetha.webp', t: 'son', c: C.lime,
      bio: 'Figure de la scène parisienne et cofondatrice du label Mama Told Ya, Anetha joue une techno puissante et rapide, teintée de trance et de rave. Ses sets sont lumineux, euphoriques, et parfaits pour prolonger l’énergie du lever du soleil. Elle prend la suite d’I Hate Models pour les survivants de la première nuit.' },
    { id: 'kasst', n: 'KAS:ST', g: 'DJ set', q: '« Deux têtes, un seul kick. »', f: 'fosse', a: 16.8, b: 19.2, img: 'img/p/dj-08-kas-st.webp', t: 'son', c: C.vio,
      bio: 'Duo français, KAS:ST fait une techno mélodique et efficace, où les nappes rencontrent des rythmiques taillées pour le club. Leur complicité derrière les platines donne des sets fluides et généreux. En fin de matinée, ils relancent la Fosse pour ceux qui arrivent au deuxième jour.' },
    { id: 'oguz', n: 'OGUZ', g: 'DJ set', q: '« Le groove en béton armé. »', f: 'fosse', a: 19.2, b: 21.6, img: 'img/p/dj-09-oguz.webp', t: 'son', c: C.rose,
      bio: 'OGUZ joue une techno rapide et pleine de groove, entre hard groove et rave, où les percussions comptent autant que les kicks. Une énergie franche, communicative, faite pour danser en plein après-midi pendant que les graffeurs du Chantier peignent à l’étage du dessous.' },
    { id: 'antigone', n: 'Antigone', g: 'DJ set', q: '« La précision parisienne. »', f: 'fosse', a: 21.6, b: 24.0, img: 'img/p/dj-10-antigone.webp', t: 'son', c: C.lime,
      bio: 'Producteur et DJ parisien, Antigone est connu pour une techno exigeante, précise et profonde, aux sonorités souvent sombres et texturées. Ses sets ont une construction très maîtrisée, entre tension et respiration. Il accompagne la fin d’après-midi du samedi et prépare la deuxième nuit.' },
    { id: 'shlomo', n: 'SHLØMO', g: 'DJ set', q: '« La techno qui respire. »', f: 'fosse', a: 24.0, b: 26.4, img: 'img/p/dj-11-shlomo.webp', t: 'son', c: C.vio,
      bio: 'Artiste français à la tête du label Taapion, SHLØMO développe une techno à la fois puissante et atmosphérique, où l’émotion tient une place centrale. Ses sets alternent moments contemplatifs et passages percutants. Il ouvre la deuxième nuit au moment où le compteur passe sous la barre des 24 heures.' },
    { id: 'rebekah', n: 'Rebekah', g: 'DJ set', q: '« Pour la musique, et pour tout le monde. »', f: 'fosse', a: 26.4, b: 28.8, img: 'img/p/dj-12-rebekah.webp', t: 'son', c: C.rose,
      bio: 'Originaire de Birmingham, Rebekah est une figure incontournable de la techno dure et industrielle, fondatrice du label Elements. Elle est aussi reconnue pour son engagement pour une scène électronique plus sûre et plus inclusive. Un set sombre, rapide et habité, qui fait monter la pression avant le cœur de la nuit.' },
    { id: 'cdw', n: 'Charlotte de Witte', g: 'DJ set', q: '« L’acide à l’état pur. »', f: 'fosse', a: 28.8, b: 31.2, img: 'img/p/dj-13-charlotte-de-witte.webp', t: 'son', c: C.lime,
      bio: 'Venue de Gand, Charlotte de Witte est l’un des noms les plus influents de la techno actuelle. Fondatrice du label KNTXT, elle impose un son minimaliste, acide et implacable, construit sur des boucles hypnotiques et des montées interminables. Elle fait passer la Fosse de samedi à dimanche, au moment le plus chargé du week-end.' },
    { id: 'daxj', n: 'Dax J', g: 'DJ set', q: '« Vitesse maximale. »', f: 'fosse', a: 31.2, b: 33.6, img: 'img/p/dj-14-dax-j.webp', t: 'son', c: C.vio, head: 1,
      bio: 'DJ et producteur britannique basé à Berlin, Dax J est réputé pour ses sets explosifs qui traversent la techno, le hard groove, la rave et l’acid avec une énergie inépuisable. Fondateur du label Monnom Black, il mixe vite, fort et avec un sens du show qui a fait sa réputation sur toutes les scènes du monde. Il prend les commandes au plus profond de la deuxième nuit, quand il ne reste plus que les plus déterminés.' },
    { id: 'spfdj', n: 'SPFDJ', g: 'DJ set', q: '« L’aube côté obscur. »', f: 'fosse', a: 33.6, b: 36.0, img: 'img/p/dj-15-spfdj.webp', t: 'son', c: C.rose,
      bio: 'Installée à Berlin et fondatrice du label Intrepid Skin, SPFDJ joue une techno rapide et froide, inspirée de l’EBM, de la new wave et de l’électro. Ses sets ont une identité forte, sombre et stylée. Elle accompagne les heures noires de la deuxième nuit, jusqu’au dernier lever du soleil.' },
    { id: 'klock', n: 'Ben Klock', g: 'Second set sunrise', q: '« Le maître du temps long. »', f: 'fosse', a: 36.0, b: 38.4, img: 'img/p/dj-16-ben-klock.webp', t: 'son', c: C.lime,
      bio: 'Pilier de la techno berlinoise et fondateur du label Klockworks, Ben Klock est l’un des grands maîtres des sets au long cours, profonds et hypnotiques. Sa techno minimale et puissante prend tout son sens quand le temps se suspend. Il signe le second et dernier lever du soleil de SURSIS // 48 : plus que dix heures avant la poussière.' },
    { id: 'rubinstein', n: 'Dr. Rubinstein', g: 'DJ set', q: '« Ordonnance : acid. »', f: 'fosse', a: 38.4, b: 40.8, img: 'img/p/dj-17-dr-rubinstein.webp', t: 'son', c: C.vio,
      bio: 'Basée à Berlin, Dr. Rubinstein est réputée pour ses sets acid et techno pleins d’énergie, de sourires et de références à l’histoire de la rave. Sa musique est exigeante mais joyeuse, idéale pour relancer une salle au petit matin. La dose parfaite pour les danseurs du dimanche matin.' },
    { id: 'trym', n: 'TRYM', g: 'DJ set', q: '« La rave n’est pas finie. »', f: 'fosse', a: 40.8, b: 43.2, img: 'img/p/dj-18-trym.webp', t: 'son', c: C.rose,
      bio: 'Producteur et DJ français, TRYM joue une techno rapide et euphorique, fortement marquée par la rave et la trance. Ses sets sont faits de montées, de breaks et de moments de communion. Il rallume la Fosse en fin de matinée pour la dernière ligne droite.' },
    { id: 'landry', n: 'Sara Landry', g: 'DJ set', q: '« La grande prêtresse du hard techno. »', f: 'fosse', a: 43.2, b: 45.6, img: 'img/p/dj-19-sara-landry.webp', t: 'son', c: C.lime,
      bio: 'Américaine originaire du Texas, Sara Landry s’est imposée comme l’une des figures du hard techno, avec une musique sombre, rapide et hypnotique. Fondatrice du label Hekate, elle construit des sets d’une intensité presque rituelle. Elle joue juste avant le Dernier Set, quand le compteur descend sous les cinq heures.' },
    { id: 'lens', n: 'Amelie Lens', g: 'Dernier Set', q: '« Celle qui éteint la lumière. »', f: 'fosse', a: 45.6, b: 48.0, img: 'img/p/dj-20-amelie-lens.webp', t: 'son', c: C.vio, head: 1,
      bio: 'Venue d’Anvers, Amelie Lens est devenue en quelques années l’une des DJ techno les plus suivies au monde. Fondatrice du label Lenske et des soirées Exhale, elle impose une techno rapide, acide et hypnotique, taillée pour les grandes foules comme pour les warehouses. C’est elle qui signe le Dernier Set de SURSIS // 48 : pendant sa dernière heure, le compte à rebours s’affiche derrière elle. À 00, la musique s’arrête net, les lumières s’allument, et le bâtiment peut tomber.' },
    { id: 'jonone', n: 'JonOne', g: 'Graffiti abstrait', q: '« Le chaos en couleurs. »', f: 'chantier', a: 45.6, b: 48, img: 'img/p/graff-01-jonone.webp', t: 'art', c: C.lime, mur: 'Le Grand Mur · Plateau A', tf: 'Live painting derrière le Dernier Set · dim. 15:36', head: 1,
      bio: 'Né à Harlem et installé à Paris depuis la fin des années 1980, JonOne a fait passer le graffiti du métro new-yorkais aux plus grandes institutions françaises. Son style est reconnaissable entre mille : des tags répétés à l’infini jusqu’à devenir des explosions de couleurs abstraites, entre graffiti et expressionnisme. À SURSIS // 48, il recouvre le plus grand mur du Chantier pendant 48 h, puis peint en direct derrière Amelie Lens pendant le Dernier Set, jusqu’à 00.' },
    { id: 'leksowat', n: 'Lek & Sowat', g: 'Duo · graffiti et installation', q: '« Les rois des lieux oubliés. »', f: 'chantier', a: 0, b: 48, img: 'img/p/graff-02-lek-sowat.webp', t: 'art', c: C.lime, mur: 'Les salles condamnées · parcours néons', tf: 'Visites nocturnes à néons · ven. → dim.', cont: 1, head: 1,
      bio: 'Duo parisien, Lek & Sowat sont les spécialistes des lieux abandonnés. Ils sont connus pour le Mausolée, un supermarché désaffecté du nord de Paris qu’ils ont transformé en résidence artistique clandestine avec des dizaines de graffeurs, avant d’être les premiers graffeurs accueillis en résidence à la Villa Médicis. Leur lettrage abstrait et géométrique épouse l’architecture. À SURSIS // 48, ils investissent les salles condamnées du parcours à néons : l’urbex, mais légal.' },
    { id: 'madc', n: 'MadC', g: 'Lettrage · fresque', q: '« Le lettrage en transparence. »', f: 'chantier', a: 20, b: 22, img: 'img/p/graff-03-madc.webp', t: 'art', c: C.lime, mur: 'La cage d’escalier · RDC → 2e étage', tf: 'Atelier lettrage graffiti · sam. 14:00',
      bio: 'Graffeuse allemande et autrice de livres de référence sur le lettrage, MadC est célèbre pour ses pièces aux couleurs superposées en transparence, comme des vitraux peints à la bombe. Elle a peint des murs géants partout dans le monde. À SURSIS // 48, elle prend la cage d’escalier et y peint un lettrage qui monte du Hall jusqu’à la Fosse, et anime un atelier d’initiation au lettrage.' },
    { id: 'seth', n: 'Seth', g: 'Fresque · trompe-l’œil', q: '« Ouvrir le mur. »', f: 'chantier', a: 24, b: 25, img: 'img/p/graff-04-seth.webp', t: 'art', c: C.lime, mur: 'Le mur porteur · Plateau B', tf: 'Fresque révélée à H-24 · sam. 18:00',
      bio: 'Julien Malland, alias Seth ou Globepainter, peint depuis plus de vingt ans des fresques dans des dizaines de pays. Ses personnages d’enfants, souvent de dos, semblent plonger dans des trous ouverts dans les murs vers des mondes colorés. Pour un bâtiment qui va tomber, c’est le geste parfait : à SURSIS // 48, Seth ouvre une brèche peinte dans le mur porteur du Plateau B, dévoilée quand le compteur passe à 24.' },
    { id: 'c215', n: 'C215', g: 'Pochoir', q: '« Des visages au cutter et à la bombe. »', f: 'chantier', a: 41, b: 43, img: 'img/p/graff-05-c215.webp', t: 'art', c: C.lime, mur: 'Le couloir des portraits · 1er étage', tf: 'Atelier pochoir · dim. 11:00',
      bio: 'Christian Guémy, alias C215, est l’un des maîtres mondiaux du pochoir. Depuis Vitry-sur-Seine, il découpe à la main des portraits d’une grande finesse, de passants anonymes comme de figures historiques, qu’il pose sur les murs, les boîtes aux lettres ou le mobilier urbain. À SURSIS // 48, il peint dans le couloir du 1er étage les portraits des anciens occupants du bâtiment, et anime un atelier pochoir ouvert au public.' },
    { id: 'levalet', n: 'Levalet', g: 'Collage in situ', q: '« Des personnages qui habitent les murs. »', f: 'hall', a: 0, b: 48, img: 'img/p/graff-06-levalet.webp', t: 'art', c: C.lime, mur: 'Portes, fenêtres et gravats · tout le bâtiment', tf: 'Nouveaux collages toutes les 6 h', cont: 1,
      bio: 'Levalet dessine à l’encre des personnages grandeur nature qu’il colle ensuite dans la rue, en jouant avec ce qui les entoure : une porte, une fissure, un tuyau, une fenêtre murée. Ses scènes, souvent drôles et absurdes, donnent l’impression que les murs sont habités. À SURSIS // 48, ses personnages s’installent un peu partout dans le bâtiment, et de nouvelles scènes apparaissent toutes les 6 h.' },
    { id: 'ador', n: 'Ador', g: 'Fresque · personnages', q: '« Le Nantais qui fait parler les murs. »', f: 'cour', a: 22, b: 24, img: 'img/p/graff-07-ador.webp', t: 'art', c: C.lime, mur: 'Le mur libre · La Cour', tf: 'Battle de graff contre Kashink · sam. 16:00',
      bio: 'Graffeur nantais devenu une référence de la fresque en France et à l’étranger, Ador peint des personnages au long nez, tendres et grinçants, qui racontent des histoires sur des façades entières. Ses murs font partie du paysage de Nantes. À SURSIS // 48, c’est l’artiste de la maison : il encadre le mur libre de la Cour, où le public peut prendre la bombe, et affronte Kashink lors de la battle de graff du samedi.' },
    { id: 'kashink', n: 'Kashink', g: 'Graffiti · personnages', q: '« Couleurs vives, moustache et liberté. »', f: 'chantier', a: 22, b: 24, img: 'img/p/graff-08-kashink.webp', t: 'art', c: C.lime, mur: 'Le stand t-shirts · 1er étage', tf: 'Battle de graff contre Ador · sam. 16:00',
      bio: 'Figure du graffiti parisien, Kashink peint des personnages aux couleurs vives et aux formes géométriques, souvent multi-yeux, qui interrogent les questions de genre et d’identité. Elle est aussi connue pour la fine moustache qu’elle dessine chaque jour sur son visage. À SURSIS // 48, elle tague en direct les t-shirts blancs des festivaliers et défie Ador lors de la battle de graff du samedi.' }
  ];

  const FOSSE = [['Clara Cuvé · ouverture', 0.0, 2.4], ['AZYR', 2.4, 4.8], ['Paula Temple · minuit', 4.8, 7.2], ['Kobosil', 7.2, 9.6], ['VTSS', 9.6, 12.0], ['I Hate Models · set sunrise', 12.0, 14.4], ['Anetha', 14.4, 16.8], ['KAS:ST', 16.8, 19.2], ['OGUZ', 19.2, 21.6], ['Antigone', 21.6, 24.0], ['SHLØMO', 24.0, 26.4], ['Rebekah', 26.4, 28.8], ['Charlotte de Witte', 28.8, 31.2], ['Dax J', 31.2, 33.6], ['SPFDJ', 33.6, 36.0], ['Ben Klock · second set sunrise', 36.0, 38.4], ['Dr. Rubinstein', 38.4, 40.8], ['TRYM', 40.8, 43.2], ['Sara Landry', 43.2, 45.6], ['Dernier Set · Amelie Lens', 45.6, 48.0]];
  const EV = [...FOSSE.map(([t, a, b]) => ({ f: 'fosse', a, b, t, k: 'DJ set' })),
    { f: 'chantier', a: 0, b: 48, t: 'Live painting · 8 graffeurs', k: 'en continu', base: 1 },
    { f: 'chantier', a: 6, b: 10, t: 'Visites nocturnes UV', k: 'huis-clos' },
    { f: 'chantier', a: 20, b: 23, t: 'Atelier pochoir', k: 'atelier' },
    { f: 'chantier', a: 20, b: 22, t: 'MadC · atelier lettrage graffiti', k: 'atelier' },
    { f: 'cour', a: 22, b: 24, t: 'Battle de graff · Ador vs Kashink', k: 'battle' },
    { f: 'chantier', a: 24, b: 25, t: 'Seth · fresque révélée à H-24', k: 'temps fort' },
    { f: 'chantier', a: 30, b: 34, t: 'Visites nocturnes UV', k: 'huis-clos' },
    { f: 'chantier', a: 41, b: 43, t: 'Atelier pochoir · C215', k: 'atelier' },
    { f: 'fosse', a: 45.6, b: 48, t: 'JonOne · live painting derrière le Dernier Set', k: 'live painting' },
    { f: 'hall', a: 0, b: 48, t: 'La Bétonnière · mur des signatures', k: 'en continu', base: 1 },
    { f: 'hall', a: 0, b: 1, t: 'Ouverture du Poste de Contrôle', k: 'temps fort' },
    { f: 'chantier', a: 2, b: 4, t: 'Body painting UV', k: 'atelier' },
    { f: 'chantier', a: 16, b: 20, t: 'Flash · Marquage Indélébile', k: 'tatouage' },
    { f: 'hall', a: 6, b: 6.5, t: 'Levalet · nouveaux collages', k: 'collage' },
    { f: 'hall', a: 12, b: 12.5, t: 'Levalet · nouveaux collages', k: 'collage' },
    { f: 'hall', a: 18, b: 18.5, t: 'Levalet · nouveaux collages', k: 'collage' },
    { f: 'hall', a: 24, b: 24.5, t: 'Levalet · nouveaux collages', k: 'collage' },
    { f: 'hall', a: 30, b: 30.5, t: 'Levalet · nouveaux collages', k: 'collage' },
    { f: 'hall', a: 36, b: 36.5, t: 'Levalet · nouveaux collages', k: 'collage' },
    { f: 'hall', a: 42, b: 42.5, t: 'Levalet · nouveaux collages', k: 'collage' },
    { f: 'hall', a: 21, b: 22.5, t: 'Table ronde : l’art qui disparaît', k: 'talk' },
    { f: 'chantier', a: 26, b: 29, t: 'Body painting UV', k: 'atelier' },
    { f: 'chantier', a: 38, b: 42, t: 'Flash · Marquage Indélébile', k: 'tatouage' },
    { f: 'hall', a: 47, b: 48, t: 'Compte à rebours final', k: 'temps fort' },
    { f: 'cour', a: 0, b: 48, t: 'Gamelle · food-trucks & braseros', k: 'en continu', base: 1 },
    { f: 'cour', a: 11, b: 13, t: 'Café-brasero du lever de soleil', k: 'chill' },
    { f: 'cour', a: 38, b: 41, t: 'Brunch Ciment Frais', k: 'chill' },
    { f: 'cour', a: 46, b: 48, t: 'Sortie : mur des signatures', k: 'temps fort' }];

  const ACTS = [
    { id: 'uv', n: 'Visite nocturne UV', f: 'Le Chantier', cap: 10, c: C.vio, img: 'img/p/visite-uv.webp', r: [[6, 10], [30, 34]], d: 'Électricité coupée, lampe frontale fournie : 30 minutes au milieu des fresques fluo, en groupe de 10, guidé par un artiste.' },
    { id: 'pochoir', n: 'Atelier pochoir', f: 'Le Chantier', cap: 10, c: C.lime, img: 'img/p/atelier-pochoir.webp', r: [[20, 23], [41, 43]], d: 'Découpe ton pochoir avec un artiste et tague ton t-shirt heavy-weight. Matériel fourni.' },
    { id: 'body', n: 'Body painting UV', f: 'Le Chantier', cap: 10, c: C.rose, img: 'img/p/atelier-body-painting.webp', r: [[2, 4], [26, 29]], d: 'Peintures cosmétiques fluo, pensées pour réagir aux UV de La Fosse et des étages coupés.' },
    { id: 'flash', n: 'Flash tattoo', f: 'Le Chantier', cap: 2, c: C.ink, img: 'img/p/atelier-flash-tattoo.webp', r: [[16, 20], [38, 42]], d: '« Marquage Indélébile » : flashs exclusifs (coordonnées du lieu, tampon 48H). La seule chose qui survivra au bâtiment.' }];

  const CREWS = [
    { id: 'ador', img: 'img/p/graff-07-ador.webp', n: 'Ador', c: C.lime, pos: '50% 50%', d: 'Le Nantais de la maison : personnages au long nez, tendres et grinçants, sur le mur libre de la Cour.' },
    { id: 'kashink', img: 'img/p/graff-08-kashink.webp', n: 'Kashink', c: C.rose, pos: '50% 50%', d: 'Personnages multi-yeux aux couleurs vives, tagués en direct depuis le stand t-shirts.' }];

  const PASSES = [
    { id: 'p48', n: 'Laissez-Passer 48 h', p: 59, c: C.lime, f: ['Les 48 heures, tous les étages', 'Bracelet évolutif tamponné', 'Accès prioritaire au Dernier Set'], best: 1 },
    { id: 'p24', n: 'Pass 24 h', p: 35, c: C.vio, f: ['24 h à partir de ton créneau', 'Tous les étages', 'Sorties et retours libres'] },
    { id: 'pnuit', n: 'Pass Nuit', p: 25, c: C.rose, f: ['De 22 h à 6 h, une nuit', 'La Fosse et visites UV (sur réservation)', 'Bouchons d’oreilles offerts'] }];
  const EXTRAS = [
    { id: 'cat', n: 'Catalogue Post-Mortem', p: 32, img: 'img/p/catalogue.webp', d: 'Le livre photo de toutes les œuvres, envoyé après la démolition.' },
    { id: 'rel', n: 'Relique', p: 15, img: 'img/p/relique.webp', d: 'Un éclat de béton peint, numéroté et certifié, sous sachet scellé.' }];
  /* boutique : st = stock de départ par variante (ou '' sans variante) */
  const SZ = (a) => Object.fromEntries(['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((k, i) => [k, a[i]]));
  const SHOP = [
    { id: 'tee', cat: 'textile', n: 'T-shirt « Symbole »', p: 30, img: 'img/p/merch-tshirt-noir.webp', vk: 'Taille', st: SZ([20, 60, 90, 90, 60, 25]), d: 'Coton bio 220 g, noir béton. Le symbole est sérigraphié en encre lime phosphorescente : il s’allume sous les UV de la Fosse.', f: ['Coton biologique 220 g/m²', 'Encre phosphorescente', 'Imprimé à Nantes'], tag: 'Best-seller' },
    { id: 'hoodie', cat: 'textile', n: 'Hoodie « Dégradé béton »', p: 62, img: 'img/p/merch-hoodie-violet.webp', vk: 'Taille', st: SZ([0, 25, 40, 40, 25, 10]), d: 'Molleton épais teint à la main : violet spectre en haut, noir béton en bas, comme la poussière qui monte. Symbole brodé ton sur ton.', f: ['Molleton 350 g/m²', 'Teinture en dégradé à la main', 'Broderie ton sur ton'], tag: 'Série limitée' },
    { id: 'cap', cat: 'textile', n: 'Casquette 5 panels', p: 28, img: 'img/p/merch-casquette.webp', st: { '': 120 }, d: 'Casquette 5 panels noire, symbole brodé lime, sangle réglable. Pour les 48 heures et toutes les suivantes.', f: ['Taille unique réglable', 'Broderie lime', 'Nylon déperlant'] },
    { id: 'tote', cat: 'accessoire', n: 'Tote bag « Coup de rose »', p: 18, img: 'img/p/merch-tote-bag.webp', st: { '': 200 }, d: 'Toile de coton écrue, un coup de rouleau rose acide passé à la main sur chaque sac. Aucun n’est identique.', f: ['Toile coton 280 g', 'Peint à la main, pièce unique', '38 × 42 cm'] },
    { id: 'lanyard', cat: 'accessoire', n: 'Tour de cou', p: 9, img: 'img/p/merch-tours-de-cou.webp', vk: 'Couleur', st: { 'Vert toxique': 150, 'Noir béton': 150, 'Dégradé': 100 }, d: 'Tour de cou tissé avec mousqueton : ton Laissez-Passer reste sur toi pendant 48 heures.', f: ['Tissé jacquard', 'Mousqueton détachable', '3 couleurs'] },
    { id: 'gourde', cat: 'accessoire', n: 'Gourde isotherme', p: 24, img: 'img/p/merch-gourde.webp', st: { '': 160 }, d: 'Acier inoxydable 750 ml, dégradé noir vers violet. Remplissage gratuit aux points d’eau de chaque étage.', f: ['750 ml, inox', 'Froid 24 h, chaud 12 h', 'Remplissage gratuit sur place'] },
    { id: 'plugs', cat: 'accessoire', n: 'Bouchons d’oreilles filtrés', p: 15, img: 'img/p/merch-bouchons-oreilles.webp', st: { '': 300 }, d: 'Bouchons réutilisables −20 dB qui gardent la clarté du son, dans un étui aluminium rose. Tes oreilles survivront au bâtiment.', f: ['Filtre −20 dB', 'Silicone hypoallergénique', 'Étui alu avec mousqueton'], tag: 'Prévention' },
    { id: 'affiche', cat: 'art', n: 'Affiche sérigraphiée A2', p: 25, img: 'img/p/merch-affiche-serigraphie.webp', st: { '': 300 }, d: 'Sérigraphie deux couleurs sur papier 300 g, tirée à 300 exemplaires numérotés. Le geste du graffeur figé sur papier.', f: ['42 × 59,4 cm', 'Tirage numéroté /300', 'Papier 300 g'] },
    { id: 'cat', cat: 'art', n: 'Catalogue Post-Mortem', p: 32, img: 'img/p/catalogue.webp', st: { '': 400 }, d: 'Le livre photo de toutes les œuvres, envoyé après la démolition. Précommande.', f: ['160 pages', 'Envoi en septembre 2027', 'Précommande'] },
    { id: 'rel', cat: 'art', n: 'Relique', p: 15, img: 'img/p/relique.webp', st: { '': 480 }, d: 'Un éclat de béton peint, numéroté et certifié, sous sachet scellé. Récolté pendant la démolition.', f: ['Pièce unique numérotée', 'Certificat d’authenticité', 'Envoi après démolition'] },
    { id: 'tague', cat: 'textile', n: 'T-shirt tagué sur place', p: 40, img: 'img/p/tshirt-tague.webp', vk: 'Taille', st: SZ([5, 20, 30, 30, 20, 5]), d: 'Un T-shirt blanc tagué devant toi par un artiste du festival. À retirer sur place uniquement.', f: ['Tagué en direct', 'Retrait au festival uniquement', 'Pièce unique'], pickup: 1 }];
  const SHOP_CATS = [['all', 'Tout'], ['textile', 'Textile'], ['accessoire', 'Accessoires'], ['art', 'Art et souvenirs']];
  const PROMOS = { SURSIS48: { r: .1, t: '−10 % sur la boutique' }, FESTIVALIER: { r: .15, t: '−15 % festivalier (Laissez-Passer requis)', need: 'tix' } };
  const SHIP = { home: 5.9, free: 60 };
  const ENTRIES = [0, 3, 6, 18, 22, 24, 30, 42];
  const ECAP = 500;
  const HIGHLIGHTS = [0, 6, 10.5, 26.5, 32, 44.5, 47.5];

  const pad = n => String(n).padStart(2, '0');
  const DN = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const at = h => new Date(START + h * 36e5);
  const hm = h => { const d = at(h); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const dl = h => DN[at(h).getDay()];
  const ds = h => dl(h).slice(0, 3);
  const dur = x => { const m = Math.max(0, Math.round(x * 60)); return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
  const FL = Object.fromEntries(FLOORS.map(f => [f.id, f]));

  return { START, C, FLOORS, FL, ARTISTS, EV, ACTS, CREWS, PASSES, EXTRAS, SHOP, SHOP_CATS, PROMOS, SHIP, ENTRIES, ECAP, HIGHLIGHTS, pad, at, hm, dl, ds, dur,
    DATES: '18 → 20 juin 2027', LIEU: 'Nantes · adresse à venir' };
})();
