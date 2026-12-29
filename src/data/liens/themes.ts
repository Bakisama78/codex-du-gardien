/**
 * Le nom affiché de chaque clé, et l'élément auquel elle appartient.
 * `implique` : ce que l'effet entraîne de lui-même dans le jeu, avec ce qu'il en
 * reste (1 : toujours, 0,5 : en insistant).
 */
export interface Theme {
  nom: string
  element?: string
  implique?: Readonly<Record<string, number>>
}

const CRYO = 'Cryo-électrique'
const SOLAIRE = 'Solaire'
const ABYSSAL = 'Abyssal'
const STASE = 'Stase'
const FILOBSCUR = 'Filobscur'

export const THEMES: Readonly<Record<string, Theme>> = {
  ampli: { nom: 'Amplificateur', element: CRYO, implique: { vitesse: 0.6 } },
  vitesse: { nom: 'Boost de vitesse', element: CRYO },
  eclair: { nom: 'Charge éclair', element: CRYO },
  ionique: { nom: 'Pistes ioniques', element: CRYO },
  secousse: { nom: 'Secousse', element: CRYO },
  cecite: { nom: 'Cécité', element: CRYO },

  radiance: { nom: 'Radiance', element: SOLAIRE },
  restauration: { nom: 'Restauration', element: SOLAIRE, implique: { sante: 1 } },
  soin: { nom: 'Soin solaire', element: SOLAIRE, implique: { sante: 1 } },
  brulure: { nom: 'Blessures solaires', element: SOLAIRE, implique: { embrasement: 0.5 } },
  embrasement: { nom: 'Embrasement', element: SOLAIRE },
  follet: { nom: 'Feux follets', element: SOLAIRE },

  devoration: { nom: 'Dévoration', element: ABYSSAL, implique: { sante: 1 } },
  invisible: { nom: 'Invisibilité', element: ABYSSAL },
  surbouclier: { nom: 'Surbouclier', element: ABYSSAL, implique: { resist: 0.6 } },
  munvol: { nom: 'Munitions volatiles', element: ABYSSAL, implique: { volatile: 0.8 } },
  volatile: { nom: 'Volatile', element: ABYSSAL },
  affaibli: { nom: 'Affaiblissement', element: ABYSSAL },
  suppression: { nom: 'Suppression', element: ABYSSAL },
  breche: { nom: 'Brèches abyssales', element: ABYSSAL },

  givre: { nom: 'Armure de givre', element: STASE, implique: { resist: 0.6 } },
  ralenti: { nom: 'Ralentissement', element: STASE, implique: { gel: 0.5, eclat: 0.5 } },
  gel: { nom: 'Gel', element: STASE, implique: { brisure: 0.5, eclat: 0.5 } },
  cristal: { nom: 'Cristaux de stase', element: STASE, implique: { brisure: 0.5, eclat: 0.5, gel: 0.5 } },
  brisure: { nom: 'Brisure', element: STASE, implique: { eclat: 0.6 } },
  eclat: { nom: 'Éclats de stase', element: STASE },

  maille: { nom: 'Maille tissée', element: FILOBSCUR, implique: { resist: 0.6 } },
  muneff: { nom: 'Munitions effilochantes', element: FILOBSCUR, implique: { effiloche: 0.8 } },
  effiloche: { nom: 'Effilochage', element: FILOBSCUR },
  suspendu: { nom: 'Suspension', element: FILOBSCUR },
  section: { nom: 'Sectionnement', element: FILOBSCUR },
  brindille: { nom: 'Brindilles', element: FILOBSCUR },
  enchevetrement: { nom: 'Enchevêtrements', element: FILOBSCUR },

  transcendance: { nom: 'Transcendance', element: 'Prismatique' },

  orbe: { nom: 'Orbes de puissance', implique: { super: 0.5, charge: 0.5 } },
  charge: { nom: "Charge d'armure" },
  melee: { nom: 'Énergie de mêlée' },
  coup: { nom: 'Dégâts de mêlée' },
  grenade: { nom: 'Énergie de grenade' },
  grenades: { nom: 'Grenades en boucle' },
  classe: { nom: 'Compétence de classe' },
  super: { nom: 'Super' },
  munition: { nom: 'Munitions' },
  recharge: { nom: 'Rechargement' },
  plein: { nom: 'Chargeur rempli' },
  sante: { nom: 'Soin' },
  resist: { nom: 'Résistance' },
  grace: { nom: 'Coups de grâce' },
  corruption: { nom: 'Corruption' },
  malheur: { nom: 'Armes du malheur' },
  epuise: { nom: 'Épuisement' },
  desoriente: { nom: 'Désorientation' },
  missile: { nom: 'Roquettes et missiles' },
  precision: { nom: 'Précision' },
  serie: { nom: 'Frags en série' },
  proche: { nom: 'Corps à corps' },
  air: { nom: 'En plein vol' },
  sprint: { nom: 'Course' },
  juge: { nom: 'Tir sans viser' },
  seule: { nom: 'Travaille toute seule' },
}

/** Les effets portés par toi, ceux posés sur l'ennemi et les objets à ramasser. */
export const BONUS = ['ampli', 'vitesse', 'eclair', 'radiance', 'restauration', 'soin', 'devoration', 'invisible', 'surbouclier', 'munvol', 'givre', 'maille', 'muneff', 'transcendance'] as const
export const MALUS = ['secousse', 'cecite', 'brulure', 'embrasement', 'volatile', 'affaibli', 'suppression', 'ralenti', 'gel', 'brisure', 'effiloche', 'suspendu', 'section'] as const
export const OBJETS = ['ionique', 'follet', 'breche', 'eclat', 'cristal', 'enchevetrement', 'brindille'] as const
