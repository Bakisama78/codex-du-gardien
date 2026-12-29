import { useCallback, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { useGuardian } from './useStore';
import type { EtapeType } from '../lib/parcours';

/* Étapes cochées dans les guides de raid et de donjon. Comme dans le jeu, tout repart à zéro le mardi :
 * les coches portent la date de la semaine en cours et s'effacent toutes seules. Elles sont propres à chaque classe,
 * car un coffre caché s'ouvre une fois par semaine et par personnage.
 * Les effigies, elles, se trouvent une fois pour toutes : elles restent cochées. */

/** Dernière étape lue, pour reprendre où on en était. */
export interface Dernier { slug: string; nom: string; id: string; titre: string; rang: number; total: number }
interface Suivi { semaine: string; faits: Record<string, Record<string, string[]>>; effigies: string[]; dernier: Dernier | null }
const VIDE: Suivi = { semaine: '', faits: {}, effigies: [], dernier: null };

const JOUR = 86_400_000;
/** Début de la semaine de jeu : le mardi à 17 h UTC (18 h en France l'hiver, 19 h l'été). */
export function debutSemaine(maintenant = Date.now()): number {
  const d = new Date(maintenant);
  const remise = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 17) - ((d.getUTCDay() + 5) % 7) * JOUR;
  return remise > maintenant ? remise - 7 * JOUR : remise;
}

const cle = (slug: string, id: string) => `${slug}#${id}`;
const bascule = (l: string[], x: string) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);

export function useProgress() {
  const { guardian } = useGuardian();
  const qui = guardian ?? 'tous';
  const [suivi, setSuivi] = useLocalStorage<Suivi>('d2a:parcours', VIDE);
  const semaine = new Date(debutSemaine()).toISOString().slice(0, 10);

  /** Étapes cochées : celles de la semaine pour ce gardien, et toutes les effigies déjà trouvées. */
  const faites = useMemo(() => new Set([
    ...Object.entries((suivi.semaine === semaine && suivi.faits?.[qui]) || {}).flatMap(([slug, ids]) => ids.map((id) => cle(slug, id))),
    ...(suivi.effigies ?? []),
  ]), [suivi, semaine, qui]);

  const changer = useCallback((slug: string, f: (l: string[]) => string[]) => setSuivi((s) => {
    const base = s.semaine === semaine ? s.faits ?? {} : {};
    const miens = base[qui] ?? {};
    return { ...VIDE, ...s, semaine, faits: { ...base, [qui]: { ...miens, [slug]: f(miens[slug] ?? []) } } };
  }), [setSuivi, semaine, qui]);

  return {
    fait: useCallback((slug: string, id: string) => faites.has(cle(slug, id)), [faites]),
    basculer: useCallback((slug: string, e: { id: string; type: EtapeType }) => {
      if (e.type === 'effigie') setSuivi((s) => ({ ...VIDE, ...s, effigies: bascule(s.effigies ?? [], cle(slug, e.id)) }));
      else changer(slug, (l) => bascule(l, e.id));
    }, [changer, setSuivi]),
    vider: useCallback((slug: string) => changer(slug, () => []), [changer]),
    dernier: suivi.dernier ?? null,
    retenir: useCallback((dernier: Dernier) => setSuivi((s) => ({ ...VIDE, ...s, dernier })), [setSuivi]),
  };
}
