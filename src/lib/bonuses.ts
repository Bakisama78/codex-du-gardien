import { SET_BY_SLUG, type ArmorSet, type PieceKey } from './data';
import type { Slots } from '../hooks/useStore';

export interface ActiveSet {
  set: ArmorSet;
  count: number;
  pieces: PieceKey[];
  bonus2: boolean;
  bonus4: boolean;
}

export interface BonusSummary {
  sets: ActiveSet[];
  active: ActiveSet[];
  /** « 4 pièces », « mix 2+2 », « 2 pièces » ou null. */
  kind: '4 pièces' | 'mix 2+2' | '2 pièces' | null;
  filled: number;
}

export function computeBonuses(slots: Slots): BonusSummary {
  const by = new Map<string, PieceKey[]>();
  let filled = 0;
  for (const [piece, slug] of Object.entries(slots) as [PieceKey, string | null][]) {
    if (!slug || !SET_BY_SLUG.has(slug)) continue;
    filled++;
    by.set(slug, [...(by.get(slug) ?? []), piece]);
  }
  const sets = [...by.entries()]
    .map(([slug, pieces]) => ({
      set: SET_BY_SLUG.get(slug)!,
      count: pieces.length,
      pieces,
      bonus2: pieces.length >= 2,
      bonus4: pieces.length >= 4,
    }))
    .sort((a, b) => b.count - a.count);
  const active = sets.filter((s) => s.bonus2);
  const kind = active.some((s) => s.bonus4) ? '4 pièces' : active.length >= 2 ? 'mix 2+2' : active.length === 1 ? '2 pièces' : null;
  return { sets, active, kind, filled };
}
