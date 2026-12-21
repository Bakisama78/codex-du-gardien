import { CHAMPIONS, championsOf, legendaryChampion, type ChampionKey } from './champions';
import { WEAPON_SLOTS, type ExoticWeapon } from './exotics';
import { UNIQUE_LEGENDARIES, type Legendary } from './legendaries';

/** Arme légendaire avec son anti-champion (armature) et son emplacement. */
export interface ChampionWeapon extends Legendary { champions: ChampionKey[]; armature: string | null; emplacement: string }
export interface ChampionSlot { emplacement: string; exotic: ExoticWeapon | null; legendary: ChampionWeapon | null }
export interface ChampionPlan {
  slots: ChampionSlot[];
  /** Arme(s) qui étourdissent chaque type de Champion. */
  cover: Record<ChampionKey, string[]>;
  missing: ChampionKey[];
  /** Autres armes possibles, par Champion (dans les emplacements libres). */
  others: Record<ChampionKey, ChampionWeapon[]>;
}

const POOL: ChampionWeapon[] = UNIQUE_LEGENDARIES.flatMap((w) => {
  const c = legendaryChampion(w.nom);
  return c?.emplacement && c.champions.length ? [{ ...w, champions: c.champions, armature: c.armature, emplacement: c.emplacement }] : [];
});

/**
 * Trois armes (une par emplacement) qui couvrent les trois types de Champion : l'exotique garde sa place,
 * les deux autres emplacements reçoivent des armes légendaires d'activité dont l'armature étourdit
 * les Champions qui manquent. À couverture égale : élément de la doctrine, types d'arme voulus, variété.
 */
export function championPlan(o: { exotic: ExoticWeapon | null; element: string | null; types?: string[] }): ChampionPlan {
  const el = o.element && o.element !== 'Prismatique' ? o.element : null;
  const exoSlot = o.exotic?.emplacement ?? null;
  const free = WEAPON_SLOTS.filter((s) => s !== exoSlot);
  const exoChamps = o.exotic ? championsOf(o.exotic.slug).map((c) => c.key) : [];
  const pre = (w: ChampionWeapon) =>
    (el && w.element === el ? 3 : 0) + (o.types?.includes(w.type) ? 2 : 0) + (w.type === o.exotic?.type ? -2 : 0) + (w.champions.length > 1 ? 1 : 0)
    // Xûr change de stock chaque semaine : moins sûr qu'un drop d'activité ou un vendeur fixe.
    - (w.activites.every((a) => a.slug === 'vendeur-xur') ? 2 : 0);
  const bySlot = free.map((s) => POOL.filter((w) => w.emplacement === s).sort((a, b) => pre(b) - pre(a) || a.nom.localeCompare(b.nom, 'fr')).slice(0, 40));
  let best: { picks: ChampionWeapon[]; score: number } = { picks: [], score: -1 };
  const tryPicks = (picks: ChampionWeapon[]) => {
    const got = new Set<ChampionKey>([...exoChamps, ...picks.flatMap((p) => p.champions)]);
    const types = new Set(picks.map((p) => p.type));
    const score = got.size * 100 + picks.reduce((n, p) => n + pre(p), 0) + types.size;
    if (score > best.score) best = { picks, score };
  };
  if (bySlot.length === 2) for (const a of bySlot[0]) for (const b of bySlot[1]) tryPicks([a, b]);
  else for (const a of bySlot[0]) for (const b of bySlot[1]) for (const c of bySlot[2].slice(0, 20)) tryPicks([a, b, c]);
  const slots: ChampionSlot[] = WEAPON_SLOTS.map((s) => ({
    emplacement: s,
    exotic: s === exoSlot ? o.exotic : null,
    legendary: s === exoSlot ? null : best.picks[free.indexOf(s)] ?? null,
  }));
  const cover = Object.fromEntries(CHAMPIONS.map((c) => [c.key, [
    ...(exoChamps.includes(c.key) && o.exotic ? [o.exotic.nom] : []),
    ...best.picks.filter((p) => p.champions.includes(c.key)).map((p) => p.nom),
  ]])) as Record<ChampionKey, string[]>;
  const chosen = new Set(best.picks.map((p) => p.nom));
  const others = Object.fromEntries(CHAMPIONS.map((c) => [c.key,
    bySlot.flat().filter((w) => w.champions.includes(c.key) && !chosen.has(w.nom)).sort((a, b) => pre(b) - pre(a)).slice(0, 4),
  ])) as Record<ChampionKey, ChampionWeapon[]>;
  return { slots, cover, missing: CHAMPIONS.filter((c) => !cover[c.key].length).map((c) => c.key), others };
}
