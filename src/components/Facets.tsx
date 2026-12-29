import type { ReactNode } from 'react';

/** Sur téléphone, les lignes les moins utiles restent repliées derrière ce bouton. */
export function MoreFilters({ open, onToggle, active }: { open: boolean; onToggle: () => void; active: number }) {
  return (
    <button type="button" className="btn btn-ghost self-start text-sm sm:hidden" aria-expanded={open} onClick={onToggle}>
      {open ? 'Moins de filtres' : `Plus de filtres${active ? ` (${active} actif${active > 1 ? 's' : ''})` : ''}`}
    </button>
  );
}

/** Une ligne d'un panneau de filtres : libellé à gauche, choix à droite. */
export function FacetRow({ label, folded = false, children }: { label: string; /** Repliée sur téléphone. */ folded?: boolean; children: ReactNode }) {
  return (
    <div className={`grid gap-2 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:items-start ${folded ? 'max-sm:hidden' : ''}`}>
      <p className="label pt-2">{label}</p>
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>{children}</div>
    </div>
  );
}

export function FacetChip({ on, onClick, color, title, count, children }: { on: boolean; onClick: () => void; color?: string; title?: string; count?: number; children: ReactNode }) {
  return (
    <button type="button" className="chip animate-fade-up" aria-pressed={on} onClick={onClick} title={title}
      style={on && color ? { borderColor: color, color, background: `${color}1a` } : undefined}>
      {children}
      {count !== undefined && <span className="ml-0.5 text-[11px] font-normal text-ink-3 tabular-nums">{count}</span>}
    </button>
  );
}
