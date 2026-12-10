import raw from '../data/conquetes.json';
import { asset } from './data';

/** Données générées par `npm run conquetes` (scripts/conquests-data.mjs) depuis le manifest Bungie. */
export interface ConquestWeapon { nom: string; type: string; element: string | null; exotique: boolean; icon: string | null }
export interface Conquest {
  slug: string;
  nom: string;
  niveau: string;
  ordre: number;
  type: string;
  description: string;
  recompense: string[];
  image: string | null;
  /** Sets contenus dans l'engramme donné par la Conquête. */
  setsEngramme: string[];
  /** Sets de la mission de base (hors engramme). */
  setsActivite: string[];
  armes: { nom: string; source: 'engramme' | 'activite' }[];
}

const data = raw as unknown as { verifie: string; conquetes: Conquest[]; armes: Record<string, ConquestWeapon> };

export const CONQUESTS_VERIFIED = new Date(data.verifie).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
export const CONQUESTS: Conquest[] = data.conquetes.map((c) => ({ ...c, image: asset(c.image) }));
export const CONQUEST_WEAPONS: Record<string, ConquestWeapon> = Object.fromEntries(
  Object.entries(data.armes).map(([k, w]) => [k, { ...w, icon: asset(w.icon) }]),
);
export const LEVELS = ['Expert', 'Maîtrise', 'Grand-maître', 'Ultime'] as const;

/** Palier d'engramme lu dans la récompense (« … (Engramme de palier 5) »). */
export const tierOf = (c: Conquest) => Number(c.recompense.join(' ').match(/palier (\d)/)?.[1] ?? 0) || null;

/** Butin commun : sets et armes présents dans l'engramme de toutes les Conquêtes. */
export const COMMON = (() => {
  const sets = CONQUESTS.reduce<string[]>((acc, c, i) => (i === 0 ? [...c.setsEngramme] : acc.filter((s) => c.setsEngramme.includes(s))), []);
  const per = CONQUESTS.map((c) => new Set(c.armes.filter((a) => a.source === 'engramme').map((a) => a.nom)));
  const weapons = [...(per[0] ?? [])].filter((n) => per.every((p) => p.has(n))).sort((a, b) => a.localeCompare(b, 'fr'));
  return { sets, weapons };
})();

/** Conquêtes qui peuvent donner un set (engramme ou mission de base). */
export function conquestsForSet(slug: string) {
  return CONQUESTS.filter((c) => c.setsEngramme.includes(slug) || c.setsActivite.includes(slug));
}
