import data from '../data/doctrines.json';
import { asset, type ClassKey } from './base';
import { dire } from './liens';
import type { Choix, Montage } from './montage';

/* Doctrines (sous-classes) tirées du manifest : super, capacités, aspects, fragments. */

export interface DoctrineItem {
  hash: number;
  nom: string;
  nomEn: string;
  description: string;
  icon: string | null;
  /** Aspect : nombre d'emplacements de fragment qu'il donne. */
  fragments?: number;
  /** Fragment : emplacements qu'il occupe. */
  cout?: number;
}
export interface Doctrine {
  slug: string;
  classe: ClassKey;
  element: string;
  nom: string;
  nomEn: string;
  icon: string | null;
  supers: DoctrineItem[];
  grenades: DoctrineItem[];
  melees: DoctrineItem[];
  capaciteClasse: DoctrineItem[];
  sauts: DoctrineItem[];
  aspects: DoctrineItem[];
  fragments: DoctrineItem[];
  transcendance: DoctrineItem[];
}
export type DoctrineKind = 'supers' | 'aspects' | 'fragments' | 'grenades' | 'melees' | 'capaciteClasse' | 'sauts' | 'transcendance';

/** Le jeu met une icône de touche en début de phrase ; sans elle, la phrase commence en minuscule. */
const majuscules = (t: string) => t.replace(/([.!?]\s+)(\p{Ll})/gu, (_, fin: string, l: string) => fin + l.toUpperCase());
const withIcon = (i: DoctrineItem) => ({ ...i, description: majuscules(i.description), icon: asset(i.icon) });
export const DOCTRINES = (data as Doctrine[]).map((d) => ({
  ...d, icon: asset(d.icon),
  supers: d.supers.map(withIcon), grenades: d.grenades.map(withIcon), melees: d.melees.map(withIcon), capaciteClasse: d.capaciteClasse.map(withIcon),
  sauts: d.sauts.map(withIcon), aspects: d.aspects.map(withIcon), fragments: d.fragments.map(withIcon), transcendance: d.transcendance.map(withIcon),
}));
export const DOCTRINE_ELEMENTS = ['Solaire', 'Cryo-électrique', 'Abyssal', 'Stase', 'Filobscur', 'Prismatique'];
export const DOCTRINE_COLORS: Record<string, string> = {
  Solaire: '#FF9F5A', 'Cryo-électrique': '#7CC7FF', Abyssal: '#B38BFF', Stase: '#5C8CFF', Filobscur: '#4FD18B', Prismatique: '#F2A6E8',
};
export const KIND_LABELS: { key: DoctrineKind; label: string; hint: string }[] = [
  { key: 'supers', label: 'Supers', hint: 'Une seule Super équipée.' },
  { key: 'aspects', label: 'Aspects', hint: "Deux aspects ; chacun ouvre des emplacements de fragment." },
  { key: 'fragments', label: 'Fragments', hint: 'Autant que les emplacements donnés par les deux aspects.' },
  { key: 'grenades', label: 'Grenades', hint: '' },
  { key: 'melees', label: 'Mêlées', hint: '' },
  { key: 'capaciteClasse', label: 'Compétence de classe', hint: '' },
  { key: 'sauts', label: 'Sauts', hint: '' },
  { key: 'transcendance', label: 'Transcendance', hint: 'Propre à la doctrine Prismatique.' },
];

export const doctrineOf = (classe: ClassKey, element: string) => DOCTRINES.find((d) => d.classe === classe && d.element === element);

export type DoctrineChoix = Choix<DoctrineItem>;
export interface DoctrinePlan extends Montage<DoctrineItem> {
  doctrine: Doctrine;
  /** Pourquoi cette doctrine, en une phrase. */
  why: string;
  /** L'armure exotique ne marche pas avec la doctrine choisie : ce qu'il lui faut. */
  alerte?: string;
}

/** Une piste pour chaque pouvoir : ce qui le fait marcher dans ce build. */
export const pourquoi = (c: DoctrineChoix, armure?: string) => (c.exige && armure ? `${armure} a besoin de ce pouvoir pour marcher.` : c.raisons[0] ? dire(c.raisons[0]) : 'Souvent choisi par les créateurs dans cette doctrine.');
