import modsRaw from '../data/mods.json';
import raw from '../data/priorites.json';
import { asset, type ClassKey } from './base';

/* Statistiques d'armure : ce que chaque point rapporte, et lesquelles pousser selon le build.
 * Chiffres : Destiny Data Compendium (relevé du 28 décembre 2026), valeurs contre les combattants (PvE).
 * Priorités : builds de créateurs relevés (src/data/priorites.json, généré par `npm run builds`). */

export type StatKey = 'armes' | 'sante' | 'classe' | 'grenade' | 'super' | 'melee';
/** Ce qui fait l'essentiel des dégâts d'un build. */
export type Focus = 'arme' | 'melee' | 'grenade' | 'super' | 'classe';
export const FOCUS_LABELS: Record<Focus, string> = { arme: 'Armes', melee: 'Mêlée', grenade: 'Grenades', super: 'Super', classe: 'Compétence de classe' };
export const FOCUS_STAT: Record<Focus, StatKey> = { arme: 'armes', melee: 'melee', grenade: 'grenade', super: 'super', classe: 'classe' };

export interface Priority { f: Focus; s: StatKey[]; /** Nombre de builds de créateurs relevés avec cet exotique. */ n: number }
export interface BuildRef { slug: string; titre: string; classe: ClassKey; element: string; createur: string; buildBattle?: boolean; activites: string[]; niveau: string[]; exos: string[] }
const data = raw as unknown as {
  mesures: { total: number; sante: number; difficiles: number; difficilesSante: number; reglages: number; moinsSante: number };
  habitudes: Record<ClassKey, Record<Focus, StatKey[]>>;
  armes: Record<string, Priority>;
  armures: Record<string, Priority>;
  builds: BuildRef[];
  pouvoirs: Record<string, Record<string, number>>;
};
export const CREATOR_FACTS = data.mesures;
export const priorityOf = (kind: 'arme' | 'armure', slug: string): Priority | null => (kind === 'arme' ? data.armes : data.armures)[slug] ?? null;
/** Combien de builds équipent chaque pouvoir, par doctrine. */
export const HABITUDES = data.pouvoirs;
/** Tous les builds de créateurs, en version courte (titre, classe, activités, exotiques). */
export const BUILD_REFS = data.builds;
/** Builds de créateurs qui portent cet exotique (les plus récents d'abord). */
export const buildsUsing = (kind: 'arme' | 'armure', slug: string): BuildRef[] => data.builds.filter((b) => b.exos.includes(`${kind}:${slug}`));

/* ---------- Ce que rapporte chaque stat ---------- */
const icons = (modsRaw as unknown as { stats: Record<StatKey, { nom: string; icon: string | null }> }).stats;
const COLORS: Record<StatKey, string> = { armes: '#FFB86B', melee: '#FF8A80', grenade: '#B38BFF', super: '#E0B44C', classe: '#7FC4FF', sante: '#5FD3A6' };
export const STAT_KEYS: StatKey[] = ['armes', 'sante', 'classe', 'grenade', 'super', 'melee'];
export const STATS = Object.fromEntries(STAT_KEYS.map((k) => [k, { key: k, nom: icons[k].nom, icon: asset(icons[k].icon), color: COLORS[k] }])) as Record<StatKey, { key: StatKey; nom: string; icon: string | null; color: string }>;

const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });
const n2 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
const pct = (v: number) => `+${nf.format(v)} %`;
/** Énergie de grenade ou de mêlée gagnée en plus qu'à 0 point : le jeu multiplie les gains par 0,4 à 0 et par 0,9 à 100. */
const energie = (points: number) => pct((points * 0.005 * 100) / 0.4);
/** Lecture d'un tableau relevé de 10 en 10, de 100 à 200. */
const table = (t: number[], v: number) => { const x = Math.max(0, Math.min(10, (v - 100) / 10)); const i = Math.min(9, Math.floor(x)); return t[i] + (t[i + 1] - t[i]) * (x - i); };
const SHIELD = [0, 4, 7.3, 10.1, 12.4, 14.2, 15.8, 17, 18.1, 19.1, 20];
const DELAY = [5.3, 4.88, 4.53, 4.25, 4.01, 3.81, 3.65, 3.51, 3.39, 3.29, 3.18];

export interface StatLine { label: string; valeur: string; /** Effet qui n'apparaît qu'au-dessus de 100. */ plus?: boolean }
/** Effets chiffrés d'une stat à une valeur donnée (0 à 200). */
export function statLines(k: StatKey, value: number): StatLine[] {
  const v = Math.max(0, Math.min(200, value));
  const a = Math.min(v, 100);
  const b = Math.max(0, v - 100);
  switch (k) {
    case 'armes': return [
      { label: 'Dégâts contre les ennemis normaux et élites', valeur: pct(a * 0.15) },
      { label: 'Rechargement et maniement plus rapides', valeur: `−${nf.format(a * 0.1)} % de temps` },
      { label: 'Dégâts contre mini-boss, Champions et boss', valeur: b ? `${pct(b * 0.15)} (arme lourde ${pct(b * 0.1)})` : 'à partir de 101', plus: true },
      { label: 'Chance de munitions en plus à chaque brique', valeur: b ? `${nf.format(b)} %` : 'à partir de 101', plus: true },
    ];
    case 'melee': return [
      { label: 'Énergie de mêlée gagnée (frags, orbes, effets)', valeur: energie(a) },
      { label: 'Dégâts de mêlée (simple, chargée et glaive)', valeur: b ? pct(b * 0.3) : 'à partir de 101', plus: true },
    ];
    case 'grenade': return [
      { label: 'Énergie de grenade gagnée (frags, orbes, effets)', valeur: energie(a) },
      { label: 'Dégâts de grenade', valeur: b ? pct(b * 0.65) : 'à partir de 101', plus: true },
    ];
    case 'super': return [
      { label: 'Énergie de Super gagnée (frags, orbes, effets)', valeur: pct(a * 0.9) },
      { label: 'Dégâts de Super', valeur: b ? pct(b * 0.45) : 'à partir de 101', plus: true },
      { label: "Durée de Source de radiance et de Rempart d'aurore", valeur: b ? pct(b * 0.33) : 'à partir de 101', plus: true },
    ];
    case 'classe': return [
      { label: 'Énergie de compétence de classe gagnée', valeur: pct(a * 0.9) },
      { label: 'Surbouclier à chaque compétence de classe', valeur: b ? `${nf.format(b * 0.4)} PV` : 'à partir de 101', plus: true },
      { label: 'Dégâts des compétences de classe', valeur: b ? pct(b * 0.65) : 'à partir de 101', plus: true },
    ];
    case 'sante': return [
      { label: 'Santé rendue par orbe de puissance', valeur: `${nf.format(a * 0.7)} PV` },
      { label: 'Résistance au sursaut en visant', valeur: `${nf.format(a * 0.1)} %` },
      { label: 'Boucliers en plus contre les combattants', valeur: b ? `+${nf.format(table(SHIELD, v))} PV` : 'à partir de 101', plus: true },
      { label: 'Début de la régénération', valeur: `${n2.format(table(DELAY, v))} s`, plus: true },
    ];
  }
}

/** Une phrase : pourquoi viser cette valeur. */
export function statReason(k: StatKey, value: number): string {
  const b = Math.max(0, value - 100);
  switch (k) {
    case 'armes': return b
      ? `+15 % contre les ennemis normaux et élites, ${pct(b * 0.15)} contre mini-boss, Champions et boss (${pct(b * 0.1)} avec une arme lourde), et ${b} % de chance de munitions en plus par brique.`
      : 'rechargement, maniement et +15 % de dégâts contre les ennemis normaux et élites.';
    case 'melee': return b
      ? `${pct(b * 0.3)} de dégâts de mêlée, multipliés avec tous les autres bonus, et les gains d'énergie au plus haut.`
      : "125 % d'énergie de mêlée en plus à chaque frag, orbe ou effet qui en donne.";
    case 'grenade': return b
      ? `${pct(b * 0.65)} de dégâts de grenade et les gains d'énergie au plus haut.`
      : "125 % d'énergie de grenade en plus à chaque frag, orbe ou effet qui en donne.";
    case 'super': return b
      ? `${pct(b * 0.45)} de dégâts de Super et 90 % d'énergie en plus à chaque frag et chaque orbe.`
      : "90 % d'énergie de Super en plus à chaque frag et chaque orbe.";
    case 'classe': return b
      ? `compétence de classe au plus vite, avec ${nf.format(b * 0.4)} PV de surbouclier à chaque utilisation.`
      : "90 % d'énergie de classe en plus : la compétence de classe revient bien plus souvent.";
    case 'sante': return b
      ? '70 PV par orbe, des boucliers plus solides et une régénération qui démarre plus tôt.'
      : '70 PV rendus par orbe de puissance ramassé.';
  }
}

/* ---------- Archétypes d'armure ---------- */
export interface Archetype { nom: string; principale: StatKey; secondaire: StatKey }
/** Les douze archétypes : la stat principale et la secondaire sont fixes, la troisième est tirée au sort. */
export const ARCHETYPES: Archetype[] = [
  { nom: 'Mitrailleur', principale: 'armes', secondaire: 'grenade' },
  { nom: 'Maître', principale: 'armes', secondaire: 'super' },
  { nom: 'Escarmoucheur', principale: 'melee', secondaire: 'armes' },
  { nom: 'Pugnace', principale: 'melee', secondaire: 'sante' },
  { nom: 'Démolisseur', principale: 'grenade', secondaire: 'classe' },
  { nom: 'Grenadier', principale: 'grenade', secondaire: 'super' },
  { nom: 'Parangon', principale: 'super', secondaire: 'melee' },
  { nom: 'Colosse', principale: 'super', secondaire: 'sante' },
  { nom: 'Spécialiste', principale: 'classe', secondaire: 'armes' },
  { nom: 'Pilleur', principale: 'classe', secondaire: 'melee' },
  { nom: 'Rempart', principale: 'sante', secondaire: 'classe' },
  { nom: 'Brise-siège', principale: 'sante', secondaire: 'grenade' },
];
export interface ArchetypeAdvice { archetype: Archetype; /** Stat à chercher en troisième sur la pièce. */ tertiaire: StatKey; /** Ordre réel obtenu (la 2e et la 3e peuvent s'échanger). */ ordre: StatKey[] }
/** L'archétype qui colle aux trois stats voulues : principale d'abord, puis la secondaire disponible. */
export function archetypeFor(order: StatKey[]): ArchetypeAdvice {
  const [a, b, c] = order;
  const own = ARCHETYPES.filter((x) => x.principale === a);
  const exact = own.find((x) => x.secondaire === b);
  if (exact) return { archetype: exact, tertiaire: c, ordre: [a, b, c] };
  const third = own.find((x) => x.secondaire === c);
  if (third) return { archetype: third, tertiaire: b, ordre: [a, c, b] };
  const any = own.find((x) => x.secondaire !== 'sante') ?? own[0];
  return { archetype: any, tertiaire: b, ordre: [a, any.secondaire, b] };
}

/* ---------- Plan de stats d'un build ---------- */
export interface StatGoal { stat: StatKey; valeur: number; raison: string }
export interface StatPlan {
  focus: Focus;
  /** Les trois stats à monter, dans l'ordre. */
  buts: StatGoal[];
  /** Les trois autres, à laisser au minimum ; la première est celle à retirer avec les réglages de palier 5. */
  sacrifiees: StatKey[];
  archetype: ArchetypeAdvice;
  /** Builds de créateurs dont vient l'ordre (0 : déduit de l'exotique et des habitudes des créateurs). */
  createurs: number;
}
/** Avec cinq pièces de palier 5 du même archétype, améliorées, et cinq mods généraux sur la première stat. */
export const GOALS = [200, 125, 100] as const;

/** Complète un début d'ordre à trois stats : celles que le build utilise le plus (`utiles`), puis les habitudes des créateurs pour cette classe. */
export function completeOrder(start: StatKey[], classe: ClassKey, focus: Focus, utiles: readonly StatKey[] = []): StatKey[] {
  const order = [...new Set(start)];
  const habit = data.habitudes[classe][focus];
  // Ce que le build utilise et que les créateurs montent aussi, puis l'habitude seule.
  for (const k of [...habit.filter((h) => utiles.includes(h)), ...habit, ...STAT_KEYS.filter((s) => s !== 'sante')]) {
    if (order.length >= 3) break;
    if (!order.includes(k)) order.push(k);
  }
  return order.slice(0, 3);
}

export function statPlan(o: { classe: ClassKey; focus: Focus; order: StatKey[]; utiles?: readonly StatKey[]; createurs?: number }): StatPlan {
  const wanted = completeOrder(o.order, o.classe, o.focus, o.utiles);
  const archetype = archetypeFor(wanted);
  const buts = archetype.ordre.map((stat, i) => ({ stat, valeur: GOALS[i], raison: statReason(stat, GOALS[i]) }));
  // La Santé part en premier (c'est ce que font les créateurs), sauf si le build la vise.
  const rest = STAT_KEYS.filter((k) => !archetype.ordre.includes(k)).sort((a, b) => Number(b === 'sante') - Number(a === 'sante'));
  return { focus: o.focus, buts, sacrifiees: rest, archetype, createurs: o.createurs ?? 0 };
}
