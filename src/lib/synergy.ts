import { artifactAdviceFor, loadoutFor, type ArtifactAdvice } from './artifact';
import type { ClassKey } from './data';
import { planDoctrine, wordsIn, type DoctrinePlan } from './doctrines';

/**
 * Doctrine et artefact choisis ensemble, pour qu'ils aillent dans le même sens :
 * 1. une première doctrine d'après l'exotique (pouvoirs cités, thèmes du perk) ;
 * 2. l'artefact et ses attributs d'après l'élément de l'arme, la doctrine et les effets qu'elle utilise
 *    (Volatile, Amplifié, gel, grenades…) ;
 * 3. la doctrine finale, qui départage ses aspects et fragments en faveur des effets que l'artefact renforce.
 */
export function buildSynergy(o: {
  classe: ClassKey;
  /** Élément voulu pour la doctrine (null : Prismatique, sauf pouvoir cité ailleurs). */
  element: string | null;
  /** Textes de l'exotique (perks). */
  text: string;
  why?: string;
  /** Arme principale du build : élément et type, pour l'artefact. */
  weapon: { element: string | null; type: string };
}): { plan: DoctrinePlan | null; advice: ArtifactAdvice[] } {
  const first = planDoctrine(o.classe, o.element, o.text, o.why);
  const docEl = first?.doctrine.element ?? null;
  const chosen = first ? [first.super, first.grenade, first.melee, first.classe, ...first.aspects, ...first.fragments].filter(Boolean).map((p) => p!.item.description).join(' ') : '';
  const words = [...new Set([...wordsIn(o.text), ...wordsIn(chosen)].map((w) => w.label))];
  const weaponEl = o.weapon.element && o.weapon.element !== 'Cinétique' ? o.weapon.element : docEl === 'Prismatique' ? null : docEl;
  const advice = artifactAdviceFor({ element: weaponEl, type: o.weapon.type, doctrine: docEl, words });
  const top = advice[0];
  const artText = top && top.score ? loadoutFor(top).flat().map((s) => s.mod.description).join(' ') : '';
  const plan = first ? planDoctrine(o.classe, docEl, o.text, first.why, artText) : null;
  return { plan, advice };
}
