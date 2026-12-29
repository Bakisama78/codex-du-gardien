/**
 * Les duos qui ont une interaction à eux, mesurée ou écrite noir sur blanc dans
 * le jeu : aucune règle générale ne les trouverait.
 */
export interface Paire { arme: string; armure: string; phrase: string }

export const PAIRES: readonly Paire[] = [
  { arme: 'chasse-a-laffut', armure: 'rodeur-nocturne', phrase: "le Pistolet d'or du fusil part en un seul tir : environ +43 % par rapport à trois tirs de précision" },
  { arme: 'lumina', armure: 'bottes-de-lassembleur', phrase: "les Traqueurs nobles des bottes chargent Lumina en Balles nobles" },
  { arme: 'ex-diris', armure: 'poignes-du-garde-mite', phrase: "une mite de plus dans les cages, et 22,5 PV de surbouclier pour l'allié le plus proche" },
  { arme: 'parasite', armure: 'jambieres-a-onde-de-choc', phrase: "l'explosion du Parasite déclenche le saut, te blesse 75 % de moins et renforce tes autres armes de 15 %" },
  { arme: 'alethonyme', armure: 'jambieres-a-onde-de-choc', phrase: "chaque vestige ramassé charge les jambières de 10 %" },
  { arme: 'seigneur-des-loups', armure: 'masque-de-bakris', phrase: "la seule arme solaire qui profite du +33 % du masque" },
  { arme: 'girouette', armure: 'propulsion-dangereuse', phrase: "pendant la Puissance déchaînée, les micro-missiles de l'armure font +200 %" },
  { arme: 'lame-daction', armure: 'casque-de-saint-14', phrase: "le bouclier que tu lances à distance reçoit les bonus défensifs du casque" },
  { arme: 'hierarchie-des-besoins', armure: 'combinaison-orpheus', phrase: "un Tir de l'ombre qui traverse l'anneau libère jusqu'à 6 projectiles de plus" },
  { arme: 'predecesseur', armure: 'coeur-des-flammes-sanctifiees', phrase: "la grenade à fragmentation de l'arme déclenche aussi un Embrasement" },
  { arme: 'dallage', armure: 'sourcil-de-verite', phrase: "l'arme prend l'élément de ta grenade : chacun de ses frags compte, et rend jusqu'à 2,5 % de grenade par seconde" },
]

/** Ce qu'il faut savoir avant d'associer ces deux pièces : le bonus existe, mais il est réduit. */
export const RESERVES: readonly Paire[] = [
  { arme: 'sturm', armure: 'pantalon-porte-bonheur', phrase: "les balles surchargées ne gagnent que 11 % par tir réussi, 110 % au maximum" },
  { arme: 'rapace-noir', armure: 'pantalon-porte-bonheur', phrase: "sa dernière balle ne gagne que 5 % par tir réussi, 50 % au maximum" },
  { arme: 'malveillance', armure: 'pantalon-porte-bonheur', phrase: "son explosion ne profite pas du bonus" },
  { arme: 'recit-dun-homme-mort', armure: 'lion-rampant', phrase: "le bonus sans viser est réduit avec cette arme" },
  { arme: 'recit-dun-homme-mort', armure: 'saltimbanque-radieux', phrase: "le bonus sans viser est réduit avec cette arme" },
  { arme: 'recit-dun-homme-mort', armure: 'bottes-de-lunafaction', phrase: "le bonus sans viser est réduit avec cette arme" },
  { arme: 'dernieres-paroles', armure: 'lion-rampant', phrase: "le bonus sans viser est réduit avec cette arme" },
  { arme: 'dernieres-paroles', armure: 'saltimbanque-radieux', phrase: "le bonus sans viser est réduit avec cette arme" },
  { arme: 'dernieres-paroles', armure: 'bottes-de-lunafaction', phrase: "le bonus sans viser est réduit avec cette arme" },
  { arme: 'pochette-dallumettes-de-tommy', armure: 'lion-rampant', phrase: "le bonus sans viser est réduit avec cette arme" },
  { arme: 'pochette-dallumettes-de-tommy', armure: 'saltimbanque-radieux', phrase: "le bonus sans viser est réduit avec cette arme" },
  { arme: 'pochette-dallumettes-de-tommy', armure: 'bottes-de-lunafaction', phrase: "le bonus sans viser est réduit avec cette arme" },
]

/** Les duos que les règles proposeraient à tort. */
export const EXCLUS: readonly (readonly [arme: string, armure: string])[] = [
  ['souffle-du-leviathan', 'allegeance-au-serment'],
  // Ses dégâts sont dérisoires : il pose le malus, il ne tue pas.
  ['canon-tracteur', 'pas-de-plan-b'],
  // L'arme dépense le Super, l'armure demande de le garder plein.
  ['sceptre-dager', 'manteau-dharmonie-de-bataille'],
]

/** Les armes dont l'élément change, ou qui en portent plusieurs. */
export const ELEMENTS_EN_PLUS: Readonly<Record<string, readonly string[]>> = {
  borealis: ['Cryo-électrique', 'Solaire', 'Abyssal'],
  'messager-mort': ['Cryo-électrique', 'Solaire', 'Abyssal'],
  'ombres-et-lumiere': ['Cryo-électrique', 'Solaire', 'Abyssal'],
  'pique-du-graviton': ['Cryo-électrique', 'Stase'],
  'finalite-conditionnelle': ['Stase', 'Solaire'],
  'renard-a-deux-queues': ['Abyssal', 'Solaire'],
  // Prend l'élément de la grenade : jamais cinétique en pratique.
  dallage: ['*'],
}

/** Les armes d'une fonderie dont un set parle. */
export const FONDERIES: Readonly<Record<string, readonly string[]>> = {
  'Tex Mechanica': ['dernieres-paroles', 'lopportun', 'la-gouvernante', 'le-prospecteur', 'recit-dun-homme-mort', 'tarrabah'],
  SUROS: ['regne-de-suros'],
}
