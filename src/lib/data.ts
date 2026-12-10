import rawSets from '../../d2-sets-armure.json';
import rawImages from '../data/images.json';
import rawFr from '../data/fr.json';

/** Chemin d'une image de public/ en tenant compte du sous-dossier de publication (ex. /destiny2-build-pour-les-nuls/ sur GitHub Pages). */
export function asset<T extends string | null | undefined>(path: T): T {
  if (!path || !path.startsWith('/')) return path;
  return (import.meta.env.BASE_URL.replace(/\/$/, '') + path) as T;
}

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

/** Données françaises tirées du manifest (noms officiels du jeu) et destination. */
interface FrSet {
  nom: string;
  bonus2: string | null;
  bonus4: string | null;
  sourceFr: string | null;
  activite: string;
  destination: string | null;
  lieu: string | null;
  origineDestination: 'manifest' | 'correction' | 'json' | 'aucune';
  correction: string | null;
  imageActivite: string | null;
}
type FrIndex = { sets: Record<string, FrSet>; pieces: Record<string, Partial<Record<ClassKey, Partial<Record<PieceKey, string | null>>>>> };
const fr = rawFr as unknown as FrIndex;

export interface ArmorSet extends RawSet {
  slug: string;
  family: FamilyKey;
  tags: string[];
  /** Nom français du set (en jeu). `set` garde le nom anglais de la JSON. */
  nom: string;
  bonus2Fr: string;
  bonus4Fr: string;
  /** Activité qui donne le set, en français (ex. « Dualité »). */
  activite: string;
  destination: string | null;
  lieu: string | null;
  origineDestination: FrSet['origineDestination'];
  correction: string | null;
  imageActivite: string | null;
}

export interface PieceImages {
  /** Nom français de la pièce (en jeu), sinon anglais. */
  name: string;
  nameEn: string;
  hash: number;
  icon: string | null;
  screenshot: string | null;
}
type ImageIndex = Record<string, { set: string; manifestName: string; classes: Partial<Record<ClassKey, Partial<Record<PieceKey, PieceImages>>>> }>;
const images = rawImages as unknown as ImageIndex;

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

export const SETS: ArmorSet[] = (rawSets as RawSet[]).map((s) => {
  const slug = slugify(s.set);
  const f = fr.sets[slug];
  return {
    ...s,
    slug,
    family: familyKey(s.famille),
    tags: buildTags(s.build),
    nom: f?.nom ?? s.set,
    bonus2Fr: f?.bonus2 ?? s.bonus2_nom,
    bonus4Fr: f?.bonus4 ?? s.bonus4_nom,
    activite: f?.activite ?? s.source,
    destination: f?.destination ?? null,
    lieu: f?.lieu ?? null,
    origineDestination: f?.origineDestination ?? 'aucune',
    correction: f?.correction ?? null,
    imageActivite: asset(f?.imageActivite ?? null),
  };
});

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
  const img = images[slug]?.classes[cls]?.[piece];
  if (!img) return undefined;
  const nameEn = (img as PieceImages).name;
  return { ...img, icon: asset(img.icon), screenshot: asset(img.screenshot), nameEn, name: fr.pieces[slug]?.[cls]?.[piece] ?? nameEn };
}

export function hasImages(slug: string) {
  const c = images[slug]?.classes;
  return !!c && Object.values(c).some((p) => p && Object.values(p).some((x) => x?.screenshot || x?.icon));
}

export const SETS_WITHOUT_IMAGES = SETS.filter((s) => !hasImages(s.slug)).map((s) => s.set);

export const byNom = (a: ArmorSet, b: ArmorSet) => a.nom.localeCompare(b.nom, 'fr');

export interface DestinationGroup {
  name: string;
  slug: string;
  lieu: string | null;
  image: string | null;
  activities: { name: string; family: FamilyKey; image: string | null; correction: string | null; sets: ArmorSet[] }[];
  count: number;
}

/** Planète -> activité -> sets, puis un groupe « Hors planète » (Portail, PvP, événements). */
export const DESTINATIONS: { planets: DestinationGroup[]; offPlanet: DestinationGroup } = (() => {
  const familyRank = (f: FamilyKey) => ['raid', 'donjon', 'planete', 'portail', 'pvp'].indexOf(f);
  const build = (name: string, list: ArmorSet[]): DestinationGroup => {
    const acts = new Map<string, DestinationGroup['activities'][number]>();
    for (const s of list) {
      const a = acts.get(s.activite) ?? { name: s.activite, family: s.family, image: s.imageActivite, correction: s.correction, sets: [] };
      a.sets.push(s);
      a.image ??= s.imageActivite;
      acts.set(s.activite, a);
    }
    const activities = [...acts.values()]
      .map((a) => ({ ...a, sets: a.sets.sort(byNom) }))
      .sort((a, b) => familyRank(a.family) - familyRank(b.family) || a.name.localeCompare(b.name, 'fr'));
    return {
      name,
      slug: slugify(name),
      lieu: list.find((s) => s.lieu && s.lieu !== name)?.lieu ?? null,
      image: activities.find((a) => a.image)?.image ?? null,
      activities,
      count: list.length,
    };
  };
  const byDest = new Map<string, ArmorSet[]>();
  for (const s of SETS) if (s.destination) byDest.set(s.destination, [...(byDest.get(s.destination) ?? []), s]);
  const planets = [...byDest.entries()].map(([n, l]) => build(n, l)).sort((a, b) => fold(a.name.replace(/^(la|le|les|l')\s*/i, '')).localeCompare(fold(b.name.replace(/^(la|le|les|l')\s*/i, ''))));
  return { planets, offPlanet: build('Hors planète', SETS.filter((s) => !s.destination)) };
})();

/** Pièce mise en avant pour une vignette : le torse, sinon la première disponible. */
export function coverPiece(slug: string, cls: ClassKey): { piece: PieceKey; img?: PieceImages } {
  for (const p of ['torse', 'casque', 'jambes', 'gants', 'objet-de-classe'] as PieceKey[]) {
    const img = getPiece(slug, cls, p);
    if (img?.screenshot) return { piece: p, img };
  }
  return { piece: 'torse' };
}

/** Texte alternatif « <Set> – <pièce> – <classe> » (nom français du set). */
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
