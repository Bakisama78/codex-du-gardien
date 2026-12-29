import raw from '../data/artefact.json';
import { asset, fold } from './base';
import { WORD_BY_LABEL } from './doctrines';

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

export interface ArtifactPick { mod: ArtifactMod; colonne: number; raisons: string[] }
export interface ArtifactAdvice { artifact: Artifact; score: number; picks: ArtifactPick[]; /** Types d'arme du build : un attribut réservé à un autre type d'arme n'est jamais proposé. */ types: string[] }

/** Vrai si l'attribut sert avec ces armes (attribut sans type d'arme, ou type présent dans le build). */
export const fitsWeapons = (mod: ArtifactMod, types: string[]) => !mod.armes.length || mod.armes.some((t) => types.includes(t));

/**
 * Artefacts classés pour une arme : un artefact gagne des points s'il met en avant l'élément ou le type
 * de l'arme, et pour chaque attribut lié à cet élément ou à ce type.
 */
export function artifactAdviceFor(weapon: { element: string | null; type: string; doctrine?: string | null; words?: string[]; /** Autres armes du build (légendaires conseillées…). */ types?: string[] }): ArtifactAdvice[] {
  const types = [...new Set([weapon.type, ...(weapon.types ?? [])].filter(Boolean))];
  const doctrine = weapon.doctrine && weapon.doctrine !== weapon.element ? weapon.doctrine : null;
  const words = (weapon.words ?? []).map((label) => WORD_BY_LABEL.get(label)).filter((w): w is NonNullable<typeof w> => !!w);
  return ARTIFACTS.map((artifact) => {
    const picks: (ArtifactPick & { score: number })[] = [];
    artifact.colonnes.forEach((c, colonne) => {
      for (const mod of c.mods) {
        // « Tir soutenu » (fusil automatique), « Munitions incendiaires pour fusil » (fusil de précision)… : inutiles sans cette arme.
        if (!fitsWeapons(mod, types)) continue;
        const raisons: string[] = [];
        let score = 0;
        if (weapon.element && mod.elements.includes(weapon.element)) { raisons.push(`élément ${weapon.element}`); score += 3; }
        // La doctrine compte aussi : un attribut « quand vous avez votre doctrine abyssale équipée »…
        if (doctrine && mod.elements.includes(doctrine)) { raisons.push(`doctrine ${doctrine}`); score += 3; }
        const t = mod.armes.find((x) => types.includes(x));
        if (t) { raisons.push(t.toLowerCase()); score += t === weapon.type ? 2 : 1; }
        // …et les effets que la doctrine conseillée utilise (Volatil, Amplificateur, gel, grenades…).
        const f = fold(mod.description);
        const shared = words.filter((w) => w.re.test(f));
        if (shared.length) { raisons.push(shared.map((w) => w.label).join(', ')); score += shared.reduce((n, w) => n + Math.min(w.weight, 2), 0); }
        if (score) picks.push({ mod, colonne, raisons, score });
      }
    });
    picks.sort((a, b) => b.score - a.score || a.colonne - b.colonne);
    const bonus = (weapon.element && artifact.elements.includes(weapon.element) ? 4 : 0) + (doctrine && artifact.elements.includes(doctrine) ? 3 : 0) + (artifact.armes.includes(weapon.type) ? 4 : 0);
    return { artifact, picks, types, score: bonus + picks.slice(0, 7).reduce((n, p) => n + p.score, 0) };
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

export interface LoadoutSlot { mod: ArtifactMod; raisons: string[] }

/**
 * Sélection de 7 attributs pour une arme dans un artefact, en respectant les emplacements :
 * d'abord les attributs liés à l'élément ou au type de l'arme (les mieux notés), puis des attributs
 * polyvalents (sans élément), des paliers hauts vers les bas. Renvoie la sélection par palier.
 */
export function loadoutFor(advice: ArtifactAdvice): LoadoutSlot[][] {
  const tiers: number[] = [];
  const byTier: LoadoutSlot[][] = [[], [], []];
  const add = (tier: number, slot: LoadoutSlot) => {
    if (byTier[tier].some((s) => s.mod.nomEn === slot.mod.nomEn) || !canAdd(tiers, tier)) return;
    tiers.push(tier);
    byTier[tier].push(slot);
  };
  for (const p of advice.picks) add(p.colonne, { mod: p.mod, raisons: p.raisons });
  for (let tier = 2; tier >= 0; tier--) {
    for (const mod of advice.artifact.colonnes[tier]?.mods ?? []) if (!mod.elements.length && fitsWeapons(mod, advice.types ?? [])) add(tier, { mod, raisons: [] });
  }
  return byTier;
}
