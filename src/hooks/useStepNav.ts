import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

/** Suit l'étape affichée à l'écran et permet d'en rejoindre une autre d'un clic. */
export function useStepNav(ids: string[]) {
  const [courante, setCourante] = useState<string | null>(null);
  const navigate = useNavigate();
  const { search } = useLocation();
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

  const montrer = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return false;
    const doux = Math.abs(el.getBoundingClientRect().top) < 2600 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: doux ? 'smooth' : 'auto', block: 'start' });
    (document.getElementById(`${id}-titre`) ?? el).focus({ preventScroll: true });
    return true;
  }, []);

  /** Rejoint une étape ; si un filtre la cache, `sansFiltre` donne l'adresse où elle est visible. */
  const aller = useCallback((id: string, sansFiltre?: string) => {
    const visible = !!document.getElementById(id);
    navigate({ search: visible ? search : sansFiltre ?? '', hash: `#${id}` }, { replace: true, preventScrollReset: true });
    if (visible) montrer(id);
    else attente.current = id;
  }, [navigate, search, montrer]);

  // Étape demandée alors qu'elle était filtrée : on la rejoint dès qu'elle est affichée.
  useEffect(() => {
    if (attente.current && montrer(attente.current)) attente.current = null;
  }, [cle, montrer]);

  return { courante, aller };
}
