import { useEffect, useState } from 'react';

type Module = typeof import('../lib/bonus');
let loaded: Module | null = null;

/** Bonus chiffrés, chargés à la demande (fichier lourd) : null tant qu'ils ne sont pas arrivés. */
export function useBonus(): Module | null {
  const [mod, setMod] = useState<Module | null>(loaded);
  useEffect(() => {
    if (loaded) return;
    let alive = true;
    import('../lib/bonus').then((m) => { loaded = m; if (alive) setMod(m); });
    return () => { alive = false; };
  }, []);
  return mod;
}
