import raw from '../data/artefact.json';
import { asset } from './data';

/** Artefact saisonnier actuel (généré par `npm run artefact` depuis le manifest Bungie). */
export interface ArtifactMod {
  nom: string;
  description: string;
  icon: string | null;
  /** Éléments liés à l'attribut (lus dans son texte). */
  elements: string[];
  /** Types d'armes nommés dans son texte. */
  armes: string[];
  /** Attribut anti-champion. */
  champion: boolean;
}
export interface ArtifactTier { titre: string; points: number; mods: ArtifactMod[] }

const data = raw as unknown as { verifie: string; nom: string; description: string; icon: string | null; depuisProfil: boolean; paliers: ArtifactTier[] };

export const ARTIFACT = {
  ...data,
  icon: asset(data.icon),
  verifie: new Date(data.verifie).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
  paliers: data.paliers.map((p) => ({ ...p, mods: p.mods.map((m) => ({ ...m, icon: asset(m.icon) })) })),
};

export interface ArtifactPick { mod: ArtifactMod; palier: string; raisons: string[] }

/**
 * Attributs conseillés pour une arme : ceux liés à son élément puis ceux qui nomment son type d'arme.
 * Classés par pertinence (élément et type > élément > type), puis par palier.
 */
export function artifactPicksFor(weapon: { element: string | null; type: string }): ArtifactPick[] {
  const picks: (ArtifactPick & { score: number; ordre: number })[] = [];
  ARTIFACT.paliers.forEach((p, ordre) => {
    for (const mod of p.mods) {
      // L'anti-champion est intégré aux armes depuis le 9 juin 2026 : pas besoin de le prendre sur l'artefact.
      if (mod.champion) continue;
      const raisons: string[] = [];
      let score = 0;
      if (weapon.element && mod.elements.includes(weapon.element)) { raisons.push(`élément ${weapon.element}`); score += 2; }
      if (mod.armes.includes(weapon.type)) { raisons.push(weapon.type.toLowerCase()); score += 2; }
      if (score) picks.push({ mod, palier: p.titre, raisons, score: score + (weapon.element && mod.elements.includes(weapon.element) ? 1 : 0), ordre });
    }
  });
  return picks.sort((a, b) => b.score - a.score || a.ordre - b.ordre);
}

/** Attributs sans élément ni type d'arme : utiles quelle que soit l'arme. */
export const GENERIC_MODS = ARTIFACT.paliers.flatMap((p) => p.mods.filter((m) => !m.elements.length && !m.armes.length && !m.champion).map((mod) => ({ mod, palier: p.titre })));
