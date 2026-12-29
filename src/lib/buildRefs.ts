/* Libellés communs aux builds de créateurs (listes légères comme fiches complètes). */

export type BuildActivity = 'nuit-noire' | 'grand-maitre' | 'conquetes' | 'solo' | 'donjon' | 'raid' | 'boss' | 'quotidien';
export const BUILD_ACTIVITIES: { key: BuildActivity; label: string; hint: string }[] = [
  { key: 'nuit-noire', label: 'Assaut Nuit noire', hint: 'les assauts de la semaine' },
  { key: 'grand-maitre', label: 'Grand-maître et Ultime', hint: 'les deux difficultés les plus hautes' },
  { key: 'conquetes', label: 'Conquêtes', hint: 'missions à malus imposés' },
  { key: 'solo', label: 'Mission solo', hint: 'joué sans équipe' },
  { key: 'donjon', label: 'Donjon', hint: 'un à trois joueurs' },
  { key: 'raid', label: 'Raid', hint: 'six joueurs' },
  { key: 'boss', label: 'Dégâts sur les boss', hint: 'phase de dégâts' },
  { key: 'quotidien', label: 'Au quotidien', hint: 'missions faciles et moyennes' },
];
export const buildActivity = (k: string) => BUILD_ACTIVITIES.find((a) => a.key === k);

export const LEVELS = ['entrainement', 'normal', 'avance', 'expert', 'maitrise', 'grand-maitre', 'ultime'] as const;
export type Level = (typeof LEVELS)[number];
export const LEVEL_LABELS: Record<Level, string> = { entrainement: 'Entraînement', normal: 'Normal', avance: 'Avancé', expert: 'Expert', maitrise: 'Maîtrise', 'grand-maitre': 'Grand-maître', ultime: 'Ultime' };
export const levelRange = (n: readonly string[]) => {
  const [a, b] = n as Level[];
  return a === b || !b ? LEVEL_LABELS[a] : `${LEVEL_LABELS[a]} à ${LEVEL_LABELS[b]}`;
};
/** Vrai si le build couvre cette difficulté. */
export const coversLevel = (n: readonly string[], level: Level) => LEVELS.indexOf(n[0] as Level) <= LEVELS.indexOf(level) && LEVELS.indexOf(level) <= LEVELS.indexOf((n[1] ?? n[0]) as Level);
