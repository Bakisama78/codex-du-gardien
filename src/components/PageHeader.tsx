import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { usePageTitle } from '../hooks/usePageTitle';
import { Icon } from './Icon';

/** Titre d'une page et, dessous, ce qu'elle permet de faire. */
export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  usePageTitle(title);
  return (
    <header className="mb-6 max-w-3xl sm:mb-8">
      <h1 className="text-5xl leading-none font-bold sm:text-6xl">{title}</h1>
      {children && <div className="mt-3 max-w-[62ch] text-lg leading-relaxed text-ink-2">{children}</div>}
    </header>
  );
}

/** Retour à la liste d'où vient cette fiche. */
export function BackLink({ to, children, className = '' }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={`inline-flex min-h-8 items-center gap-1 self-start text-sm font-medium text-ink-2 hover:text-gold ${className}`}>
      <Icon name="chevronLeft" size={16} /> {children}
    </Link>
  );
}
