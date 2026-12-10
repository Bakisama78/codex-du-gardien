import raw from '../data/butin.json';
import { asset } from './data';

/** Données générées par `npm run butin` (scripts/loot-data.mjs) depuis le manifest Bungie. */
export type LootCategory = 'raid' | 'donjon' | 'conquete';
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
export const LOOT_WEAPONS: Record<string, LootWeapon> = Object.fromEntries(
  Object.entries(data.armes).map(([k, w]) => [k, { ...w, icon: asset(w.icon) }]),
);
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
