import { useCallback, useEffect, useState } from 'react';
import type { KindKey, TierKey } from '../lib/activity';

type Module = typeof import('../lib/activity');
let loaded: Module | null = null;

/** Activités et difficultés, chargées à la demande (fichier lourd) : null tant qu'elles ne sont pas arrivées. */
export function useActivity(): Module | null {
  const [mod, setMod] = useState<Module | null>(loaded);
  useEffect(() => {
    if (loaded) return;
    let alive = true;
    import('../lib/activity').then((m) => { loaded = m; if (alive) setMod(m); });
    return () => { alive = false; };
  }, []);
  return mod;
}

export interface ActivityChoice { kind: KindKey; tier: TierKey; /** Mission ou Conquête précise (nom), sinon conseils généraux. */ mission: string | null }
const KEY = 'd2a:activite';
const read = (): ActivityChoice | null => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null') as ActivityChoice | null; } catch { return null; } };
const listeners = new Set<(c: ActivityChoice) => void>();

/** Activité à préparer, retenue d'un build à l'autre et d'une visite à l'autre. */
export function useActivityChoice(initial: ActivityChoice): [ActivityChoice, (c: ActivityChoice) => void] {
  const [choice, setChoice] = useState<ActivityChoice>(() => read() ?? initial);
  useEffect(() => { listeners.add(setChoice); return () => { listeners.delete(setChoice); }; }, []);
  const set = useCallback((c: ActivityChoice) => {
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* stockage indisponible : le choix vaut pour cette page */ }
    listeners.forEach((l) => l(c));
  }, []);
  return [choice, set];
}
