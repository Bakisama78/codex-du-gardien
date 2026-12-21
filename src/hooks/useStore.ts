import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { ClassKey, PieceKey } from '../lib/data';

export type Slots = Record<PieceKey, string | null>;

export interface Build {
  id: string;
  name: string;
  classe: ClassKey;
  slots: Slots;
  createdAt: string;
  exotique?: string | null;
  arme?: string | null;
}

export const EMPTY_SLOTS: Slots = { casque: null, gants: null, torse: null, jambes: null, 'objet-de-classe': null };
const NO_FAVS: string[] = [];
const NO_BUILDS: Build[] = [];
export interface Draft {
  classe: ClassKey;
  slots: Slots;
  /** Armure exotique choisie (slug), qui occupe son emplacement. */
  exotique?: string | null;
  /** Arme exotique autour de laquelle le build a été proposé (slug). */
  arme?: string | null;
}
const DRAFTS: Record<ClassKey, Draft> = {
  titan: { classe: 'titan', slots: EMPTY_SLOTS },
  chasseur: { classe: 'chasseur', slots: EMPTY_SLOTS },
  arcaniste: { classe: 'arcaniste', slots: EMPTY_SLOTS },
};

/** Classe que joue l'utilisateur (null = toutes). Sert de classe par défaut sur toutes les pages. */
export function useGuardian() {
  const [guardian, setGuardian] = useLocalStorage<ClassKey | null>('d2a:gardien', null);
  return { guardian, setGuardian, defaultClass: (guardian ?? 'titan') as ClassKey };
}

export function useFavorites() {
  const [favs, setFavs] = useLocalStorage<string[]>('d2a:favoris', NO_FAVS);
  const toggle = useCallback(
    (slug: string) => setFavs((f) => (f.includes(slug) ? f.filter((x) => x !== slug) : [...f, slug])),
    [setFavs],
  );
  return { favs, isFav: (slug: string) => favs.includes(slug), toggle, setFavs };
}

export function useBuilds() {
  const [builds, setBuilds] = useLocalStorage<Build[]>('d2a:builds', NO_BUILDS);
  return {
    builds,
    setBuilds,
    add: (b: Omit<Build, 'id' | 'createdAt'>) =>
      setBuilds((all) => [{ ...b, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...all]),
    rename: (id: string, name: string) => setBuilds((all) => all.map((b) => (b.id === id ? { ...b, name } : b))),
    remove: (id: string) => setBuilds((all) => all.filter((b) => b.id !== id)),
  };
}

export function useDraft() {
  const { defaultClass } = useGuardian();
  return useLocalStorage<Draft>('d2a:brouillon', DRAFTS[defaultClass]);
}

const NO_EXOS: string[] = [];
/** Exotiques que le joueur dit posséder (slugs d'armes et d'armures). */
export function useOwnedExotics() {
  const [owned, setOwned] = useLocalStorage<string[]>('d2a:exotiques-possedes', NO_EXOS);
  const toggle = useCallback((slug: string) => setOwned((o) => (o.includes(slug) ? o.filter((x) => x !== slug) : [...o, slug])), [setOwned]);
  return { owned, toggle, setOwned };
}
