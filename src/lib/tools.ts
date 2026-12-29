import type { ChampionKey } from './champions';
import type { Doctrine, DoctrineItem, DoctrineKind } from './doctrines';

/* Ce que chaque pouvoir de doctrine apporte contre les Champions et pour rester en vie.
 * Relevé à la main sur les descriptions officielles : seuls les pouvoirs qui posent vraiment l'effet y figurent
 * (« éliminer une cible en Suspension » n'en pose pas). Clés : noms anglais, stables d'une version à l'autre. */

/** Effet qui arrête chaque type de Champion. */
export const STUN_EFFECTS: Record<ChampionKey, string> = {
  barriere: 'Radiance (tes armes percent alors les barrières)',
  surcharge: 'Secousse, Ralentissement ou Suppression',
  implacable: 'Cécité, gel, Suspension ou embrasement',
};

type Tool = { effet: string; /** Condition à remplir, si l'effet n'est pas immédiat. */ si?: string };
const STUNS: Record<ChampionKey, Record<string, Tool>> = {
  barriere: {
    'Ember of Torches': { effet: 'Radiance', si: 'coup de mêlée chargée' },
    'Facet of Dawn': { effet: 'Radiance', si: 'coup de mêlée chargée' },
    "Acrobat's Dodge": { effet: 'Radiance' },
    'Lightweight Knife': { effet: 'Radiance', si: 'touche de précision' },
    'Well of Radiance': { effet: 'Radiance' },
    'Song of Flame': { effet: 'Radiance' },
  },
  surcharge: {
    'Spark of Shock': { effet: 'Secousse', si: 'grenade cryo-électrique' },
    'Facet of Dominance': { effet: 'Secousse', si: 'grenade cryo-électrique' },
    'Chain Lightning': { effet: 'Secousse' },
    'Lightning Surge': { effet: 'Secousse', si: 'mêlée chargée en glissade' },
    'Tempest Strike': { effet: 'Secousse', si: 'mêlée chargée en glissade' },
    'Lethal Current': { effet: 'Secousse', si: 'mêlée après une esquive' },
    Ascension: { effet: 'Secousse' },
    'Electrified Snare': { effet: 'Secousse' },
    'Hailfire Spike': { effet: 'Ralentissement' },
    'Freezing Singularity': { effet: 'Ralentissement et Suppression' },
    'Duskfield Grenade': { effet: 'Ralentissement' },
    'Withering Blade': { effet: 'Ralentissement' },
    "Winter's Shroud": { effet: 'Ralentissement', si: 'esquive au contact' },
    'Bleak Watcher': { effet: 'Ralentissement' },
    'Suppressor Grenade': { effet: 'Suppression' },
    'Shield Bash': { effet: 'Suppression' },
    'Child of the Old Gods': { effet: 'Suppression', si: 'faille, puis un tir' },
    'Shadowshot: Deadfall': { effet: 'Suppression' },
    'Shadowshot: Moebius Quiver': { effet: 'Suppression' },
  },
  implacable: {
    'Flashbang Grenade': { effet: 'Cécité' },
    'Seismic Strike': { effet: 'Cécité' },
    'Disorienting Blow': { effet: 'Cécité' },
    'Spark of Beacons': { effet: 'Cécité', si: 'frag spécial ou lourd cryo-électrique sous Amplificateur' },
    'Coldsnap Grenade': { effet: 'gel' },
    'Glacier Grenade': { effet: 'gel' },
    'Duskfield Grenade': { effet: 'gel', si: 'la cible reste dans le champ' },
    'Penumbral Blast': { effet: 'gel' },
    'Howl of the Storm': { effet: 'gel', si: 'mêlée chargée en glissade' },
    Frostpulse: { effet: 'gel', si: 'faille au contact' },
    'Diamond Lance': { effet: 'gel' },
    'Shackle Grenade': { effet: 'Suspension' },
    'Electrified Snare': { effet: 'Suspension' },
    "Drengr's Lash": { effet: 'Suspension', si: 'Barricade' },
    'Ensnaring Slam': { effet: 'Suspension' },
    'The Wanderer': { effet: 'Suspension', si: 'Enchevêtrement lancé' },
    'Incinerator Snap': { effet: 'embrasement', si: 'plusieurs étincelles sur la même cible' },
    'Weighted Throwing Knife': { effet: 'embrasement', si: 'cible déjà sous Blessures solaires' },
    'Gunpowder Gamble': { effet: 'embrasement' },
    Consecration: { effet: 'embrasement', si: 'les deux vagues touchent' },
    'Silence and Squall': { effet: 'gel' },
    "Winter's Wrath": { effet: 'gel' },
    'Glacial Quake': { effet: 'gel' },
    'Fists of Havoc': { effet: 'Cécité' },
    'Arc Staff': { effet: 'Cécité' },
  },
};

const SURVIVAL: Record<string, Tool> = {
  'Echo of Starvation': { effet: 'Dévoration', si: 'à chaque orbe ou Brèche abyssale' },
  'Feed the Void': { effet: 'Dévoration', si: 'frag à la compétence abyssale' },
  Unbreakable: { effet: 'surbouclier abyssal' },
  Bastion: { effet: 'surbouclier abyssal', si: 'à chaque Barricade' },
  'Offensive Bulwark': { effet: 'surbouclier abyssal prolongé', si: 'frags de mêlée' },
  'Soul Siphon': { effet: 'surbouclier abyssal' },
  'Vanishing Step': { effet: 'invisibilité', si: 'à chaque esquive' },
  'Stylish Executioner': { effet: 'invisibilité', si: 'frag sur une cible affaiblie, volatile ou supprimée' },
  "Trapper's Ambush": { effet: 'soins' },
  'Phantom Surge': { effet: 'surbouclier abyssal' },
  'Ember of Mercy': { effet: 'Restauration', si: 'à chaque Feu follet' },
  'Healing Grenade': { effet: 'Restauration' },
  'Sol Invictus': { effet: 'Restauration', si: 'dans une Tache solaire' },
  'Throwing Hammer': { effet: 'soins', si: 'marteau ramassé après avoir touché' },
  'Phoenix Dive': { effet: 'Soin' },
  Crackshot: { effet: 'soins', si: 'les trois tirs touchent' },
  Knockout: { effet: 'soins', si: 'frags de mêlée' },
  'Combination Blow': { effet: 'soins', si: 'frags avec cette mêlée' },
  'Spark of Resistance': { effet: 'résistance', si: "quand tu es entouré" },
  'Facet of Protection': { effet: 'résistance', si: 'quand tu es entouré' },
  'Facet of Purpose': { effet: 'bonus défensif du Super équipé', si: 'à chaque orbe' },
  'Facet of Mending': { effet: 'Soin', si: 'frags à la grenade' },
  Frostpulse: { effet: 'Armure de givre', si: 'faille au contact' },
  'Glacial Harvest': { effet: 'Armure de givre', si: 'éclats stasiques ramassés' },
  'Grim Harvest': { effet: 'Armure de givre', si: 'éclats stasiques ramassés' },
  'Tectonic Harvest': { effet: 'Armure de givre', si: 'éclats stasiques ramassés' },
  Shatterdive: { effet: 'Armure de givre', si: 'cibles brisées' },
  'Whisper of Rime': { effet: 'Armure de givre plus longue et plus forte' },
  'Thread of Warding': { effet: 'Maille tissée', si: 'à chaque orbe' },
  'Into the Fray': { effet: 'Maille tissée', si: 'Enchevêtrement détruit' },
  Weavewalk: { effet: 'Maille tissée' },
  'Ensnaring Slam': { effet: 'Maille tissée' },
  'Banner of War': { effet: 'soins', si: 'frags de mêlée' },
  'Healing Rift': { effet: 'soins' },
};

export interface DoctrineTool { item: DoctrineItem; kind: DoctrineKind; effet: string; si?: string }
const KINDS: DoctrineKind[] = ['fragments', 'grenades', 'melees', 'capaciteClasse', 'aspects', 'supers'];
const pick = (d: Doctrine, table: Record<string, Tool>): DoctrineTool[] =>
  KINDS.flatMap((kind) => d[kind].filter((i) => table[i.nomEn]).map((item) => ({ item, kind, ...table[item.nomEn] })));

/** Pouvoirs de cette doctrine qui étourdissent ce type de Champion (les plus simples à ajouter d'abord). */
export const stunTools = (d: Doctrine, c: ChampionKey) => pick(d, STUNS[c]);
/** Ce qui arrête un type de Champion parmi les pouvoirs déjà équipés (noms anglais). */
export const equippedStuns = (d: Doctrine | null, c: ChampionKey, equipes: string[]): string[] =>
  d ? stunTools(d, c).filter((t) => equipes.includes(t.item.nomEn)).map((t) => `${t.item.nom} (${t.effet})`) : [];
/** Pouvoirs de cette doctrine qui aident à survivre. */
export const survivalTools = (d: Doctrine) => pick(d, SURVIVAL);
export const TOOL_NAMES = { stuns: STUNS, survival: SURVIVAL };
