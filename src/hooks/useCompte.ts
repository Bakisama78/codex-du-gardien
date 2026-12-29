import { useEffect, useSyncExternalStore } from 'react';
import { jetonValable, oublierJeton } from '../lib/bungie';
import type { Compte } from '../lib/coffre';

/* Le compte connecté, partagé par toutes les pages et gardé en mémoire seulement. */
interface Etat { phase: 'deconnecte' | 'connexion' | 'lecture' | 'pret' | 'erreur'; compte: Compte | null; erreur: string | null }
let etat: Etat = { phase: jetonValable() ? 'lecture' : 'deconnecte', compte: null, erreur: null };
let enCours: Promise<void> | null = null;
const abonnes = new Set<() => void>();
const changer = (e: Partial<Etat>) => { etat = { ...etat, ...e }; abonnes.forEach((f) => f()); };

/** Relit le coffre. Pendant ce temps, l'ancien contenu reste affiché. */
export const actualiser = () => (enCours ??= (async () => {
  changer({ phase: 'lecture', erreur: null });
  try {
    const { lireCompte } = await import('../lib/coffre');
    changer({ compte: await lireCompte(), phase: 'pret' });
  } catch (e) {
    changer(jetonValable() ? { phase: 'erreur', erreur: (e as Error).message } : { phase: 'deconnecte', compte: null, erreur: (e as Error).message });
  }
})().finally(() => { enCours = null; }));

export function attendreConnexion(p: Promise<void>) {
  changer({ phase: 'connexion' });
  p.then(actualiser, (e: Error) => changer({ phase: 'deconnecte', erreur: e.message }));
}
export function seDeconnecter() { oublierJeton(); changer({ phase: 'deconnecte', compte: null, erreur: null }); }

export function useCompte() {
  const e = useSyncExternalStore((f) => { abonnes.add(f); return () => { abonnes.delete(f); }; }, () => etat);
  useEffect(() => { if (etat.phase === 'lecture' && !etat.compte && jetonValable()) void actualiser(); }, []);
  return e;
}
