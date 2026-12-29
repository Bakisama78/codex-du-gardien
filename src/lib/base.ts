/* Outils sans données : utilisables partout sans charger la liste des sets. */

/** Chemin d'une image de public/ en tenant compte du sous-dossier de publication (ex. /codex-du-gardien/ sur GitHub Pages). */
export function asset<T extends string | null | undefined>(path: T): T {
  if (!path || !path.startsWith('/')) return path;
  return (import.meta.env.BASE_URL.replace(/\/$/, '') + path) as T;
}

export type ClassKey = 'titan' | 'chasseur' | 'arcaniste';
export type PieceKey = 'casque' | 'gants' | 'torse' | 'jambes' | 'objet-de-classe';

export const CLASSES: { key: ClassKey; label: string }[] = [
  { key: 'titan', label: 'Titan' },
  { key: 'chasseur', label: 'Chasseur' },
  { key: 'arcaniste', label: 'Arcaniste' },
];

export const PIECES: { key: PieceKey; label: string }[] = [
  { key: 'casque', label: 'Casque' },
  { key: 'gants', label: 'Gants' },
  { key: 'torse', label: 'Torse' },
  { key: 'jambes', label: 'Jambes' },
  { key: 'objet-de-classe', label: 'Objet de classe' },
];

export const classLabel = (k: ClassKey) => CLASSES.find((c) => c.key === k)!.label;
export const pieceLabel = (k: PieceKey) => PIECES.find((p) => p.key === k)!.label;
export const isClassKey = (v: string | null): v is ClassKey => CLASSES.some((c) => c.key === v);

/** Les ligatures (œ, æ) ne se décomposent pas en NFD : on les remplace d'abord. */
const unligature = (s: string) => s.replace(/œ/g, 'oe').replace(/Œ/g, 'Oe').replace(/æ/g, 'ae').replace(/Æ/g, 'Ae');

export function slugify(s: string) {
  return unligature(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Normalise un texte pour la recherche : minuscules, sans accents. */
export function fold(s: string) {
  return unligature(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/['’]/g, ' ');
}
