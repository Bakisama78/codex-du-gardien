import raw from '../data/bonus.json';
import { asset, fold } from './base';

/**
 * Bonus chiffrés du jeu (générés par `npm run bonus` depuis scripts/data/bonus/*.txt), valeurs contre l'environnement.
 * Fichier lourd : à charger à la demande avec le hook `useBonus`, pas en import direct depuis une page.
 */
export type BuffType =
  | 'tout' | 'arme' | 'melee' | 'grenade' | 'super' | 'capa' | 'dgt' | 'deb' | 'aff' | 'rd' | 'soin'
  | 'emel' | 'egre' | 'ecla' | 'esup' | 'eall' | 'rech' | 'stat' | 'mun' | 'man' | 'champ' | 'effet' | 'duree';
/** emp : bonus renforçant (un seul à la fois, le plus fort) ; surge : surcharge d'arme ; libre : se cumule avec tout ; cata : donné par le catalyseur. */
export type BuffTag = 'emp' | 'surge' | 'libre' | 'cata';
export interface Buff { t: BuffType; s?: BuffTag; e: string; v?: string; c?: string }
export type BonusCat = 'arme' | 'armure' | 'esprit' | 'doctrine' | 'classe' | 'mod' | 'set' | 'artefact' | 'attribut' | 'origine';
export interface Bonus {
  cat: BonusCat; nom: string; nomEn: string; effets: Buff[];
  /** 2 : chaque valeur se retrouve dans les deux sources ; 1 : dans une seule ; 0 : au moins une valeur calculée ou non chiffrée par les sources. */
  fiab: 0 | 1 | 2;
  slug?: string; icon?: string; classe?: string; element?: string; genre?: string; pieces?: 2 | 4; set?: string; famille?: string[]; cout?: number;
}
const data = raw as unknown as { verifie: string; clarity: number; bonus: Bonus[] };
export const BONUS: Bonus[] = data.bonus.map((b) => ({ ...b, icon: asset(b.icon) }));
export const BONUS_VERIFIED = data.verifie;
export const CLARITY_VERSION = data.clarity;

export type BuffGroup = 'degats' | 'ennemi' | 'survie' | 'energie' | 'stats' | 'armes' | 'effets';
export const BUFF_GROUPS: { key: BuffGroup; label: string; color: string; types: BuffType[] }[] = [
  { key: 'degats', label: 'Dégâts', color: '#FF9F5A', types: ['tout', 'arme', 'melee', 'grenade', 'super', 'capa', 'dgt'] },
  { key: 'ennemi', label: 'Ennemi affaibli', color: '#B38BFF', types: ['deb', 'aff'] },
  { key: 'survie', label: 'Survie', color: '#5FD3A6', types: ['rd', 'soin'] },
  { key: 'energie', label: 'Énergie de compétence', color: '#7CC7FF', types: ['emel', 'egre', 'ecla', 'esup', 'eall', 'rech'] },
  { key: 'stats', label: 'Statistiques', color: '#E0B44C', types: ['stat'] },
  { key: 'armes', label: 'Munitions et maniement', color: '#C3CAD6', types: ['mun', 'man'] },
  { key: 'effets', label: 'Effets', color: '#9AA4B5', types: ['champ', 'effet', 'duree'] },
];
const GROUP_OF = new Map(BUFF_GROUPS.flatMap((g) => g.types.map((t) => [t, g] as const)));
export const groupOfBuff = (t: BuffType) => GROUP_OF.get(t)!;
export const BUFF_LABELS: Record<BuffType, string> = {
  tout: 'Tous dégâts', arme: "Dégâts d'arme", melee: 'Dégâts de mêlée', grenade: 'Dégâts de grenade', super: 'Dégâts de Super', capa: 'Dégâts de compétence', dgt: 'Dégâts bruts',
  deb: 'Ennemi fragilisé', aff: 'Ennemi affaibli', rd: 'Résistance', soin: 'Santé',
  emel: 'Énergie de mêlée', egre: 'Énergie de grenade', ecla: 'Énergie de classe', esup: 'Énergie de Super', eall: 'Énergie', rech: 'Recharge',
  stat: 'Statistique', mun: 'Munitions', man: 'Maniement', champ: 'Champion', effet: 'Effet', duree: 'Durée',
};
export const BUFF_TAGS: Record<BuffTag, { label: string; hint: string }> = {
  emp: { label: 'Bonus renforçant', hint: "Un seul bonus renforçant à la fois : le plus fort compte (Radiance, faille renforçante, Source de radiance, Rempart d'aurore…). Il se multiplie avec tout le reste." },
  surge: { label: "Surcharge d'arme", hint: "Se multiplie avec les bonus renforçants, mais pas avec une autre surcharge d'arme : seul le niveau le plus haut compte." },
  libre: { label: 'Se cumule avec tout', hint: 'Se multiplie avec les bonus renforçants, les surcharges et les affaiblissements.' },
  cata: { label: 'Catalyseur', hint: "Effet présent seulement une fois le catalyseur de l'arme débloqué et terminé." },
};
export const CAT_LABELS: Record<BonusCat, string> = {
  arme: 'Armes exotiques', armure: 'Armures exotiques', esprit: 'Objets de classe exotiques', doctrine: 'Doctrines', classe: 'Compétences de classe',
  mod: "Mods d'armure", set: "Sets d'armure", artefact: 'Artefacts', attribut: "Attributs d'arme", origine: "Attributs d'origine",
};

/* ---------- Recherche d'une fiche ---------- */
const key = (s: string) => fold(s).replace(/\s+/g, ' ').trim();
const bySlug = new Map(BONUS.filter((b) => b.slug && b.cat !== 'set').map((b) => [`${b.cat}:${b.slug}`, b]));
const byEn = new Map(BONUS.map((b) => [`${b.cat}:${key(b.nomEn)}`, b]));
const modByFr = new Map(BONUS.filter((b) => b.cat === 'mod').flatMap((b) => [b.nom, ...(b.famille ?? [])].map((n) => [key(n), b] as const)));
/** Les trois armures de la famille Aeon partagent les mêmes effets, au choix du joueur. */
const SECT = BONUS.filter((b) => b.slug === 'secte');
const SPIRITS = BONUS.filter((b) => b.cat === 'esprit');
/** Objets de classe exotiques : deux « Esprits » tirés au sort, propres à la classe pour certains. */
const CLASS_ITEMS = new Set(['Relativism', 'Stoicism', 'Solipsism']);

/** Fiches chiffrées d'une arme ou d'une armure exotique (plusieurs pour les armures à effet au choix). */
export function exoticBonus(kind: 'arme' | 'armure', x: { slug: string; nomEn: string | null }): Bonus[] {
  const own = bySlug.get(`${kind}:${x.slug}`);
  if (own) return [own];
  if (kind === 'armure' && /^Aeon /.test(x.nomEn ?? '')) return SECT;
  return [];
}
export const isClassItem = (nomEn: string | null) => CLASS_ITEMS.has(nomEn ?? '');
export const spirits = () => SPIRITS;
export const bonusEn = (cat: BonusCat, nomEn: string | null | undefined) => (nomEn ? byEn.get(`${cat}:${key(nomEn)}`) : undefined);
/** Aspect, fragment, grenade, mêlée, Super ou compétence de classe. */
export const powerBonus = (nomEn: string | null | undefined) => bonusEn('doctrine', nomEn) ?? bonusEn('classe', nomEn);
export const modBonus = (nomFr: string) => modByFr.get(key(nomFr));

/* ---------- Lecture d'une valeur ---------- */
/** « +80 / 160 / 240 / 320 / 400 % » → paliers ; sinon null. */
export function steps(v: string | undefined): { pre: string; list: string[]; post: string } | null {
  const m = v?.match(/^([+−×]?)\s?(\d+(?:[\u00a0\u202f ,]\d+)*(?: \/ \d+(?:[\u00a0\u202f ,]\d+)*)+)(?!\d)(.*)$/);
  if (!m) return null;
  return { pre: m[1], list: m[2].split(' / ').map((x) => x.trim()), post: m[3].trim() };
}
/** Version courte d'une valeur : premier et dernier palier. */
export function shortValue(v: string | undefined): string {
  const s = steps(v);
  if (!s) return v ?? '';
  const unit = s.post.match(/^(%|s\b|PV|m\b)/)?.[0] ?? '';
  return `${s.pre}${s.list[0]} à ${s.list[s.list.length - 1]}${unit ? ` ${unit}` : ''}`;
}
const ORDER: BuffType[] = ['tout', 'melee', 'grenade', 'super', 'capa', 'arme', 'deb', 'dgt', 'rd', 'soin', 'emel', 'egre', 'esup', 'ecla', 'eall', 'stat', 'mun', 'champ', 'effet', 'duree', 'man', 'rech', 'aff'];
/** Les effets chiffrés les plus parlants d'une fiche, pour une carte. */
export function highlights(list: Bonus[], n = 3): Buff[] {
  return list.flatMap((b) => b.effets).filter((x) => x.v && /\d/.test(x.v)).sort((a, b) => ORDER.indexOf(a.t) - ORDER.indexOf(b.t)).slice(0, n);
}
