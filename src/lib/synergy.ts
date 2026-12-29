import type { Loadout } from './activity';
import { artifactAdviceFor, loadoutFor, type ArtifactAdvice } from './artifact';
import { championPlan, type ChampionPlan, type FarmKey } from './championPlan';
import { CHAMPIONS, type ChampionKey } from './champions';
import type { ClassKey } from './base';
import { DOCTRINES, planDoctrine, wordsIn, type Doctrine, type DoctrinePlan } from './doctrines';
import type { ExoticWeapon } from './exotics';
import { ammoOf, modPlan, type ModPlan, type ModWeapon } from './mods';
import { statPlan, type Priority, type StatPlan } from './stats';
import { equippedStuns } from './tools';

/** Élément d'un pouvoir : celui de la doctrine, ou, en Prismatique, celui de la doctrine d'où il vient (null : propre à Prismatique). */
export const powerElement = (doctrine: Doctrine | null, kind: 'supers' | 'melees' | 'grenades', nomEn: string | undefined): string | null => {
  if (!doctrine || !nomEn) return null;
  if (doctrine.element !== 'Prismatique') return doctrine.element;
  return DOCTRINES.find((d) => d.element !== 'Prismatique' && d.classe === doctrine.classe && d[kind].some((s) => s.nomEn === nomEn))?.element ?? null;
};
export const superElementOf = (plan: DoctrinePlan | null) => powerElement(plan?.doctrine ?? null, 'supers', plan?.super.item.nomEn);
/** Tous les pouvoirs équipés d'une doctrine conseillée (noms anglais). */
export const equippedOf = (plan: DoctrinePlan | null): string[] =>
  plan ? [plan.super, plan.grenade, plan.melee, plan.classe, ...plan.aspects, ...plan.fragments].flatMap((p) => (p ? [p.item.nomEn] : [])) : [];

/** Armes du build telles que les mods et la préparation d'activité les lisent. */
export const buildWeapons = (champions: ChampionPlan): ModWeapon[] => champions.slots.flatMap((s): ModWeapon[] => s.exotic
  ? [{ nom: s.exotic.nom, type: s.exotic.type, element: s.exotic.element, munition: s.exotic.munition, exotique: true }]
  : s.legendary ? [{ nom: s.legendary.nom, type: s.legendary.type, element: s.legendary.element, munition: ammoOf(s.legendary.type, s.emplacement), exotique: false, champion: s.legendary.champions.length > 0 }] : []);

/** Le build tel que la préparation d'activité le lit. */
export function loadoutOf(s: Synergy): Loadout {
  const d = s.plan?.doctrine ?? null;
  const equipes = equippedOf(s.plan);
  return {
    focus: s.stats.focus,
    doctrine: d,
    elements: { super: superElementOf(s.plan), melee: powerElement(d, 'melees', s.plan?.melee?.item.nomEn), grenade: powerElement(d, 'grenades', s.plan?.grenade?.item.nomEn) },
    armes: buildWeapons(s.champions),
    champions: Object.fromEntries(CHAMPIONS.map((c) => [c.key, [...s.champions.cover[c.key], ...equippedStuns(d, c.key, equipes)]])) as Record<ChampionKey, string[]>,
    buts: s.stats.buts.map((b) => b.stat),
    equipes,
  };
}

export interface Synergy {
  plan: DoctrinePlan | null; advice: ArtifactAdvice[]; champions: ChampionPlan; recommended: string | null; mods: ModPlan; stats: StatPlan;
  /** Effets de jeu utilisés par l'exotique et la doctrine (« Radiance », « Volatil », « grenades »…). */
  words: string[];
}

/**
 * Doctrine, armes anti-champion et artefact choisis ensemble, pour qu'ils aillent dans le même sens :
 * 1. une première doctrine d'après l'exotique (pouvoirs cités, thèmes du perk), ou celle choisie par le joueur ;
 * 2. deux armes légendaires qui, avec l'exotique, étourdissent les trois types de Champion ;
 * 3. l'artefact et ses attributs d'après l'élément, la doctrine, les effets qu'elle utilise
 *    (Volatil, Amplificateur, gel, grenades…) et les types d'arme du build ;
 * 4. la doctrine finale, qui départage ses aspects et fragments en faveur des effets que l'artefact renforce ;
 * 5. les stats à pousser (celles des créateurs qui jouent cet exotique, sinon celles que l'exotique et la doctrine utilisent) ;
 * 6. les mods d'armure et d'arme pour ces armes, cette doctrine et ces stats.
 */
export function buildSynergy(o: {
  classe: ClassKey;
  /** Élément voulu pour la doctrine (null : Prismatique, sauf pouvoir cité ailleurs). */
  element: string | null;
  /** Doctrine choisie par le joueur : prise telle quelle. */
  force?: string | null;
  /** Textes de l'exotique (perks). */
  text: string;
  why?: string;
  /** Arme principale du build : élément et type, pour l'artefact. */
  weapon: { element: string | null; type: string };
  /** Arme exotique du build (pour compléter les Champions), et types d'arme voulus. */
  exotic?: ExoticWeapon | null;
  types?: string[];
  /** Provenance voulue des armes légendaires. */
  farm?: FarmKey;
  /** Stats que cet exotique appelle (src/data/priorites.json). */
  priority?: Priority | null;
}): Synergy {
  const auto = planDoctrine(o.classe, o.element, o.text, o.why);
  const first = o.force ? planDoctrine(o.classe, o.force, o.text, 'la doctrine que tu as choisie', '', true) : auto;
  const docEl = first?.doctrine.element ?? null;
  const champions = championPlan({ exotic: o.exotic ?? null, element: docEl, types: o.types, farm: o.farm });
  const legTypes = champions.slots.flatMap((s) => (s.legendary ? [s.legendary.type] : []));
  const chosen = first ? [first.super, first.grenade, first.melee, first.classe, ...first.aspects, ...first.fragments].filter(Boolean).map((p) => p!.item.description).join(' ') : '';
  const words = [...new Set([...wordsIn(o.text), ...wordsIn(chosen)].map((w) => w.label))];
  const weaponEl = o.weapon.element && o.weapon.element !== 'Cinétique' ? o.weapon.element : docEl === 'Prismatique' ? null : docEl;
  const advice = artifactAdviceFor({ element: weaponEl, type: o.weapon.type, doctrine: docEl, words, types: [...(o.types ?? []), ...legTypes] });
  const top = advice[0];
  const artText = top && top.score ? loadoutFor(top).flat().map((s) => s.mod.description).join(' ') : '';
  const plan = first ? planDoctrine(o.classe, docEl, o.text, first.why, artText, true) : null;
  // 5. Stats : l'ordre de l'exotique, complété par ce que la doctrine utilise.
  const picks = plan ? [plan.super, plan.grenade, plan.melee, plan.classe, ...plan.aspects, ...plan.fragments].filter((p) => !!p) : [];
  const finalWords = [...new Set([...wordsIn(o.text), ...wordsIn(picks.map((p) => p.item.description).join(' '))].map((w) => w.label))];
  const focus = o.priority?.f ?? 'arme';
  const stats = statPlan({ classe: o.classe, focus, order: o.priority?.s ?? ['armes'], words: finalWords, createurs: o.priority?.n ?? 0 });
  // 6. Mods d'armure et d'arme pour ces armes, cette doctrine et ces stats.
  const mods = modPlan({
    doctrine: plan?.doctrine.element ?? docEl,
    superElement: superElementOf(plan),
    words: finalWords,
    focus,
    goals: stats.buts.map((b) => b.stat),
    weapons: buildWeapons(champions),
  });
  return { plan, advice, champions, recommended: auto?.doctrine.element ?? null, mods, stats, words: finalWords };
}
