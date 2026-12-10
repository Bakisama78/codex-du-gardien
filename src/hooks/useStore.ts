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
}

export const EMPTY_SLOTS: Slots = { casque: null, gants: null, torse: null, jambes: null, 'objet-de-classe': null };
const NO_FAVS: string[] = [];
const NO_BUILDS: Build[] = [];
const DRAFT: { classe: ClassKey; slots: Slots } = { classe: 'titan', slots: EMPTY_SLOTS };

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
  return useLocalStorage('d2a:brouillon', DRAFT);
}
