import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { montrer, rejoindre } from '../lib/ancres';

/** Suit l'étape affichée à l'écran et permet d'en rejoindre une autre d'un clic. */
export function useStepNav(ids: string[]) {
  const [courante, setCourante] = useState<string | null>(null);
  const navigate = useNavigate();
  const cle = ids.join('|');
  const attente = useRef<string | null>(null);

  useEffect(() => {
    const liste = cle ? cle.split('|') : [];
    let trame = 0;
    const lire = () => {
      trame = 0;
      // L'étape courante est la dernière dont le haut a dépassé le premier tiers de l'écran.
      const seuil = Math.min(window.innerHeight * 0.35, 280);
      let ici: string | null = null;
      for (const id of liste) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= seuil) ici = id;
      }
      // Tout en bas de la page, la dernière étape peut être trop courte pour remonter jusqu'au repère.
      if (ici && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        const dernier = document.getElementById(liste[liste.length - 1]);
        if (dernier && dernier.getBoundingClientRect().top < window.innerHeight * 0.8) ici = liste[liste.length - 1];
      }
      setCourante(ici);
    };
    const demander = () => { trame ||= requestAnimationFrame(lire); };
    lire();
    window.addEventListener('scroll', demander, { passive: true });
    window.addEventListener('resize', demander);
    return () => {
      window.removeEventListener('scroll', demander);
      window.removeEventListener('resize', demander);
      cancelAnimationFrame(trame);
    };
  }, [cle]);

  /** Rejoint une étape ; si un filtre la cache, `sansFiltre` donne l'adresse où elle est visible. */
  const aller = useCallback((id: string, sansFiltre?: string) => {
    if (rejoindre(id)) return;
    attente.current = id;
    navigate({ search: sansFiltre ?? '', hash: `#${id}` }, { replace: true, preventScrollReset: true });
  }, [navigate]);

  // Étape demandée alors qu'elle était filtrée : on la rejoint dès qu'elle est affichée.
  useEffect(() => {
    if (attente.current && montrer(attente.current)) attente.current = null;
  }, [cle]);

  return { courante, aller };
}
