import type { Loadout } from './activity';
import { artefactRetenu, artifactAdviceFor, loadoutFor, type ArtifactAdvice } from './artifact';
import { championPlan, type ChampionPlan, type FarmKey } from './championPlan';
import { CHAMPIONS, type ChampionKey } from './champions';
import type { ClassKey } from './base';
import { LIENS_ARTEFACTS } from '../data/liens/artefacts';
import type { Lien } from '../data/liens/types';
import { DOCTRINES, type Doctrine, type DoctrineItem, type DoctrinePlan } from './doctrines';
import type { ExoticArmor, ExoticWeapon } from './exotics';
import { liensActifs, liensArme, liensArmure, type Piece } from './liens';
import { ammoOf, modPlan, type ModPlan, type ModWeapon } from './mods';
import { classerDoctrines, composerDoctrine, pieceDe, pouvoirsDe, type Montage } from './montage';
import { armureMarche, setsPour, type SetsPour } from './recos';
import { BUILD_REFS, HABITUDES, priorityOf, statPlan, type Focus, type Priority, type StatKey, type StatPlan } from './stats';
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
  plan: DoctrinePlan | null; advice: ArtifactAdvice[]; /** Celui que le build équipe. */ artefact: ArtifactAdvice | null; champions: ChampionPlan; recommended: string | null; mods: ModPlan; stats: StatPlan;
  sets: SetsPour;
  /** Ce que donnent et utilisent les pièces du build, pour noter une pièce de plus. */
  contexte: Piece[];
}

/** Ce que vise le build, quand les exotiques ne suffisent pas à le dire. Sans nom : ces pièces n'apparaissent pas dans les raisons. */
const BUTS: Record<Focus, Lien[]> = {
  arme: [['v', 'munition|radiance|orbe', '', 1]],
  melee: [['v', 'coup|melee', '', 2]],
  grenade: [['v', 'grenade|grenades', '', 2]],
  super: [['v', 'super|orbe', '', 2]],
  classe: [['v', 'classe', '', 2]],
};
const STAT_DE: [StatKey, RegExp][] = [['grenade', /\bgrenades?\b/], ['melee', /\b(melee|coup)\b/], ['super', /\b(super|orbe)\b/], ['classe', /\bclasse\b/]];

/** Les stats que les pièces du build utilisent le plus, dans l'ordre. */
function statsUtiles(contexte: Piece[]): StatKey[] {
  const pts = STAT_DE.map(([k, re]) => ({ k, n: contexte.reduce((n, p) => n + p.liens.reduce((m, l) => m + (re.test(l[1]) ? (l[3] ?? 2) * (p.part ?? 1) : 0), 0), 0) }));
  return pts.filter((x) => x.n >= 4).sort((a, b) => b.n - a.n).map((x) => x.k);
}

/** L'ordre de stats suit l'armure exotique quand des créateurs la jouent, sinon l'arme. */
export function prioriteDe(armure: ExoticArmor | null, arme: ExoticWeapon | null): Priority | null {
  const a = armure ? priorityOf('armure', armure.slug) : null;
  const w = arme ? priorityOf('arme', arme.slug) : null;
  return a?.n ? a : w?.n ? w : a ?? w;
}

/**
 * Compose un build autour de ses exotiques, dans l'ordre où un joueur le ferait :
 * 1. la doctrine où l'armure marche et qui nourrit le mieux les deux exotiques ;
 * 2. deux armes légendaires qui, avec l'exotique, étourdissent les trois types de Champion ;
 * 3. l'artefact et ses attributs, d'après tout ce qui est déjà posé ;
 * 4. les fragments définitifs, qui tiennent compte des armes et de l'artefact ;
 * 5. les stats, les sets et les mods qui servent cet ensemble.
 */
export function buildSynergy(o: {
  classe: ClassKey;
  armure: ExoticArmor | null;
  arme: ExoticWeapon | null;
  /** Objet de classe : les liens de ses deux esprits. */
  esprits?: readonly Lien[];
  /** Doctrine choisie par le joueur : prise telle quelle. */
  force?: string | null;
  /** Artefact choisi par le joueur : ses attributs comptent dans les fragments et les mods. */
  artefact?: string | null;
  /** Ce que le joueur demande en plus (style du guide). */
  envie?: Lien[];
  types?: string[];
  farm?: FarmKey;
  priority?: Priority | null;
}): Synergy {
  const { armure, arme } = o;
  const priority = o.priority ?? prioriteDe(armure, arme);
  const focus = priority?.f ?? 'arme';
  const base: Piece[] = [
    ...(armure ? [{ nom: armure.nom, liens: o.esprits ?? liensActifs(liensArmure(armure.slug), arme ? [arme] : []) }] : []),
    ...(arme ? [{ nom: arme.nom, liens: liensArme(arme.slug), arme, part: armure ? 0.7 : 1 }] : []),
    { nom: '', liens: o.envie ?? BUTS[focus], part: 0.6 },
  ];

  // 1. Doctrine.
  const joues: Record<string, number> = {};
  for (const b of BUILD_REFS) if (b.classe === o.classe && armure && b.exos.includes(`armure:${armure.slug}`)) joues[b.element] = (joues[b.element] ?? 0) + 1;
  const rang = classerDoctrines<DoctrineItem>({ classe: o.classe, toutes: DOCTRINES, armure: armure?.slug ?? null, contexte: base, habitudes: HABITUDES, element: arme?.element, joues });
  const conseil = rang[0] ?? null;
  const voulue = o.force ? DOCTRINES.find((d) => d.classe === o.classe && d.element === o.force) ?? null : null;
  const doctrine = (voulue ?? conseil?.doctrine ?? null) as Doctrine | null;
  if (!doctrine) return { plan: null, advice: [], artefact: null, champions: championPlan({ exotic: arme, element: null, types: o.types, farm: o.farm }), recommended: null, mods: modPlan({ doctrine: null, effets: new Set(), focus, goals: ['armes'], weapons: [] }), stats: statPlan({ classe: o.classe, focus, order: priority?.s ?? ['armes'] }), sets: { liste: [], combo: null }, contexte: base };
  const marche = !armure || armureMarche(armure, doctrine);
  const premier = composerDoctrine({ doctrine, toutes: DOCTRINES, armure: armure?.slug ?? null, contexte: base, habitudes: HABITUDES[doctrine.slug] });

  // 2. Armes contre les Champions.
  const champions = championPlan({ exotic: arme, element: doctrine.element, types: o.types, farm: o.farm });
  const legendaires: Piece[] = champions.slots.flatMap((s) => (s.legendary ? [{ nom: s.legendary.nom, liens: [], arme: { slug: '', type: s.legendary.type, element: s.legendary.element, munition: ammoOf(s.legendary.type, s.emplacement) }, part: 0.4 }] : []));

  // 3. Artefact.
  const pouvoirs = (m: Montage<DoctrineItem>, part: number) => pouvoirsDe(m).map((c) => pieceDe(c.item, part));
  const types = [...new Set([...(arme ? [arme.type] : []), ...(o.types ?? []), ...legendaires.map((l) => l.arme!.type)])];
  const advice = artifactAdviceFor([...base, ...legendaires, ...pouvoirs(premier, 0.6)], types);
  const artefact = artefactRetenu(advice, o.artefact);
  const attributs: Piece[] = artefact ? loadoutFor(artefact).flat().map((s) => ({ nom: s.mod.nom, liens: LIENS_ARTEFACTS[s.mod.nomEn] ?? [], part: 0.25 })) : [];

  // 4. Fragments définitifs.
  const final = composerDoctrine({ doctrine, toutes: DOCTRINES, armure: armure?.slug ?? null, contexte: [...base, ...legendaires, ...attributs], habitudes: HABITUDES[doctrine.slug] });
  const plan: DoctrinePlan = {
    ...final, doctrine,
    why: voulue ? 'la doctrine que tu as choisie' : raisonDoctrine(doctrine.element, conseil!, rang.length, armure, arme),
    ...(marche ? {} : { alerte: `${armure!.nom} ne sert à rien avec cette doctrine : ${rang.length ? `joue-la en ${rang.slice(0, 2).map((r) => r.doctrine.element).join(' ou en ')}` : 'choisis une autre armure'}.` }),
  };

  // 5. Stats, sets et mods.
  const contexte: Piece[] = [...base, ...legendaires, ...pouvoirs(final, 0.5)];
  const stats = statPlan({ classe: o.classe, focus, order: priority?.s ?? ['armes'], utiles: statsUtiles(contexte), createurs: priority?.n ?? 0 });
  const mods = modPlan({
    doctrine: doctrine.element, superElement: superElementOf(plan), focus,
    effets: new Set([...contexte, ...attributs].flatMap((p) => p.liens.flatMap((l) => l[1].split('|')))),
    goals: stats.buts.map((b) => b.stat), weapons: buildWeapons(champions),
  });
  return { plan, advice, artefact, champions, recommended: conseil?.doctrine.element ?? null, mods, stats, sets: setsPour(contexte), contexte };
}

function raisonDoctrine(element: string, c: { prefere: boolean; joues: number }, possibles: number, armure: ExoticArmor | null, arme: ExoticWeapon | null): string {
  if (armure && possibles === 1) return `la seule où ${armure.nom} fonctionne`;
  if (armure && c.prefere) return `l'élément de ${armure.nom}`;
  if (armure && c.joues) return `c'est là que les créateurs jouent ${armure.nom}`;
  if (arme?.element === element) return `le même élément que ${arme.nom}`;
  if (armure || arme) return `celle dont les pouvoirs servent le mieux ${[armure?.nom, arme?.nom].filter(Boolean).join(' et ')}`;
  return 'la plus souple pour ce style';
}
