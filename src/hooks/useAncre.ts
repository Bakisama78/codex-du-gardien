import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { partie, rejoindre } from '../lib/ancres';

/** Amène l'écran sur la partie de page demandée par un lien, là où le routeur seul se tromperait de place. */
export function useAncre() {
  // Liens vers une partie de la page en cours (« #butin »), sauf ceux qui ont déjà leur propre réaction au clic.
  useEffect(() => {
    const clic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const lien = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      const cible = lien && partie(lien.hash);
      if (cible && rejoindre(cible.id)) e.preventDefault();
    };
    document.addEventListener('click', clic);
    return () => document.removeEventListener('click', clic);
  }, []);

  // Page ouverte par son adresse : les polices arrivent un peu après le texte et le décalent.
  // On se recale une fois, sauf si la personne a déjà commencé à faire défiler la page.
  useEffect(() => {
    const { hash } = window.location;
    const [arrivee] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (!hash || arrivee?.type !== 'navigate') return;
    const gestes = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const;
    let libre = true;
    const garder = () => { libre = false; };
    gestes.forEach((g) => window.addEventListener(g, garder, { passive: true }));
    // Les polices ne sont demandées qu'une fois la page dessinée : on attend une image avant de guetter leur arrivée.
    const trame = requestAnimationFrame(() => setTimeout(() => void document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (libre) partie(hash)?.scrollIntoView();
    }))));
    return () => { cancelAnimationFrame(trame); garder(); gestes.forEach((g) => window.removeEventListener(g, garder)); };
  }, []);

  // Fin de l'adresse modifiée à la main : le routeur croit revenir sur la page et y remet l'ancienne place.
  const lieu = useLocation();
  const avant = useRef(lieu);
  useEffect(() => {
    const { pathname, search } = avant.current;
    const change = lieu !== avant.current;
    avant.current = lieu;
    if (change && lieu.key === 'default' && lieu.pathname === pathname && lieu.search === search) partie(lieu.hash)?.scrollIntoView();
  }, [lieu]);
}
