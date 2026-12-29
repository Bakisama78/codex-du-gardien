/** Partie de la page désignée par la fin d'une adresse (« #stats »). */
export function partie(hash: string) {
  try {
    return hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  } catch {
    return null;
  }
}

/** Fait défiler la page jusqu'à une de ses parties et y place le curseur du clavier. Faux si elle n'est pas affichée. */
export function montrer(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  const doux = Math.abs(el.getBoundingClientRect().top) < 2600 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: doux ? 'smooth' : 'auto', block: 'start' });
  const titre = document.getElementById(`${id}-titre`) ?? el;
  if (!titre.hasAttribute('tabindex')) titre.tabIndex = -1;
  titre.focus({ preventScroll: true });
  return true;
}

/**
 * Comme `montrer`, en inscrivant la partie dans l'adresse. Le routeur n'est pas prévenu : il sauterait lui-même
 * à la partie et couperait le défilement.
 */
export function rejoindre(id: string) {
  if (!montrer(id)) return false;
  window.history.replaceState(window.history.state, '', `#${id}`);
  return true;
}
