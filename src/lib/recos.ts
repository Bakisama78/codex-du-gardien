import { BESOINS } from '../data/liens/besoins';
import type { Lien } from '../data/liens/types';
import { SETS, type ArmorSet, type ClassKey } from './data';
import { DOCTRINES, type Doctrine } from './doctrines';
import { ARMORS, WEAPONS, type ExoticArmor, type ExoticWeapon } from './exotics';
import { armeDeDoctrine, bonusPartout, coupleArmeArmure, espritsPour, liensArmure, noter, SEUIL, type Couple, type CoupleEsprit, type Piece, type Raison } from './liens';
import { besoinDans } from './montage';
import { BUILD_REFS, type BuildRef } from './stats';
import { LIENS_SETS } from '../data/liens/sets';

/* Quels exotiques vont ensemble, et quels sets les servent. Les liens viennent des tables écrites à la main
 * (src/data/liens) ; les builds des créateurs ajoutent les duos vraiment joués. */

export interface Affinite {
  arme: ExoticWeapon;
  armure: ExoticArmor;
  score: number;
  raisons: Raison[];
  /** Ce qu'il faut savoir avant : bonus réduit, exception. */
  reserve?: string;
  /** Builds de créateurs où les deux sont portés ensemble. */
  builds: BuildRef[];
  /** Le lien vaut pour toutes les armes de cet élément ou de ces munitions. */
  general: boolean;
  /** Objet de classe : les esprits à chercher dessus. */
  esprits?: CoupleEsprit[];
}

/** Les liens d'une armure ; ceux d'un objet de classe dépendent des esprits qui tombent dessus. */
const estObjet = (a: ExoticArmor) => a.piece === 'objet-de-classe';
const joues = (w: string, a: string) => BUILD_REFS.filter((b) => b.exos.includes(`arme:${w}`) && b.exos.includes(`armure:${a}`));

export function affinite(arme: ExoticWeapon, armure: ExoticArmor): Affinite | null {
  const builds = joues(arme.slug, armure.slug);
  let c: Couple;
  let esprits: CoupleEsprit[] | undefined;
  if (estObjet(armure)) {
    esprits = espritsPour(arme, armure.classe);
    const [un, deux] = [...esprits].sort((x, y) => y.score - x.score);
    c = { score: (un?.score ?? 0) + (deux?.score ?? 0) * 0.3, raisons: esprits.flatMap((e) => e.raisons.slice(0, 1).map((r) => ({ ...r, de: e.esprit.nom }))) };
  } else c = coupleArmeArmure(arme, armure.slug);
  const score = c.score + (builds.length ? 3 + Math.min(builds.length, 3) : 0);
  const general = !builds.length && !c.reserve && !!c.raisons.length && c.raisons.every((r) => r.theme === 'element' || r.theme === 'munitions');
  if (score < (general ? 3 : SEUIL)) return null;
  return { arme, armure, score, raisons: c.raisons, reserve: c.reserve, builds, general, esprits };
}

const parScore = (l: (Affinite | null)[]) => l.filter((x): x is Affinite => !!x).sort((a, b) => b.score - a.score || a.armure.nom.localeCompare(b.armure.nom, 'fr') || a.arme.nom.localeCompare(b.arme.nom, 'fr'));

export interface Partout { armure: ExoticArmor; phrase: string; force: number }
export interface ArmuresPour {
  /** Les armures qui ont un vrai lien avec cette arme. */
  cartes: Affinite[];
  /** Celles qui renforcent toute la famille de l'arme (élément, munitions). */
  famille: Affinite[];
  /** Celles qui vont avec n'importe quelle arme. */
  partout: Partout[];
}
const memoArme = new Map<string, ArmuresPour>();
export function armuresPour(arme: ExoticWeapon, classe: ClassKey): ArmuresPour {
  const cle = `${arme.slug}:${classe}`;
  const deja = memoArme.get(cle);
  if (deja) return deja;
  const l = ARMORS.filter((a) => a.classe === classe);
  const tous = parScore(l.map((a) => affinite(arme, a)));
  const cartes = tous.filter((x) => !x.general).slice(0, 6);
  const famille = tous.filter((x) => x.general).slice(0, 4);
  const vus = new Set([...cartes, ...famille].map((x) => x.armure.slug));
  const partout = l.flatMap((armure) => { const b = vus.has(armure.slug) ? null : bonusPartout(armure.slug); return b && b.force >= 2 ? [{ armure, ...b }] : []; }).sort((a, b) => b.force - a.force).slice(0, 4);
  const r = { cartes, famille, partout };
  memoArme.set(cle, r);
  return r;
}
/** L'armure à mettre dans le build conseillé, à défaut de choix du joueur. */
export const premiereArmure = (r: ArmuresPour): ExoticArmor | null => r.cartes[0]?.armure ?? r.famille[0]?.armure ?? r.partout[0]?.armure ?? null;

export interface ArmesPour { cartes: Affinite[]; /** Traits que l'armure réclame à toute une famille d'armes. */ familles: string[]; partout: string | null }
export function armesPour(armure: ExoticArmor): ArmesPour {
  const tous = parScore(WEAPONS.map((w) => affinite(w, armure)));
  const familles = [...new Set(liensArmure(armure.slug).filter(([s, k]) => s === 'v' && /^[emt]:/.test(k)).map((l) => l[2]))];
  return { cartes: tous.filter((x) => !x.general).slice(0, 8), familles, partout: bonusPartout(armure.slug)?.phrase ?? null };
}

export interface ArmesParDoctrine {
  /** L'élément du build. Null : la doctrine est libre ou Prismatique, donc aucun tri par élément. */
  element: string | null;
  /** Les armes de cet élément ; toutes les armes quand la doctrine est libre. */
  doctrine: Affinite[];
  /** Les armes d'un autre élément qui font vraiment tourner le build. */
  ailleurs: Affinite[];
}
/** Les armes d'une armure, celles de sa doctrine d'abord. `element` : la doctrine choisie par le joueur, sinon celle de l'armure. */
export function armesParDoctrine(armure: ExoticArmor, element: string | null = elementArmure(armure)): ArmesParDoctrine {
  const tous = parScore(WEAPONS.map((w) => affinite(w, armure))).filter((x) => !x.general);
  const el = element === 'Prismatique' ? null : element;
  if (!el) return { element: null, doctrine: tous.slice(0, 8), ailleurs: [] };
  const dedans = (x: Affinite) => armeDeDoctrine(x.arme, el);
  const doctrine = tous.filter(dedans).slice(0, 8);
  // Pour sortir de la doctrine, il faut un vrai lien : être jouées dans le même build ne suffit pas.
  return { element: el, doctrine, ailleurs: tous.filter((x) => !dedans(x) && x.raisons.length > 0 && (x.score >= 6 || !doctrine.length)).slice(0, 3) };
}

/** La doctrine à laquelle une armure est liée, ou null quand elle va avec toutes. */
export function elementArmure(a: ExoticArmor): string | null {
  const b = BESOINS[a.slug];
  if (b) {
    const ok = DOCTRINES.filter((d) => d.classe === a.classe && besoinDans(a.slug, d, DOCTRINES)).map((d) => d.element);
    const purs = ok.filter((e) => e !== 'Prismatique');
    if (b[0].prefere) return b[0].prefere[0];
    if (purs.length === 1) return purs[0];
    if (ok.length === 1) return ok[0];
  }
  const e = [...new Set(liensArmure(a.slug).flatMap(([s, k]) => (s === 'v' ? k.match(/e:([^+|*]+)/)?.[1] ?? [] : [])))].filter((x) => x !== 'Cinétique');
  return e.length === 1 ? e[0] : null;
}
export const armureMarche = (a: ExoticArmor, d: Doctrine) => !!besoinDans(a.slug, d, DOCTRINES);

/* ------------------------------------------------------------------ Sets */

export interface SetNote { set: ArmorSet; deux: Couple; quatre: Couple; score: number }
export interface SetsPour { liste: SetNote[]; /** Le set complet ou les deux moitiés à porter. */ combo: { mix: boolean; un: SetNote; deux?: SetNote } | null }
const palier = (set: string, n: 2 | 4) => (LIENS_SETS[set] ?? []).filter((x) => x[0] === n).map(([, ...reste]) => reste as unknown as Lien);

/** Les sets qui servent un build déjà composé, bonus par bonus. */
export function setsPour(contexte: Piece[], poids: (s: ArmorSet) => number = () => 1): SetsPour {
  const notes = SETS.filter((s) => poids(s) > 0).map((set) => {
    const deux = noter(palier(set.slug, 2), contexte);
    const quatre = noter(palier(set.slug, 4), contexte);
    return { set, deux, quatre, score: (deux.score + quatre.score + (deux.score + quatre.score > 0 && set.meta_s_plus ? 0.5 : 0)) * poids(set) };
  });
  const complet = [...notes].sort((a, b) => b.score - a.score)[0];
  if (!complet?.score) return { liste: [], combo: null };
  const moities = [...notes].sort((a, b) => b.deux.score - a.deux.score).slice(0, 2);
  const mix = moities[1].deux.score > 0 && moities[0].deux.score + moities[1].deux.score > complet.score;
  const liste = [...notes].filter((x) => x.score >= 2).sort((a, b) => b.score - a.score || a.set.nom.localeCompare(b.set.nom, 'fr')).slice(0, 8);
  return { liste, combo: mix ? { mix, un: moities[0], deux: moities[1] } : { mix: false, un: complet } };
}
