import { useEffect } from 'react';

const SITE = 'Le Codex du Gardien';
/** Titre de l'onglet du navigateur : utile dans l'historique, les favoris et pour les lecteurs d'écran. */
export function usePageTitle(titre?: string) {
  useEffect(() => { document.title = titre ? `${titre} – ${SITE}` : `${SITE} – Destiny 2`; }, [titre]);
}
