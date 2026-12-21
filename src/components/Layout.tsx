import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { Icon } from './Icon';
import { GuardianPicker } from './GuardianPicker';

const NAV = [
  { to: '/ou-trouver', label: 'Guide pour les nuls' },
  { to: '/sets', label: 'Catalogue' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/exotiques', label: 'Exotiques' },
  { to: '/butin', label: 'Butin' },
  { to: '/artefact', label: 'Artefact' },
  { to: '/envie', label: 'Trouve ton set' },
  { to: '/builder', label: 'Constructeur' },
  { to: '/mes-builds', label: 'Mes builds' },
];

export function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-md focus:bg-gold focus:px-3 focus:py-2 focus:text-[#1a1407]">
        Aller au contenu
      </a>
      <header className="sticky top-0 z-40 border-b border-line/80 bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Le Codex du Gardien, accueil">
            <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4l10 5.5v8.5c0 5.4-4.3 8.6-10 10-5.7-1.4-10-4.6-10-10V9.5z" fill="none" stroke="#E0B44C" strokeWidth="2.2" strokeLinejoin="round" /><path d="M16 11v10M11 16h10" stroke="#E6EAF1" strokeWidth="2" strokeLinecap="round" /></svg>
            <span className="flex flex-col leading-none">
              <span className="font-display text-[10px] font-semibold tracking-[0.3em] text-gold uppercase">Destiny 2</span>
              <span className="font-display text-lg font-bold tracking-[0.06em] whitespace-nowrap">Le Codex du Gardien</span>
            </span>
          </Link>
          <nav aria-label="Navigation principale" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {NAV.map((n) => (
                <li key={n.to}>
                  <NavLink
                    to={n.to}
                    className={({ isActive }) => `relative rounded-md px-2.5 py-2 font-display text-[15px] font-semibold tracking-wide whitespace-nowrap transition-colors duration-150 ${isActive ? 'text-ink after:absolute after:inset-x-2.5 after:-bottom-[9px] after:h-0.5 after:bg-gold' : 'text-ink-3 hover:text-ink'}`}
                  >
                    {n.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <GuardianPicker variant="select" className="hidden 2xl:flex" />
          <button type="button" className="btn btn-ghost xl:hidden" aria-expanded={open} aria-controls="menu-mobile" aria-label="Menu" onClick={() => setOpen((o) => !o)}>
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
        {open && (
          <nav id="menu-mobile" aria-label="Navigation mobile" className="animate-fade-up border-t border-line xl:hidden">
            <ul className="flex flex-col p-2">
              {NAV.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} className={({ isActive }) => `block rounded-md px-3 py-3 font-display text-lg font-semibold ${isActive ? 'bg-surface text-ink' : 'text-ink-2'}`}>
                    {n.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <GuardianPicker className="border-t border-line px-5 py-3" />
          </nav>
        )}
      </header>
      <ScrollRestoration />
      <main id="contenu" className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-line py-6 text-center text-xs text-ink-3">
        Projet personnel non officiel. Images et noms : Destiny 2 © Bungie, Inc.
      </footer>
    </div>
  );
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-2 sm:mb-8">
      {eyebrow && <p className="label text-gold">{eyebrow}</p>}
      <h1 className="text-4xl leading-none font-bold sm:text-5xl">{title}</h1>
      {children && <div className="max-w-2xl text-ink-2">{children}</div>}
    </div>
  );
}
