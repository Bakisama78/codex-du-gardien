import raw from '../data/artefact.json';
import { asset } from './data';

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
export interface ArtifactAdvice { artifact: Artifact; score: number; picks: ArtifactPick[] }

/**
 * Artefacts classés pour une arme : un artefact gagne des points s'il met en avant l'élément ou le type
 * de l'arme, et pour chaque attribut lié à cet élément ou à ce type.
 */
export function artifactAdviceFor(weapon: { element: string | null; type: string }): ArtifactAdvice[] {
  return ARTIFACTS.map((artifact) => {
    const picks: (ArtifactPick & { score: number })[] = [];
    artifact.colonnes.forEach((c, colonne) => {
      for (const mod of c.mods) {
        const raisons: string[] = [];
        let score = 0;
        if (weapon.element && mod.elements.includes(weapon.element)) { raisons.push(`élément ${weapon.element}`); score += 3; }
        if (mod.armes.includes(weapon.type)) { raisons.push(weapon.type.toLowerCase()); score += 2; }
        if (score) picks.push({ mod, colonne, raisons, score });
      }
    });
    picks.sort((a, b) => b.score - a.score || a.colonne - b.colonne);
    const bonus = (weapon.element && artifact.elements.includes(weapon.element) ? 4 : 0) + (artifact.armes.includes(weapon.type) ? 4 : 0);
    return { artifact, picks, score: bonus + picks.slice(0, 7).reduce((n, p) => n + p.score, 0) };
  }).sort((a, b) => b.score - a.score);
}
