import { fold, SETS, type ArmorSet, type ClassKey, type FamilyKey } from './data';
import { ARMORS, elementIn, typesIn, WEAPONS, weaponProfile, type ExoticArmor, type ExoticWeapon } from './exotics';
import { searchByIntent } from './search';
import { legendaryWeapons, type Legendary } from './legendaries';
import { artifactAdviceFor, type ArtifactAdvice } from './artifact';
import type { LootCategory } from './loot';
import { availabilityOf } from './availability';
import type { Priority } from './stats';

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
  { key: 'survie', label: 'Survivre', hint: 'Soins, boucliers, résistance', words: 'survie', re: /soin|sante|bouclier|resistan|regener|survie|surbouclier|restauration/ },
  { key: 'boss', label: 'Gros dégâts sur les boss', hint: 'DPS, munitions lourdes', words: 'DPS boss', re: /boss|puissant|champion|lourde|degats? (accrus|supplementaires|bonus)/ },
  { key: 'grenade', label: 'Grenades', hint: 'Recharge et puissance des grenades', words: 'grenades', re: /grenade/ },
  { key: 'melee', label: 'Mêlée', hint: 'Coups de poing, corps à corps', words: 'mêlée', re: /melee/ },
  { key: 'super', label: 'Super', hint: 'Avoir sa Super plus souvent', words: 'super', re: /\bsuper\b/ },
  { key: 'armes', label: 'Jouer aux armes', hint: 'Rechargement, précision, munitions', words: 'armes précision', re: /recharg|precision|munition|chargeur|degats? d.arme|kills? a l.arme/ },
  { key: 'equipe', label: "Aider l'équipe", hint: 'Orbes, bonus aux alliés', words: 'orbes équipe', re: /allie|equipe|orbe/ },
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
  sets: { set: ArmorSet; reasons: string[] }[];
  legendaires: Legendary[];
  /** Type des armes légendaires proposées, ou null (types variés pour compléter l'exotique). */
  legendairesType: string | null;
  artefact: ArtifactAdvice | null;
  element: string | null;
}

const elementOk = (doctrine: Doctrine, el: string | null) => doctrine === 'Prismatique' || el === doctrine;

function scoreArmor(a: ExoticArmor, ans: QuizAnswers): Pick<ExoticArmor> {
  const text = `${a.perk.nom} ${a.perk.description}`;
  const f = fold(text);
  const style = STYLES.find((s) => s.key === ans.style)!;
  const reasons: string[] = [];
  let score = 0;
  const el = elementIn(text);
  if (ans.doctrine === 'Prismatique' ? /prismatique/.test(f) : el === ans.doctrine) { score += 4; reasons.push(`doctrine ${ans.doctrine}`); }
  else if (el && ans.doctrine !== 'Prismatique') score -= 2;
  if (style.re.test(f)) { score += 3; reasons.push(style.label.toLowerCase()); }
  if (ans.arme && typesIn(text).includes(ans.arme)) { score += 3; reasons.push(`renforce le ${ans.arme.toLowerCase()}`); }
  return { item: a, score, reasons, possede: ans.possedes.includes(a.slug) };
}

function scoreWeapon(w: ExoticWeapon, ans: QuizAnswers, armor: ExoticArmor | null): Pick<ExoticWeapon> {
  const style = STYLES.find((s) => s.key === ans.style)!;
  const reasons: string[] = [];
  let score = 0;
  if (ans.arme && w.type === ans.arme) { score += 5; reasons.push(`ton type d'arme (${w.type.toLowerCase()})`); }
  if (w.element && w.element !== 'Cinétique' && elementOk(ans.doctrine, w.element) && ans.doctrine !== 'Prismatique') { score += 3; reasons.push(`élément ${w.element}`); }
  const perks = fold(w.perks.map((p) => `${p.nom} ${p.description}`).join(' '));
  if (style.re.test(perks)) { score += 2; reasons.push(style.label.toLowerCase()); }
  if (armor) {
    const t = `${armor.perk.nom} ${armor.perk.description}`;
    if (typesIn(t).includes(w.type)) { score += 3; reasons.push(`va avec ${armor.nom}`); }
    else if (weaponProfile(w).themes.some((th) => th.theme.target.test(fold(t)))) score += 1;
  }
  if (ans.activite === 'pvp' && w.munition === 'Lourde') score -= 2;
  return { item: w, score, reasons, possede: ans.possedes.includes(w.slug) };
}

const ranked = <T,>(list: Pick<T>[]) => list.filter((p) => p.score > 0).sort((a, b) => b.score - a.score);
const best = <T,>(list: Pick<T>[]) => ranked(list)[0] ?? null;
const others = <T extends { slug: string }>(list: Pick<T>[], skip: (Pick<T> | null)[], n = 3) =>
  ranked(list).filter((p) => !skip.some((x) => x?.item.slug === p.item.slug)).slice(0, n);

export function quizResult(ans: QuizAnswers): QuizResult {
  const armors = ARMORS.filter((a) => a.classe === ans.classe).map((a) => scoreArmor(a, ans));
  const ownedArmor = best(armors.filter((p) => p.possede));
  const topArmor = best(armors);
  const armure = ownedArmor ?? topArmor;
  const armureAObtenir = topArmor && armure && topArmor.item.slug !== armure.item.slug && !topArmor.possede ? topArmor : null;

  const weapons = WEAPONS.map((w) => scoreWeapon(w, ans, armure?.item ?? null));
  const ownedWeapon = best(weapons.filter((p) => p.possede));
  const topWeapon = best(weapons);
  const armeExo = ownedWeapon ?? topWeapon;
  const armeExoAObtenir = topWeapon && armeExo && topWeapon.item.slug !== armeExo.item.slug && !topWeapon.possede ? topWeapon : null;

  const activity = ACTIVITIES.find((a) => a.key === ans.activite)!;
  const style = STYLES.find((s) => s.key === ans.style)!;
  const query = [style.words, ans.doctrine === 'Prismatique' ? '' : ans.doctrine, ans.arme ?? ''].filter(Boolean).join(' ');
  const families = activity.families as readonly FamilyKey[];
  const sets = searchByIntent(query)
    .filter((m) => availabilityOf(m.set).status !== 'indisponible')
    .map((m) => ({ set: m.set, reasons: m.reasons, score: m.score * (families.includes(m.set.family) ? 1.5 : 1) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
  const fallback = sets.length ? sets : SETS.filter((s) => families.includes(s.family) && s.meta_s_plus).slice(0, 4).map((s) => ({ set: s, reasons: ['set méta'], score: 1 }));

  // Élément pour l'artefact et les légendaires : la doctrine, sinon (Prismatique) celui de l'arme exotique.
  const element = ans.doctrine !== 'Prismatique' ? ans.doctrine : armeExo?.item.element ?? null;
  const exoType = armeExo?.item.type;
  // Type préféré s'il n'est pas déjà celui de l'exotique ; sinon d'autres types pour compléter.
  const legendaires = (ans.arme && ans.arme !== exoType
    ? legendaryWeapons({ types: [ans.arme], element, categories: [...activity.loot], limit: 6 })
    : legendaryWeapons({ types: [], element, categories: [...activity.loot], limit: 40 }).filter((l) => l.type !== exoType).slice(0, 6));
  const legendairesType = ans.arme && ans.arme !== exoType ? ans.arme : null;
  const artefact = artifactAdviceFor({ element, type: ans.arme ?? exoType ?? '' })[0] ?? null;

  const autresArmures = others(armors, [armure, armureAObtenir]);
  const autresArmes = others(weapons, [armeExo, armeExoAObtenir]);

  return { armure, armureAObtenir, armeExo, armeExoAObtenir, autresArmures, autresArmes, sets: fallback.map(({ set, reasons }) => ({ set, reasons })), legendaires, legendairesType, artefact, element };
}

/** Élément du texte d'une armure, pour l'afficher. */
export const armorElement = (a: ExoticArmor) => elementIn(`${a.perk.nom} ${a.perk.description}`);
