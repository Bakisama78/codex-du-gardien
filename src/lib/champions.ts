import raw from '../data/champions.json';
import monde from '../data/monde.json';
import { asset } from './data';

/** Capacités anti-champion intrinsèques des exotiques (généré par `npm run champions`). */
export type ChampionKey = 'barriere' | 'surcharge' | 'implacable';
export interface ChampionType { nom: string; description: string; icon: string | null }

export interface LegendaryChampion { champions: ChampionKey[]; armature: string | null; emplacement: string | null }
const data = raw as unknown as { types: Record<ChampionKey, ChampionType>; armes: Record<string, ChampionKey[]>; legendaires: Record<string, LegendaryChampion> };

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

/** Anti-champion d'une arme légendaire d'activité (par son armature, depuis le 9 juin 2026), et son emplacement. */
const worldArmes = (monde as unknown as { armes: Record<string, LegendaryChampion> }).armes;
export const legendaryChampion = (nom: string): LegendaryChampion | null =>
  data.legendaires?.[nom] ?? data.legendaires?.[nom.replace(/\s*\(.*\)$/, '')] ?? (worldArmes[nom]?.champions.length ? worldArmes[nom] : null);
export const championByKey = (k: ChampionKey) => CHAMPIONS.find((c) => c.key === k)!;
