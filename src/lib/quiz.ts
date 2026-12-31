import type { Lien } from '../data/liens/types';
import type { ArmorSet, ClassKey, FamilyKey } from './data';
import { availabilityOf } from './availability';
import { DOCTRINES as TOUTES } from './doctrines';
import { ARMORS, WEAPONS, type ExoticArmor, type ExoticWeapon } from './exotics';
import { legendaryWeapons, type Legendary } from './legendaries';
import { liensArme, liensArmure, noter, type CoupleEsprit, type Piece } from './liens';
import type { LootCategory } from './loot';
import { affinite, armureMarche, elementArmure, setsPour, type SetNote } from './recos';
import { BUILD_REFS, type Priority } from './stats';

/* Questionnaire « Guide pour les nuls » : réponses -> build complet (exotiques, légendaires, sets, artefact). */

export const DOCTRINES = ['Solaire', 'Cryo-électrique', 'Abyssal', 'Stase', 'Filobscur', 'Prismatique'] as const;
export type Doctrine = (typeof DOCTRINES)[number];

export const ACTIVITIES = [
  { key: 'decouverte', label: "Je découvre le jeu", hint: 'Campagnes, destinations, premières activités', families: ['planete', 'portail'] as FamilyKey[], loot: ['monde', 'vendeur', 'conquete'] as LootCategory[] },
  { key: 'pve', label: 'PvE difficile', hint: 'Conquêtes, Grand-maître, contenu exigeant', families: ['planete', 'portail', 'donjon'] as FamilyKey[], loot: ['conquete', 'donjon', 'monde', 'vendeur'] as LootCategory[] },
  { key: 'raid', label: 'Raids et donjons', hint: 'Activités en équipe et leur butin', families: ['raid', 'donjon'] as FamilyKey[], loot: ['raid', 'donjon'] as LootCategory[] },
  { key: 'pvp', label: 'JcJ (PvP)', hint: 'Creuset, Bannière de Fer, Jugement d’Osiris', families: ['pvp'] as FamilyKey[], loot: ['vendeur'] as LootCategory[] },
] as const;
export type ActivityKey = (typeof ACTIVITIES)[number]['key'];

export const STYLES = [
  { key: 'survie', label: 'Survivre', hint: 'Soins, boucliers, résistance', liens: [['v', 'sante|resist|surbouclier|devoration|restauration|soin|givre|maille|invisible', '', 3]] as Lien[] },
  { key: 'boss', label: 'Gros dégâts sur les boss', hint: 'DPS, munitions lourdes', liens: [['v', 'munition|affaibli|radiance', '', 2]] as Lien[] },
  { key: 'grenade', label: 'Grenades', hint: 'Recharge et puissance des grenades', liens: [['v', 'grenade|grenades', '', 3], ['d', 'grenade|grenades', '', 2]] as Lien[] },
  { key: 'melee', label: 'Mêlée', hint: 'Coups de poing, corps à corps', liens: [['v', 'coup|melee', '', 3], ['d', 'coup|melee', '', 2]] as Lien[] },
  { key: 'super', label: 'Super', hint: 'Avoir sa Super plus souvent', liens: [['v', 'super|orbe', '', 3], ['d', 'super|orbe', '', 2]] as Lien[] },
  { key: 'armes', label: 'Jouer aux armes', hint: 'Rechargement, précision, munitions', liens: [['v', 'munition|recharge|plein|radiance', '', 3], ['d', 'grace|precision', '', 2]] as Lien[] },
  { key: 'equipe', label: "Aider l'équipe", hint: 'Orbes, bonus aux alliés', liens: [['v', 'orbe|affaibli|suppression|surbouclier|radiance', '', 2]] as Lien[] },
] as const;
export type StyleKey = (typeof STYLES)[number]['key'];

/** Stats que chaque style demande : la première porte le build, les suivantes se complètent selon la classe et la doctrine. */
const STYLE_STATS: Record<StyleKey, Pick2> = {
  // Survivre : la compétence de classe donne un surbouclier au-dessus de 100, et 100 en Santé rend 70 PV par orbe.
  survie: { f: 'classe', s: ['classe', 'armes', 'sante'] },
  boss: { f: 'arme', s: ['armes', 'super'] },
  grenade: { f: 'grenade', s: ['grenade'] },
  melee: { f: 'melee', s: ['melee'] },
  super: { f: 'super', s: ['super'] },
  armes: { f: 'arme', s: ['armes'] },
  equipe: { f: 'classe', s: ['classe', 'armes', 'super'] },
};
type Pick2 = Omit<Priority, 'n'>;
/** Le style choisi décide ; si l'armure exotique se joue déjà dans ce style, son ordre de stats passe devant. */
export const quizPriority = (style: StyleKey, armor: Priority | null): Priority => {
  const p = STYLE_STATS[style];
  return armor && armor.f === p.f && style !== 'survie' && style !== 'equipe' ? armor : { ...p, n: 0 };
};

export interface QuizAnswers {
  classe: ClassKey;
  doctrine: Doctrine;
  activite: ActivityKey;
  style: StyleKey;
  /** Type d'arme préféré, ou null (peu importe). */
  arme: string | null;
  /** Slugs des exotiques que le joueur possède. */
  possedes: string[];
  /** Parmi les exotiques cochés, ceux que le joueur a choisis pour ce build. */
  choix?: { arme?: string; armure?: string };
}

export interface Pick<T> { item: T; score: number; reasons: string[]; possede: boolean }
export interface QuizResult {
  armure: Pick<ExoticArmor> | null;
  armureAObtenir: Pick<ExoticArmor> | null;
  armeExo: Pick<ExoticWeapon> | null;
  armeExoAObtenir: Pick<ExoticWeapon> | null;
  /** Autres exotiques qui vont avec les réponses (3 de chaque), hors ceux déjà proposés. */
  autresArmures: Pick<ExoticArmor>[];
  autresArmes: Pick<ExoticWeapon>[];
  /** Tout ce que le joueur a coché pour cette classe, le plus utile d'abord. */
  armuresCochees: Pick<ExoticArmor>[];
  armesCochees: Pick<ExoticWeapon>[];
  /** L'armure cochée réclame une autre doctrine que celle choisie. */
  armureHorsDoctrine: boolean;
  /** Objet de classe : les esprits à chercher avec cette arme. */
  esprits?: CoupleEsprit[];
  legendaires: Legendary[];
  /** Type des armes légendaires proposées, ou null (types variés pour compléter l'exotique). */
  legendairesType: string | null;
  element: string | null;
}

/** Ce que le joueur demande, comme une pièce de build : son style, son type d'arme et sa doctrine. */
export const envieDe = (ans: QuizAnswers): Lien[] => STYLES.find((s) => s.key === ans.style)!.liens;
const demande = (ans: QuizAnswers): Piece => ({
  nom: '', liens: envieDe(ans),
  arme: { slug: '', type: ans.arme ?? '', element: ans.doctrine === 'Prismatique' ? null : ans.doctrine, munition: ans.style === 'boss' ? 'Lourde' : null },
});
/** Un exotique que des créateurs jouent passe devant un autre aussi utile. */
const jouee = (kind: 'arme' | 'armure', slug: string) => Math.min(6, BUILD_REFS.filter((b) => b.exos.includes(`${kind}:${slug}`)).length) * 0.6;

const marche = (a: ExoticArmor, ans: QuizAnswers) => {
  const doctrine = TOUTES.find((d) => d.classe === ans.classe && d.element === ans.doctrine);
  return !doctrine || armureMarche(a, doctrine);
};
function scoreArmor(a: ExoticArmor, ans: QuizAnswers): Pick<ExoticArmor> {
  const possede = ans.possedes.includes(a.slug);
  // Une armure qui réclame une autre doctrine ne sert à rien ici.
  if (!marche(a, ans)) return { item: a, score: 0, reasons: [], possede };
  const el = elementArmure(a);
  const { score, raisons } = noter(liensArmure(a.slug), [demande(ans)]);
  const accord = el === ans.doctrine ? 6 : el && ans.doctrine !== 'Prismatique' ? -5 : 0;
  const reasons = [...raisons.slice(0, 2).map((r) => r.b[0]), ...(el === ans.doctrine ? [`faite pour la doctrine ${ans.doctrine}`] : [])];
  return { item: a, score: score ? score + accord + jouee('armure', a.slug) : 0, reasons, possede };
}

/** L'armure jugée avec l'arme que le joueur veut jouer : leur entente pèse plus que le style. */
function avecArme(p: Pick<ExoticArmor>, arme: ExoticWeapon | null, ans: QuizAnswers): Pick<ExoticArmor> {
  const duo = arme && marche(p.item, ans) ? affinite(arme, p.item) : null;
  if (!duo) return p;
  const r = duo.raisons[0];
  const raison = r ? `avec ${arme!.nom}, ${r.b[0] ?? r.a[0]}` : duo.builds.length ? `jouée avec ${arme!.nom} par des créateurs` : null;
  return { ...p, score: p.score + Math.min(duo.score, 16) * 1.5, reasons: [...(raison ? [raison] : []), ...p.reasons.filter((x) => !raison?.endsWith(x))].slice(0, 3) };
}

function scoreWeapon(w: ExoticWeapon, ans: QuizAnswers, armor: ExoticArmor | null): Pick<ExoticWeapon> {
  const reasons: string[] = [];
  let score = 0;
  if (ans.arme && w.type === ans.arme) { score += 12; reasons.push("ton type d'arme"); }
  if (ans.doctrine !== 'Prismatique' && w.element === ans.doctrine) { score += 5; reasons.push(`élément ${w.element}`); }
  const duo = armor ? affinite(w, armor) : null;
  if (duo) {
    score += Math.min(duo.score, 16) * 0.7;
    const r = duo.raisons[0];
    if (r) reasons.push(`avec ${armor!.nom}, ${r.a[0] ?? r.b[0]}`);
    else if (duo.builds.length) reasons.push(`jouée avec ${armor!.nom} par des créateurs`);
  }
  const style = noter(liensArme(w.slug), [{ nom: '', liens: envieDe(ans) }]);
  score += style.score * 0.5;
  const seule = style.raisons[0]?.b[0];
  if (seule && !reasons.some((x) => x.endsWith(seule))) reasons.push(seule);
  if (ans.style === 'boss' && w.munition === 'Lourde') score += 6;
  if (ans.activite === 'pvp' && w.munition === 'Lourde') score -= 4;
  return { item: w, score: score > 0 ? score + jouee('arme', w.slug) : 0, reasons: reasons.slice(0, 3), possede: ans.possedes.includes(w.slug) };
}

const ranked = <T,>(list: Pick<T>[]) => list.filter((p) => p.score > 0).sort((a, b) => b.score - a.score);
const best = <T,>(list: Pick<T>[]) => ranked(list)[0] ?? null;
const cochees = <T,>(list: Pick<T>[]) => list.filter((p) => p.possede).sort((a, b) => b.score - a.score);
const others = <T extends { slug: string }>(list: Pick<T>[], skip: (Pick<T> | null)[], n = 3) =>
  ranked(list).filter((p) => !skip.some((x) => x?.item.slug === p.item.slug)).slice(0, n);

/**
 * L'armure et l'arme du build. Ce que le joueur a coché est toujours joué, même sans lien avec ses autres réponses :
 * la note ne sert qu'à départager plusieurs exotiques cochés, et à choisir la pièce qu'il n'a pas cochée.
 */
function choisirDuo(armors: Pick<ExoticArmor>[], ans: QuizAnswers): { armure: ExoticArmor | null; arme: ExoticWeapon | null } {
  const garder = <T extends { slug: string }>(l: T[], voulu?: string) => { const x = l.filter((i) => i.slug === voulu); return x.length ? x : l; };
  const armuresA = garder(armors.filter((p) => p.possede).map((p) => ({ slug: p.item.slug, p })), ans.choix?.armure).map((x) => x.p);
  const armesA = garder(WEAPONS.filter((w) => ans.possedes.includes(w.slug)), ans.choix?.arme);
  // Une armure cochée qui marche dans la doctrine passe devant une autre qui n'y marche pas.
  const utiles = armuresA.filter((p) => marche(p.item, ans));
  const armures = armuresA.length ? (utiles.length ? utiles : armuresA) : null;
  if (!armesA.length) {
    const armure = (armures ? [...armures].sort((a, b) => b.score - a.score)[0] : best(armors))?.item ?? null;
    return { armure, arme: best(WEAPONS.map((w) => scoreWeapon(w, ans, armure)))?.item ?? null };
  }
  let top: { armure: ExoticArmor | null; arme: ExoticWeapon; n: number } | null = null;
  const seules = armesA.map((arme) => ({ arme, n: scoreWeapon(arme, ans, null).score }));
  for (const p of armures ?? armors.filter((x) => marche(x.item, ans))) for (const w of seules) {
    const n = avecArme(p, w.arme, ans).score + w.n;
    if (!top || n > top.n) top = { armure: p.item, arme: w.arme, n };
  }
  return top ?? { armure: null, arme: armesA[0] };
}

export function quizResult(ans: QuizAnswers): QuizResult {
  const notes = ARMORS.filter((a) => a.classe === ans.classe).map((a) => scoreArmor(a, ans));
  const duo = choisirDuo(notes, ans);
  const armeCochee = duo.arme && ans.possedes.includes(duo.arme.slug) ? duo.arme : null;
  const armors = notes.map((p) => avecArme(p, armeCochee, ans));
  const topArmor = best(armors);
  const armure = armors.find((p) => p.item === duo.armure) ?? null;
  const armureAObtenir = topArmor && armure && topArmor.item.slug !== armure.item.slug && !topArmor.possede ? topArmor : null;

  const weapons = WEAPONS.map((w) => scoreWeapon(w, ans, armure?.item ?? null));
  const topWeapon = best(weapons);
  const armeExo = weapons.find((p) => p.item === duo.arme) ?? null;
  const armeExoAObtenir = topWeapon && armeExo && topWeapon.item.slug !== armeExo.item.slug && !topWeapon.possede ? topWeapon : null;

  const activity = ACTIVITIES.find((a) => a.key === ans.activite)!;
  // Élément pour l'artefact et les légendaires : la doctrine, sinon (Prismatique) celui de l'arme exotique.
  const element = ans.doctrine !== 'Prismatique' ? ans.doctrine : armeExo?.item.element ?? null;
  const exoType = armeExo?.item.type;
  // Type préféré s'il n'est pas déjà celui de l'exotique ; sinon d'autres types pour compléter.
  const legendaires = (ans.arme && ans.arme !== exoType
    ? legendaryWeapons({ types: [ans.arme], element, categories: [...activity.loot], limit: 6 })
    : legendaryWeapons({ types: [], element, categories: [...activity.loot], limit: 40 }).filter((l) => l.type !== exoType).slice(0, 6));
  const legendairesType = ans.arme && ans.arme !== exoType ? ans.arme : null;

  const autresArmures = others(armors, [armure, armureAObtenir]);
  const autresArmes = others(weapons, [armeExo, armeExoAObtenir]);

  return { armure, armureAObtenir, armeExo, armeExoAObtenir, autresArmures, autresArmes, armuresCochees: cochees(armors), armesCochees: cochees(weapons), armureHorsDoctrine: !!armure && !marche(armure.item, ans), esprits: armure && armeExo ? affinite(armeExo.item, armure.item)?.esprits : undefined, legendaires, legendairesType, element };
}

/** Les sets qui servent ce build, ceux de l'activité choisie d'abord. */
export function quizSets(ans: QuizAnswers, contexte: Piece[]): SetNote[] {
  const families = ACTIVITIES.find((a) => a.key === ans.activite)!.families as readonly FamilyKey[];
  const poids = (s: ArmorSet) => (availabilityOf(s).status === 'indisponible' ? 0 : families.includes(s.family) ? 1.5 : 1);
  return setsPour(contexte, poids).liste.slice(0, 4);
}
