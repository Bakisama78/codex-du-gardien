import raw from '../data/mods.json';
import { asset, fold } from './base';
import { STATS, type Focus, type StatKey } from './stats';

/** Mods d'armure et d'arme (générés par `npm run mods` depuis le manifest Bungie). */
export interface Mod {
  hash: number; nom: string; description: string; cout: number; icon: string | null; epee?: boolean;
  /** Famille déclinée par élément (« siphon », « pillage »…) et élément de cette version (« Harmonique » : celui du Super équipé). */
  fam?: string; el?: string;
  /** Plusieurs copies s'ajoutent (avec un effet de plus en plus faible). */
  cumul?: boolean;
  /** Part des builds de créateurs relevés qui portent ce mod, en %. */
  pop: number;
}
export type ModSlot = 'casque' | 'gants' | 'torse' | 'jambes' | 'classe';
type Share = Record<Focus | 'tous', number>;
const data = raw as unknown as { verifie: string; familles: Record<string, Share>; armure: Record<ModSlot | 'general', Mod[]>; armes: Mod[] };
const withIcon = (m: Mod): Mod => ({ ...m, icon: asset(m.icon) });
export const ARMOR_MODS = Object.fromEntries(Object.entries(data.armure).map(([k, v]) => [k, v.map(withIcon)])) as Record<ModSlot | 'general', Mod[]>;
export const WEAPON_MODS = data.armes.map(withIcon);
export const MOD_SLOTS: { key: ModSlot; label: string }[] = [
  { key: 'casque', label: 'Casque' },
  { key: 'gants', label: 'Gants' },
  { key: 'torse', label: 'Torse' },
  { key: 'jambes', label: 'Jambes' },
  { key: 'classe', label: 'Objet de classe' },
];
/** Énergie d'une pièce améliorée (11 pour une pièce de palier 5). */
export const PIECE_ENERGY = 10;

export interface ModPick { mod: Mod; raisons: string[]; /** Copies du même mod sur la pièce. */ n: number }
export interface ArmorModPlan { slot: ModSlot; label: string; general: ModPick | null; mods: ModPick[]; cout: number }
export interface WeaponModPick { arme: string; type: string; mod: Mod | null; alt: Mod | null; raison: string }
export interface ModPlan { armure: ArmorModPlan[]; armes: WeaponModPick[]; stats: string[] }

export interface ModWeapon { nom: string; type: string; element: string | null; munition: string | null; exotique: boolean; champion?: boolean }
const SPECIAL = ['Fusil à pompe', 'Fusil de précision', 'Fusil à fusion', 'Glaive', 'Fusil à rayon', 'Lance-grenades'];
/** Munitions d'une arme : connues pour un exotique, déduites de l'emplacement et du type sinon. */
export const ammoOf = (type: string, emplacement: string | null) =>
  emplacement === 'Puissante' ? 'Lourde' : SPECIAL.includes(type) ? 'Spéciale' : 'Principale';

/** Mods liés à une compétence : utiles seulement si le build s'en sert. */
const NEEDS: Record<string, StatKey[]> = {
  Manuel: ['melee'], 'Main lourde': ['melee'], 'Frappe concentrée': ['melee', 'classe'], "Récupérateur d'impact": ['melee', 'grenade'], Tonique: ['melee'], Rayonnement: ['melee'], 'Réamorçage de mêlée': ['melee'],
  'Cendres utiles': ['grenade'], 'Puissance de feu': ['grenade'], 'Détonation renforçante': ['grenade', 'classe'], "Transfert d'élan": ['grenade', 'melee'], Innervation: ['grenade'], Bombardier: ['grenade'], 'Réamorçage de grenade': ['grenade'], 'Lanceur puissant': ['grenade'],
  Isolation: ['classe'], 'Réamorçage utilitaire': ['classe'],
};
/** « Source de X » : +20 / 40 / 50 dans la stat tant qu'il reste de la charge d'armure (plafond 200). */
const FONTS: Record<string, StatKey> = { 'Source de Super': 'super', 'Source de grenade': 'grenade', 'Source de mêlée': 'melee', 'Source de classe': 'classe', "Source d'armes": 'armes', 'Source de santé': 'sante' };
/** Mods qui font des orbes de puissance, d'où vient la charge d'armure. */
const ORBS = new Set(['Main lourde', 'Puissance de feu', 'Faucheur', 'Préservation de puissance']);
const PICKUPS: Record<string, string> = { follet: 'Feux follets', breche: 'Brèches abyssales', ionique: 'Pistes ioniques', eclat: 'Éclats de stase', enchevetrement: 'Enchevêtrements' };
const EL_NAME: Record<string, string> = { Cinétique: 'cinétiques', 'Cryo-électrique': 'cryo-électriques', Solaire: 'solaires', Abyssal: 'abyssales', Stase: 'stasiques', Filobscur: 'filobscures' };
const CLOSE = ['Épée', 'Fusil à pompe', 'Glaive'];
/** Ce que rapporte une copie de plus, pour les mods que les créateurs doublent vraiment. */
const second = (m: Mod): number => {
  if (!m.cumul) return 0;
  if (m.fam === 'surcharge') return 0.6;
  if (FONTS[m.nom] || m.nom === 'Main lourde' || m.nom === 'Manuel' || m.nom === 'Puissance de feu') return 0.45;
  if (m.fam === 'resistance' || /^Détecteur/.test(m.nom)) return 0.4;
  return 0;
};

export interface ModContext {
  weapons: ModWeapon[];
  doctrine: string | null;
  /** Élément du Super équipé : les mods « harmoniques » prennent cet élément et coûtent moins cher. */
  superElement?: string | null;
  /** Les effets que le build utilise vraiment (clés de src/data/liens/themes.ts). */
  effets: ReadonlySet<string>;
  /** Ce qui fait les dégâts du build, et les stats visées dans l'ordre. */
  focus: Focus;
  goals: StatKey[];
  /** Élément de la menace de l'activité choisie, s'il y en a une. */
  threat?: string | null;
}

/**
 * Mods d'armure pièce par pièce : un mod général (+10 dans la stat à monter) et trois mods propres à la pièce,
 * dans la limite d'énergie. Le choix part de ce que portent les builds de créateurs qui jouent dans le même style,
 * puis ne garde que ce qui sert ici : élément et munitions des armes, compétences utilisées, stats visées.
 * Mods d'arme : un mod par arme légendaire selon son type, et « Charge d'étourdissement » contre les Champions.
 */
export function modPlan(o: ModContext): ModPlan {
  const { weapons, goals, focus } = o;
  const exotic = weapons.find((w) => w.exotique) ?? null;
  const best = (score: (w: ModWeapon) => number) => [...weapons].filter((w) => w.element && score(w) > 0).sort((a, b) => score(b) - score(a))[0] ?? null;
  const cares = (w: ModWeapon) => (w.exotique ? 2 : 0);
  /* L'arme que chaque famille de mods doit servir. */
  const target: Record<string, { w: ModWeapon | null; pour: string }> = {
    siphon: { w: best((w) => (w.munition === 'Principale' ? 3 : w.munition === 'Spéciale' ? 1 : 0) + cares(w) / 4), pour: 'nettoie les groupes' },
    surcharge: { w: best((w) => 1 + cares(w) * 2 + (w.munition === 'Lourde' ? 2 : w.munition === 'Spéciale' ? 1 : 0)), pour: 'fait les gros dégâts' },
    pillage: { w: best((w) => (w.munition === 'Principale' ? 0 : 1 + cares(w) + (w.munition === 'Lourde' ? 0.5 : 0))), pour: 'réserves plus vite pleines' },
    generation: { w: best((w) => (w.munition === 'Principale' ? 0 : 1 + cares(w) + (w.munition === 'Lourde' ? 0.5 : 0))), pour: 'munitions plus fréquentes' },
    ravitailleur: { w: best((w) => 1 + cares(w)), pour: 'rechargement plus court' },
    dexterite: { w: best((w) => 1 + cares(w)), pour: "changement d'arme plus rapide" },
    ciblage: { w: best((w) => 1 + cares(w)), pour: 'visée plus facile' },
    visee: { w: best((w) => 1 + cares(w)), pour: 'moins de sursaut' },
    etui: { w: best((w) => (w.munition === 'Principale' ? 0 : 1 + cares(w))), pour: 'se recharge dans son étui' },
  };
  const share = (k: string) => (data.familles[k]?.[focus] ?? 0) / 10;
  const resist = o.threat ? [o.threat] : ['Cryo-électrique', 'Solaire', 'Abyssal'];

  /** Intérêt d'un mod pour ce build ; null : inutile ici. */
  const rate = (m: Mod): { score: number; raisons: string[] } | null => {
    if (m.fam === 'resistance') {
      const el = m.el === 'Harmonique' ? o.superElement ?? '' : m.el!;
      const at = resist.indexOf(el);
      if (at < 0) return null;
      return { score: (o.threat ? 9 : 5 - at * 0.6) + (m.el === 'Harmonique' ? 0.3 : 0), raisons: [o.threat ? "menace de l'activité" : 'élément courant en activité difficile'] };
    }
    if (m.fam) {
      const t = target[m.fam];
      const el = m.el === 'Harmonique' ? o.superElement : m.el;
      if (!t?.w || t.w.element !== el) return null;
      const small = m.el === 'Harmonique' ? 0.6 : 0;
      return { score: share(m.fam) + small, raisons: [`${t.w.nom} : ${t.pour}`, ...(small ? ["version moins chère : même élément que ton Super"] : [])] };
    }
    let score = share(m.nom);
    // Presque aucun créateur ne le porte dans ce style : pas un conseil pour débuter.
    if (score < 0.4 && !(m.nom === 'Lames lumineuses' && exotic?.type === 'Épée')) return null;
    const raisons: string[] = [];
    const font = FONTS[m.nom];
    if (font) {
      const at = goals.indexOf(font);
      if (at < 0) return null;
      // La première stat atteint déjà le plafond avec les mods généraux.
      score += [0, 3.5, 2.5][at];
      raisons.push(`+20 en ${STATS[font].nom} tant qu'il reste de la charge d'armure`);
    }
    const needs = NEEDS[m.nom];
    if (needs) {
      const hits = needs.filter((k) => goals.includes(k));
      if (!hits.includes(needs[0])) return null;
      score += (goals[0] === needs[0] ? 3 : 1.2) + (hits.length > 1 ? 0.8 : 0);
      raisons.push(hits.map((k) => STATS[k].nom.toLowerCase()).join(' et '));
    }
    if (/munitions lourdes/.test(fold(m.nom))) { const h = weapons.some((w) => w.munition === 'Lourde'); if (!h) return null; score += exotic?.munition === 'Lourde' && /^Détecteur/.test(m.nom) ? 4.5 : 0; raisons.push('arme lourde du build'); }
    if (/munitions speciales/.test(fold(m.nom)) || m.nom === 'Coup de grâce spécial') { if (!weapons.some((w) => w.munition === 'Spéciale')) return null; score += exotic?.munition === 'Spéciale' && !/pour tous/.test(m.nom) ? 4 : 0; raisons.push('arme spéciale du build'); }
    if (m.nom === 'Charge élémentaire') { const p = Object.keys(PICKUPS).filter((x) => o.effets.has(x)); if (!p.length) return null; score += 3; raisons.push(p.map((x) => PICKUPS[x]).join(', ')); }
    if (m.nom === 'Rempart de proximité' || /^Coup de grâce (rempart|sain|bienveillant)/.test(m.nom)) { if (o.effets.has('grace') && focus === 'melee') { score += 1.5; raisons.push('coups de grâce'); } }
    if (m.nom === 'Lames lumineuses' && !weapons.some((w) => w.type === 'Épée')) return null;
    if (m.nom === 'Lames lumineuses') { score += exotic?.type === 'Épée' ? 6 : 1; raisons.push('épée du build'); }
    if (m.nom === 'Résistance aux dégâts de mêlée') { if (focus === 'melee' || CLOSE.includes(exotic?.type ?? '')) { score += 1.5; raisons.push('combat au contact'); } else return null; }
    if (m.nom === 'Amortisseur de commotion') { score += 1; raisons.push('dégâts de zone, sources de la plupart des morts'); }
    // Réservés aux builds bien précis, ou qui n'aident que les alliés.
    if (/^(Surcharge de surbouclier|Amis puissants|Lumière rayonnante|Munitions (lourdes|spéciales) pour tous)$/.test(m.nom)) return null;
    if (/^(Dynamo|Distribution|Attraction puissante|Faucheur)$/.test(m.nom)) { score += goals.includes('classe') ? 0.8 : 0; raisons.push('se déclenche avec la compétence de classe'); }
    if (/^(Dilatation du temps|Unité par unité|Rechargé)$/.test(m.nom)) raisons.push("charge d'armure, pour les « Sources » et surcharges");
    if (!raisons.length && score >= 1) raisons.push('présent dans beaucoup de builds de créateurs');
    return score > 0.4 ? { score, raisons } : null;
  };

  /* Mod général : +10 dans la première stat, la même sur toutes les pièces (c'est elle qui doit atteindre 200). */
  const generalOf = (stat: StatKey) => ARMOR_MODS.general.find((m) => m.cout === 3 && fold(m.nom).endsWith({ armes: 'arme', sante: 'sante', classe: 'classe', grenade: 'grenade', super: 'super', melee: 'melee' }[stat])) ?? null;

  const armure = MOD_SLOTS.map(({ key, label }) => {
    const mod = generalOf(goals[0]);
    const general: ModPick | null = mod ? { mod, raisons: [`stat ${STATS[goals[0]].nom}`], n: 1 } : null;
    const budget = PIECE_ENERGY - (general?.mod.cout ?? 0);
    const rated = ARMOR_MODS[key].map((m) => ({ m, r: rate(m) })).filter((x): x is { m: Mod; r: { score: number; raisons: string[] } } => !!x.r).sort((a, b) => b.r.score - a.r.score);
    // Une seule version par famille et par élément (la moins chère d'abord quand elles se valent).
    const pool: typeof rated = [];
    for (const x of rated) {
      const same = pool.find((p) => x.m.fam && p.m.fam === x.m.fam && (x.m.el === 'Harmonique' ? o.superElement : x.m.el) === (p.m.el === 'Harmonique' ? o.superElement : p.m.el));
      if (!same && pool.length < 11) pool.push(x);
    }
    // Meilleure combinaison de trois mods dans l'énergie restante.
    let win: { picks: number[]; score: number; cost: number } = { picks: [], score: -1, cost: 0 };
    const walk = (from: number, picks: number[], score: number, cost: number) => {
      if (score > win.score + 1e-9 || (Math.abs(score - win.score) < 1e-9 && cost < win.cost)) win = { picks, score, cost };
      if (picks.length === 3) return;
      for (let i = from; i < pool.length; i++) {
        const { m, r } = pool[i];
        const copies = picks.filter((p) => p === i).length;
        if ((copies && !second(m)) || copies > 1 || cost + m.cout > budget) continue;
        const sameRole = picks.some((p) => p !== i && ORBS.has(pool[p].m.nom) && ORBS.has(m.nom)) ? 0.6 : 1;
        walk(i, [...picks, i], score + r.score * (copies ? second(m) : 1) * sameRole, cost + m.cout);
      }
    };
    walk(0, [], 0, 0);
    const mods: ModPick[] = [];
    for (const i of win.picks) {
      const prev = mods.find((x) => x.mod === pool[i].m);
      if (prev) prev.n++; else mods.push({ mod: pool[i].m, raisons: pool[i].r.raisons, n: 1 });
    }
    return { slot: key, label, general, mods, cout: (general?.mod.cout ?? 0) + win.cost };
  });

  const byName = (n: string) => WEAPON_MODS.find((m) => m.nom === n) ?? null;
  const TYPE_MOD: [RegExp, string, string][] = [
    [/^Épée$/, 'Tranchant', 'charge et garde plus rapides'],
    [/Fusil à pompe/, "Sangle d'accès rapide", 'arme sortie plus vite'],
    [/^Fusil à fusion$/, 'Vitesse de charge améliorée', 'tir plus rapide'],
    [/Lance-roquettes|Lance-grenades/, 'Rayon du souffle amélioré', 'explosion plus large'],
    [/Fusil automatique|Pistolet-mitrailleur|Mitrailleuse|Fusil à rayon/, 'Crosse de contrepoids', 'recul plus droit'],
    [/Glaive/, 'Recharge améliorée', 'recharge plus rapide'],
    [/./, 'Ajustement du ciblage', 'meilleure acquisition de cible'],
  ];
  const armes = weapons.map((w) => {
    if (w.exotique) return { arme: w.nom, type: w.type, mod: null, alt: null, raison: "les armes exotiques n'ont pas d'emplacement de mod d'arme" };
    const [, nom, raison] = TYPE_MOD.find(([re]) => re.test(w.type))!;
    return { arme: w.nom, type: w.type, mod: byName(nom), alt: w.champion ? byName("Charge d'étourdissement") : byName('Recharge améliorée'), raison };
  });

  return { armure, armes, stats: goals.map((k) => STATS[k].nom) };
}

export const MODS_VERIFIED = data.verifie;
export { EL_NAME as ELEMENT_PLURAL };
