import { useEffect, useState } from 'react';

type Module = typeof import('../lib/bonus');
let loaded: Module | null = null;
/** Une page pleine de chiffres attend ce chargement (lib/pages.ts) : elle s'affiche complète, sans rien décaler ensuite. */
export const chargerBonus = () => import('../lib/bonus').then((m) => { loaded = m; });

/** Bonus chiffrés, chargés à la demande (fichier lourd) : null tant qu'ils ne sont pas arrivés. */
export function useBonus(): Module | null {
  const [mod, setMod] = useState<Module | null>(loaded);
  useEffect(() => {
    if (loaded) return;
    let alive = true;
    void chargerBonus().then(() => { if (alive) setMod(loaded); });
    return () => { alive = false; };
  }, []);
  return mod;
}
