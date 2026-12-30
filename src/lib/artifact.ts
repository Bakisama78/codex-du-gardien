import raw from '../data/artefact.json';
import { THEMES } from '../data/liens/themes';
import type { Lien } from '../data/liens/types';
import { asset } from './base';
import { dire, type Piece } from './liens';
import { attributsPour } from './montage';

/** Les 7 artefacts du « Monument des Triomphes » (généré par `npm run artefact`). */
export interface ArtifactMod {
  nom: string;
  nomEn: string;
  description: string;
  icon: string | null;
  /** Éléments liés à l'attribut (lus dans son texte). */
  elements: string[];
  /** Types d'armes nommés dans son texte. */
  armes: string[];
  /** L'attribut parle des champions. */
  champion: boolean;
}
export interface ArtifactColumn { titre: string; mods: ArtifactMod[] }
export interface Artifact {
  slug: string;
  nom: string;
  nomEn: string;
  origine: string;
  description: string;
  icon: string | null;
  /** Éléments et armes mis en avant par l'artefact. */
  elements: string[];
  armes: string[];
  /** Artefact actif sur le compte lu au moment de la génération. */
  actif: boolean;
  colonnes: ArtifactColumn[];
}

const data = raw as unknown as { verifie: string; source: string; artefacts: Artifact[] };

export const ARTIFACTS_VERIFIED = new Date(data.verifie).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
export const ARTIFACTS_SOURCE = data.source;
export const ARTIFACTS: Artifact[] = data.artefacts.map((a) => ({
  ...a,
  icon: asset(a.icon),
  colonnes: a.colonnes.map((c) => ({ ...c, mods: c.mods.map((m) => ({ ...m, icon: asset(m.icon) })) })),
}));

export interface ArtifactPick { mod: ArtifactMod; colonne: number; score: number; raisons: string[] }
export interface ArtifactAdvice { artifact: Artifact; score: number; picks: ArtifactPick[]; /** Types d'arme du build : un attribut réservé à un autre type d'arme n'est jamais proposé. */ types: string[] }

/** Un build dont on ne connaît que l'élément : tous ses effets, et une arme de cet élément. */
export const contexteElement = (element: string): Piece[] => {
  const cles = Object.entries(THEMES).filter(([, t]) => t.element === element).map(([k]) => k);
  return [{ nom: '', liens: cles.flatMap((k): Lien[] => [['d', k, '', 2], ['v', k, '', 2]]), arme: { slug: '', type: '', element: element === 'Prismatique' ? null : element, munition: null } }];
};

/** Vrai si l'attribut sert avec ces armes (attribut sans type d'arme, ou type présent dans le build). */
export const fitsWeapons = (mod: ArtifactMod, types: string[]) => !mod.armes.length || mod.armes.some((t) => types.includes(t));

/**
 * Artefacts classés pour un build : chaque attribut est noté selon ce qu'il apporte aux exotiques, aux armes
 * et à la doctrine déjà choisis. La note de l'artefact est celle des sept attributs qu'on peut vraiment équiper.
 */
export function artifactAdviceFor(contexte: Piece[], types: string[]): ArtifactAdvice[] {
  return ARTIFACTS.map((artifact) => {
    const picks = attributsPour(artifact.colonnes, contexte).filter((p) => fitsWeapons(p.mod, types)).map((p) => ({ mod: p.mod, colonne: p.colonne, score: p.score, raisons: p.raisons.slice(0, 1).map(dire) }));
    const tiers: number[] = [];
    let score = 0;
    for (const p of picks) if (canAdd(tiers, p.colonne)) { tiers.push(p.colonne); score += Math.min(p.score, 12); }
    return { artifact, picks, types, score };
  }).sort((a, b) => b.score - a.score);
}

/**
 * Emplacements de l'artefact (comme en jeu) : 7 au total. Les emplacements 1 et 2 n'acceptent que des
 * attributs ★, les 3 à 5 ★ ou ★★, les 6 et 7 tous les paliers. D'où : 2 attributs ★★★ au plus et
 * 5 attributs ★★ ou ★★★ au plus.
 */
export const SLOT_MAX_TIER = [0, 0, 1, 1, 1, 2, 2] as const;
export const MAX_TOTAL = 7;

/** Vrai si l'on peut ajouter un attribut de ce palier (0 = ★, 1 = ★★, 2 = ★★★) à ceux déjà choisis. */
export function canAdd(tiers: number[], tier: number): boolean {
  const all = [...tiers, tier];
  if (all.length > MAX_TOTAL) return false;
  for (let p = 1; p <= 2; p++) {
    if (all.filter((t) => t >= p).length > SLOT_MAX_TIER.filter((m) => m >= p).length) return false;
  }
  return true;
}

/** Place les attributs choisis dans les 7 emplacements : les plus hauts paliers dans les derniers. */
export function placeInSlots<T extends { tier: number }>(items: T[]): (T | null)[] {
  const slots: (T | null)[] = Array(MAX_TOTAL).fill(null);
  for (const it of [...items].sort((a, b) => b.tier - a.tier)) {
    for (let i = MAX_TOTAL - 1; i >= 0; i--) {
      if (!slots[i] && SLOT_MAX_TIER[i] >= it.tier) { slots[i] = it; break; }
    }
  }
  return slots;
}

/** L'artefact choisi par le joueur s'il apporte quelque chose à ce build, sinon le mieux noté. */
export const artefactRetenu = (advice: ArtifactAdvice[], slug?: string | null): ArtifactAdvice | null =>
  advice.find((a) => a.artifact.slug === slug && a.score > 0) ?? (advice[0]?.score ? advice[0] : null);

export interface LoadoutSlot { mod: ArtifactMod; raisons: string[] }

/**
 * Sélection de 7 attributs pour une arme dans un artefact, en respectant les emplacements :
 * d'abord les attributs liés à l'élément ou au type de l'arme (les mieux notés), puis des attributs
 * polyvalents (sans élément), des paliers hauts vers les bas. Renvoie la sélection par palier.
 */
export function loadoutFor(advice: ArtifactAdvice, dabord: readonly string[] = []): LoadoutSlot[][] {
  const tiers: number[] = [];
  const byTier: LoadoutSlot[][] = [[], [], []];
  const add = (tier: number, slot: LoadoutSlot) => {
    if (byTier[tier].some((s) => s.mod.nomEn === slot.mod.nomEn) || !canAdd(tiers, tier)) return;
    tiers.push(tier);
    byTier[tier].push(slot);
  };
  // Ceux que l'auteur du build a équipés, du palier le plus haut au plus bas.
  for (let tier = 2; tier >= 0; tier--) for (const mod of advice.artifact.colonnes[tier]?.mods ?? []) if (dabord.includes(mod.nomEn ?? '')) add(tier, { mod, raisons: advice.picks.find((p) => p.mod === mod)?.raisons ?? [] });
  for (const p of advice.picks) add(p.colonne, { mod: p.mod, raisons: p.raisons });
  for (let tier = 2; tier >= 0; tier--) {
    for (const mod of advice.artifact.colonnes[tier]?.mods ?? []) if (!mod.elements.length && fitsWeapons(mod, advice.types ?? [])) add(tier, { mod, raisons: [] });
  }
  return byTier;
}
