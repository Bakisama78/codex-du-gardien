export type Facets<T> = Record<string, (x: T) => (string | null | undefined)[]>;

/**
 * Filtre à facettes : « ou » dans une ligne, « et » entre les lignes. Pour chaque ligne, compte les éléments
 * qu'on aurait avec chaque choix en tenant compte des autres lignes (pas de la sienne).
 */
export function facetFilter<T>(items: T[], facets: Facets<T>, sel: Record<string, string[]>, text: (x: T) => boolean) {
  const keys = Object.keys(facets);
  const ok = (x: T, k: string) => !sel[k]?.length || facets[k](x).some((v) => !!v && sel[k].includes(v));
  const base = items.filter(text);
  const result = base.filter((x) => keys.every((k) => ok(x, k)));
  const counts: Record<string, Map<string, number>> = {};
  for (const k of keys) {
    const m = new Map<string, number>();
    for (const x of base) {
      if (!keys.every((o) => o === k || ok(x, o))) continue;
      for (const v of new Set(facets[k](x))) if (v) m.set(v, (m.get(v) ?? 0) + 1);
    }
    counts[k] = m;
  }
  return { result, counts };
}
