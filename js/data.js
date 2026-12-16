/* SURSIS // 48 — données du festival (exemples pour le projet) */
window.S48 = (function () {
  const START = new Date(2027, 5, 18, 18, 0, 0).getTime(); // ven. 18 juin 2027, 18 h
  const C = { lime: '#39FF14', vio: '#8B53FE', rose: '#F91A7F', ink: '#F2F0EB', noir: '#0E0E0E', red: '#FF2A00' };

  const FLOORS = [
    { id: 'fosse', lvl: '2e étage', n: 'La Fosse', c: C.lime, img: 'img/p/etage-fosse.webp',
      short: 'Techno non-stop, 48 h.',
      d: 'Le cœur du bâtiment. Une ancienne salle des archives vidée, éclairée uniquement aux projecteurs de chantier et aux lasers. Le son ne s’arrête jamais, du vendredi 18 h au Dernier Set du dimanche.' },
    { id: 'chantier', lvl: '1er étage', n: 'Le Chantier', c: C.vio, img: 'img/p/etage-chantier.webp',
      short: '30 artistes peignent en direct.',
      d: 'Tout l’étage est ouvert aux artistes : fresques en cours, mur libre, ateliers et battle de graff. La nuit, l’électricité est coupée pour les visites UV à la lampe frontale.' },
    { id: 'hall', lvl: 'Rez-de-chaussée', n: 'Le Hall', c: C.rose, img: 'img/p/etage-hall.webp',
      short: 'Bar, compte à rebours, signatures.',
      d: 'Le Poste de Contrôle, la Consigne, La Bétonnière, le mur des signatures et le compte à rebours géant 48 → 00. Le photomaton « Avis de démolition » et la boutique des Reliques sont là aussi.' },
    { id: 'cour', lvl: 'Extérieur', n: 'La Cour', c: C.ink, img: 'img/p/etage-cour.webp',
      short: 'Food-trucks, braseros, zone calme.',
      d: 'Pour souffler entre deux étages : les food-trucks Gamelle, les braseros, les transats en bâche, des points d’eau et la zone calme.' }
  ];

  const ARTISTS = [
    { id: 'nova', n: 'NØVA KRASH', g: 'Hard techno', f: 'fosse', a: 6, b: 9, img: 'img/p/artiste-nova-krash.webp', pos: '50% 30%', t: 'son', c: C.lime, head: 1,
      bio: 'Kicks saturés et nappes industrielles : NØVA KRASH ouvre la première nuit et clôt le festival avec le Dernier Set.' },
    { id: 'acide', n: 'Sœur Acide', g: 'Acid · sunrise set', f: 'fosse', a: 9, b: 12, img: 'img/p/artiste-soeur-acide.webp', pos: '50% 30%', t: 'son', c: C.rose, head: 1,
      bio: 'Lignes de 303 qui serpentent jusqu’au lever du soleil. Le set du samedi matin, quand les fenêtres de La Fosse passent au bleu.' },
    { id: 'kaira', n: 'Kaïra Static', g: 'Techno', f: 'fosse', a: 3, b: 6, img: 'img/p/artiste-kaira-static.webp', pos: '50% 30%', t: 'son', c: C.vio, head: 1,
      bio: 'Techno hypnotique, longue et précise. Kaïra Static revient le dimanche soir en b2b avec Ultra Morose.' },
    { id: 'morose', n: 'Ultra Morose', g: 'Minimal', f: 'fosse', a: 12, b: 15, img: 'img/p/artiste-ultra-morose.webp', pos: '50% 30%', t: 'son', c: C.vio,
      bio: 'Minimal sèche et froide pour le samedi midi, quand La Fosse se vide à moitié.' },
    { id: 'venin', n: 'Venin Club', g: 'Techno industrielle', f: 'fosse', a: 18, b: 21, img: 'img/p/artiste-venin-club.webp', pos: '50% 30%', t: 'son', c: C.rose,
      bio: 'Duo nantais, rythmiques de marteau-piqueur et voix trafiquées.' },
    { id: 'pixel', n: 'Pixel Saint', g: 'Électro', f: 'fosse', a: 21, b: 24, img: 'img/p/artiste-pixel-saint.webp', pos: '50% 30%', t: 'son', c: C.lime,
      bio: 'Électro rapide et ludique, nourrie aux bandes-son de jeux vidéo.' },
    { id: 'basse', n: 'Basse Fréquence', g: 'Breakbeat', f: 'fosse', a: 30, b: 33, img: 'img/p/artiste-basse-frequence.webp', pos: '50% 30%', t: 'son', c: C.lime,
      bio: 'Breaks cassés et basses qui font trembler le béton. La deuxième nuit commence ici.' },
    { id: 'ritual', n: 'Lime Ritual', g: 'Ambient · sunrise set', f: 'fosse', a: 33, b: 36, img: 'img/p/artiste-lime-ritual.webp', pos: '50% 30%', t: 'son', c: C.lime,
      bio: 'Le lever de soleil du dimanche, tout en nappes. À écouter depuis La Cour, un café à la main.' },
    { id: 'rouille', n: 'Rouille', g: 'Graffiti · fresque live', f: 'chantier', a: 2, b: 8, img: 'img/p/artiste-rouille.webp', pos: '50% 30%', t: 'art', c: C.rose, head: 1,
      bio: 'Rouille peint pendant six heures la fresque principale du Chantier, à voir se construire en direct.' },
    { id: 'neon', n: 'Néon Mortel', g: 'Muralisme UV', f: 'chantier', a: 6, b: 10, img: 'img/p/artiste-neon-mortel.webp', pos: '50% 30%', t: 'art', c: C.vio, head: 1,
      bio: 'Fresques fluorescentes visibles seulement sous lumière noire. C’est elle qui guide les visites nocturnes.' },
    { id: 'vandales', n: 'Les Vandales Polis', g: 'Crew · battle finale', f: 'chantier', a: 44, b: 46, img: 'img/p/artiste-vandales-polis.webp', pos: '50% 30%', t: 'art', c: C.lime,
      bio: 'Lettrages chromés et coulures géantes. Le crew défend son titre en finale de la battle.' },
    { id: 'fissure', n: 'Fissure', g: 'Pochoir live', f: 'hall', a: 20, b: 23, img: 'img/p/artiste-fissure.webp', pos: '50% 30%', t: 'art', c: C.rose,
      bio: 'Pochoirs découpés sur place et posés sur les piliers du Hall, entre deux sets.' }
  ];

  const FOSSE = [['Béton Armé', 0, 3], ['Kaïra Static', 3, 6], ['NØVA KRASH', 6, 9], ['Sœur Acide · sunrise', 9, 12], ['Ultra Morose', 12, 15], ['Mira Ozone', 15, 18], ['Venin Club', 18, 21], ['Pixel Saint', 21, 24], ['Chlore', 24, 27], ['DJ Mercure', 27, 30], ['Basse Fréquence', 30, 33], ['Lime Ritual · sunrise', 33, 36], ['Toxic Bloom', 36, 39], ['Ozone Lab', 39, 42], ['Kaïra Static b2b Ultra Morose', 42, 45], ['Dernier Set · NØVA KRASH', 45, 48]];
  const EV = [...FOSSE.map(([t, a, b]) => ({ f: 'fosse', a, b, t, k: 'DJ set' })),
    { f: 'chantier', a: 0, b: 48, t: 'Live painting · 30 artistes', k: 'en continu', base: 1 },
    { f: 'chantier', a: 2, b: 8, t: 'Rouille · fresque en direct', k: 'graffiti' },
    { f: 'chantier', a: 6, b: 10, t: 'Visites nocturnes UV', k: 'huis-clos' },
    { f: 'chantier', a: 20, b: 23, t: 'Atelier pochoir', k: 'atelier' },
    { f: 'chantier', a: 26, b: 28, t: 'Battle de graff · qualifs', k: 'battle' },
    { f: 'chantier', a: 30, b: 34, t: 'Visites nocturnes UV', k: 'huis-clos' },
    { f: 'chantier', a: 41, b: 43, t: 'Atelier pochoir', k: 'atelier' },
    { f: 'chantier', a: 44, b: 46, t: 'Battle de graff · finale', k: 'battle' },
    { f: 'hall', a: 0, b: 48, t: 'La Bétonnière · mur des signatures', k: 'en continu', base: 1 },
    { f: 'hall', a: 0, b: 1, t: 'Ouverture du Poste de Contrôle', k: 'temps fort' },
    { f: 'chantier', a: 2, b: 4, t: 'Body painting UV', k: 'atelier' },
    { f: 'chantier', a: 16, b: 20, t: 'Flash · Marquage Indélébile', k: 'tatouage' },
    { f: 'hall', a: 20, b: 23, t: 'Fissure · pochoir en direct', k: 'graffiti' },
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
    { id: 'vandales', img: 'img/p/battle-vandales.webp', n: 'Les Vandales Polis', c: C.lime, pos: '18% 50%', d: 'Lettrages chromés et coulures géantes. Tenants du titre.' },
    { id: 'ciment', img: 'img/p/battle-ciment.webp', n: 'Crew Ciment', c: C.vio, pos: '50% 50%', d: 'Wildstyle en 3D, tout en violet et en relief.' },
    { id: 'chlore', img: 'img/p/battle-chlore.webp', n: 'Chlore Gang', c: C.rose, pos: '84% 50%', d: 'Personnages slime et glitch sur toute la hauteur.' }];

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
