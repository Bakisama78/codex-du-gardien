import type { ClassKey } from '../lib/base';
import type { Objet } from '../lib/coffre';
import { useLocalStorage } from './useLocalStorage';

/** Build composé par le joueur avec son coffre, gardé sur cet appareil. */
export interface Equipement { id: string; nom: string; classe: ClassKey; build: string | null; objets: Pick<Objet, 'id' | 'nom' | 'icone' | 'slot' | 'exotique'>[]; pouvoirs: number[]; /** Mods voulus par emplacement (absent : enregistré avant leur ajout). */ mods?: number[][] }
const AUCUN: Equipement[] = [];
export function useEquipements() {
  const [liste, setListe] = useLocalStorage<Equipement[]>('d2a:equipements', AUCUN);
  return {
    liste,
    garder: (e: Equipement) => setListe((l) => (l.some((x) => x.id === e.id) ? l.map((x) => (x.id === e.id ? e : x)) : [e, ...l])),
    supprimer: (id: string) => setListe((l) => l.filter((x) => x.id !== id)),
  };
}
