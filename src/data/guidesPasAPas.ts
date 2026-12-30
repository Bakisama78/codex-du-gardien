/**
 * Guides écrits pas à pas, pour les exotiques qui se cachent dans une destination.
 * Rédigés avec nos mots en croisant plusieurs guides ; les noms sont ceux du jeu en français.
 */
export interface Objectif { id: string; nom: string; ou: string }
export interface EtapeGuide { id: string; titre: string; texte: string[]; groupes?: { titre: string; objectifs: Objectif[] }[]; objectifs?: Objectif[] }
export interface GuidePasAPas { verifie: string; intro: string; avant: string[]; etapes: EtapeGuide[]; sources: { label: string; url: string }[] }

export const PAS_A_PAS: Record<string, GuidePasAPas> = {
  'khvostov-7g-0x': {
    verifie: '2026-12-30',
    intro: "Tout se passe dans le Cœur pâle. Il faut réunir 15 fragments pour la version légendaire, puis 17 particules pour l'exotique. Les deux collectes se font dans l'ordre que tu veux, et l'arme est garantie au bout.",
    avant: [
      "Il te faut l'extension La Forme Finale, avec sa campagne terminée.",
      'Avance ensuite la quête « Destin héroïque » et les quêtes « Convalescence » de Micah-10, au Havre de Lumière, dans la Cité perdue.',
      "Elles ouvrent la quête « Seul dans le noir ». Refais-la jusqu'à avoir débloqué les six Kystes.",
    ],
    etapes: [
      {
        id: 'coffres', titre: 'Ouvrir les 9 coffres de région',
        texte: ['Chaque coffre donne un Fragment de cryptage perdu. Ils sont tous indiqués sur la carte du Cœur pâle.'],
        groupes: [
          { titre: 'Le Débarcadère', objectifs: [
            { id: 'c1', nom: 'La pièce cachée derrière la cascade', ou: "Depuis le rebord d'herbe face à la cascade, grimpe à l'arbre de gauche et entre par l'ouverture du bâtiment." },
            { id: 'c2', nom: "Le puits sous la montagne à l'aigle", ou: 'Prends le tunnel et laisse-toi tomber dans le trou. Le coffre est sur un rebord, tout en bas.' },
            { id: 'c3', nom: "Sous le pont, à l'est", ou: 'Il est derrière la cascade, en dessous du pont.' },
          ] },
          { titre: 'La Floraison', objectifs: [
            { id: 'c4', nom: 'Le labyrinthe', ou: 'Regarde en hauteur : il est sur un rebord rocheux.' },
            { id: 'c5', nom: "L'arbre au-dessus d'Excision", ou: "Il est dans l'arbre, au-dessus du faisceau de lumière qui lance la mission Excision." },
            { id: 'c6', nom: 'Le bord de la zone', ou: "Suis l'icône de la carte jusqu'au bord de la falaise." },
          ] },
          { titre: "L'Impasse", objectifs: [
            { id: 'c7', nom: 'Le grand bâtiment au nord-est', ou: "Grimpe jusqu'au sommet." },
            { id: 'c8', nom: 'Le ravin', ou: 'Il est dans un morceau de paroi creusé. Descends de rebord en rebord.' },
            { id: 'c9', nom: 'Près du Secteur oublié', ou: "Ne monte pas les plateformes vers le Secteur. Pars à droite : dans le couloir, une petite grotte s'ouvre dans le mur." },
          ] },
        ],
      },
      {
        id: 'kystes', titre: 'Fouiller les 6 Kystes',
        texte: [
          'Chaque Kyste cache un Fragment de cryptage perdu dans un tas de vieille technologie.',
          "Deux Kystes se partagent chaque zone. Pour passer de l'un à l'autre, touche l'oiseau posé près de l'entrée.",
        ],
        groupes: [
          { titre: 'Depuis le Débarcadère', objectifs: [
            { id: 'k1', nom: "Danse de l'épée", ou: "Dans la deuxième grande salle, celle de l'ogre et des trois cristaux, descends au niveau du bas. Casse la porte bouchée avec ton épée." },
            { id: 'k2', nom: 'Grotte infestée de mites', ou: "Au début : élimine l'ogre sur sa plateforme, puis descends dessous. C'est dans une des petites grottes." },
          ] },
          { titre: 'Depuis la Floraison', objectifs: [
            { id: 'k3', nom: 'Lumière ardente', ou: "Après le boss, cherche dans la grotte violette l'ouverture avec un rocher en forme de cube. C'est à l'intérieur, à gauche." },
            { id: 'k4', nom: 'Bourreau', ou: "Après le boss, passe la racine d'arbre. Dans la grotte suivante, regarde derrière la deuxième racine. Une Vision du Voyageur est juste à côté." },
          ] },
          { titre: "Depuis l'Impasse", objectifs: [
            { id: 'k5', nom: 'Talent aérien', ou: 'Après le sorcier, traverse le tunnel de lave en sautant sur le bloc violet. En bas de la petite colline, ne monte pas : tourne à droite vers une petite grotte.' },
            { id: 'k6', nom: 'Obscurité oppressante', ou: "Après le boss, repère le grand bloc violet penché au plafond. Entre dans la grotte en dessous, saute dans le gouffre : c'est au sol, au fond à droite." },
          ] },
        ],
      },
      {
        id: 'legendaire', titre: 'Prendre le Khvostov légendaire',
        texte: [
          'Au 15e fragment, tu reçois le Code de cryptage perdu.',
          "Va dans l'Impasse et rejoins le mur du Cosmodrome, en direction de la Division. Reste à gauche après les voitures rouillées, passe la porte ouverte et monte. Le coffre doré est sur la passerelle, à droite.",
        ],
        objectifs: [{ id: 'l1', nom: 'Ouvrir le coffre doré', ou: "Il donne le Khvostov 7G-02. Il est obligatoire pour avoir l'exotique." }],
      },
      {
        id: 'visions', titre: 'Trouver les 8 Visions du Voyageur',
        texte: ['Ce sont des petites maquettes du Voyageur. Chacune donne une Particule de Lumière.'],
        objectifs: [
          { id: 'v1', nom: 'Le Débarcadère', ou: "Dès l'arrivée, tourne à gauche et longe le mur jusqu'à la cascade. Elle est sur les rochers, en bas." },
          { id: 'v2', nom: 'La Cité perdue', ou: "Passe derrière la vieille Tour et rejoins les toits. Saute sur la plateforme suspendue aux marques rouges, puis avance jusqu'à la cascade." },
          { id: 'v3', nom: 'La Réfraction', ou: "En partant du Débarcadère, traverse les grottes jusqu'à la zone à ciel ouvert. Regarde sous le bord : des rebords mènent à une grotte d'où sort une cascade." },
          { id: 'v4', nom: 'La Floraison', ou: "À droite de la grotte qui mène à la Division, elle est tout en haut d'un grand arbre mort." },
          { id: 'v5', nom: "L'Isolement", ou: "Elle est dans le Kyste du Bourreau. Après l'ogre, passe les deux racines et saute dans le trou du mur." },
          { id: 'v6', nom: 'La Division', ou: "Monte jusqu'en haut de la montagne. Dans le bâtiment, regarde derrière l'antenne parabolique, à gauche." },
          { id: 'v7', nom: "L'Impasse", ou: "Dès l'arrivée, va à gauche vers la grande pyramide grise. Elle est dans un anneau, en haut d'une colonne." },
          { id: 'v8', nom: 'La Transgression', ou: "Traverse la tempête rouge jusqu'à la salle où tourne un Spectre. Monte au balcon, prends la porte de droite et continue dehors. Elle est derrière un arbre, à gauche, près d'une lumière rouge." },
        ],
      },
      {
        id: 'boss', titre: 'Battre les 9 boss de Renversement',
        texte: [
          "Monte un Renversement jusqu'au bout pour faire venir son boss. Il y en a trois par zone, et ce n'est pas le même à chaque fois : recommence jusqu'à les avoir tous vus.",
          'Chaque boss donne une Particule de Lumière une seule fois. Elle tombe par terre : ramasse-la avant de partir. Pour Koftiks, il faut parfois le battre plusieurs fois.',
        ],
        groupes: [
          { titre: 'Le Débarcadère', objectifs: [{ id: 'b1', nom: 'Ir Okmarr', ou: 'Fidèle de Savathûn' }, { id: 'b2', nom: 'Mharuk', ou: 'Voleur de ciel' }, { id: 'b3', nom: 'Nolakh', ou: "Mangeur d'étoiles" }] },
          { titre: 'La Floraison', objectifs: [{ id: 'b4', nom: 'Kholon', ou: 'Corrompu par le Témoin' }, { id: 'b5', nom: 'Koftiks', ou: 'Corrompu par le Témoin' }, { id: 'b6', nom: 'Voxelos', ou: 'Corrompue par le Témoin' }] },
          { titre: "L'Impasse", objectifs: [{ id: 'b7', nom: 'Araaxen', ou: 'Révérend du Témoin' }, { id: 'b8', nom: 'Rhaska', ou: 'Subjugueuse de seuils' }, { id: 'b9', nom: 'Rhuna', ou: 'Subjugueuse de gouffres' }] },
        ],
      },
      {
        id: 'exotique', titre: "Ouvrir le coffre de l'exotique",
        texte: ["À la 17e particule, tu reçois la Particule de Lumière primordiale. Garde-la sur toi : c'est la clé du coffre."],
        objectifs: [
          { id: 'e1', nom: 'Poser les 8 Visions sur leurs socles', ou: "Dans la Cité perdue, va à la vieille Tour, dans l'ancienne salle de l'Orateur. S'il t'en manque une, son socle te donne un indice." },
          { id: 'e2', nom: 'Ouvrir le coffre doré', ou: "Il apparaît au milieu de la salle. Tourne autour si la touche ne s'affiche pas. Le Khvostov 7G-0X est à toi." },
        ],
      },
    ],
    sources: [
      { label: 'Shacknews : une photo de chaque endroit (anglais)', url: 'https://www.shacknews.com/article/140289/unlock-khvostov-7g-0x-destiny-2' },
      { label: 'GamesRadar : les 8 Visions sur la carte (anglais)', url: 'https://www.gamesradar.com/games/destiny/destiny-2-visions-of-the-traveler-collectibles' },
    ],
  },
};

export const pasAPasPour = (slug: string): GuidePasAPas | undefined => PAS_A_PAS[slug];
export const objectifsDe = (e: EtapeGuide): Objectif[] => [...(e.objectifs ?? []), ...(e.groupes ?? []).flatMap((g) => g.objectifs)];
