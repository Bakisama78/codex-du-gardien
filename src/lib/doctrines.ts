import data from '../data/doctrines.json';
import { asset, fold, type ClassKey } from './data';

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

const withIcon = (i: DoctrineItem) => ({ ...i, icon: asset(i.icon) });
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
  { key: 'melees', label: 'Corps à corps', hint: '' },
  { key: 'capaciteClasse', label: 'Capacité de classe', hint: '' },
  { key: 'sauts', label: 'Sauts', hint: '' },
  { key: 'transcendance', label: 'Transcendance', hint: 'Propre à la doctrine Prismatique.' },
];

export const doctrineOf = (classe: ClassKey, element: string) => DOCTRINES.find((d) => d.classe === classe && d.element === element);

/**
 * Vocabulaire commun aux perks d'exotiques et aux capacités de doctrine (textes du jeu en français, sans accents).
 * Sert à relier un exotique aux aspects, fragments et capacités qui parlent de la même chose.
 */
const WORDS: { label: string; re: RegExp; weight: number }[] = [
  { label: 'grenades', re: /grenade/, weight: 3 },
  { label: 'corps à corps', re: /corps a corps|melee/, weight: 3 },
  { label: 'Super', re: /\bsuper\b/, weight: 2 },
  { label: 'capacité de classe', re: /capacite de classe|barricade|esquive|faille|rift/, weight: 3 },
  { label: 'orbes de Lumière', re: /orbes?/, weight: 2 },
  { label: 'surbouclier', re: /surbouclier/, weight: 2 },
  { label: 'soins', re: /restaur|soign|soin|guerison|regener|cicatris/, weight: 2 },
  { label: 'Rayonnant', re: /rayonn/, weight: 3 },
  { label: 'brûlure', re: /brul|embras|ignit|incandescen/, weight: 3 },
  { label: 'Dévoration', re: /devor/, weight: 3 },
  { label: 'Volatile', re: /volatil/, weight: 3 },
  { label: 'invisibilité', re: /invisib/, weight: 3 },
  { label: 'affaiblissement', re: /affaibl/, weight: 2 },
  { label: 'suppression', re: /suppress/, weight: 2 },
  { label: 'Amplifié', re: /amplifi/, weight: 3 },
  { label: 'aveuglement', re: /aveugl/, weight: 3 },
  { label: 'ionique', re: /ioniq/, weight: 3 },
  { label: 'choc', re: /\bchoc|electrocut|foudroy/, weight: 2 },
  { label: 'gel', re: /gel(e|er|ent|ure)?\b|congel/, weight: 3 },
  { label: 'ralentissement', re: /ralent/, weight: 2 },
  { label: 'cristaux de Stase', re: /cristau|cristal|eclats? de stase/, weight: 3 },
  { label: 'suspension', re: /suspen/, weight: 3 },
  { label: 'déliement', re: /delie/, weight: 3 },
  { label: 'sectionnement', re: /section/, weight: 3 },
  { label: 'fils / sbires', re: /\bfils?\b|sbire|tisse/, weight: 2 },
  { label: 'grappin', re: /grappin/, weight: 3 },
  { label: 'Transcendance', re: /transcend/, weight: 3 },
  { label: 'précision', re: /precision|critique/, weight: 1 },
  { label: 'kills à l’arme', re: /kills? (a|avec) (l'|une |votre )?arme|frags? (a|avec) (l'|une |votre )?arme|degats d'arme/, weight: 1 },
  { label: 'cibles puissantes', re: /puissant|champion|boss/, weight: 1 },
];

export const wordsIn = (text: string) => { const f = fold(text); return WORDS.filter((w) => w.re.test(f)); };

/** Note d'un élément de doctrine par rapport aux mots d'un exotique. */
function scoreItem(item: DoctrineItem, words: typeof WORDS) {
  const f = fold(`${item.nom} ${item.description}`);
  const hits = words.filter((w) => w.re.test(f));
  return { item, hits: hits.map((w) => w.label), score: hits.reduce((n, w) => n + w.weight, 0) };
}
const best = (list: DoctrineItem[], words: typeof WORDS, n = 1) =>
  list.map((i) => scoreItem(i, words)).sort((a, b) => b.score - a.score).slice(0, n);

export interface DoctrinePlan {
  doctrine: Doctrine;
  /** Pourquoi cette doctrine (élément cité, élément de l'arme, Prismatique par défaut). */
  why: string;
  super: ReturnType<typeof scoreItem>;
  grenade: ReturnType<typeof scoreItem> | null;
  melee: ReturnType<typeof scoreItem> | null;
  classe: ReturnType<typeof scoreItem> | null;
  aspects: ReturnType<typeof scoreItem>[];
  fragments: ReturnType<typeof scoreItem>[];
  slots: number;
  /** Mots de l'exotique qui ont servi au choix. */
  words: string[];
}

/**
 * Doctrine proposée pour un exotique : la doctrine de l'élément voulu (sinon Prismatique, qui mélange tout),
 * puis la Super, les capacités, deux aspects et les fragments qui reprennent les mots du perk de l'exotique.
 */
export function planDoctrine(classe: ClassKey, element: string | null, text: string, why?: string): DoctrinePlan | null {
  const el = element && element !== 'Cinétique' && DOCTRINE_ELEMENTS.includes(element) ? element : 'Prismatique';
  const doctrine = doctrineOf(classe, el);
  if (!doctrine) return null;
  const words = wordsIn(text);
  const aspects = best(doctrine.aspects, words, 2);
  const slots = aspects.reduce((n, a) => n + (a.item.fragments ?? 0), 0);
  // Fragments : les plus liés d'abord, en respectant les emplacements ouverts par les aspects.
  const ranked = doctrine.fragments.map((i) => scoreItem(i, words)).sort((a, b) => b.score - a.score);
  const fragments: ReturnType<typeof scoreItem>[] = [];
  let used = 0;
  for (const f of ranked) {
    const cost = f.item.cout ?? 1;
    if (used + cost > slots) continue;
    fragments.push(f);
    used += cost;
  }
  return {
    doctrine,
    why: why ?? (element && element === el ? `élément ${el}` : "aucun élément imposé : Prismatique mélange les pouvoirs de la Lumière et des Ténèbres"),
    super: best(doctrine.supers, words)[0],
    grenade: best(doctrine.grenades, words)[0] ?? null,
    melee: best(doctrine.melees, words)[0] ?? null,
    classe: best(doctrine.capaciteClasse, words)[0] ?? null,
    aspects,
    fragments,
    slots,
    words: words.map((w) => w.label),
  };
}
