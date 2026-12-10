import rawSets from '../../d2-sets-armure.json';
import rawImages from '../data/images.json';

export type ClassKey = 'titan' | 'chasseur' | 'arcaniste';
export type PieceKey = 'casque' | 'gants' | 'torse' | 'jambes' | 'objet-de-classe';
export type FamilyKey = 'raid' | 'donjon' | 'planete' | 'portail' | 'pvp';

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

/** Une entrée brute du JSON, source de vérité pour les textes. */
interface RawSet {
  set: string;
  famille: string;
  source: string;
  bonus2_nom: string;
  bonus2_effet: string;
  bonus4_nom: string;
  bonus4_effet: string;
  build: string;
  meta_s_plus: boolean;
}

export interface ArmorSet extends RawSet {
  slug: string;
  family: FamilyKey;
  tags: string[];
}

export interface PieceImages {
  name: string;
  hash: number;
  icon: string | null;
  screenshot: string | null;
}
type ImageIndex = Record<string, { set: string; manifestName: string; classes: Partial<Record<ClassKey, Partial<Record<PieceKey, PieceImages>>>> }>;
const images = rawImages as unknown as ImageIndex;

export function slugify(s: string) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Normalise un texte pour la recherche : minuscules, sans accents. */
export function fold(s: string) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/['’]/g, ' ');
}

/** Rattache le libellé de famille du JSON à une clé de couleur (par mot-clé, pour rester robuste). */
function familyKey(famille: string): FamilyKey {
  const f = fold(famille);
  if (f.startsWith('raid')) return 'raid';
  if (f.startsWith('donjon')) return 'donjon';
  if (f.startsWith('planete')) return 'planete';
  if (f.startsWith('portail')) return 'portail';
  return 'pvp';
}

/** Les tags de build sont déduits du champ `build` (séparateurs « / » et « & »). */
function buildTags(build: string) {
  return build.split(/\s*[/&]\s*/).map((t) => t.trim()).filter(Boolean);
}

export const SETS: ArmorSet[] = (rawSets as RawSet[]).map((s) => ({
  ...s,
  slug: slugify(s.set),
  family: familyKey(s.famille),
  tags: buildTags(s.build),
}));

export const SET_BY_SLUG = new Map(SETS.map((s) => [s.slug, s]));

export const FAMILY_COLORS: Record<FamilyKey, string> = {
  raid: '#E0B44C',
  donjon: '#7FA8FF',
  planete: '#5FD3A6',
  portail: '#C58BFF',
  pvp: '#FF7A66',
};

/** Familles dans l'ordre d'apparition du JSON, avec leur libellé d'origine et leur nombre de sets. */
export const FAMILIES = (() => {
  const map = new Map<FamilyKey, { key: FamilyKey; label: string; count: number }>();
  for (const s of SETS) {
    const f = map.get(s.family) ?? { key: s.family, label: s.famille, count: 0 };
    f.count++;
    map.set(s.family, f);
  }
  return [...map.values()];
})();
export const familyLabel = (k: FamilyKey) => FAMILIES.find((f) => f.key === k)?.label ?? k;

export const SOURCES = (() => {
  const map = new Map<string, { source: string; family: FamilyKey; count: number }>();
  for (const s of SETS) {
    const e = map.get(s.source) ?? { source: s.source, family: s.family, count: 0 };
    e.count++;
    map.set(s.source, e);
  }
  return [...map.values()];
})();

export const TAGS = (() => {
  const count = new Map<string, number>();
  for (const s of SETS) for (const t of s.tags) count.set(t, (count.get(t) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'fr')).map(([tag, n]) => ({ tag, count: n }));
})();

export function getPiece(slug: string, cls: ClassKey, piece: PieceKey): PieceImages | undefined {
  return images[slug]?.classes[cls]?.[piece];
}

export function hasImages(slug: string) {
  const c = images[slug]?.classes;
  return !!c && Object.values(c).some((p) => p && Object.values(p).some((x) => x?.screenshot || x?.icon));
}

export const SETS_WITHOUT_IMAGES = SETS.filter((s) => !hasImages(s.slug)).map((s) => s.set);

/** Pièce mise en avant pour une vignette : le torse, sinon la première disponible. */
export function coverPiece(slug: string, cls: ClassKey): { piece: PieceKey; img?: PieceImages } {
  for (const p of ['torse', 'casque', 'jambes', 'gants', 'objet-de-classe'] as PieceKey[]) {
    const img = getPiece(slug, cls, p);
    if (img?.screenshot) return { piece: p, img };
  }
  return { piece: 'torse' };
}

export function altText(set: string, piece: PieceKey, cls: ClassKey) {
  return `${set} – ${pieceLabel(piece)} – ${classLabel(cls)}`;
}

export function similarSets(set: ArmorSet, limit = 4) {
  return SETS.filter((s) => s.slug !== set.slug)
    .map((s) => ({ s, shared: s.tags.filter((t) => set.tags.includes(t)).length + (s.build === set.build ? 2 : 0) }))
    .filter((x) => x.shared > 0)
    .sort((a, b) => b.shared - a.shared || Number(b.s.meta_s_plus) - Number(a.s.meta_s_plus))
    .slice(0, limit)
    .map((x) => x.s);
}
