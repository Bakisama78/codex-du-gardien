import rawExo from '../data/exotiques.json';
import { asset, fold, type ClassKey, type PieceKey } from './data';

export interface Perk { nom: string; description: string }
/** Saison et extension de sortie (d'après le filigrane de l'icône). */
export interface Sortie { saison: number; saisonNom: string | null; extension: string }
export interface ExoticWeapon {
  hash: number; slug: string; nom: string; nomEn: string | null; type: string;
  element: string | null; munition: string | null; perks: Perk[]; description: string;
  icon: string | null; screenshot: string | null;
  /** Où obtenir l'arme (Collections). */
  source: string | null;
  catalyseur: Catalyst | null;
  /** Cinétique, Énergétique ou Puissante. */
  emplacement: string | null;
  sortie: Sortie | null;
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
  source: string | null;
  sortie: Sortie | null;
}

const raw = rawExo as unknown as { armes: ExoticWeapon[]; armures: ExoticArmor[] };
const exo = {
  armes: raw.armes.map((w) => ({ ...w, icon: asset(w.icon), screenshot: asset(w.screenshot) })),
  armures: raw.armures.map((a) => ({ ...a, icon: asset(a.icon), screenshot: asset(a.screenshot) })),
};
export const WEAPONS = exo.armes;
export const ARMORS = exo.armures;
export const WEAPON_BY_SLUG = new Map(WEAPONS.map((w) => [w.slug, w]));
export const ARMOR_BY_SLUG = new Map(ARMORS.map((a) => [a.slug, a]));
export const WEAPON_SLOTS = ['Cinétique', 'Énergétique', 'Puissante'];
export const WEAPON_TYPES = [...new Set(WEAPONS.map((w) => w.type))].sort((a, b) => a.localeCompare(b, 'fr'));
/** Extensions dans l'ordre de sortie. */
export const EXTENSIONS = [...new Map([...WEAPONS, ...ARMORS].filter((x) => x.sortie).sort((a, b) => a.sortie!.saison - b.sortie!.saison).map((x) => [x.sortie!.extension, x.sortie!.saison])).keys()];
/** « Rebelles » ou « La Reine Sorcière · Saison des Séraphins » (le nom de saison n'est donné que jusqu'à La Forme Finale). */
export const sortieLabel = (s: Sortie | null) => (!s ? null : s.saisonNom && s.saisonNom !== s.extension && s.saison <= 26 && s.saison > 1 ? `${s.extension} · ${s.saisonNom}` : s.extension);

/* Manières d'obtenir un exotique, d'après le texte « Source » du jeu. */
export type ObtainKey = 'quete' | 'raid' | 'archives' | 'engrammes' | 'concentration' | 'pass' | 'achat' | 'autre';
export const OBTAIN: { key: ObtainKey; label: string; hint: string }[] = [
  { key: 'quete', label: 'Quêtes, missions et exploration', hint: "Une quête, une mission exotique ou une zone à explorer : souvent la plus longue, mais l'exotique est garanti. Regarde le guide sur la fiche quand il y en a un." },
  { key: 'raid', label: 'Raids et donjons', hint: "Butin rare de fin de raid ou de donjon : il faut refaire l'activité, en général avec une équipe." },
  { key: 'archives', label: 'Archives exotiques (Tour)', hint: 'Le jeu les range aux Archives exotiques de la Tour : on les récupère là-bas.' },
  { key: 'engrammes', label: 'Engrammes exotiques (butin aléatoire)', hint: 'Au hasard : engrammes exotiques et récompense rare des activités sur les destinations.' },
  { key: 'concentration', label: "Concentration d'armure exotique", hint: "On choisit la pièce d'armure exotique à obtenir en concentrant un engramme exotique." },
  { key: 'pass', label: 'Pass de saison ou de récompenses', hint: 'Récompense de pass : seulement pendant la saison concernée, sinon à chercher ailleurs (Archives, engrammes).' },
  { key: 'achat', label: 'Précommande ou édition spéciale', hint: "Offert avec une précommande ou une édition d'extension." },
  { key: 'autre', label: 'Autres', hint: 'Source particulière : regarde le texte exact.' },
];
export function obtainKey(source: string | null): ObtainKey {
  const t = fold(source ?? '');
  if (!t) return 'autre';
  if (/precommande|edition|deluxe/.test(t)) return 'achat';
  if (/\bpass\b/.test(t)) return 'pass';
  if (/concentration/.test(t)) return 'concentration';
  if (/archives exotiques/.test(t)) return 'archives';
  if (/engrammes exotiques/.test(t)) return 'engrammes';
  if (/\braid\b|donjon|dernier voeu|^equilibre$/.test(t)) return 'raid';
  if (/quete|mission|defi|campagne|exploration|secteurs|hote|forteresse|malchance|opus|monument|episode|saison des|chasses|^rebelles$|^renegats$|confins du destin/.test(t)) return 'quete';
  return 'autre';
}

export const ELEMENT_COLORS: Record<string, string> = {
  Cinétique: '#C3CAD6', 'Cryo-électrique': '#7CC7FF', Solaire: '#FF9F5A', Abyssal: '#B38BFF', Stase: '#5C8CFF', Filobscur: '#4FD18B',
};
export const ELEMENTS = Object.keys(ELEMENT_COLORS);
export const AMMOS = ['Principale', 'Spéciale', 'Lourde'];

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
