import raw from '../data/champions.json';
import { asset } from './data';

/** Capacités anti-champion intrinsèques des exotiques (généré par `npm run champions`). */
export type ChampionKey = 'barriere' | 'surcharge' | 'implacable';
export interface ChampionType { nom: string; description: string; icon: string | null }

const data = raw as unknown as { types: Record<ChampionKey, ChampionType>; armes: Record<string, ChampionKey[]> };

/** Ordre et libellés du filtre : le champion visé (le nom officiel de la capacité est dans `type.nom`). */
export const CHAMPIONS: { key: ChampionKey; label: string; color: string; type: ChampionType }[] = (
  [
    { key: 'barriere', label: 'Barrière', color: '#7FC4FF' },
    { key: 'surcharge', label: 'Surchargé', color: '#7FE3D8' },
    { key: 'implacable', label: 'Implacable', color: '#FFB86B' },
  ] as const
).map((c) => ({ ...c, type: { ...data.types[c.key], icon: asset(data.types[c.key].icon) } }));

export const isChampionKey = (v: string | null): v is ChampionKey => v === 'barriere' || v === 'surcharge' || v === 'implacable';
/** Types anti-champion d'une arme (souvent un, parfois deux selon le mode de tir). */
export const championsOf = (slug: string) => CHAMPIONS.filter((c) => data.armes[slug]?.includes(c.key));
