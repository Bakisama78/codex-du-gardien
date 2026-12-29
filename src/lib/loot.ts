import raw from '../data/butin.json';
import monde from '../data/monde.json';
import { asset } from './base';

/** Données générées par `npm run butin` (scripts/loot-data.mjs) depuis le manifest Bungie. */
export type LootCategory = 'raid' | 'donjon' | 'conquete' | 'monde' | 'vendeur';
export interface LootWeapon { type: string; element: string | null; exotique: boolean; icon: string | null }
export interface LootActivity {
  slug: string;
  categorie: LootCategory;
  nom: string;
  niveau: string | null;
  ordre: number;
  type: string;
  description: string;
  recompense: string[];
  image: string | null;
  /** Sets propres à cette activité (aucune autre activité listée ne les donne). */
  sets: string[];
  /** Armes propres à cette activité. */
  armes: string[];
  /** Nombre d'objets retirés car donnés aussi par d'autres activités. */
  partages: number;
}

const data = raw as unknown as {
  verifie: string;
  communConquetes: { sets: string[]; armes: string[] };
  activites: LootActivity[];
  armes: Record<string, LootWeapon>;
};

export const LOOT_VERIFIED = new Date(data.verifie).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
export const LOOT: LootActivity[] = data.activites.map((a) => ({ ...a, image: asset(a.image) }));
/** Armes légendaires du monde (engrammes) et des vendeurs : type, élément, emplacement et anti-champion. */
export interface WorldWeapon { type: string; element: string | null; emplacement: string | null; champions: string[]; armature: string | null; icon: string | null }
const world = monde as unknown as {
  verifie: string;
  sources: { slug: string; categorie: 'monde' | 'vendeur'; nom: string; sousTitre: string; lieu: string | null; armes: string[] }[];
  armes: Record<string, WorldWeapon>;
};
export const WORLD_WEAPONS = world.armes;
/** Butin du monde et vendeurs, sous la même forme que les activités. */
export const WORLD_SOURCES: LootActivity[] = world.sources.map((s, i) => ({
  slug: s.slug,
  categorie: s.categorie,
  nom: s.nom,
  niveau: null,
  ordre: i,
  type: s.categorie === 'monde' ? 'Butin du monde' : 'Vendeur',
  description: [s.sousTitre, s.lieu && `Où : ${s.lieu.replace('La dernière Cité', 'la Tour (la dernière Cité)').replace(/\.$/, '')}.`].filter(Boolean).join(' · '),
  recompense: [],
  image: null,
  sets: [],
  armes: s.armes,
  partages: 0,
}));
export const LOOT_WEAPONS: Record<string, LootWeapon> = Object.fromEntries([
  ...Object.entries(world.armes).map(([k, w]) => [k, { type: w.type, element: w.element, exotique: false, icon: asset(w.icon) }] as const),
  ...Object.entries(data.armes).map(([k, w]) => [k, { ...w, icon: asset(w.icon) }] as const),
]);
/** Lien vers l'onglet de la page Butin qui montre cette source. */
export const lootHref = (a: LootActivity) =>
  `/butin${a.categorie === 'donjon' ? '?vue=donjons' : a.categorie === 'conquete' ? '?vue=conquetes' : a.categorie === 'monde' || a.categorie === 'vendeur' ? '?vue=monde' : ''}#${a.slug}`;
/** Armes d'une activité : les exotiques d'abord, puis par nom. */
export const sortWeapons = (armes: string[]) => [...armes].sort((x, y) => Number(!!LOOT_WEAPONS[y]?.exotique) - Number(!!LOOT_WEAPONS[x]?.exotique) || x.localeCompare(y, 'fr'));
/** Récompense de fin commune à toutes les Conquêtes. */
export const CONQUEST_COMMON = data.communConquetes;
export const LEVELS = ['Expert', 'Maîtrise', 'Grand-maître', 'Ultime'] as const;
export const CONQUESTS = LOOT.filter((a) => a.categorie === 'conquete');

/** Palier d'engramme lu dans la récompense (« … (Engramme de palier 5) »). */
export const tierOf = (a: LootActivity) => Number(a.recompense.join(' ').match(/palier (\d)/)?.[1] ?? 0) || null;

/** Conquêtes qui donnent un set : toutes s'il est dans l'engramme commun, sinon celles qui l'ont en propre. */
export function conquestsForSet(slug: string): { all: boolean; list: LootActivity[] } {
  if (CONQUEST_COMMON.sets.includes(slug)) return { all: true, list: CONQUESTS };
  return { all: false, list: CONQUESTS.filter((c) => c.sets.includes(slug)) };
}
