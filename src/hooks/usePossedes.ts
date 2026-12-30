import { useMemo } from 'react';
import { ARMORS, WEAPONS } from '../lib/exotics';
import { useCompte } from './useCompte';
import { useOwnedExotics } from './useStore';

export interface Possedes { a: (slug: string) => boolean; slugs: string[]; /** Le coffre a été lu : ce qui manque manque vraiment. */ coffre: boolean }
/** Les exotiques du joueur : ceux de son coffre quand il est connecté, et ceux qu'il a cochés dans le guide. */
export function usePossedes(): Possedes {
  const { compte } = useCompte();
  const { owned } = useOwnedExotics();
  return useMemo(() => {
    const noms = new Set(compte?.objets.filter((o) => o.exotique).map((o) => `${o.classe ?? ''}:${o.nom}`));
    const slugs = [...new Set([
      ...owned,
      ...WEAPONS.filter((w) => noms.has(`:${w.nom}`)).map((w) => w.slug),
      ...ARMORS.filter((a) => noms.has(`${a.classe}:${a.nom}`)).map((a) => a.slug),
    ])];
    const set = new Set(slugs);
    return { a: (s: string) => set.has(s), slugs, coffre: !!compte };
  }, [compte, owned]);
}
