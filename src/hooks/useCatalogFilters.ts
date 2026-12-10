import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { isClassKey, type ClassKey, type FamilyKey } from '../lib/data';
import { useGuardian } from './useStore';

export type SortKey = 'az' | 'famille' | 'meta';
export type ViewKey = 'cartes' | 'tableau';

export interface Filters {
  q: string;
  familles: FamilyKey[];
  sources: string[];
  tags: string[];
  meta: boolean;
  fav: boolean;
  /** Seulement les sets qu'on peut obtenir en ce moment. */
  dispo: boolean;
  tri: SortKey;
  classe: ClassKey;
  vue: ViewKey;
}


/** Filtres du catalogue, synchronisés dans l'URL (partageables, compatibles bouton retour). */
export function useCatalogFilters() {
  const [params, setParams] = useSearchParams();
  const { defaultClass } = useGuardian();

  const filters: Filters = useMemo(() => {
    const tri = params.get('tri');
    const classe = params.get('classe');
    return {
      q: params.get('q') ?? '',
      familles: params.getAll('famille') as FamilyKey[],
      sources: params.getAll('source'),
      tags: params.getAll('tag'),
      meta: params.get('meta') === '1',
      fav: params.get('favoris') === '1',
      dispo: params.get('dispo') === '1',
      tri: tri === 'famille' || tri === 'meta' ? tri : 'az',
      classe: isClassKey(classe) ? classe : defaultClass,
      vue: params.get('vue') === 'tableau' ? 'tableau' : 'cartes',
    };
  }, [params, defaultClass]);

  const update = useCallback(
    (patch: Partial<Filters>, opts: { replace?: boolean } = {}) => {
      // On part de l'URL réelle (et non d'un état de rendu) pour que des mises à jour rapprochées se cumulent.
      const next = new URLSearchParams(window.location.search);
      const set = (k: string, v: string | null) => (v ? next.set(k, v) : next.delete(k));
      const setAll = (k: string, vs: string[]) => { next.delete(k); vs.forEach((v) => next.append(k, v)); };
      if ('q' in patch) set('q', patch.q?.trim() ? patch.q : null);
      if (patch.familles) setAll('famille', patch.familles);
      if (patch.sources) setAll('source', patch.sources);
      if (patch.tags) setAll('tag', patch.tags);
      if ('meta' in patch) set('meta', patch.meta ? '1' : null);
      if ('fav' in patch) set('favoris', patch.fav ? '1' : null);
      if ('dispo' in patch) set('dispo', patch.dispo ? '1' : null);
      if (patch.tri) set('tri', patch.tri === 'az' ? null : patch.tri);
      if (patch.classe) set('classe', patch.classe === defaultClass ? null : patch.classe);
      if (patch.vue) set('vue', patch.vue === 'cartes' ? null : patch.vue);
      setParams(next, { replace: opts.replace });
    },
    [setParams, defaultClass],
  );

  const reset = useCallback(() => {
    const prev = new URLSearchParams(window.location.search);
    const next = new URLSearchParams();
    for (const k of ['classe', 'vue', 'tri']) { const v = prev.get(k); if (v) next.set(k, v); }
    setParams(next);
  }, [setParams]);

  const activeCount =
    filters.familles.length + filters.sources.length + filters.tags.length + Number(filters.meta) + Number(filters.fav) + Number(filters.dispo) + Number(!!filters.q);

  return { filters, update, reset, activeCount };
}

export function toggleIn<T>(arr: T[], v: T) {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}
