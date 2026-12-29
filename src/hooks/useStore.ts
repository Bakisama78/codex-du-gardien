import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { ClassKey } from '../lib/base';

/* Les builds composés dans l'ancien constructeur restent sur l'appareil (`d2a:builds`, `d2a:brouillon`) :
 * rien ne les efface, ils pourront être repris quand la connexion au compte Bungie sera prête. */

const NO_FAVS: string[] = [];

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

const NO_EXOS: string[] = [];
/** Exotiques que le joueur dit posséder (slugs d'armes et d'armures). */
export function useOwnedExotics() {
  const [owned, setOwned] = useLocalStorage<string[]>('d2a:exotiques-possedes', NO_EXOS);
  const toggle = useCallback((slug: string) => setOwned((o) => (o.includes(slug) ? o.filter((x) => x !== slug) : [...o, slug])), [setOwned]);
  return { owned, toggle, setOwned };
}
