import { LOOT, LOOT_WEAPONS, WORLD_SOURCES, type LootActivity, type LootCategory } from './loot';

/** Arme légendaire propre à une activité (raid, donjon, Conquête), avec l'endroit où la trouver. */
export interface Legendary { nom: string; type: string; element: string | null; icon: string | null; activites: LootActivity[] }

const ALL: Legendary[] = Object.entries(LOOT_WEAPONS)
  .filter(([, w]) => !w.exotique)
  .map(([nom, w]) => ({ nom, type: w.type, element: w.element, icon: w.icon, activites: [...LOOT, ...WORLD_SOURCES].filter((a) => a.armes.includes(nom)) }))
  .filter((w) => w.activites.length > 0);

// Les versions « (Tourmenté) », « (temps perdu) »… doublonnent l'arme de base : on garde la base quand elle existe.
const BASE = new Set(ALL.map((w) => w.nom));
export const UNIQUE_LEGENDARIES = ALL.filter((w) => { const base = w.nom.replace(/\s*\(.*\)$/, ''); return base === w.nom || !BASE.has(base); });

/**
 * Armes légendaires d'un type (et si possible d'un élément), venant de préférence des catégories d'activité voulues.
 * L'élément « Prismatique » ou absent n'est pas un critère.
 */
export function legendaryWeapons({ types, element, categories, only, limit = 6 }: { types: string[]; element?: string | null; categories?: LootCategory[]; /** Seulement ces provenances (null : toutes). */ only?: LootCategory[] | null; limit?: number }): Legendary[] {
  const el = element && element !== 'Prismatique' ? element : null;
  return UNIQUE_LEGENDARIES.filter((w) => (!types.length || types.includes(w.type)) && (!only || w.activites.some((a) => only.includes(a.categorie))))
    .map((w) => {
      let score = 0;
      if (el && w.element === el) score += 3;
      if (categories?.length && w.activites.some((a) => categories.includes(a.categorie))) score += 2;
      if (types[0] === w.type) score += 1;
      // Plus facile à obtenir : butin du monde et vendeurs fixes (pas Xûr, qui change chaque semaine).
      if (w.activites.some((x) => x.categorie === 'monde' || (x.categorie === 'vendeur' && x.slug !== 'vendeur-xur'))) score += 1;
      return { w, score };
    })
    .sort((a, b) => b.score - a.score || a.w.nom.localeCompare(b.w.nom, 'fr'))
    .slice(0, limit)
    .map((x) => x.w);
}

/** « Raid Dernier vœu », « Donjon Dualité », « Conquête … (Maîtrise) ». */
export const activityLabel = (a: LootActivity) => a.categorie === 'monde' ? 'Butin du monde (engrammes légendaires)' : a.categorie === 'vendeur' ? `Vendeur ${a.nom}` : `${a.categorie === 'conquete' ? 'Conquête' : a.type} ${a.nom}${a.niveau ? ` (${a.niveau})` : ''}`;
