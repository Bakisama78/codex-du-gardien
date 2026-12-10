import type { ArmorSet } from '../lib/data';
import { availabilityOf, STATUS_COLOR } from '../lib/availability';
import { FAMILY_COLORS, familyLabel, type FamilyKey } from '../lib/data';
import { Icon } from './Icon';
import { useFavorites } from '../hooks/useStore';

export function FamilyBadge({ family, className = '' }: { family: FamilyKey; className?: string }) {
  const c = FAMILY_COLORS[family];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${className}`}
      style={{ color: c, borderColor: `${c}55`, background: `${c}14` }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: c }} aria-hidden="true" />
      {familyLabel(family)}
    </span>
  );
}

export function MetaBadge({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border border-gold/60 bg-[#2a2210] px-1.5 py-0.5 font-display text-xs font-bold tracking-wider text-gold ${className}`}
      title="Méta S+"
    >
      S+
    </span>
  );
}

export function TagChip({ tag }: { tag: string }) {
  return <span className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-ink-2">{tag}</span>;
}

export function FavoriteButton({ slug, name, className = '', withLabel = false }: { slug: string; name: string; className?: string; withLabel?: boolean }) {
  const { isFav, toggle } = useFavorites();
  const on = isFav(slug);
  return (
    <button
      type="button"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(slug); }}
      aria-pressed={on}
      aria-label={on ? `Retirer ${name} des favoris` : `Ajouter ${name} aux favoris`}
      className={withLabel ? `btn ${on ? 'border-gold/60 text-gold' : ''} ${className}` : `grid h-9 w-9 place-items-center rounded-full border border-line bg-bg/70 backdrop-blur transition-colors duration-150 hover:border-gold/60 ${on ? 'text-gold' : 'text-ink-2'} ${className}`}
    >
      <Icon name="star" filled={on} size={withLabel ? 16 : 17} />
      {withLabel && (on ? 'Favori' : 'Ajouter aux favoris')}
    </button>
  );
}

/** Disponibilité actuelle d'un set (pastille colorée + libellé court). */
export function AvailabilityBadge({ set, className = '' }: { set: ArmorSet; className?: string }) {
  const a = availabilityOf(set);
  const c = STATUS_COLOR[a.status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${className}`} style={{ color: c, borderColor: `${c}55`, background: `${c}12` }} title={a.where}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: c }} aria-hidden="true" />
      {a.short}
    </span>
  );
}
