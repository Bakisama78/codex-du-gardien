import { artifactAdviceFor, loadoutFor, type ArtifactAdvice } from './artifact';
import { championPlan, type ChampionPlan, type FarmKey } from './championPlan';
import type { ClassKey } from './data';
import { planDoctrine, wordsIn, type DoctrinePlan } from './doctrines';
import type { ExoticWeapon } from './exotics';
import { ammoOf, modPlan, type ModPlan, type ModWeapon } from './mods';

/**
 * Doctrine, armes anti-champion et artefact choisis ensemble, pour qu'ils aillent dans le même sens :
 * 1. une première doctrine d'après l'exotique (pouvoirs cités, thèmes du perk), ou celle choisie par le joueur ;
 * 2. deux armes légendaires qui, avec l'exotique, étourdissent les trois types de Champion ;
 * 3. l'artefact et ses attributs d'après l'élément, la doctrine, les effets qu'elle utilise
 *    (Volatile, Amplifié, gel, grenades…) et les types d'arme du build ;
 * 4. la doctrine finale, qui départage ses aspects et fragments en faveur des effets que l'artefact renforce.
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
}): { plan: DoctrinePlan | null; advice: ArtifactAdvice[]; champions: ChampionPlan; recommended: string | null; mods: ModPlan } {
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
  // 5. Mods d'armure et d'arme pour ces armes et cette doctrine.
  const finalWords = plan ? [...new Set([...words, ...plan.words.map((w) => w.replace(/^« (.*) »$/, '$1'))])] : words;
  const mods = modPlan({
    doctrine: plan?.doctrine.element ?? docEl,
    words: finalWords,
    focus: [...wordsIn(o.text).map((w) => w.label), ...(plan?.words ?? [])],
    weapons: champions.slots.flatMap((s): ModWeapon[] => s.exotic
      ? [{ nom: s.exotic.nom, type: s.exotic.type, element: s.exotic.element, munition: s.exotic.munition, exotique: true }]
      : s.legendary ? [{ nom: s.legendary.nom, type: s.legendary.type, element: s.legendary.element, munition: ammoOf(s.legendary.type, s.emplacement), exotique: false, champion: s.legendary.champions.length > 0 }] : []),
  });
  return { plan, advice, champions, recommended: auto?.doctrine.element ?? null, mods };
}
