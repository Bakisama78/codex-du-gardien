import type { Lien } from './types.ts'

/**
 * Les esprits des objets de classe exotiques. L'objet tombe avec un esprit de
 * la première colonne et un de la seconde ; les trois premiers de chaque
 * colonne existent pour toutes les classes.
 */
export interface Esprit {
  nom: string
  nomEn: string
  classes: readonly ('chasseur' | 'titan' | 'arcaniste')[]
  colonne: 1 | 2
  liens: readonly Lien[]
}

const TOUTES = ['chasseur', 'titan', 'arcaniste'] as const
const TROIS_COMPETENCES = 'grenade|melee|classe'

export const ESPRITS: readonly Esprit[] = [
  {
    nom: "Esprit de l'assassin", nomEn: 'Spirit of the Assassin', classes: TOUTES, colonne: 1, liens: [
      ['v', 'coup|melee', "un frag de mêlée chargée rend invisible 7 s", 3],
      ['v', 'grace', "un coup de grâce rend invisible 10 s"],
      ['d', 'invisible', "invisible après un frag de mêlée chargée", 3],
    ],
  },
  {
    nom: "Esprit de la Lumière intime", nomEn: 'Spirit of Inmost Light', classes: TOUTES, colonne: 1, liens: [
      ['v', TROIS_COMPETENCES, "chaque compétence lancée recharge les deux autres", 3],
      ['d', 'grenade|melee', "grenade et mêlée jusqu'à neuf fois plus vite", 3],
      ['d', 'classe', "énergie de classe jusqu'à +50 %", 1],
    ],
  },
  { nom: "Esprit de l'ophidien", nomEn: 'Spirit of the Ophidian', classes: TOUTES, colonne: 1, liens: [['v', '*', "+35 de maniement, tout le temps", 1]] },
  {
    nom: "Esprit du mangeur d'étoiles", nomEn: 'Spirit of the Star-Eater', classes: TOUTES, colonne: 2, liens: [
      ['v', 'orbe', "6 orbes ramassés Super chargé, et le Super fait jusqu'à +70 %", 3],
      
    ],
  },
  {
    nom: "Esprit du Synthoceps", nomEn: 'Spirit of Synthoceps', classes: TOUTES, colonne: 2, liens: [
      ['d', 'coup', "+165 % de mêlée avec 3 ennemis à moins de 15 m", 3],
      ['v', 'coup', "tout son bonus va à la mêlée", 3],
      ['v', 'proche', "il faut 3 ennemis à moins de 15 m"],
    ],
  },
  {
    nom: "Esprit de vérité", nomEn: 'Spirit of Verity', classes: TOUTES, colonne: 2, liens: [
      ['v', 'e:*', "chaque frag avec l'élément de ta grenade la renforce, jusqu'à +100 %"],
      ['d', 'grenade', "jusqu'à 2,5 % de grenade par seconde, et +100 % de dégâts de grenade", 3],
      ['v', 'grenade', "tout le bonus va à la grenade", 1],
    ],
  },

  // Relativisme
  {
    nom: "Esprit du dragon", nomEn: 'Spirit of the Dragon', classes: ['chasseur'], colonne: 1, liens: [
      ['d', 'recharge', "l'esquive recharge l'arme et ramasse les munitions à 15 m", 3],
      ['d', 'munition', "l'esquive ramasse les munitions à 15 m", 1],
      ['v', '*', "maniement, stabilité et rechargement après chaque esquive", 1],
    ],
  },
  {
    nom: "Esprit de Galanor", nomEn: 'Spirit of Galanor', classes: ['chasseur'], colonne: 1, liens: [
      ['d', 'super', "30 à 50 % du Super rendu selon les coups réussis", 3],
      ['v', 'super', "tout se joue pendant le Super"],
    ],
  },
  {
    nom: "Esprit du traqueur d'ennemi", nomEn: 'Spirit of the Foetracer', classes: ['chasseur'], colonne: 1, liens: [
      ['v', 'e:*', "+25 % aux armes de l'élément de la compétence qui vient de toucher", 3],
    ],
  },
  {
    nom: "Esprit de Caliban", nomEn: 'Spirit of Caliban', classes: ['chasseur'], colonne: 1, liens: [
      ['v', 'coup|melee', "un frag de mêlée chargée déclenche un Embrasement", 3],
      ['d', 'embrasement', "un Embrasement par frag de mêlée chargée", 3],
    ],
  },
  {
    nom: "Esprit du renouveau", nomEn: 'Spirit of Renewal', classes: ['chasseur'], colonne: 1, liens: [
      ['d', 'givre', "de l'Armure de givre dans ton champ crépusculaire", 3],
      ['d', 'resist', "les ennemis du champ font 50 % de dégâts en moins", 3],
      ['v', 'grenade', "tout part de la Grenade à champ crépusculaire"],
    ],
  },
  {
    nom: "Esprit de Cyrtarachne", nomEn: 'Spirit of the Cyrtarachne', classes: ['chasseur'], colonne: 2, liens: [
      ['d', 'maille', "10 s de Maille tissée à chaque grenade", 3],
      ['v', 'grenade', "chaque grenade donne Maille tissée"],
    ],
  },
  {
    nom: "Esprit du gerfaut", nomEn: 'Spirit of the Gyrfalcon', classes: ['chasseur'], colonne: 2, liens: [
      ['v', 'invisible', "chaque fin d'invisibilité abyssale donne 9 s de munitions volatiles", 3],
      ['v', 'e:Abyssal', "les munitions volatiles ne servent qu'aux armes abyssales"],
      ['d', 'munvol', "9 s de munitions volatiles à la fin de l'invisibilité", 3],
    ],
  },
  {
    nom: "Esprit du menteur", nomEn: 'Spirit of the Liar', classes: ['chasseur'], colonne: 2, liens: [
      ['v', 'coup', "+400 % sur le coup qui suit une mêlée chargée réussie", 3],
      ['d', 'coup', "+400 % sur le coup qui suit une mêlée chargée réussie"],
    ],
  },
  {
    nom: "Essence de l'écaille de ver", nomEn: 'Spirit of the Wormhusk', classes: ['chasseur'], colonne: 2, liens: [
      ['d', 'soin', "120 PV à chaque esquive", 3],
      ['v', 'classe', "chaque esquive soigne"],
    ],
  },
  { nom: "Esprit du coyote", nomEn: 'Spirit of the Coyote', classes: ['chasseur'], colonne: 2, liens: [['d', 'classe', "une esquive de plus", 3]] },

  // Stoïcisme
  {
    nom: "Esprit de rupture", nomEn: 'Spirit of Severance', classes: ['titan'], colonne: 1, liens: [
      ['v', 'coup|melee', "un frag de mêlée chargée fait exploser le groupe", 3],
      ['v', 'grace', "un coup de grâce fait exploser le groupe", 3],
      ['d', 'serie', "des explosions en chaîne"],
    ],
  },
  { nom: "Esprit de la gelée blanche", nomEn: 'Spirit of Hoarfrost', classes: ['titan'], colonne: 1, liens: [['d', 'cristal', "la Barricade devient un mur de 5 cristaux", 3]] },
  {
    nom: "Esprit du guerrier éternel", nomEn: 'Spirit of the Eternal Warrior', classes: ['titan'], colonne: 1, liens: [
      ['v', 'e:*', "+25 % aux armes de l'élément de ton Super pendant 30 s, une fois le Super fini"],
      ['v', 'super', "tout part de la fin du Super"],
    ],
  },
  { nom: "Esprit de suspension", nomEn: 'Spirit of the Abeyant', classes: ['titan'], colonne: 1, liens: [['d', 'suspendu', "deux fouets de Drengr de plus par Barricade", 3]] },
  {
    nom: "Esprit de l'ours", nomEn: 'Spirit of the Bear', classes: ['titan'], colonne: 1, liens: [
      ['d', 'grenade', "15 à 50 % de grenade rendus en bloquant avec Indestructible", 3],
    ],
  },
  {
    nom: "Esprit de contact", nomEn: 'Spirit of Contact', classes: ['titan'], colonne: 2, liens: [
      ['v', 'melee', "chaque mêlée chargée fait tomber la foudre à 15 m", 3],
      ['d', 'secousse', "chaque éclair inflige Secousse", 3],
    ],
  },
  {
    nom: "Esprit des cicatrices", nomEn: 'Spirit of Scars', classes: ['titan'], colonne: 2, liens: [
      ['v', 'e:*', "Restauration ×1 sur chaque frag avec une arme de l'élément de ton Super", 3],
      ['d', 'restauration', "Restauration ×1 pour toi et tes alliés, à chaque frag", 3, 'e:*'],
    ],
  },
  {
    nom: "Esprit de la corne", nomEn: 'Spirit of the Horn', classes: ['titan'], colonne: 2, liens: [
      ['d', 'brulure', "trois vagues à 60 Blessures solaires par Barricade", 3],
      ['d', 'restauration', "une Tache solaire sous chaque cible touchée"],
    ],
  },
  {
    nom: "Esprit d'Alpha Lupi", nomEn: 'Spirit of Alpha Lupi', classes: ['titan'], colonne: 2, liens: [
      ['d', 'sante', "160 PV et 110 de bouclier à chaque Barricade", 3],
      ['v', 'classe', "chaque Barricade soigne l'équipe"],
    ],
  },
  { nom: "Esprit de l'Armementarium", nomEn: 'Spirit of the Armamentarium', classes: ['titan'], colonne: 2, liens: [['d', 'grenade', "une grenade de plus", 3]] },

  // Solipsisme
  { nom: "Esprit du cerf", nomEn: 'Spirit of the Stag', classes: ['arcaniste'], colonne: 1, liens: [['d', 'resist', "25 % de résistance pour les alliés dans tes failles"]] },
  {
    nom: "Esprit des filaments", nomEn: 'Spirit of the Filaments', classes: ['arcaniste'], colonne: 1, liens: [
      ['d', 'devoration', "11 s de Dévoration en posant une Faille renforçante", 3],
      ['d', 'classe', "+10 % de faille par frag sous Dévoration"],
    ],
  },
  {
    nom: "Esprit de nécrose", nomEn: 'Spirit of the Necrotic', classes: ['arcaniste'], colonne: 1, liens: [
      ['v', 'melee', "chaque coup de mêlée corrompt la cible", 3],
      ['v', 'malheur', "la corruption des Armes du malheur s'ajoute à la sienne"],
      ['d', 'corruption', "un coup de mêlée répand la corruption à 5 m", 3],
    ],
  },
  {
    nom: "Esprit d'osmiomancie", nomEn: 'Spirit of Osmiomancy', classes: ['arcaniste'], colonne: 1, liens: [
      ['d', 'grenades', "3 à 50 % de grenade rendus par cible touchée", 3],
      ['v', 'grenade', "tout part de la grenade", 1],
    ],
  },
  {
    nom: "Esprit d'apothéose", nomEn: 'Spirit of Apotheosis', classes: ['arcaniste'], colonne: 1, liens: [
      ['v', 'super', "lancer le Super rend toutes les compétences"],
      ['d', TROIS_COMPETENCES, "toutes les compétences rendues au lancement du Super"],
    ],
  },
  { nom: "Esprit des vêpres", nomEn: 'Spirit of Vesper', classes: ['arcaniste'], colonne: 2, liens: [['d', 'cecite', "la faille aveugle toutes les 5 s", 3]] },
  {
    nom: "Esprit d'harmonie", nomEn: 'Spirit of Harmony', classes: ['arcaniste'], colonne: 2, liens: [
      ['v', 'e:*', "1,5 à 2,5 % de Super par frag avec une arme de son élément"],
      ['d', 'super', "1,5 à 2,5 % de Super par frag avec une arme de son élément"],
    ],
  },
  {
    nom: "Esprit du feu stellaire", nomEn: 'Spirit of Starfire', classes: ['arcaniste'], colonne: 2, liens: [
      ['v', 'radiance', "sous Radiance, chaque tir réussi rend 5 % de grenade", 3],
      ['d', 'grenade', "la grenade revient avec tes tirs", 3],
      ['v', '*', "sous Radiance ou dans une Faille renforçante, tous tes tirs rendent de la grenade", 2],
    ],
  },
  {
    nom: "Esprit de la nuée", nomEn: 'Spirit of the Swarm', classes: ['arcaniste'], colonne: 2, liens: [
      ['v', 'enchevetrement', "un Enchevêtrement détruit libère 2 Brindilles", 3],
      ['d', 'brindille', "2 Brindilles par Enchevêtrement détruit", 3],
    ],
  },
  { nom: "Esprit de la griffe", nomEn: 'Spirit of the Claw', classes: ['arcaniste'], colonne: 2, liens: [['d', 'melee', "une charge de mêlée de plus", 3]] },
]
