import raw from '../data/parcours/index.json';
import type { IconName } from '../components/Icon';
import { asset } from './base';

/* Guides des raids et des donjons (générés par `npm run parcours`).
 * Ici, seulement le sommaire ; le texte de chaque guide est un fichier à part, chargé quand on ouvre sa page. */

export type EtapeType = 'chemin' | 'affrontement' | 'coffre' | 'effigie' | 'bonus';
export type Categorie = 'raid' | 'donjon';
export interface Video { id: string; titre: string; auteur: string; langue?: 'en' }
export interface EtapeResume { id: string; type: EtapeType; titre: string; en?: string; ou?: string; solo?: string; /** Coffre qui demande une clé. */ apart?: boolean }
export interface Etape {
  id: string; type: EtapeType; titre: string;
  /** Nom anglais, utile pour chercher une vidéo ou parler avec une équipe. */
  en?: string;
  /** Repère en français (« Avant Shuro Chi »). */
  repere?: string;
  but?: string; ou?: string; schema?: string;
  roles?: string[];
  /** Déroulé dans l'ordre : une action, ou une phase de dégâts. */
  suite?: (string | { dps: string })[];
  mort?: string[]; astuces?: string[]; solo?: string[]; notes?: string[];
  defis?: { nom: string; texte: string }[];
  videos?: Video[];
  apart?: boolean;
}
export interface Guide {
  slug: string; categorie: Categorie; nom: string; image: string | null; intro: string; prep: string[]; etapes: Etape[];
  glyphes?: { nom: string; en: string; desc: string }[];
  videos: Video[]; sources: { nom: string; url: string }[];
}
export interface GuideResume { slug: string; categorie: Categorie; nom: string; image: string | null; intro: string; etapes: EtapeResume[] }

const data = raw as unknown as { verifie: string; guides: GuideResume[] };
export const GUIDES: GuideResume[] = data.guides.map((g) => ({ ...g, image: asset(g.image) }));
export const GUIDES_VERIFIED = new Date(`${data.verifie}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
export const JOUEURS: Record<Categorie, number> = { raid: 6, donjon: 3 };

const fichiers = import.meta.glob<{ default: Guide }>(['../data/parcours/*.json', '!../data/parcours/index.json']);
/** Texte complet d'un guide, ou null si l'activité n'en a pas. */
export async function chargerGuide(slug: string): Promise<Guide | null> {
  const lire = fichiers[`../data/parcours/${slug}.json`];
  if (!lire) return null;
  const g = (await lire()).default;
  return { ...g, image: asset(g.image) };
}

export const TYPES: Record<EtapeType, { nom: string; icon: IconName; couleur: string }> = {
  chemin: { nom: 'Chemin', icon: 'route', couleur: '#C3CAD6' },
  affrontement: { nom: 'Affrontement', icon: 'target', couleur: '#E6EAF1' },
  coffre: { nom: 'Coffre caché', icon: 'chest', couleur: '#E0B44C' },
  effigie: { nom: 'Effigie de pillard', icon: 'idol', couleur: '#C58BFF' },
  bonus: { nom: 'Bonus', icon: 'star', couleur: '#7FC4FF' },
};

/** Ce qu'on peut demander à voir seul : le raccourci vers les chemins, les combats ou les coffres. */
export const VUES: { key: string; label: string; types: EtapeType[] }[] = [
  { key: 'chemins', label: 'Chemins', types: ['chemin'] },
  { key: 'affrontements', label: 'Affrontements', types: ['affrontement'] },
  { key: 'coffres', label: 'Coffres', types: ['coffre'] },
  { key: 'secrets', label: 'Secrets', types: ['effigie', 'bonus'] },
];

/** Rang de chaque affrontement dans son activité (1, 2, 3…). */
export function rangs(etapes: { id: string; type: EtapeType }[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const e of etapes) if (e.type === 'affrontement') m.set(e.id, m.size + 1);
  return m;
}
export const compter = (etapes: { type: EtapeType }[], type: EtapeType) => etapes.filter((e) => e.type === type).length;
export const pluriel = (n: number, un: string, plusieurs = `${un}s`) => `${n} ${n > 1 ? plusieurs : un}`;
