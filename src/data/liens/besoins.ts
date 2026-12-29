/**
 * Ce qu'une armure exotique exige pour servir à quelque chose. Sans ces
 * pouvoirs, son attribut ne se déclenche pas : la doctrine conseillée doit donc
 * les avoir. Les noms sont en anglais, comme dans la table des doctrines.
 *
 * Quand plusieurs montages marchent, ils sont listés du meilleur au moins bon.
 * Une armure absente de la table marche avec toutes les doctrines.
 */
export interface Besoin {
  /** L'élément du Super équipé (il peut venir de Prismatique). */
  superDe?: readonly string[]
  /** La doctrine elle-même. */
  doctrine?: readonly string[]
  /** Un pouvoir parmi ceux de la liste. */
  super?: readonly string[]
  melee?: readonly string[]
  grenade?: readonly string[]
  classe?: readonly string[]
  saut?: readonly string[]
  aspect?: readonly string[]
  /** Pas exigé, mais bien meilleur ainsi. */
  prefere?: readonly string[]
}

const CRYO = 'Cryo-électrique'
const TRAQUENARDS = ['Shadowshot: Moebius Quiver', 'Shadowshot: Deadfall']
const INVISIBLE = ['Stylish Executioner', 'Vanishing Step', "Trapper's Ambush", 'On the Prowl']
const COUTEAUX = ['Weighted Throwing Knife', 'Lightweight Knife', 'Knife Trick', 'Proximity Explosive Knife']
const BARRICADES = ['Rally Barricade', 'Towering Barricade']
const FAILLES = ['Empowering Rift', 'Healing Rift']
const GRENADES_CRYO = ['Storm Grenade', 'Pulse Grenade', 'Flashbang Grenade', 'Lightning Grenade', 'Skip Grenade', 'Flux Grenade', 'Arcbolt Grenade']
const GRENADES_ABYSSALES = ['Vortex Grenade', 'Scatter Grenade', 'Magnetic Grenade', 'Axion Bolt', 'Void Spike', 'Void Wall', 'Suppressor Grenade']

export const BESOINS: Readonly<Record<string, readonly Besoin[]>> = {
  // ——— Chasseur ———
  'combinaison-orpheus': [{ super: TRAQUENARDS }],
  'conviction-donnee': [{ aspect: ['Tempest Strike', 'Ascension'], prefere: [CRYO] }],
  'couronne-de-lecaille-de-ver': [{ prefere: ['Solaire'] }],
  'dard-de-khepri': [{ melee: ['Snare Bomb', 'Phantom Surge'], prefere: ['Abyssal'] }],
  'echine-du-jeune-ahamkara': [{ grenade: ['Tripmine Grenade'] }],
  'eclats-de-galanor': [{ super: ['Blade Barrage'], melee: COUTEAUX }],
  'equilibre-des-forces': [{ aspect: ['Threaded Specter'] }],
  'etreinte-dathrys': [{ melee: ['Weighted Throwing Knife'] }],
  'facade-de-cyrtarachne': [{ grenade: ['Grapple'] }],
  'flux-raiden': [{ super: ['Arc Staff'] }],
  'forfait-du-graviton': [{ aspect: INVISIBLE, prefere: ['Abyssal'] }],
  'g1vr-ee5': [{ prefere: ['Stase'] }],
  'harnais-de-raiju': [{ super: ['Gathering Storm'] }],
  'haubert-du-gerfaut': [{ aspect: INVISIBLE, prefere: ['Abyssal'] }],
  'infection-reflechie': [{ super: ['Arc Staff'] }],
  'main-de-caliban': [{ melee: ['Proximity Explosive Knife'] }],
  'masque-dallegeance': [{ melee: ['Withering Blade'], prefere: ['Stase'] }],
  'masque-de-bakris': [{ superDe: ['Stase', CRYO] }],
  moirai: [{ melee: ['Threaded Spike'], prefere: ['Filobscur'] }],
  omnioculus: [{ melee: ['Snare Bomb'], aspect: INVISIBLE, prefere: ['Abyssal'] }],
  'poignee-de-main-des-menteurs': [{ melee: ['Combination Blow', 'Disorienting Blow'] }],
  'poings-du-renouveau': [{ grenade: ['Duskfield Grenade'], prefere: ['Stase'] }],
  'rapiere-des-chanceux': [{ grenade: ['Arcbolt Grenade'], prefere: [CRYO] }],
  relativisme: [{ doctrine: ['Prismatique'] }],
  'rodeur-nocturne': [{ super: ['Golden Gun: Marksman', 'Golden Gun: Deadshot'], prefere: ['Solaire'] }],
  'serment-de-shinobu': [{ grenade: ['Skip Grenade'] }],
  'spathe-ophidienne': [{ melee: COUTEAUX, prefere: ['Solaire'] }],
  'veste-de-gwishin': [{ super: ['Spectral Blades'] }],

  // ——— Titan ———
  'berceau-du-phenix': [{ aspect: ['Sol Invictus'] }],
  'bond-suspendu': [{ aspect: ["Drengr's Lash"] }],
  'casque-de-saint-14': [{ super: ['Ward of Dawn'] }],
  'cloture-electrique-cda-0': [{ prefere: [CRYO] }],
  'coeur-des-flammes-sanctifiees': [{ superDe: ['Solaire'], prefere: ['Solaire'] }],
  'coiffe-de-la-crete-de-cadmus': [{ superDe: ['Stase'], classe: ['Rally Barricade'], prefere: ['Stase'] }],
  'corne-de-khepri': [{ superDe: ['Solaire'], classe: BARRICADES, prefere: ['Solaire'] }],
  'cuirasse-de-letoile-filante': [{ super: ['Thundercrash'] }],
  'deuxieme-chance': [{ melee: ['Shield Throw'], prefere: ['Abyssal'] }],
  'ecusson-dalpha-lupi': [{ classe: BARRICADES }],
  'epaulettes-du-croc-de-la-mort': [{ melee: ['Shield Bash', 'Shield Throw'], prefere: ['Abyssal'] }],
  'forteresse-cranienne': [{ melee: ['Thunderclap', 'Seismic Strike', 'Ballistic Slam'], prefere: [CRYO] }],
  'gantelets-du-vent-incandescent': [{ aspect: ['Consecration'] }, { super: ['Burning Maul'] }],
  'givre-z': [{ superDe: ['Stase'], classe: BARRICADES, prefere: ['Stase'] }],
  'greves-du-pelerin': [{ melee: ['Seismic Strike', 'Hammer Strike', 'Shield Bash'] }],
  'guerrier-eternel': [{ super: ['Fists of Havoc'] }, { prefere: [CRYO] }],
  'heaume-de-splendeur-de-loreley': [{ superDe: ['Solaire'], classe: BARRICADES, prefere: ['Solaire'] }],
  'ignorance-optimiste': [{ melee: ['Frenzied Blade'], prefere: ['Filobscur'] }],
  'jambarts-des-dunes': [{ prefere: [CRYO] }],
  'jambieres-a-onde-de-choc': [{ melee: ['Shiver Strike'], prefere: ['Stase'] }, {}],
  'la-voie-des-pas-enflammes': [{ aspect: ['Roaring Flames'] }],
  'manteau-de-glace': [{ superDe: ['Stase'], prefere: ['Stase'] }],
  'masque-du-silencieux': [{ superDe: ['Abyssal'], prefere: ['Abyssal'] }],
  'melas-panoplia': [{ melee: ['Throwing Hammer'] }],
  'mk-44-ecartez-vous': [{ aspect: ['Juggernaut'] }],
  'remparts-de-citan': [{ classe: ['Towering Barricade'] }],
  'renfort-de-canon-a-contact-ponctuel': [{ melee: ['Thunderclap'], prefere: [CRYO] }],
  stoicisme: [{ doctrine: ['Prismatique'] }],
  'ursa-furiosa': [{ super: ['Sentinel Shield'] }, { aspect: ['Unbreakable'] }],
  'veillee-de-cendre': [{ grenade: ['Fusion Grenade'] }],

  // ——— Arcaniste ———
  'ailes-de-laube-sacree': [{ superDe: ['Solaire'], prefere: ['Solaire'] }],
  'alchimie-sanguine': [{ classe: FAILLES }],
  'as-de-levasion': [{ grenade: GRENADES_CRYO }],
  'bottes-de-lassembleur': [{ classe: FAILLES }],
  'bottes-de-lunafaction': [{ classe: FAILLES }],
  'bras-de-ronces': [{ aspect: ['Child of the Old Gods'] }],
  'brasse-soleil': [{ grenade: ['Solar Grenade'], melee: ['Incinerator Snap', 'Celestial Fire'] }],
  'choeur-de-laube': [{ prefere: ['Solaire'] }],
  'couronne-des-tempetes': [{ superDe: [CRYO], prefere: [CRYO] }],
  'crane-du-desespoir-dahamkara': [{ super: ['Nova Bomb: Cataclysm', 'Nova Bomb: Vortex'] }],
  'cuirasse-de-la-danse-de-lorage': [{ super: ['Stormtrance'] }],
  'cycle-du-rayon': [{ superDe: [CRYO], classe: FAILLES, prefere: [CRYO] }, { classe: FAILLES }],
  'emprise-parallele': [{ aspect: ['Chaos Accelerant'], grenade: GRENADES_ABYSSALES }],
  'eperon-prometheen': [{ superDe: ['Solaire'], classe: ['Healing Rift', 'Empowering Rift'], prefere: ['Solaire'] }],
  essaimeurs: [{ aspect: ["Weaver's Call"], prefere: ['Filobscur'] }, { doctrine: ['Filobscur'] }],
  'etoile-solaire-dechue': [{ doctrine: [CRYO] }],
  eunoia: [{ aspect: ['Hellion'] }],
  'filaments-secants': [{ superDe: ['Abyssal'], classe: ['Empowering Rift'], prefere: ['Abyssal'] }],
  'gants-dosmiomancie': [{ grenade: ['Coldsnap Grenade'], prefere: ['Stase'] }],
  'impregnation-de-deimos': [{ superDe: ['Filobscur'], classe: FAILLES, prefere: ['Filobscur'] }],
  'le-cerf': [{ classe: FAILLES }],
  mataiodoxia: [{ melee: ['Arcane Needle'], prefere: ['Filobscur'] }],
  'menottes-du-non-etre': [{ grenade: ['Scatter Grenade'] }],
  'peche-de-nezarec': [{ prefere: ['Abyssal'] }],
  'plastron-de-givre': [{ aspect: ['Bleak Watcher'], prefere: ['Stase'] }],
  'pluie-de-feu': [{ aspect: ['Icarus Dash', 'Weavewalk'] }],
  'protocole-de-feu-stellaire': [{ grenade: ['Fusion Grenade'], classe: ['Empowering Rift'] }],
  'protocole-du-phenix': [{ super: ['Well of Radiance'] }],
  solipsisme: [{ doctrine: ['Prismatique'] }],
  'stabilisateurs-de-geomagnetisme': [{ super: ['Chaos Reach'] }],
  'tisse-courroux-daiguille-de-glace': [{ super: ["Winter's Wrath"], prefere: ['Stase'] }],
  'verset-de-lastrocyte': [{ saut: ['Blink'], super: ['Nova Warp'], prefere: ['Abyssal'] }, { saut: ['Blink'] }],
  'vision-du-guide': [{ grenade: ['Healing Grenade'] }],
}
