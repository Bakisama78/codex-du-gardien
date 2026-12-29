import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { precharger } from '../lib/pages';

/** Lien de navigation : la page visée commence à se charger dès qu'on s'en approche. */
export function NavLien({ to, courant, className, style, children }: { to: string; courant?: 'page' | 'true'; className?: string; style?: React.CSSProperties; children: ReactNode }) {
  const approche = () => precharger(to);
  return (
    <Link to={to} aria-current={courant} className={className} style={style} onPointerEnter={approche} onPointerDown={approche} onFocus={approche}>
      {children}
    </Link>
  );
}
