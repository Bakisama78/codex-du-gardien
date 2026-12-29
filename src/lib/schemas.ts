/**
 * Schémas des guides de raid et de donjon : dessins faits maison, simplifiés, pas à l'échelle.
 * Tous font 360 de large. « lire » est la légende affichée sous le dessin ; elle sert aussi de description lue à voix haute.
 * `npm run parcours` vérifie que chaque schéma cité dans un guide existe ici, et inversement.
 */
export type Ton = 'encre' | 'gris' | 'or' | 'bleu' | 'vert' | 'rouge' | 'violet' | 'orange' | 'blanc';
export type Signe = 'cercle' | 'carre' | 'triangle';
export interface Style {
  ton?: Ton;
  tirets?: boolean;
  plein?: boolean;
  petit?: boolean;
  gras?: boolean;
  ancre?: 'start' | 'middle' | 'end';
  /** Arrondi d'un rectangle. */
  arrondi?: number;
  /** Écrit le texte du rectangle en haut au lieu du milieu. */
  haut?: boolean;
  epais?: number;
  /** 1 : pointe au bout ; 2 : pointe aux deux bouts. */
  fleche?: 1 | 2;
}
export type Forme =
  | { k: 'rect'; x: number; y: number; w: number; h: number; s: string; o: Style }
  | { k: 'rond'; x: number; y: number; r: number; s: string; o: Style }
  | { k: 'texte'; x: number; y: number; s: string; o: Style }
  | { k: 'num' | 'plaque' | 'boss' | 'entree'; x: number; y: number; s: string; o: Style }
  | { k: 'trait'; p: number[]; o: Style }
  | { k: 'arc'; p: [number, number, number, number, number, number]; o: Style }
  | { k: 'signe'; f: Signe; x: number; y: number; r: number; o: Style }
  | { k: 'croix'; x: number; y: number; r: number; o: Style };
export interface Schema { titre: string; lire: string; h: number; f: Forme[] }

/* Outils de dessin */
const R = (x: number, y: number, w: number, h: number, s = '', o: Style = {}): Forme => ({ k: 'rect', x, y, w, h, s, o });
const C = (x: number, y: number, r: number, s = '', o: Style = {}): Forme => ({ k: 'rond', x, y, r, s, o });
const T = (x: number, y: number, s: string, o: Style = {}): Forme => ({ k: 'texte', x, y, s, o });
/** Petit texte. */
const t = (x: number, y: number, s: string, o: Style = {}): Forme => T(x, y, s, { petit: true, ton: 'gris', ...o });
/** Titre dans le dessin. */
const H = (x: number, y: number, s: string, o: Style = {}): Forme => T(x, y, s, { gras: true, ...o });
const N = (x: number, y: number, s: string, ton: Ton = 'or'): Forme => ({ k: 'num', x, y, s, o: { ton } });
const P = (x: number, y: number, s = '', ton: Ton = 'or'): Forme => ({ k: 'plaque', x, y, s, o: { ton } });
const B = (x: number, y: number, s = '', ton: Ton = 'rouge'): Forme => ({ k: 'boss', x, y, s, o: { ton } });
const E = (x: number, y: number, s = 'Entrée'): Forme => ({ k: 'entree', x, y, s, o: {} });
const L = (p: number[], o: Style = {}): Forme => ({ k: 'trait', p, o });
const A = (p: number[], o: Style = {}): Forme => L(p, { fleche: 1, ...o });
const Q = (p: [number, number, number, number, number, number], o: Style = {}): Forme => ({ k: 'arc', p, o });
const G = (f: Signe, x: number, y: number, r = 9, o: Style = {}): Forme => ({ k: 'signe', f, x, y, r, o });
const X = (x: number, y: number, r = 5, o: Style = { ton: 'rouge' }): Forme => ({ k: 'croix', x, y, r, o });
/** n points régulièrement espacés sur un cercle, le premier à l'angle `depart` (en degrés, −90 = en haut). */
const autour = (cx: number, cy: number, r: number, n: number, depart = -90) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((depart + (360 / n) * i) * Math.PI) / 180;
    return [Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a))] as const;
  });
/** Ligne de légende : une pastille de couleur et son explication. */
const leg = (x: number, y: number, ton: Ton, s: string): Forme[] => [R(x, y - 6, 12, 12, '', { ton, plein: true, arrondi: 3 }), t(x + 20, y, s, { ancre: 'start', ton: 'encre' })];

const cable = (x0: number, salle: string, vers: [number, number, number]): Forme[] => {
  const cx = [x0 + 20, x0 + 54, x0 + 88];
  const formes: Signe[] = ['triangle', 'cercle', 'carre'];
  return [
    H(x0 + 54, 16, salle), R(x0, 28, 108, 134),
    ...vers.map((v, i) => A([cx[i], 66, cx[v], 128], { ton: (['or', 'bleu', 'vert'] as const)[i] })),
    ...formes.map((f, i) => G(f, cx[i], 50, 9, { ton: (['or', 'bleu', 'vert'] as const)[i] })),
    ...['G', 'M', 'D'].map((s, i) => P(cx[i], 144, s, 'gris')),
  ];
};
const quatorze = (cx: number, signe: Signe, garde: number[][]): Forme[] => {
  // Rangées de haut en bas : 3, 2 (dedans), 2 (dedans), 2 (dehors), 2 (dedans), 3 points.
  const rangs = [[-30, 0, 30], [-15, 15], [-15, 15], [-34, 34], [-15, 15], [-30, 0, 30]];
  return [G(signe, cx, 22, 10, { ton: 'encre' }), ...rangs.flatMap((r, i) => r.map((dx, j) => (garde[i].includes(j) ? C(cx + dx, 58 + i * 26, 7, '', { ton: 'or', plein: true }) : X(cx + dx, 58 + i * 26))))];
};
const bouclier = (cx: number): Forme[] => [
  C(cx, 104, 58), C(cx, 104, 9, '', { ton: 'rouge' }),
  ...autour(cx, 104, 40, 6).map(([x, y], i) => N(x, y, String(i + 1), i === 2 ? 'or' : 'gris')),
];
const triangle = (cx: number, cy: number, dehors: -1 | 1, ton: Ton): Forme[] => {
  const p = [[cx - 16 * dehors, cy - 28], [cx + 30 * dehors, cy], [cx - 16 * dehors, cy + 28]];
  return [L([...p.flat(), ...p[0]], { ton: 'gris' }), ...p.map(([x, y]) => C(x, y, 8, '', { ton, plein: true }))];
};
const cadran = (x: number, y: number, montre: boolean): Forme[] => [
  C(x, y, 20, '', { ton: montre ? 'or' : 'bleu' }),
  Q(montre ? [x - 10, y + 4, x, y - 20, x + 10, y + 4] : [x + 10, y + 4, x, y - 20, x - 10, y + 4], { ton: montre ? 'or' : 'bleu', fleche: 1 }),
];
const egale = (x: number, y: number, a: Signe, b: Signe, nom: string): Forme[] => [
  G(a, x + 10, y), T(x + 29, y, '+', { ton: 'gris' }), G(b, x + 48, y), T(x + 67, y, '=', { ton: 'gris' }), T(x + 82, y, nom, { ancre: 'start', gras: true }),
];

export const SCHEMAS: Record<string, Schema> = {
  /* ---------- Raids ---------- */
  kalli: { titre: 'Les neuf plaques de Kalli', h: 304, lire: 'Neuf plaques autour de la salle. Six portent un symbole affiché au centre : un joueur sur chacune. Les trois autres font venir des Ogres.', f: [
    C(180, 132, 122), C(180, 132, 42, 'Trois paires\nde symboles', { petit: true }),
    ...autour(180, 132, 92, 9).flatMap(([x, y], i) => ([1, 4, 6].includes(i) ? [P(x, y, '', 'gris'), X(x, y)] : [P(x, y)])),
    ...leg(60, 274, 'or', 'Symbole affiché au centre : à prendre'), ...leg(60, 294, 'gris', 'Les trois autres : ne monte pas'),
  ] },
  'dv-caveau': { titre: 'Les salles du Caveau', h: 348, lire: 'Vu depuis la bannière : Escalier derrière toi, Arbre à gauche, Rochers à droite. Des tunnels relient les trois salles quand les portes du centre sont fermées.', f: [
    C(180, 116, 56, 'Salle\ncentrale'), P(141, 98), P(219, 98), P(180, 158),
    R(12, 62, 88, 44, 'Arbre\n(forêt)'), R(260, 62, 88, 44, 'Rochers'), R(130, 210, 100, 42, 'Escalier\n(entrée)'),
    Q([98, 66, 180, 0, 262, 66], { tirets: true, ton: 'bleu' }), Q([130, 236, 40, 226, 50, 108], { tirets: true, ton: 'bleu' }), Q([230, 236, 320, 226, 310, 108], { tirets: true, ton: 'bleu' }),
    t(180, 22, 'tunnel', { ton: 'bleu' }), t(34, 190, 'tunnel', { ton: 'bleu' }), t(326, 190, 'tunnel', { ton: 'bleu' }),
    H(180, 276, 'Le symbole annoncé est, sur ton écran…'),
    R(12, 290, 162, 48, 'à gauche :\nPenumbra', { ton: 'violet' }), R(186, 290, 162, 48, 'à droite :\nAntumbra', { ton: 'orange' }),
  ] },
  'jardin-relais': { titre: 'Les cinq relais', h: 292, lire: 'Les relais, vus depuis l’arrivée. Ces noms servent dans les deux affrontements.', f: [
    C(180, 134, 122),
    L([180, 52, 92, 134, 180, 216, 268, 134, 180, 52], { tirets: true, ton: 'gris' }),
    P(180, 50), T(180, 78, 'Fond'), P(90, 134), T(90, 162, 'Gauche'), P(270, 134), T(270, 162, 'Droite'), P(180, 134, '', 'bleu'), T(180, 162, 'Centre'), P(180, 212), T(180, 240, 'Entrée'),
    E(180, 266, 'Vous arrivez ici'),
  ] },
  'jardin-final': { titre: 'Deux côtés, deux couleurs', h: 316, lire: 'Face au boss : le genou ouvre le portail bleu à gauche, l’épaule ouvre le portail orange à droite. Les particules vont au relais de la même couleur.', f: [
    B(180, 36, 'Esprit sacralisé'),
    C(62, 48, 28, 'Genou', { ton: 'bleu' }), A([62, 80, 62, 108], { ton: 'bleu' }), R(16, 112, 92, 34, 'Portail bleu', { ton: 'bleu', petit: true }), A([62, 150, 62, 190], { ton: 'bleu' }), C(62, 222, 28, 'Relais\nbleu', { ton: 'bleu', petit: true }),
    C(298, 48, 28, 'Épaule', { ton: 'orange' }), A([298, 80, 298, 108], { ton: 'orange' }), R(252, 112, 92, 34, 'Portail\norange', { ton: 'orange', petit: true }), A([298, 150, 298, 190], { ton: 'orange' }), C(298, 222, 28, 'Relais\norange', { ton: 'orange', petit: true }),
    ...[0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => R(128 + i * 36, 96 + j * 36, 32, 32, '', i === 2 && j === 1 ? { ton: 'rouge', tirets: true } : {}))),
    t(180, 226, 'chaque portail\nretire un morceau de sol'), E(180, 276, 'Vous, face au boss'),
  ] },
  'crypte-securite': { titre: 'La salle de sécurité', h: 284, lire: 'Exemple de numéros : choisissez les vôtres avant de lancer, puis gardez-les. Les fusibles sont au milieu, entre les deux salles.', f: [
    H(80, 16, 'Salle Claire'), H(280, 16, 'Salle Sombre'), R(12, 28, 140, 116), R(208, 28, 140, 116),
    R(160, 28, 40, 116, '', { ton: 'rouge' }), ...[56, 86, 116].flatMap((y) => [C(170, y, 6, '', { ton: 'rouge', plein: true }), C(190, y, 6, '', { ton: 'rouge', plein: true })]),
    N(36, 118, '1', 'bleu'), N(36, 78, '2', 'bleu'), N(78, 98, '3', 'bleu'), N(122, 62, '4', 'bleu'), N(122, 106, '5', 'bleu'),
    N(324, 118, '1', 'bleu'), N(324, 78, '2', 'bleu'), N(282, 98, '3', 'bleu'), N(238, 62, '4', 'bleu'), N(238, 106, '5', 'bleu'),
    t(180, 160, 'fusibles', { ton: 'rouge' }), A([82, 150, 82, 196], { tirets: true }), A([278, 150, 278, 196], { tirets: true }), t(180, 180, 'le Scanner annonce'),
    R(12, 202, 336, 66, '', {}), H(180, 224, 'Sous-sol : les mêmes panneaux'), t(180, 248, 'l’Opérateur tire sur les deux annoncés'),
  ] },
  'crypte-descente': { titre: 'La salle de la descente', h: 300, lire: 'Vu depuis l’entrée, face à la grande fenêtre. Les deux bons bacs peuvent être en diagonale.', f: [
    R(20, 28, 320, 220), L([60, 28, 300, 28], { ton: 'bleu', epais: 4 }), t(180, 14, 'Fenêtre', { ton: 'bleu' }),
    B(180, 56, 'Taniks'),
    C(70, 112, 18, '', { ton: 'bleu', tirets: true }), C(180, 116, 18, '', { ton: 'bleu', tirets: true }), C(290, 112, 18, '', { ton: 'bleu', tirets: true }),
    t(70, 142, 'drone', { ton: 'bleu' }), t(180, 146, 'drone', { ton: 'bleu' }), t(290, 142, 'drone', { ton: 'bleu' }),
    P(120, 176), t(66, 176, 'Fenêtre\ngauche'), P(240, 176), t(294, 176, 'Fenêtre\ndroite'), P(120, 222), t(66, 222, 'Entrée\ngauche'), P(240, 222), t(294, 222, 'Entrée\ndroite'),
    C(180, 200, 26, 'trappe', { petit: true, tirets: true, ton: 'gris' }), E(180, 268),
  ] },
  'crypte-taniks': { titre: 'Les trois zones de Taniks', h: 306, lire: 'Exemple : Taniks est dans la zone Blanche, donc les quatre bons bacs sont en zones Bleue et Orange. Gauche et droite se disent depuis le centre, face à la zone.', f: [
    C(180, 128, 46, 'anneau\nde débris', { ton: 'rouge', tirets: true, petit: true }),
    H(66, 20, 'Bleue', { ton: 'bleu' }), R(12, 32, 108, 84, '', { ton: 'bleu' }), P(40, 92, 'G', 'vert'), P(92, 56, 'D', 'vert'),
    H(294, 20, 'Orange', { ton: 'orange' }), R(240, 32, 108, 84, '', { ton: 'orange' }), P(268, 56, 'G', 'vert'), P(320, 92, 'D', 'vert'),
    R(96, 196, 168, 64, '', { ton: 'blanc' }), P(120, 228, 'D', 'gris'), P(240, 228, 'G', 'gris'), B(180, 218, 'Taniks'),
    H(180, 278, 'Blanche (entrée)', { ton: 'blanc' }),
  ] },
  'caveau-oracles': { titre: 'Les sept places des Oracles', h: 296, lire: 'Vues depuis l’arrivée : on compte de 1 à 3 en allant vers le bassin.', f: [
    R(16, 14, 328, 232, '', { arrondi: 36 }), B(180, 42, 'Templier'), C(180, 118, 30, 'Bassin', { ton: 'bleu' }),
    N(72, 208, 'G1'), N(48, 146, 'G2'), N(86, 88, 'G3'), N(180, 196, 'M'), N(288, 208, 'D1'), N(312, 146, 'D2'), N(274, 88, 'D3'),
    E(180, 268, 'Arrivée'),
  ] },
  'caveau-trone': { titre: 'La salle du trône et ses portails', h: 386, lire: 'Portail de gauche : monde rouge. Portail de droite : monde vert. À l’intérieur, six places d’Oracles, proches ou loin, vues depuis l’entrée.', f: [
    R(12, 12, 336, 196), R(146, 22, 68, 26, 'Trône'),
    C(58, 112, 34, 'Portail\nrouge', { ton: 'rouge', petit: true }), C(302, 112, 34, 'Portail\nvert', { ton: 'vert', petit: true }),
    P(114, 112), t(114, 138, 'plaque'), P(246, 112), t(246, 138, 'plaque'), C(180, 112, 30, 'Centre', { petit: true }), E(180, 174),
    H(180, 236, 'Dans un portail'), R(44, 250, 272, 120),
    ...['Loin\ngauche', 'Loin\nmilieu', 'Loin\ndroite'].map((s, i) => C(96 + i * 84, 282, 25, s, { petit: true, ton: 'bleu' })),
    ...['Proche\ngauche', 'Proche\nmilieu', 'Proche\ndroite'].map((s, i) => C(96 + i * 84, 338, 25, s, { petit: true, ton: 'or' })),
  ] },
  'serment-acquisition': { titre: 'La salle d’Acquisition', h: 296, lire: 'La salle est coupée en deux : Pyramide à gauche, Voyageur à droite. G, M et D : les trois obélisques. En haut : les neuf cryptes, au fond de la salle.', f: [
    R(12, 12, 104, 62, 'Cerveau\nArrêter\nPleurer', { petit: true }), R(128, 12, 104, 62, 'Donner\nEntrer\nAdoration', { petit: true }), R(244, 12, 104, 62, 'Boire\nCommunier\nFrag', { petit: true }),
    R(12, 86, 168, 160, '', { ton: 'violet' }), R(180, 86, 168, 160, '', { ton: 'bleu' }), H(92, 106, 'Pyramide', { ton: 'violet' }), H(268, 106, 'Voyageur', { ton: 'bleu' }),
    B(180, 142, 'Cristal', 'or'), P(56, 204, 'G'), P(180, 212, 'M'), P(304, 204, 'D'), E(180, 266),
  ] },
  'serment-rhulk': { titre: 'Les deux étages de Rhulk', h: 412, lire: 'En bas, six piliers comptés depuis l’entrée. En haut, quatre coins qui ne changent jamais.', f: [
    H(180, 14, 'En bas : six dépôts'), R(12, 26, 336, 154), B(180, 50, 'Rhulk'),
    N(96, 156, 'G1', 'bleu'), N(56, 112, 'G2', 'bleu'), N(96, 66, 'G3', 'bleu'), N(264, 156, 'D1', 'bleu'), N(304, 112, 'D2', 'bleu'), N(264, 66, 'D3', 'bleu'),
    P(180, 124), t(180, 150, 'plaque Donner'), E(180, 198),
    H(180, 242, 'En haut : quatre coins'), R(12, 254, 336, 122), B(180, 302, 'Rhulk'),
    R(22, 264, 104, 32, 'Pyramide', { ton: 'violet' }), R(234, 264, 104, 32, 'Ténèbres', { ton: 'violet' }), R(22, 334, 104, 32, 'Voyageur', { ton: 'bleu' }), R(234, 334, 104, 32, 'Lumière', { ton: 'bleu' }),
    E(180, 392, 'Vous, face à lui'),
  ] },
  'roi-pretre': { titre: 'Lire l’ordre des plaques', h: 288, lire: 'Le joueur du milieu regarde l’arrière des deux autres monolithes. Dans cet exemple, Gauche brille : Gauche est premier.', f: [
    B(180, 28, 'Prêtre de guerre'),
    ...[70, 180, 290].map((x) => R(x - 30, 84, 60, 26, '', { arrondi: 3 })), L([42, 114, 98, 114], { ton: 'or', epais: 5 }),
    t(180, 74, 'monolithes'), L([166, 146, 102, 118], { tirets: true }), L([194, 146, 262, 118], { tirets: true }),
    P(70, 158, 'G'), P(180, 158, 'M'), P(290, 158, 'D'),
    R(12, 190, 336, 88), t(180, 210, 'Gauche brille : Gauche en premier', { ton: 'encre' }), t(180, 234, 'Droite brille : Droite en premier', { ton: 'encre' }), t(180, 258, 'Rien ne brille : Milieu en premier', { ton: 'encre' }),
  ] },
  'roi-labyrinthe': { titre: 'Les cinq plaques du labyrinthe', h: 298, lire: 'Montez dans l’ordre, de 1 à 5, et restez dessus. La plaque 4 est en hauteur, derrière un trou dans le mur.', f: [
    R(24, 28, 312, 220), t(180, 14, 'Sortie'), L([152, 28, 208, 28], { ton: 'vert', epais: 4 }),
    R(136, 106, 88, 62, 'Coffre', { ton: 'or', gras: true }),
    N(272, 214, '1'), N(92, 62, '2'), N(92, 214, '3'), N(60, 132, '4'), N(272, 62, '5'), t(60, 158, 'en hauteur'), E(180, 268),
  ] },
  'roi-golgoroth': { titre: 'Les six bassins, en zigzag', h: 296, lire: 'Un bassin par passage, de l’entrée vers le boss. Si vous commencez de l’autre côté, inversez gauche et droite.', f: [
    R(36, 14, 288, 232, '', { arrondi: 40 }), B(180, 44, 'Golgoroth'),
    L([106, 214, 254, 214, 92, 160, 268, 160, 106, 106, 254, 106], { tirets: true, ton: 'or' }),
    ...([[106, 214], [254, 214], [92, 160], [268, 160], [106, 106], [254, 106]] as const).map(([x, y], i) => N(x, y, String(i + 1))), E(180, 268),
  ] },
  'roi-plaques': { titre: 'Les quatre plaques', h: 288, lire: 'G1 et D1 côté entrée, G2 et D2 au fond. Contre Oryx, un Ogre tué dans un coin fait venir un Chevalier dans le coin opposé (traits rouges).', f: [
    H(180, 16, 'Les Filles, puis Oryx'), R(36, 32, 288, 206),
    L([102, 184, 258, 86], { ton: 'rouge', tirets: true, fleche: 2 }), L([258, 184, 102, 86], { ton: 'rouge', tirets: true, fleche: 2 }),
    P(80, 72, 'G2'), P(280, 72, 'D2'), P(80, 198, 'G1'), P(280, 198, 'D1'), E(180, 258),
  ] },
  'origine-chaine': { titre: 'Relier une chaîne', h: 216, lire: '1 : dans l’aura, tire sur la graine. 2 : un rayon montre la suivante, va sur sa plaque et tire. 3 : reviens dans l’aura pour garder ton bonus, puis repars.', f: [
    C(56, 112, 38, 'Aura', { ton: 'blanc', gras: true }), A([90, 90, 142, 58], { ton: 'blanc', tirets: true }), N(114, 54, '1', 'gris'),
    C(162, 48, 17, '', { ton: 'blanc', plein: true }), A([176, 62, 222, 106], { ton: 'blanc', tirets: true }), N(216, 70, '2', 'gris'),
    C(236, 120, 17, '', { ton: 'blanc', plein: true }), A([250, 106, 298, 66], { ton: 'blanc', tirets: true }), C(312, 54, 17, '', { ton: 'blanc', plein: true }),
    t(162, 18, 'graine'), t(236, 150, 'graine'), t(312, 24, 'graine'), Q([222, 134, 150, 196, 90, 138], { ton: 'or', fleche: 1 }), N(152, 178, '3'),
  ] },
  'origine-scission': { titre: 'Un étage de Scission', h: 290, lire: 'Face au fond de l’étage : Ténèbres à gauche, Lumière à droite. Chaque chaîne passe d’un côté à l’autre du vide.', f: [
    H(86, 16, 'Ténèbres', { ton: 'violet' }), H(274, 16, 'Lumière', { ton: 'blanc' }), R(12, 28, 336, 212), R(152, 28, 56, 212, 'Vide', { ton: 'rouge', tirets: true, haut: true }),
    L([54, 214, 286, 186, 74, 148, 286, 110, 74, 72], { ton: 'violet', tirets: true }), L([306, 214, 74, 186, 286, 148, 74, 110, 286, 72], { ton: 'blanc', tirets: true }),
    ...([[286, 186], [74, 148], [286, 110], [74, 72]] as const).map(([x, y]) => C(x, y, 9, '', { ton: 'violet', plein: true })),
    ...([[74, 186], [286, 148], [74, 110], [286, 72]] as const).map(([x, y]) => C(x, y, 9, '', { ton: 'blanc', plein: true })),
    C(48, 216, 18, 'aura', { ton: 'violet', petit: true }), C(312, 216, 18, 'aura', { ton: 'blanc', petit: true }), E(180, 260, 'Vous, face au fond'),
  ] },
  'origine-planetes': { titre: 'Les quatre triangles et le centre', h: 310, lire: 'Dans chaque triangle, trois coins : Boss vers le haut, Mur vers l’extérieur, Entrée vers le bas. À la fin : que de la Lumière à gauche, que des Ténèbres à droite.', f: [
    B(180, 26, 'Zo’aurc'), R(128, 76, 104, 176), P(156, 128), P(204, 128), P(180, 172), t(180, 200, 'plaques\nde tir'),
    H(62, 58, 'Loin gauche', { ton: 'blanc' }), ...triangle(58, 106, -1, 'blanc'), H(62, 166, 'Proche gauche', { ton: 'blanc' }), ...triangle(58, 214, -1, 'blanc'),
    H(298, 58, 'Loin droite', { ton: 'violet' }), ...triangle(302, 106, 1, 'violet'), H(298, 166, 'Proche droite', { ton: 'violet' }), ...triangle(302, 214, 1, 'violet'),
    A([92, 96, 268, 96], { fleche: 2, tirets: true, ton: 'or' }), A([92, 232, 268, 232], { fleche: 2, tirets: true, ton: 'or' }), E(180, 274),
  ] },
  'cropta-pont': { titre: 'Le pont, des deux côtés', h: 312, lire: 'Les mêmes trois plaques de chaque côté : M construit le pont, G et D sont les Totems. Les épées se rangent dans les cinq supports d’en face.', f: [
    H(180, 14, 'En face'), R(12, 26, 336, 92), ...[84, 132, 180, 228, 276].map((x) => C(x, 46, 7, '', { ton: 'bleu', plein: true })), t(180, 66, 'cinq supports d’épée', { ton: 'bleu' }),
    P(56, 96, 'G'), P(180, 96, 'M'), P(304, 96, 'D'),
    R(162, 118, 36, 88, 'Pont', { ton: 'or', tirets: true }),
    R(12, 206, 336, 66), P(56, 238, 'G'), P(180, 238, 'M'), P(304, 238, 'D'), E(180, 284, 'Départ'),
  ] },
  'cropta-salles': { titre: 'Les sept salles à barrière', h: 246, lire: 'Vues de face, dos à la salle du cristal : une Prêtresse dans certaines, une Vigie dans les autres.', f: [
    H(52, 14, 'Tour gauche'), R(12, 26, 80, 164), N(52, 64, '2'), t(52, 90, 'en haut'), N(52, 142, '1'), t(52, 168, 'en bas'),
    H(180, 14, 'Balcon'), R(106, 26, 148, 72), N(134, 62, '3'), N(180, 62, '4'), N(226, 62, '5'),
    H(308, 14, 'Tour droite'), R(268, 26, 80, 164), N(308, 64, '6'), t(308, 90, 'en haut'), N(308, 142, '7'), t(308, 168, 'en bas'),
    R(122, 124, 116, 66, 'Salle\ndu cristal', { ton: 'vert' }), E(180, 212, 'Vous, face à l’Âme suprême'),
  ] },
  'cropta-flaques': { titre: 'Les cinq places de la flaque', h: 270, lire: 'La flaque de lumière change de place à chaque passage de la Coupe. Annoncez « haut » ou « bas », puis le côté.', f: [
    R(12, 12, 336, 84), C(62, 54, 32, 'Haut\ngauche', { ton: 'or', petit: true }), R(122, 26, 116, 56, 'Salle\ndu cristal', { ton: 'vert' }), C(298, 54, 32, 'Haut\ndroite', { ton: 'or', petit: true }),
    R(12, 108, 336, 104), C(62, 158, 32, 'Bas\ngauche', { ton: 'or', petit: true }), C(180, 152, 32, 'Bas\ncentre', { ton: 'or', petit: true }), C(298, 158, 32, 'Bas\ndroite', { ton: 'or', petit: true }),
    t(180, 198, 'fosse : la Coupe'), E(180, 234, 'Vous, face à l’Âme suprême'),
  ] },
  'oree-circuit': { titre: 'Le centre et ses huit salles', h: 326, lire: 'Une équipe part à droite, l’autre à gauche. Les noms sont une proposition : l’important est que toute l’escouade dise les mêmes.', f: [
    C(180, 152, 42, 'Centre\net autel', { ton: 'or' }),
    ...autour(180, 152, 118, 8, 90).map(([x, y], i) => C(x, y, 29, ['Bannière', 'Os', 'Halo', 'Sous-sol', 'Vase', 'Glyphe', 'Coquille', 'Pilier'][i], { petit: true, ton: i === 0 ? 'blanc' : 'encre' })),
    A([212, 280, 236, 268], { ton: 'bleu' }), A([148, 280, 124, 268], { ton: 'vert' }), t(262, 298, 'équipe 1', { ton: 'bleu' }), t(98, 298, 'équipe 2', { ton: 'vert' }), E(180, 312, ''),
  ] },
  'oree-cables': { titre: 'Le câblage des trois salles', h: 176, lire: 'En haut : la plaque de départ et la forme qu’elle donne. En bas : l’arrivée du câble, à gauche (G), au milieu (M) ou à droite (D).', f: [
    ...cable(6, 'Salle 1', [0, 1, 2]), ...cable(126, 'Salle 2', [1, 0, 2]), ...cable(246, 'Salle 3', [1, 2, 0]),
  ] },
  'oree-verite': { titre: 'Deux formes font un volume', h: 246, lire: 'En bas : dehors, chaque Chevalier laisse toujours la même forme. Dedans, tu finis avec les deux formes que ta statue n’a pas.', f: [
    ...egale(12, 26, 'cercle', 'cercle', 'Sphère'), ...egale(12, 64, 'carre', 'carre', 'Cube'), ...egale(12, 102, 'triangle', 'triangle', 'Pyramide'),
    ...egale(186, 26, 'cercle', 'carre', 'Cylindre'), ...egale(186, 64, 'cercle', 'triangle', 'Cône'), ...egale(186, 102, 'carre', 'triangle', 'Prisme'),
    R(12, 130, 336, 104), H(180, 150, 'Dehors, les Chevaliers laissent'), G('cercle', 66, 184, 13, { ton: 'or' }), G('triangle', 180, 184, 13, { ton: 'or' }), G('carre', 294, 184, 13, { ton: 'or' }), t(66, 216, 'à gauche'), t(180, 216, 'au milieu'), t(294, 216, 'à droite'),
  ] },
  'oree-temoin': { titre: 'Les quatorze points du Témoin', h: 240, lire: 'Choisis la colonne de la dernière main brisée, puis tire sur les six points barrés. Ceux qui restent dessinent sa forme.', f: [
    ...quatorze(62, 'cercle', [[1], [0, 1], [], [0, 1], [0, 1], [1]]), ...quatorze(180, 'carre', [[0, 1, 2], [], [], [0, 1], [], [0, 1, 2]]), ...quatorze(298, 'triangle', [[1], [], [0, 1], [], [0, 1], [0, 1, 2]]),
    L([121, 14, 121, 200], { ton: 'gris' }), L([239, 14, 239, 200], { ton: 'gris' }),
    C(104, 224, 7, '', { ton: 'or', plein: true }), t(118, 224, 'à laisser', { ancre: 'start', ton: 'encre' }), X(204, 224), t(218, 224, 'à détruire', { ancre: 'start', ton: 'encre' }),
  ] },
  'desert-centre': { titre: 'Les quatre routes', h: 252, lire: 'La salle centrale, vue depuis l’arrivée. Koregos s’ouvre quand les trois autres sont vaincus.', f: [
    C(180, 126, 42, 'Salle\ncentrale'), A([136, 126, 112, 126]), A([224, 126, 248, 126]), A([180, 82, 180, 66], { ton: 'rouge' }), A([180, 170, 180, 186]),
    R(12, 100, 96, 52, 'Epoptes'), R(252, 100, 96, 52, 'Iatros'), R(124, 10, 112, 52, 'Koregos\nen dernier', { ton: 'rouge' }), R(132, 190, 96, 52, 'Agraios'),
  ] },
  'desert-epoptes': { titre: 'L’appel croisé', h: 262, lire: 'Les yeux se comptent comme une horloge : 1 en haut, 4 en bas. Ce que lit une salle, c’est l’autre qui le détruit chez elle.', f: [
    H(74, 24, 'Salle de gauche'), H(286, 24, 'Salle de droite'), ...bouclier(74), ...bouclier(286),
    A([138, 88, 222, 88], { ton: 'or' }), A([222, 120, 138, 120], { ton: 'or' }), t(180, 72, '« œil 3 »', { ton: 'or' }), t(180, 138, 'et retour'),
    R(92, 184, 176, 66, '', {}), H(180, 202, 'Milieu'), P(150, 230), P(210, 230), t(180, 230, 'et', {}),
  ] },
  'desert-iatros': { titre: 'La salle d’Iatros et ses colonnes', h: 284, lire: 'À gauche, la salle vue de dessus : trois plaques et trois colonnes. À droite, une colonne : on détruit la boîte 1, puis la 2, puis la 3.', f: [
    R(12, 28, 212, 212), H(118, 14, 'La salle'), C(118, 134, 32, 'Sablier', { ton: 'or', petit: true }),
    P(66, 60), t(66, 86, 'Fond'), P(48, 134), t(48, 160, 'Centre'), P(66, 206), t(108, 206, 'Entrée'),
    C(150, 60, 14, '', { ton: 'violet', plein: true }), C(196, 134, 14, '', { ton: 'violet', plein: true }), C(168, 206, 14, '', { ton: 'violet', plein: true }), t(190, 84, 'colonnes', { ton: 'violet' }), E(118, 260),
    H(292, 14, 'Une colonne'), ...[3, 2, 1].map((n, i) => R(262, 32 + i * 64, 60, 56, String(n), { ton: 'violet', gras: true })), A([340, 212, 340, 44], { ton: 'or' }),
  ] },
  'desert-agraios': { titre: 'Les cinq anneaux', h: 290, lire: 'Comptés depuis l’entrée, dans le sens des aiguilles d’une montre. Rassemblez-vous à droite pour recevoir la bulle.', f: [
    C(180, 128, 118), ...([[92, 186], [80, 104], [136, 42], [224, 42], [268, 186]] as const).flatMap(([x, y], i) => [C(x, y, 20, '', { ton: 'bleu' }), T(x, y, String(i + 1), { gras: true })]),
    C(258, 112, 30, 'escouade', { ton: 'vert', tirets: true, petit: true }), C(172, 128, 36, 'Trois\nplaques', { petit: true, ton: 'or' }), E(180, 266),
  ] },
  'desert-koregos': { titre: 'La salle de Koregos', h: 338, lire: 'En bas : trois plaques au fond et quatre piliers. En haut, chaque totem porte trois cubes : A à gauche, B au-dessus, C à droite.', f: [
    R(12, 58, 336, 176), B(180, 28, 'Koregos'), R(20, 68, 100, 32, 'Constant', { ton: 'or' }), R(130, 68, 100, 32, 'Absolu', { ton: 'or' }), R(240, 68, 100, 32, 'Cyclique', { ton: 'or' }),
    N(80, 140, 'G2', 'bleu'), N(80, 196, 'G1', 'bleu'), N(280, 140, 'D2', 'bleu'), N(280, 196, 'D1', 'bleu'), C(180, 168, 32, 'Sablier', { petit: true }), t(136, 196, 'pilier', { ton: 'bleu' }), t(226, 196, 'pilier', { ton: 'bleu' }), E(180, 254),
    H(92, 306, 'Un totem :'), P(156, 316, 'A', 'violet'), P(190, 296, 'B', 'violet'), P(224, 316, 'C', 'violet'),
  ] },

  /* ---------- Donjons ---------- */
  'trone-erebe': { titre: 'Les sept bâtiments d’Érèbe', h: 304, lire: 'La ville vue depuis le départ. Le symbole blanc te dit dans quel bâtiment aller ensuite.', f: [
    R(32, 24, 108, 44, 'Serpent\nen huit', { petit: true }), R(220, 24, 108, 44, 'Oiseau\ndebout', { petit: true }),
    R(8, 114, 96, 44, 'Dragon\nqui crache', { petit: true }), R(128, 114, 104, 44, 'Double\nserpent', { petit: true }), R(256, 114, 96, 44, 'Poisson\nqui descend', { petit: true }),
    R(32, 204, 108, 44, 'Poisson\nen cercle', { petit: true }), R(170, 204, 158, 44, 'Oiseau qui plonge :\nretour au départ', { petit: true, ton: 'or' }), E(249, 268, 'Départ'),
  ] },
  'fosse-epee': { titre: 'Un geste par gardien', h: 206, lire: 'Avec l’épée de la Ruche, chaque gardien ne craint qu’un geste.', f: [
    ...[6, 126, 246].map((x) => R(x, 8, 108, 190)), H(60, 28, 'Chevalier'), H(180, 28, 'Prêtresse'), H(300, 28, 'Vigie'),
    Q([32, 112, 46, 54, 92, 60], { ton: 'or', epais: 3 }), Q([36, 130, 56, 78, 96, 80], { ton: 'or', epais: 3 }),
    A([146, 118, 206, 72], { ton: 'or', epais: 3 }), Q([148, 88, 154, 124, 180, 124], { ton: 'or' }), Q([138, 80, 142, 136, 190, 134], { ton: 'or' }),
    A([330, 60, 308, 84], { ton: 'rouge', epais: 3 }), Q([278, 84, 292, 104, 312, 112], { ton: 'or', epais: 5 }), A([290, 86, 316, 58], { ton: 'or', tirets: true }),
    t(60, 166, 'coups légers,\nde près', { ton: 'encre' }), t(180, 166, 'attaque chargée,\nde loin', { ton: 'encre' }), t(300, 166, 'garde levée,\nface à elle', { ton: 'encre' }),
  ] },
  'prophetie-particules': { titre: 'De la lumière au puits', h: 226, lire: 'L’endroit où meurt le Chevalier décide de la couleur. Cinq particules de la même couleur font une charge, qui nettoie un puits de sa couleur.', f: [
    ...(['blanc', 'violet'] as const).flatMap((ton, i) => {
      const y = 14 + i * 84;
      return [R(6, y, 100, 58, i ? 'Tué dans\nl’ombre' : 'Tué dans\nla lumière', { ton }), A([110, y + 29, 128, y + 29], { ton }), R(132, y, 104, 58, i ? '3 particules\nsombres' : '3 particules\nclaires', { ton, petit: true }), A([240, y + 29, 258, y + 29], { ton }), R(262, y, 92, 58, i ? 'Puits\nnoir' : 'Puits\nblanc', { ton })];
    }),
    H(180, 192, '5 particules identiques = 1 charge'), t(180, 212, 'deux Chevaliers suffisent'),
  ] },
  'prophetie-hexaedre': { titre: 'Faire basculer la salle', h: 246, lire: 'Nettoie la plaque placée sous Toland, puis montez au centre : le mur de Toland devient le sol.', f: [
    H(88, 14, 'Avant'), R(12, 28, 152, 160), C(150, 84, 9, '', { ton: 'bleu', plein: true }), t(116, 84, 'Toland', { ton: 'bleu' }), A([150, 98, 150, 160], { ton: 'or', tirets: true }), P(148, 174), t(106, 134, 'à nettoyer', { ton: 'or' }), P(88, 174, '', 'vert'),
    H(272, 14, 'Après'), R(196, 28, 152, 160), C(272, 174, 9, '', { ton: 'bleu', plein: true }), t(272, 146, 'son mur est\ndevenu le sol'), A([168, 104, 192, 104], { epais: 3 }),
    ...leg(60, 214, 'vert', 'ascenseur : tout le monde au centre'), t(180, 236, 'six fois de suite'),
  ] },
  'avarice-iles': { titre: 'Le tour d’un Serviteur', h: 372, lire: 'Les îles changent à chaque tour : cherche celle où un Serviteur est protégé. Quatre Serviteurs, quatre nœuds.', f: [
    C(180, 132, 42, 'Bouclier\ncentral', { ton: 'bleu', petit: true }), ...([[180, 82], [230, 132], [180, 182], [130, 132]] as const).map(([x, y]) => C(x, y, 8, '', { ton: 'or', plein: true })),
    C(180, 246, 32, 'Départ', { ton: 'blanc' }), C(52, 70, 38, 'Turbine'), C(308, 70, 38, 'Cascade'), B(52, 122, ''), t(52, 146, 'Serviteur', { ton: 'rouge' }),
    A([152, 228, 72, 158]), N(104, 206, '1'), N(20, 122, '2'), A([68, 122, 118, 130], { ton: 'or', tirets: true }), N(96, 104, '3'),
    ...leg(24, 302, 'or', '1 : envole-toi vers son île avec le lanceur'), ...leg(24, 326, 'or', '2 : engrammes, cristal, puis tue-le'), ...leg(24, 350, 'or', '3 : pousse sa coque dans le lanceur, vise un nœud'),
  ] },
  'dualite-cloches': { titre: 'Passer d’un monde à l’autre', h: 186, lire: 'Vers le cauchemar, tire sur la cloche d’où tu veux. Pour revenir, il faut être dans son cercle.', f: [
    H(80, 14, 'Réalité', { ton: 'bleu' }), R(6, 28, 148, 146, '', { ton: 'bleu' }), C(112, 62, 13, '', { ton: 'or', plein: true }), A([44, 116, 96, 74], { tirets: true }), t(80, 146, 'tire d’où tu veux', { ton: 'encre' }),
    H(280, 14, 'Cauchemar', { ton: 'violet' }), R(206, 28, 148, 146, '', { ton: 'violet' }), C(280, 76, 34, '', { ton: 'or', tirets: true }), C(280, 76, 13, '', { ton: 'or', plein: true }), t(280, 142, 'entre d’abord\ndans son cercle', { ton: 'encre' }),
    A([158, 76, 202, 76], { epais: 3 }), A([202, 126, 158, 126], { epais: 3 }),
  ] },
  'dualite-caiatl': { titre: 'Les quatre balcons de Caiatl', h: 290, lire: 'Vu en regardant la cloche géante. G, C et D : les trois petites cloches vers lesquelles court Caiatl.', f: [
    R(12, 12, 336, 226), B(180, 38, 'Cloche géante', 'or'), R(22, 72, 112, 36, 'Soleil'), R(226, 72, 112, 36, 'Haches'), R(22, 190, 112, 36, 'Bêtes de guerre', { petit: true }), R(226, 190, 112, 36, 'Calice'),
    N(88, 150, 'G', 'bleu'), N(180, 150, 'C', 'bleu'), N(272, 150, 'D', 'bleu'), E(180, 260, 'Vous, face à elle'),
  ] },
  'fleche-cable': { titre: 'Deux sortes de boîtiers', h: 208, lire: 'Jaune : tire sur le départ à flèche, puis sur chaque boîtier dans l’ordre du câble. Rouge : l’ordre est libre, mais il faut faire vite.', f: [
    H(16, 16, 'Câble jaune', { ancre: 'start', ton: 'or' }), L([42, 58, 300, 58], { ton: 'or', epais: 3 }), A([14, 58, 40, 58], { ton: 'or', epais: 3 }),
    ...[52, 122, 192, 262].map((x, i) => R(x - 10, 48, 20, 20, String(i + 1), { ton: 'or', plein: true, petit: true, arrondi: 3 })), C(324, 58, 13, '', { ton: 'bleu', plein: true }),
    t(44, 88, 'départ'), t(190, 88, 'dans l’ordre du câble'), t(324, 88, 'fini', { ton: 'bleu' }),
    H(16, 124, 'Boîtiers rouges', { ancre: 'start', ton: 'rouge' }), ...[40, 110, 180, 250, 320].map((x) => R(x - 11, 142, 22, 22, '', { ton: 'rouge', plein: true, arrondi: 3 })), t(180, 188, 'les cinq d’affilée, dans n’importe quel ordre'),
  ] },
  'fleche-akelous': { titre: 'Un câble par plateforme', h: 300, lire: 'Les câbles partent tous du centre. Akelous arrive sur la plateforme allumée en dernier : gardez-la pour le moment où vous êtes prêts.', f: [
    R(144, 104, 72, 72, 'Centre'), R(158, 14, 44, 86), R(158, 180, 44, 86), R(54, 118, 86, 44), R(220, 118, 86, 44),
    A([180, 100, 180, 44], { ton: 'or' }), A([180, 180, 180, 236], { ton: 'or' }), A([144, 140, 92, 140], { ton: 'or' }), A([216, 140, 268, 140], { ton: 'or', tirets: true }),
    C(180, 30, 9, '', { ton: 'vert', plein: true }), C(180, 250, 9, '', { ton: 'vert', plein: true }), C(76, 140, 9, '', { ton: 'vert', plein: true }), C(288, 140, 9, '', { ton: 'or', plein: true }),
    B(334, 140, ''), t(318, 168, 'Akelous', { ton: 'rouge' }), t(270, 196, 'dernière barre', { ton: 'or' }), t(80, 178, 'déjà allumée', { ton: 'vert' }), t(180, 286, 'une barre au bout de chacune'),
  ] },
  'fleche-persys': { titre: 'Les deux salles de Persys', h: 366, lire: 'Rouge : les cinq boîtiers qui ouvrent et ferment la grande porte. Jaune : les départs de câble possibles, au dos des piliers ; deux seulement s’allument.', f: [
    H(180, 14, 'Salle du réacteur'), R(56, 26, 248, 118), C(180, 84, 30, 'Vide', { ton: 'rouge', tirets: true }),
    R(56, 174, 248, 142), L([136, 159, 224, 159], { ton: 'encre', epais: 6 }), t(100, 159, 'porte'), R(172, 180, 16, 16, '', { ton: 'rouge', plein: true, arrondi: 3 }),
    ...([[104, 214], [232, 214], [104, 270], [232, 270]] as const).flatMap(([x, y]) => {
      const gauche = x < 180;
      return [R(x, y, 24, 24, '', { arrondi: 2 }), R(gauche ? x + 26 : x - 12, y + 7, 10, 10, '', { ton: 'rouge', plein: true, arrondi: 2 }), R(gauche ? x - 12 : x + 26, y + 7, 10, 10, '', { ton: 'or', plein: true, arrondi: 2 })];
    }),
    L([56, 296, 28, 296, 28, 60, 56, 60], { tirets: true }), L([304, 296, 332, 296, 332, 60, 304, 60], { tirets: true }), t(180, 254, 'salle de\ncontrôle'), E(180, 336),
  ] },
  'fantomes-ecthar': { titre: 'La salle d’Ecthar', h: 290, lire: 'Bleu : les quatre runes possibles sur chaque mur ; trois s’allument. Les trous mènent au labyrinthe sous l’eau. G, F et D : les statues de gauche, du fond et de droite.', f: [
    R(20, 12, 320, 228), ...[70, 106, 142, 178].flatMap((y) => [C(34, y, 7, '', { ton: 'bleu', plein: true }), C(326, y, 7, '', { ton: 'bleu', plein: true })]),
    P(180, 40, 'F'), P(92, 70, 'G'), P(268, 70, 'D'), C(180, 122, 36, 'Fontaine', { petit: true, ton: 'bleu' }), C(92, 192, 24, 'trou', { petit: true, tirets: true }), C(268, 192, 24, 'trou', { petit: true, tirets: true }), E(180, 260),
  ] },
  'fantomes-oryx': { titre: 'Le corps d’Oryx', h: 316, lire: 'Six endroits possibles, nommés d’après son corps. Le cœur sert à chaque tour : gardez-le pour la fin.', f: [
    L([180, 66, 180, 180], { epais: 3, ton: 'gris' }), L([84, 128, 276, 128], { epais: 3, ton: 'gris' }), L([180, 180, 132, 218], { epais: 3, ton: 'gris' }), L([180, 180, 236, 268], { epais: 3, ton: 'gris' }),
    C(180, 40, 28, 'Tête'), C(180, 128, 34, 'Cœur', { ton: 'or', gras: true }), C(58, 128, 36, 'Sa main\ndroite', { petit: true }), C(302, 128, 36, 'Sa main\ngauche', { petit: true }), C(124, 226, 30, 'Genou', { petit: true }), C(244, 276, 30, 'Pied', { petit: true }),
    t(262, 178, 'en dernier', { ton: 'or' }), L([228, 174, 206, 154], { ton: 'or', fleche: 1 }),
  ] },
  'guerriere-cadrans': { titre: 'Compter les traits', h: 262, lire: 'Exemple : quatre traits à sa main droite et deux à sa main gauche. Quatre cadrans tournent comme une montre, deux dans l’autre sens.', f: [
    C(180, 30, 16), L([180, 46, 180, 104]), L([122, 74, 238, 74]), L([180, 104, 158, 136]), L([180, 104, 202, 136]),
    ...[62, 74, 86, 98].map((x) => L([x, 62, x, 88], { ton: 'or', epais: 3 })), ...[262, 274].map((x) => L([x, 62, x, 88], { ton: 'bleu', epais: 3 })), t(80, 108, 'main droite', { ton: 'or' }), t(270, 108, 'main gauche', { ton: 'bleu' }),
    ...[40, 96, 152, 208].flatMap((x) => cadran(x, 184, true)), ...[264, 320].flatMap((x) => cadran(x, 184, false)),
    t(124, 222, 'comme une montre', { ton: 'or' }), t(292, 222, 'l’autre sens', { ton: 'bleu' }), t(180, 248, 'peu importe lesquels : seul le compte est important'),
  ] },
  'guerriere-tempete': { titre: 'Le sommet du Point de Douleur', h: 290, lire: 'Orange : les quatre brasiers à allumer, autour du boss. Les torches du bord servent à te réchauffer.', f: [
    C(180, 126, 118), B(180, 122, 'Boss'), ...([[138, 88], [222, 88], [138, 166], [222, 166]] as const).map(([x, y]) => P(x, y, '', 'orange')),
    C(94, 126, 28, 'Chevalier', { petit: true, ton: 'rouge' }), C(266, 126, 28, 'Chevalier', { petit: true, ton: 'rouge' }),
    ...([[100, 52], [260, 52], [100, 200], [260, 200]] as const).map(([x, y]) => C(x, y, 6, '', { ton: 'orange', plein: true })), t(180, 34, 'boules Solaires', { ton: 'or' }), ...[156, 172, 188, 204].map((x) => C(x, 52, 5, '', { ton: 'or', plein: true })),
    t(112, 201, 'torche', { ton: 'orange', ancre: 'start' }), E(180, 266),
  ] },
  'guerriere-hefnd': { titre: 'Trois étages, puis le sommet', h: 286, lire: 'Même mécanique à chaque étage. Assez de dégâts : Hefnd monte, tu le suis. Au sommet, change d’île quand tu en as besoin.', f: [
    R(24, 226, 150, 30, 'Étage 1'), R(186, 170, 150, 30, 'Étage 2'), R(24, 114, 150, 30, 'Étage 3'),
    A([178, 236, 222, 206], { ton: 'or' }), A([182, 180, 138, 150], { ton: 'or' }), A([150, 108, 200, 72], { ton: 'or' }),
    C(214, 50, 22, '1'), C(268, 34, 22, '2'), C(322, 50, 22, '3'), t(268, 86, 'trois îles au sommet'), E(99, 268, ''),
  ] },
  'vesper-activation': { titre: 'La salle d’Activation', h: 282, lire: 'Vue depuis l’entrée. Les trois salles se font dans l’ordre que vous voulez ; chaque noyau se dépose derrière la sphère.', f: [
    R(52, 36, 256, 196), R(8, 146, 92, 46, 'Cerveau', { ton: 'or' }), R(72, 12, 96, 46, 'Poumons', { ton: 'or' }), R(192, 12, 96, 46, 'Cœur', { ton: 'or' }),
    C(180, 176, 30, 'Sphère', { ton: 'bleu', petit: true }), P(160, 110, '', 'vert'), P(200, 110, '', 'vert'), t(180, 84, 'réceptacles', { ton: 'vert' }), E(180, 252),
  ] },
  'vesper-purge': { titre: 'Les deux purges, puis dehors', h: 372, lire: 'Violet : les quatre copies de chaque salle, deux au sol et deux sur les passerelles. Vert : l’endroit où s’abriter.', f: [
    H(180, 14, 'Au sous-sol'), R(8, 28, 156, 156), R(196, 28, 156, 156), H(86, 200, 'Salle 1'), H(274, 200, 'Salle 2'),
    R(56, 84, 60, 44, 'Bunker', { ton: 'vert', petit: true }), R(244, 84, 60, 44, 'Bunker', { ton: 'vert', petit: true }),
    ...[8, 196].flatMap((x0) => [...([[28, 28], [128, 28]] as const).map(([x, y]) => C(x0 + x, 28 + y, 8, '', { ton: 'violet' })), ...([[28, 130], [128, 130]] as const).map(([x, y]) => C(x0 + x, 28 + y, 8, '', { ton: 'violet', plein: true }))]),
    t(86, 56, 'en hauteur', { ton: 'violet' }), t(86, 158, 'au sol', { ton: 'violet' }), A([166, 158, 194, 158], { epais: 3 }), C(180, 106, 12, '', { ton: 'bleu', plein: true }), t(180, 224, 'point bleu : la colonne pour remonter', { ton: 'bleu' }),
    H(180, 252, 'Dehors'), R(8, 264, 344, 100), R(24, 284, 84, 44, 'Bunker', { ton: 'vert', petit: true }), t(66, 346, '1re vague', { ton: 'encre' }), C(294, 306, 26, 'Trappe', { ton: 'vert', petit: true }), t(294, 346, '2e vague', { ton: 'encre' }), B(180, 300, 'Marionnettiste'),
  ] },
  'dogme-rayon': { titre: 'Un rayon, tracé à l’envers', h: 312, lire: 'Quatre salles autour du centre. Pars du glyphe à toucher et remonte jusqu’à une source : 1, 2, 3. Allume seulement quand tout est posé.', f: [
    R(110, 8, 140, 32, 'Phrase à trou', { ton: 'gris' }), R(100, 100, 160, 100), H(180, 118, 'Centre'),
    R(8, 46, 76, 78, 'Loin\ngauche', { petit: true }), R(276, 46, 76, 78, 'Loin\ndroite', { petit: true, haut: true }), R(8, 186, 76, 64, 'Proche\ngauche', { petit: true }), R(276, 186, 76, 64, 'Proche\ndroite', { petit: true }),
    P(132, 156), P(180, 156), P(228, 156), t(152, 184, 'trois sources', { ton: 'or' }), L([242, 156, 298, 156, 298, 104], { ton: 'or', epais: 3 }), C(298, 156, 11, '', { ton: 'bleu', plein: true }), C(298, 104, 9, '', { ton: 'vert', plein: true }),
    N(328, 104, '1', 'vert'), N(328, 156, '2', 'bleu'), N(228, 130, '3'), E(180, 220),
    ...leg(30, 276, 'vert', '1 : la cible'), ...leg(140, 276, 'bleu', '2 : la lentille'), ...leg(256, 276, 'or', '3 : la source'), t(180, 300, 'il peut y avoir plusieurs lentilles'),
  ] },
  'dogme-serrure': { titre: 'Le grand panneau de la serrure', h: 168, lire: 'Il se remplit de droite à gauche : trois « Arrêter », puis « Frag » pour lancer les dégâts.', f: [
    t(180, 14, 'vu depuis l’entrée'), R(8, 30, 80, 60, 'Frag', { ton: 'rouge', gras: true }), ...[96, 184, 272].map((x) => R(x, 30, 80, 60, 'Arrêter', { ton: 'bleu', gras: true })),
    ...['4e', '3e', '2e', '1er'].map((s, i) => T(48 + i * 88, 108, s, { ton: 'gris' })), A([344, 134, 16, 134], { ton: 'or', epais: 3 }), t(180, 154, 'ordre des lectures', { ton: 'or' }),
  ] },
  'dogme-verite': { titre: 'Mensonge éclairé, vérité dans le noir', h: 352, lire: 'En haut, un exemple de panneau. En bas, la salle où se trouve chaque glyphe. « Donner » se trouve au centre ou en dessous selon les guides.', f: [
    H(98, 14, 'Mensonge', { ton: 'or' }), H(262, 14, 'Vérité', { ton: 'gris' }), ...[0, 1, 2].flatMap((i) => [R(38, 28 + i * 34, 120, 28, 'allumé', { ton: 'or', plein: true, petit: true }), R(202, 28 + i * 34, 120, 28, 'éteint', { ton: 'gris', tirets: true, petit: true })]),
    H(62, 154, 'À gauche'), R(8, 166, 108, 116, 'Témoin\nRuche\nGardien\nPyramide\nVoyageur', { petit: true }), H(180, 154, 'Au centre'), R(126, 166, 108, 72, 'Vénérer\nFrag\nBoire', { petit: true }), H(298, 154, 'À droite'), R(244, 166, 108, 94, 'Ver\nSavathûn\nTénèbres\nLumière', { petit: true }),
    H(180, 262, 'En dessous'), R(126, 274, 108, 32, 'Arrêter', { petit: true }), R(8, 316, 344, 30, 'Donner : centre ou dessous', { petit: true, tirets: true, ton: 'gris' }),
  ] },
  'equilibre-harrow': { titre: 'L’arène de Harrow et ses trois salles', h: 318, lire: 'Jaune : trois panneaux par salle, à activer en moins de douze secondes. Rouge : les deux fosses, sous les portes du fond. Bleu : les conducteurs de l’arène.', f: [
    R(116, 112, 128, 122), H(180, 176, 'Arène'), R(8, 124, 84, 98), H(50, 146, 'Gauche'), R(268, 124, 84, 98), H(310, 146, 'Droite'), R(122, 10, 116, 60), H(180, 28, 'Fond'),
    L([50, 124, 50, 40, 122, 40], { tirets: true }), L([310, 124, 310, 40, 238, 40], { tirets: true }), t(82, 82, 'couloir'), t(278, 82, 'couloir'),
    ...([[26, 176], [50, 176], [74, 176], [286, 176], [310, 176], [334, 176], [150, 50], [180, 50], [210, 50]] as const).map(([x, y]) => R(x - 6, y - 6, 12, 12, '', { ton: 'or', plein: true, arrondi: 2 })),
    C(146, 128, 11, '', { ton: 'rouge', plein: true }), C(214, 128, 11, '', { ton: 'rouge', plein: true }), C(130, 184, 7, '', { ton: 'bleu', plein: true }), C(130, 212, 7, '', { ton: 'bleu', plein: true }), C(230, 198, 7, '', { ton: 'bleu', plein: true }), E(180, 254),
    ...leg(20, 300, 'or', 'panneaux'), ...leg(134, 300, 'rouge', 'fosses'), ...leg(232, 300, 'bleu', 'conducteurs'),
  ] },
  'equilibre-sere': { titre: 'Cinq orbes dans chaque monde', h: 226, lire: 'Dans le monde réel, un Apprenti interrompu libère une orbe du mur. Dans l’autre monde, chaque Ombre réglée en libère une.', f: [
    H(86, 14, 'Monde réel'), R(6, 28, 160, 162), ...([[34, 82], [56, 54], [86, 44], [116, 54], [138, 82]] as const).map(([x, y]) => C(x, y, 9, '', { ton: 'bleu', plein: true })), B(86, 126, 'Sere'),
    H(274, 14, 'Autre monde', { ton: 'violet' }), R(194, 28, 160, 162, '', { ton: 'violet' }), ...([[274, 52], [274, 112], [222, 142], [326, 142], [274, 168]] as const).map(([x, y]) => C(x, y, 11, '', { ton: 'violet', plein: true })), t(274, 78, 'en haut'), t(274, 136, 'au centre'),
    A([168, 108, 192, 108], { epais: 3, fleche: 2 }), t(180, 210, '5 orbes + 5 orbes = 10', { ton: 'encre' }),
  ] },
};
