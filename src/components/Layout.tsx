import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Link, Outlet, ScrollRestoration, useLocation, useNavigation, useOutletContext } from 'react-router';
import { useAncre } from '../hooks/useAncre';
import { ONGLETS, ouSuisJe, type Onglet, type PageNav } from '../lib/nav';
import { GuardianPicker } from './GuardianPicker';
import { Icon } from './Icon';
import { NavLien } from './NavLien';

const chargerRecherche = () => import('./SearchDialog').then((m) => ({ default: m.SearchDialog }));
const SearchDialog = lazy(chargerRecherche);

interface Contexte { /** Ouvre la recherche du site. */ chercher: () => void }
export const useSite = () => useOutletContext<Contexte>();

/** Cadre du site : en-tête et onglets (en bas de l'écran sur téléphone), sous-onglets, page, pied de page. */
export function Layout() {
  const { pathname, search } = useLocation();
  const { onglet, page } = ouSuisJe(pathname, search);
  const loading = useNavigation().state === 'loading';
  const [recherche, setRecherche] = useState<'jamais' | 'ouverte' | 'fermee'>('jamais');
  const chercher = useCallback(() => setRecherche('ouverte'), []);
  const fermer = useCallback(() => setRecherche('fermee'), []);

  useAncre();

  // Ctrl+K (ou ⌘K) partout ; « / » quand on n'est pas déjà en train d'écrire.
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      const ecrit = e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable]');
      const raccourci = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
      if (!raccourci && !(e.key === '/' && !ecrit && !e.ctrlKey && !e.metaKey && !e.altKey)) return;
      e.preventDefault();
      chercher();
    };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, [chercher]);

  return (
    <div className="flex min-h-dvh flex-col pb-[var(--barre-onglets)]">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-md focus:bg-gold focus:px-3 focus:py-2 focus:text-[#1a1407]">
        Aller au contenu
      </a>
      {loading && <div className="chargement fixed inset-x-0 top-0 z-50 h-0.5" role="status" aria-label="Chargement de la page" />}

      <header className="relative z-40 border-b border-line bg-bg lg:sticky lg:top-0 lg:bg-bg/90 lg:backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-3 px-4 sm:px-6 xl:gap-6">
          <Link to="/" className="flex min-w-0 items-center gap-2.5" aria-label="Le Codex du Gardien, accueil">
            <svg className="shrink-0" width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4l10 5.5v8.5c0 5.4-4.3 8.6-10 10-5.7-1.4-10-4.6-10-10V9.5z" fill="none" stroke="#E0B44C" strokeWidth="2.2" strokeLinejoin="round" /><path d="M16 11v10M11 16h10" stroke="#E6EAF1" strokeWidth="2" strokeLinecap="round" /></svg>
            <span className="truncate font-display text-lg font-bold"><span className="max-sm:hidden">Le </span>Codex du Gardien</span>
          </Link>
          <nav aria-label="Onglets" className="hidden h-full shrink-0 lg:block">
            <ul className="flex h-full">
              {ONGLETS.map((o) => <li key={o.key}><OngletHaut o={o} actif={o === onglet} exact={!page || page.to === o.to} /></li>)}
            </ul>
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <button type="button" onClick={chercher} onPointerEnter={() => { void chargerRecherche(); }} aria-label="Chercher dans le site" aria-keyshortcuts="Control+K"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md text-ink-2 transition-colors duration-150 hover:bg-surface-2 hover:text-ink max-xl:w-10 xl:border xl:border-line xl:bg-surface xl:pr-2 xl:pl-3">
              <Icon name="search" size={19} />
              <span className="hidden text-sm xl:inline">Chercher</span>
              <kbd className="ml-3 hidden rounded border border-line bg-bg px-1.5 py-0.5 font-sans text-xs text-ink-3 xl:inline">Ctrl K</kbd>
            </button>
            <GuardianPicker variant="select" />
          </div>
        </div>
      </header>

      <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname + l.search : l.key)} />
      {onglet && onglet.pages.length > 0 && <SousOnglets onglet={onglet} page={page} exact={page?.to.split('?')[0] === pathname} />}
      <main id="contenu" tabIndex={-1} className="flex-1 outline-none lg:scroll-mt-14">
        <Outlet context={{ chercher } satisfies Contexte} />
      </main>

      <footer className="border-t border-line px-4 py-6 text-center text-sm text-ink-3">
        <p>Site de fan, sans lien avec Bungie. Images et noms : Destiny 2 © Bungie, Inc.</p>
        <p className="mt-1"><Link to="/bonus#sources" className="underline underline-offset-4 hover:text-ink">D'où viennent les chiffres</Link></p>
      </footer>

      <BarreDuBas actif={onglet} exact={!page || page.to === onglet?.to} />
      {recherche !== 'jamais' && <Suspense fallback={null}><SearchDialog ouverte={recherche === 'ouverte'} onFermer={fermer} /></Suspense>}
    </div>
  );
}

const courant = (actif: boolean, exact: boolean) => (!actif ? undefined : exact ? 'page' as const : 'true' as const);

/** Onglet de l'en-tête (ordinateur). */
function OngletHaut({ o, actif, exact }: { o: Onglet; actif: boolean; exact: boolean }) {
  return (
    <NavLien to={o.to} courant={courant(actif, exact)}
      className={`relative flex h-full items-center px-2.5 font-display text-[17px] font-semibold whitespace-nowrap transition-colors duration-150 xl:px-3.5 ${actif ? 'text-ink' : 'text-ink-2 hover:text-ink'}`}>
      {o.label}
      {actif && <span aria-hidden="true" className="absolute inset-x-2.5 -bottom-px h-0.5 bg-gold xl:inset-x-3.5" />}
    </NavLien>
  );
}

/** Pages de l'onglet ouvert. */
function SousOnglets({ onglet, page, exact }: { onglet: Onglet; page?: PageNav; exact: boolean }) {
  return (
    <nav aria-label={`Pages de l'onglet ${onglet.label}`} className="border-b border-line bg-surface/50">
      <ul className="defile mx-auto flex max-w-[1400px] overflow-x-auto px-1.5 sm:px-3.5">
        {onglet.pages.map((p) => {
          const actif = p === page;
          return (
            <li key={p.to} className="shrink-0">
              <NavLien to={p.to} courant={courant(actif, exact)}
                className={`relative block px-2.5 py-3 font-display text-[15px] leading-none font-semibold whitespace-nowrap transition-colors duration-150 sm:px-2.5 sm:text-base lg:mr-3 ${actif ? 'text-gold' : p.bientot ? 'text-ink-3 hover:text-ink' : 'text-ink-2 hover:text-ink'}`}>
                {p.court ? <><span className="sm:hidden">{p.court}</span><span className="max-sm:hidden">{p.label}</span></> : p.label}
                {p.bientot && <span className="ml-2 rounded bg-surface-2 px-1.5 py-0.5 font-sans text-xs font-medium text-ink-2 max-sm:sr-only">bientôt</span>}
                {actif && <span aria-hidden="true" className="absolute inset-x-2.5 bottom-0 h-0.5 bg-gold" />}
              </NavLien>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Barre d'onglets du téléphone et de la tablette, toujours sous le pouce. */
function BarreDuBas({ actif, exact }: { actif?: Onglet; exact: boolean }) {
  return (
    <nav aria-label="Onglets" className="fixed inset-x-0 bottom-0 z-40 h-[var(--barre-onglets)] border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
      <ul className="mx-auto flex h-full max-w-2xl px-0.5">
        {ONGLETS.map((o) => {
          const on = o === actif;
          return (
            <li key={o.key} className="flex flex-auto">
              <NavLien to={o.to} courant={courant(on, exact)}
                className={`relative flex w-full flex-col items-center justify-center gap-1 px-1 font-display text-[13px] leading-none font-semibold whitespace-nowrap ${on ? 'text-ink' : 'text-ink-3'}`}>
                {on && <span aria-hidden="true" className="absolute inset-x-2 -top-px h-0.5 bg-gold" />}
                <Icon name={o.icon} size={23} className={on ? 'text-gold' : ''} />
                {o.court ?? o.label}
              </NavLien>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
