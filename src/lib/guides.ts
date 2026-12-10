import raw from '../data/guides.json';

/** Guides des exotiques à quête, mission ou catalyseur difficile (généré par `npm run guides`). */
export interface GuideLink { label: string; url: string; kind: 'wiki' | 'article' | 'video' }
export interface Guide { raison: string; liens: GuideLink[] }

const data = raw as unknown as { verifie: string; armes: Record<string, Guide> };
export const GUIDES_VERIFIED = new Date(data.verifie).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
export const guideFor = (slug: string): Guide | undefined => data.armes[slug];
