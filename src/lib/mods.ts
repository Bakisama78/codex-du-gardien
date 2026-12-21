import raw from '../data/mods.json';
import { asset, fold } from './data';
import { WORD_BY_LABEL } from './doctrines';

/** Mods d'armure et d'arme (générés par `npm run mods` depuis le manifest Bungie). */
export interface Mod { hash: number; nom: string; description: string; cout: number; icon: string | null; epee?: boolean }
export type ModSlot = 'casque' | 'gants' | 'torse' | 'jambes' | 'classe';
const data = raw as unknown as { verifie: string; armure: Record<ModSlot | 'general', Mod[]>; armes: Mod[] };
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

/** Comment les textes des mods nomment chaque élément (« armes solaires », « armes stasiques »…). */
const ELEMENT_RE: Record<string, RegExp> = {
  Cinétique: /\bcinetiques?\b/,
  'Cryo-électrique': /\bcryo-electriques?\b/,
  Solaire: /\bsolaires?\b/,
  Abyssal: /\babyssa(l|le|les|ux)\b/,
  Stase: /\bstasiques?\b/,
  Filobscur: /\bfilobscur(e|es|s)?\b/,
};
const RESIST = /^Résistance (cryo|solaire|abyssale|stasique|filobscure|harmonique)/;
/** Mods défensifs ou polyvalents, utiles dans presque tous les builds. */
const BASE: Record<string, number> = {
  'Amortisseur de commotion': 3, 'Résistance aux dégâts à distance': 3, 'Résistance aux dégâts de mêlée': 1.5, Rechargé: 1,
  'Attraction puissante': 2, 'Déjà mieux': 1, 'Unité par unité': 1, 'Coup de grâce sain': 1, Faucheur: 1.5, 'Forme physique améliorée': 0.5,
};
/** Mot du thème qui fait choisir la stat de chaque mod général (« Mod de grenade »…). */
const STATS: { nom: string; label: string; word: string }[] = [
  { nom: 'Mod de grenade', label: 'Grenade', word: 'grenades' },
  { nom: 'Mod de mêlée', label: 'Mêlée', word: 'corps à corps' },
  { nom: 'Mod de Super', label: 'Super', word: 'Super' },
  { nom: 'Mod de classe', label: 'Classe', word: 'capacité de classe' },
  { nom: "Mods d'arme", label: 'Armes', word: "kills à l'arme" },
  { nom: 'Mod de santé', label: 'Santé', word: 'soins' },
];

export interface ModPick { mod: Mod; raisons: string[] }
export interface ArmorModPlan { slot: ModSlot; label: string; general: ModPick | null; mods: ModPick[]; cout: number }
export interface WeaponModPick { arme: string; type: string; mod: Mod | null; alt: Mod | null; raison: string }
export interface ModPlan { armure: ArmorModPlan[]; armes: WeaponModPick[]; stats: string[] }

export interface ModWeapon { nom: string; type: string; element: string | null; munition: string | null; exotique: boolean; champion?: boolean }
const SPECIAL = ['Fusil à pompe', 'Fusil de précision', 'Fusil à fusion', 'Glaive', 'Fusil à rayon', 'Lance-grenades'];
/** Munitions d'une arme : connues pour un exotique, déduites de l'emplacement et du type sinon. */
export const ammoOf = (type: string, emplacement: string | null) =>
  emplacement === 'Puissante' ? 'Lourde' : SPECIAL.includes(type) ? 'Spéciale' : 'Principale';

/**
 * Mods d'armure pièce par pièce, d'après les armes du build (éléments, munitions) et ce que la doctrine
 * utilise (grenades, mêlée, Super, orbes…). Chaque pièce : un mod général (stat) et deux mods propres à la pièce.
 * Mods d'arme : un mod par arme légendaire selon son type, et « Charge d'étourdissement » pour celles qui
 * étourdissent un Champion.
 */
export function modPlan(o: { weapons: ModWeapon[]; doctrine: string | null; words: string[]; /** Thèmes cités par l'exotique : ils décident des stats en premier. */ focus?: string[] }): ModPlan {
  // « cibles puissantes » se confond avec « orbes de puissance » dans les textes des mods.
  const words = o.words.filter((l) => l !== 'cibles puissantes').map((l) => WORD_BY_LABEL.get(l)).filter((w): w is NonNullable<typeof w> => !!w);
  const focus = new Set(o.focus ?? []);
  const elCount = new Map<string, number>();
  for (const w of o.weapons) if (w.element) elCount.set(w.element, (elCount.get(w.element) ?? 0) + (w.exotique ? 2 : 1));
  const ammo = new Set(o.weapons.map((w) => w.munition));
  const used = new Set<string>();
  const elementalNames = new Set<string>();

  const score = (m: Mod): ModPick & { score: number; elemental: boolean } => {
    const f = fold(`${m.nom} ${m.description}`);
    const raisons: string[] = [];
    let s = BASE[m.nom] ?? 0;
    if (RESIST.test(m.nom)) s -= 5;
    // Un mod qui cite trois éléments ou plus n'est lié à aucun en particulier.
    const named = Object.entries(ELEMENT_RE).filter(([, re]) => re.test(f)).map(([el]) => el);
    const elemental = named.length > 0 && named.length < 3;
    if (elemental) for (const [el, n] of elCount) if (named.includes(el)) { s += 2 + Math.min(n, 2); raisons.push(`armes ${el.toLowerCase()}`); }
    if (o.doctrine && /siphon/.test(f) && ELEMENT_RE[o.doctrine]?.test(f)) { s += 1; }
    if (/munitions lourdes/.test(f)) { if (ammo.has('Lourde')) { s += 7; raisons.push('arme lourde'); } else s -= 3; }
    if (/munitions speciales/.test(f)) { if (ammo.has('Spéciale')) { s += 5; raisons.push('arme spéciale'); } else s -= 3; }
    const hit = /^Résistance/.test(m.nom) ? [] : words.filter((w) => w.re.test(f));
    if (hit.length) { s += hit.reduce((n, w) => n + Math.min(w.weight, 2), 0); raisons.push(...hit.map((w) => w.label)); }
    if (!raisons.length && BASE[m.nom]) raisons.push('défense / polyvalent');
    // Un mod qui nomme un élément absent du build ne sert à rien.
    if (elemental && !named.some((el) => elCount.has(el))) s -= 6;
    return { mod: m, raisons, score: s, elemental };
  };

  // Stats des mods généraux : celles que le thème appelle, puis Santé et Armes.
  const statRank = STATS.map((st) => ({ st, n: (focus.has(st.word) ? 10 : 0) + (words.find((w) => w.label === st.word)?.weight ?? 0) }))
    .sort((a, b) => b.n - a.n);
  const wanted = [...new Set([...statRank.filter((x) => x.n > 0).map((x) => x.st), STATS[5], STATS[4]])].slice(0, 3);
  const generalFor = (i: number) => {
    const st = wanted[[0, 0, 1, 1, 2][i] % wanted.length];
    const mod = ARMOR_MODS.general.find((m) => m.nom === st.nom);
    return mod ? { mod, raisons: [st === STATS[5] && !words.some((w) => w.label === 'soins') ? 'survie' : `stat ${st.label}`] } : null;
  };

  const armure = MOD_SLOTS.map(({ key, label }, i) => {
    const ranked = ARMOR_MODS[key].map(score).filter((p) => p.score > 0).sort((a, b) => b.score - a.score);
    const mods: ModPick[] = [];
    for (const p of ranked) {
      // Pas deux mods de la même famille (deux « Ciblage », deux « Siphon »…) sur la même pièce.
      const family = p.mod.nom.split(' ')[0];
      // Un seul mod lié à un élément par pièce, pour laisser la place aux munitions, à la défense et aux compétences.
      if (mods.length >= 2 || used.has(p.mod.nom) || mods.some((m) => m.mod.nom.split(' ')[0] === family)) continue;
      if (p.elemental && mods.some((m) => elementalNames.has(m.mod.nom)) && ranked.some((q) => !q.elemental && !used.has(q.mod.nom) && q !== p)) continue;
      if (p.elemental) elementalNames.add(p.mod.nom);
      mods.push({ mod: p.mod, raisons: p.raisons });
      used.add(p.mod.nom);
    }
    const general = generalFor(i);
    return { slot: key, label, general, mods, cout: (general?.mod.cout ?? 0) + mods.reduce((n, m) => n + m.mod.cout, 0) };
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
  const armes = o.weapons.map((w) => {
    if (w.exotique) return { arme: w.nom, type: w.type, mod: null, alt: null, raison: "les armes exotiques n'ont pas d'emplacement de mod d'arme" };
    const [, nom, raison] = TYPE_MOD.find(([re]) => re.test(w.type))!;
    return { arme: w.nom, type: w.type, mod: byName(nom), alt: w.champion ? byName("Charge d'étourdissement") : byName('Recharge améliorée'), raison };
  });

  return { armure, armes, stats: wanted.map((s) => s.label) };
}

export const MODS_VERIFIED = data.verifie;
