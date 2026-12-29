import { useEffect } from 'react';

/**
 * Lien ouvert vers une partie de page (« /bonus#stats ») : les polices arrivent un peu après le texte et le
 * décalent. On se recale une fois, sauf si la personne a déjà commencé à faire défiler la page.
 */
export function useAncre() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const gestes = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const;
    let libre = true;
    const garder = () => { libre = false; };
    gestes.forEach((g) => window.addEventListener(g, garder, { passive: true }));
    // Les polices ne sont demandées qu'une fois la page dessinée : on attend une image avant de guetter leur arrivée.
    const trame = requestAnimationFrame(() => setTimeout(() => void document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (libre) document.getElementById(id)?.scrollIntoView();
    }))));
    return () => { cancelAnimationFrame(trame); garder(); gestes.forEach((g) => window.removeEventListener(g, garder)); };
  }, []);
}
