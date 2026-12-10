import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FAMILIES, FAMILY_COLORS, SOURCES, TAGS } from '../lib/data';
import { toggleIn, type Filters } from '../hooks/useCatalogFilters';
import { Icon } from './Icon';

interface Props {
  filters: Filters;
  update: (patch: Partial<Filters>, opts?: { replace?: boolean }) => void;
  reset: () => void;
  activeCount: number;
  favCount: number;
}

/** Barre de filtres : ligne compacte sur grand écran, panneau latéral sur mobile. */
export function FilterBar(props: Props) {
  const [open, setOpen] = useState(false);
  const { activeCount } = props;
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <div className="hidden flex-wrap items-center gap-2 lg:flex">
        <FamilyChips {...props} />
        <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
        <Popover label="Source" count={props.filters.sources.length}>
          <SourceList {...props} />
        </Popover>
        <Popover label="Build" count={props.filters.tags.length}>
          <TagList {...props} />
        </Popover>
        <ToggleChips {...props} />
        {activeCount > 0 && (
          <button type="button" onClick={props.reset} className="ml-1 text-sm text-ink-3 underline-offset-4 hover:text-ink hover:underline">
            Réinitialiser
          </button>
        )}
      </div>

      <button type="button" className="btn lg:hidden" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <Icon name="filter" size={16} /> Filtres{activeCount > 0 && <span className="rounded-full bg-gold px-1.5 text-xs font-bold text-[#1a1407]">{activeCount}</span>}
      </button>
      {open && (
        createPortal(<MobilePanel onClose={close} {...props} />, document.body)
      )}
    </>
  );
}

function FamilyChips({ filters, update }: Props) {
  return (
    <div role="group" aria-label="Famille" className="flex flex-wrap gap-2">
      {FAMILIES.map((f) => {
        const on = filters.familles.includes(f.key);
        return (
          <button
            key={f.key}
            type="button"
            aria-pressed={on}
            className="chip"
            style={on ? { borderColor: FAMILY_COLORS[f.key], color: FAMILY_COLORS[f.key] } : undefined}
            onClick={() => update({ familles: toggleIn(filters.familles, f.key) })}
          >
            <span className="h-2 w-2 rounded-full" style={{ background: FAMILY_COLORS[f.key] }} aria-hidden="true" />
            {f.label}
            <span className="text-ink-3">{f.count}</span>
          </button>
        );
      })}
    </div>
  );
}

function ToggleChips({ filters, update, favCount }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className="chip" aria-pressed={filters.meta} onClick={() => update({ meta: !filters.meta })} style={filters.meta ? { borderColor: '#E0B44C', color: '#E0B44C' } : undefined}>
        Méta S+
      </button>
      <button type="button" className="chip" aria-pressed={filters.dispo} onClick={() => update({ dispo: !filters.dispo })} style={filters.dispo ? { borderColor: '#5FD3A6', color: '#5FD3A6' } : undefined}>
        Disponible maintenant
      </button>
      <button type="button" className="chip" aria-pressed={filters.fav} onClick={() => update({ fav: !filters.fav })}>
        <Icon name="star" size={13} filled={filters.fav} /> Favoris <span className="text-ink-3">{favCount}</span>
      </button>
    </div>
  );
}

function SourceList({ filters, update }: Props) {
  return (
    <div className="flex flex-col gap-4">
      {FAMILIES.map((f) => (
        <fieldset key={f.key}>
          <legend className="label mb-2" style={{ color: FAMILY_COLORS[f.key] }}>{f.label}</legend>
          <div className="flex flex-wrap gap-1.5">
            {SOURCES.filter((s) => s.family === f.key).map((s) => (
              <button key={s.source} type="button" className="chip" aria-pressed={filters.sources.includes(s.source)} onClick={() => update({ sources: toggleIn(filters.sources, s.source) })}>
                {s.source}{s.count > 1 && <span className="text-ink-3">{s.count}</span>}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

function TagList({ filters, update }: Props) {
  return (
    <div role="group" aria-label="Tags de build" className="flex flex-wrap gap-1.5">
      {TAGS.map(({ tag, count }) => (
        <button key={tag} type="button" className="chip" aria-pressed={filters.tags.includes(tag)} onClick={() => update({ tags: toggleIn(filters.tags, tag) })}>
          {tag}<span className="text-ink-3">{count}</span>
        </button>
      ))}
    </div>
  );
}

function Popover({ label, count, children }: { label: string; count: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);
  return (
    <div ref={ref}>
      <button type="button" className="chip" aria-expanded={open} aria-controls={id} aria-pressed={count > 0} onClick={() => setOpen((o) => !o)}>
        {label}{count > 0 && <span className="rounded-full bg-ink-2 px-1.5 text-[10px] font-bold text-bg">{count}</span>}
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`}><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
      </button>
      {open && (
        <div id={id} className="animate-fade-up absolute top-full left-4 z-30 mt-1 max-h-[60vh] w-[min(760px,calc(100%-2rem))] sm:left-6 overflow-y-auto rounded-xl border border-line bg-surface p-4 shadow-2xl shadow-black/50">
          {children}
        </div>
      )}
    </div>
  );
}

function MobilePanel({ onClose, ...props }: Props & { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filtres">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="animate-fade-up absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-2xl border-t border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-xl font-bold">Filtres</h2>
          <button ref={closeRef} type="button" className="btn btn-ghost" onClick={onClose} aria-label="Fermer les filtres"><Icon name="close" /></button>
        </div>
        <div className="flex flex-col gap-6 overflow-y-auto p-4">
          <section><h3 className="label mb-2">Famille</h3><FamilyChips {...props} /></section>
          <section><h3 className="label mb-2">Affichage</h3><ToggleChips {...props} /></section>
          <section><h3 className="label mb-2">Build</h3><TagList {...props} /></section>
          <section><h3 className="label mb-2">Source</h3><SourceList {...props} /></section>
        </div>
        <div className="flex gap-2 border-t border-line p-3">
          <button type="button" className="btn flex-1" onClick={props.reset}>Réinitialiser</button>
          <button type="button" className="btn btn-primary flex-1" onClick={onClose}>Voir les résultats</button>
        </div>
      </div>
    </div>
  );
}
