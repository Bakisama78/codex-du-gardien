import rawExo from '../data/exotiques.json';
import { asset, fold, SETS, type ArmorSet, type ClassKey, type PieceKey } from './data';

export interface Perk { nom: string; description: string }
export interface ExoticWeapon {
  hash: number; slug: string; nom: string; nomEn: string | null; type: string;
  element: string | null; munition: string | null; perks: Perk[]; description: string;
  icon: string | null; screenshot: string | null;
  /** Où obtenir l'arme (Collections). */
  source: string | null;
  catalyseur: Catalyst | null;
}
export interface Catalyst {
  nom: string;
  /** Perks ajoutés par le catalyseur. */
  effets: Perk[];
  /** Où trouver le catalyseur. */
  obtention: string | null;
  /** Objectif à remplir pour le débloquer. */
  deblocage: string | null;
}
export interface ExoticArmor {
  hash: number; slug: string; nom: string; nomEn: string | null; classe: ClassKey; piece: PieceKey;
  perk: Perk; icon: string | null; screenshot: string | null;
}

const raw = rawExo as unknown as { armes: ExoticWeapon[]; armures: ExoticArmor[] };
const exo = {
  armes: raw.armes.map((w) => ({ ...w, icon: asset(w.icon), screenshot: asset(w.screenshot) })),
  armures: raw.armures.map((a) => ({ ...a, icon: asset(a.icon), screenshot: asset(a.screenshot) })),
};
export const WEAPONS = exo.armes;
export const ARMORS = exo.armures;
export const WEAPON_BY_SLUG = new Map(WEAPONS.map((w) => [w.slug, w]));

export const ELEMENT_COLORS: Record<string, string> = {
  Cinétique: '#C3CAD6', 'Cryo-électrique': '#7CC7FF', Solaire: '#FF9F5A', Abyssal: '#B38BFF', Stase: '#5C8CFF', Filobscur: '#4FD18B',
};
export const ELEMENTS = Object.keys(ELEMENT_COLORS);
export const AMMOS = ['Principale', 'Spéciale', 'Lourde'];

/* ------------------------------------------------------------------ */
/* Vocabulaire d'association : relie les mots des perks d'arme aux mots  */
/* employés dans les sets (JSON) et dans les perks d'armures exotiques. */
/* ------------------------------------------------------------------ */

interface Theme { key: string; label: string; weapon: RegExp; target: RegExp }
const THEMES: Theme[] = [
  { key: 'precision', label: 'précision', weapon: /precision|critique|tete/, target: /precision|critique/ },
  { key: 'rechargement', label: 'rechargement', weapon: /recharg/, target: /recharg/ },
  { key: 'munitions', label: 'munitions', weapon: /munition|chargeur/, target: /munition/ },
  { key: 'explosif', label: 'explosions', weapon: /explos|deton/, target: /explos|deton/ },
  { key: 'survie', label: 'survie', weapon: /soin|sante|bouclier|resistance|regener/, target: /soin|sante|survie|resistance|bouclier|tank/ },
  { key: 'grenade', label: 'grenades', weapon: /grenade/, target: /grenade/ },
  { key: 'melee', label: 'mêlée', weapon: /melee/, target: /melee/ },
  { key: 'orbes', label: 'orbes', weapon: /orbe/, target: /orbe/ },
  { key: 'super', label: 'Super', weapon: /\bsuper\b/, target: /\bsuper\b/ },
  { key: 'debuff', label: 'affaiblissements', weapon: /affaibl|epuis|desorient|ralent|nanite|essaim/, target: /affaibl|epuis|desorient|debuff|ralent/ },
  { key: 'boss', label: 'cibles puissantes', weapon: /boss|champion|puissant/, target: /boss|champion|puissant/ },
  { key: 'enchaine', label: 'enchaînement de kills', weapon: /frags? (rapide|en serie)|chaque frag|vaincu/, target: /kills? (a l arme|rapides?)|degats d arme|exécutions|execution/ },
];

/** Mots qui désignent un élément (sous-classe) dans un texte. */
const ELEMENT_WORDS: Record<string, RegExp> = {
  Solaire: /solaire|brul|radiance|restauration|\bcure\b|incandesc/,
  // « Arc » (ancien nom) avec majuscule est testé à part sur le texte d'origine (voir hasElement).
  'Cryo-électrique': /cryo|electr|aveugl|amplifi|ionique|foudr/,
  Abyssal: /abyss|neant|volatil|devor|affaibl|invisib|surbouclier/,
  Stase: /stase|gel|ralent|cristal|eclat de stase/,
  Filobscur: /filobscur|filament|effiloch|suspen|filin|tiss/,
  Cinétique: /cinetique/,
};

/** Type d'arme (libellé du manifest) -> mots dans les sets et perks. Tests sur le texte d'origine pour distinguer « arc » (arme) et « Arc » (élément). */
const TYPE_WORDS: Record<string, RegExp> = {
  'Fusil automatique': /\bauto\b|fusils? automatiques?/i,
  "Fusil d'éclaireur": /éclaireur/i,
  'Fusil à impulsion': /fusils? à impulsion/i,
  'Canon à main': /canons? à main/i,
  Mitraillette: /\bSMG\b|mitraillette/i,
  // L'arme « arc » s'écrit en minuscule ; l'élément « Arc » prend une majuscule.
  Arc: /\barcs?\b/,
  'Fusil à pompe': /pompe/i,
  'Fusil de précision': /fusils? de précision|sniper/i,
  'Fusil à fusion': /fusils? à fusion(?! linéaire)|\bfusion\b(?! linéaire)/i,
  'Fusil à fusion linéaire': /fusion linéaire|linéaire/i,
  Épée: /épée/i,
  Glaive: /glaive/i,
  'Lance-grenades': /lance-grenades/i,
  'Lance-roquettes': /roquette/i,
  Mitrailleuse: /mitrailleuse/i,
  Pistolet: /\bpoing\b|pistolet/i,
};

const AMMO_WORDS: Record<string, RegExp> = {
  Principale: /principale/,
  Spéciale: /speciale/,
  Lourde: /lourde|\blourd\b/,
};

export interface Reason { text: string; weight: number }
export interface ScoredSet { set: ArmorSet; score: number; reasons: Reason[] }
export interface ScoredArmor { armor: ExoticArmor; score: number; reasons: Reason[]; element: string | null }

/** Ce qu'une arme « appelle » : thèmes trouvés dans ses perks (avec le perk source). */
export function weaponProfile(w: ExoticWeapon) {
  const themes: { theme: Theme; perk: string }[] = [];
  for (const t of THEMES) {
    const perk = w.perks.find((p) => t.weapon.test(fold(`${p.nom} ${p.description}`)));
    if (perk) themes.push({ theme: t, perk: perk.nom });
  }
  return { themes };
}

function hasElement(el: string, original: string) {
  return (el === 'Cryo-électrique' && /\bArc\b/.test(original)) || !!ELEMENT_WORDS[el]?.test(fold(original));
}

function elementIn(text: string): string | null {
  for (const el of Object.keys(ELEMENT_WORDS)) if (el !== 'Cinétique' && hasElement(el, text)) return el;
  return null;
}

/** Note un texte cible (set ou perk d'armure) par rapport à l'arme. */
function scoreText(w: ExoticWeapon, original: string, themes: ReturnType<typeof weaponProfile>['themes']) {
  const f = fold(original);
  const reasons: Reason[] = [];
  const typeRe = TYPE_WORDS[w.type];
  if (typeRe?.test(original)) reasons.push({ text: `cite le type ${w.type.toLowerCase()}`, weight: 5 });
  if (w.munition && AMMO_WORDS[w.munition]?.test(f)) reasons.push({ text: `munitions ${w.munition.toLowerCase()}s`, weight: 3 });
  if (w.element && w.element !== 'Cinétique' && hasElement(w.element, original)) {
    reasons.push({ text: `même élément (${w.element})`, weight: 3 });
  }
  if (w.element === 'Cinétique' && /cinetique/.test(f)) reasons.push({ text: 'armes cinétiques', weight: 3 });
  for (const { theme, perk } of themes) {
    if (theme.target.test(f)) reasons.push({ text: `${theme.label} (lié à « ${perk} »)`, weight: 2 });
  }
  if (/kills? a l arme|degats d arme|kills? a l'arme/.test(f) && !reasons.length) reasons.push({ text: 'bonus aux kills à l’arme', weight: 1 });
  return reasons;
}

export function recommendFor(w: ExoticWeapon) {
  const profile = weaponProfile(w);

  const sets: ScoredSet[] = SETS.map((s) => {
    const text = [s.build, s.bonus2_effet, s.bonus4_effet].join(' · ');
    const reasons = scoreText(w, text, profile.themes);
    return { set: s, reasons, score: reasons.reduce((a, r) => a + r.weight, 0) + (reasons.length && s.meta_s_plus ? 0.5 : 0) };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.set.nom.localeCompare(b.set.nom, 'fr'));

  const armorsByClass = {} as Record<ClassKey, ScoredArmor[]>;
  for (const cls of ['titan', 'chasseur', 'arcaniste'] as ClassKey[]) {
    armorsByClass[cls] = ARMORS.filter((a) => a.classe === cls)
      .map((a) => {
        const text = `${a.perk.nom} ${a.perk.description}`;
        const reasons = scoreText(w, text, profile.themes);
        return { armor: a, reasons, score: reasons.reduce((s, r) => s + r.weight, 0), element: elementIn(text) };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.armor.nom.localeCompare(b.armor.nom, 'fr'))
      .slice(0, 4);
  }

  return { profile, sets: sets.slice(0, 8), armorsByClass };
}

/** Combinaison proposée : exotique + 4 pièces d'un set, ou 2 + 2 si deux sets se valent. */
export function suggestCombo(sets: ScoredSet[], exotic: ScoredArmor | undefined) {
  const [a, b] = sets;
  if (!a) return null;
  const free = (['casque', 'gants', 'torse', 'jambes', 'objet-de-classe'] as PieceKey[]).filter((p) => p !== exotic?.armor.piece);
  const mix = b && b.score >= a.score * 0.75;
  const slots: Partial<Record<PieceKey, string>> = {};
  free.forEach((p, i) => { slots[p] = mix ? (i < 2 ? a.set.slug : b.set.slug) : a.set.slug; });
  // Sans exotique, la 5e pièce reprend le set principal.
  return { mix: !!mix, main: a, second: mix ? b : undefined, slots, exoticPiece: exotic?.armor.piece ?? null };
}

/** Trouve une arme exotique citée dans une envie (« l'infection parfaite », « gjallarhorn »…). */
export function findWeapon(query: string): ExoticWeapon | undefined {
  const q = fold(query).replace(/\b(l|le|la|les)\s+/g, '').trim();
  if (q.length < 3) return undefined;
  const norm = (s: string) => fold(s).replace(/\b(l|le|la|les)\s+/g, '').trim();
  return (
    WEAPONS.find((w) => q.includes(norm(w.nom)) || (w.nomEn && q.includes(norm(w.nomEn)))) ??
    (q.length >= 4 ? WEAPONS.find((w) => norm(w.nom).startsWith(q) || (w.nomEn && norm(w.nomEn).startsWith(q))) : undefined)
  );
}
