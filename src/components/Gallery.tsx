import { useEffect, useRef, useState } from 'react';
import { altText, classLabel, getPiece, PIECES, pieceLabel, type ArmorSet, type ClassKey } from '../lib/data';
import { ArmorImage } from './ArmorImage';
import { ClassToggle } from './ClassToggle';
import { Icon } from './Icon';

interface Props {
  set: ArmorSet;
  cls: ClassKey;
  onClassChange: (c: ClassKey) => void;
}

/** Galerie des rendus complets : onglets de classe, miniatures des 5 pièces, zoom plein écran. */
export function Gallery({ set, cls, onClassChange }: Props) {
  const [index, setIndex] = useState(2); // torse par défaut
  const [zoom, setZoom] = useState(false);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const piece = PIECES[index].key;
  const img = getPiece(set.slug, cls, piece);

  const go = (d: number, focus = false) => {
    const n = (index + d + PIECES.length) % PIECES.length;
    setIndex(n);
    if (focus) thumbs.current[n]?.focus();
  };

  return (
    <section aria-label={`Galerie ${set.set}`} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ClassToggle value={cls} onChange={onClassChange} label="Classe affichée dans la galerie" />
        <p className="text-sm text-ink-3" aria-live="polite">
          {pieceLabel(piece)} · {img?.name ?? 'Pièce introuvable'}
        </p>
      </div>

      <button
        type="button"
        onClick={() => img?.screenshot && setZoom(true)}
        className="group relative block w-full overflow-hidden rounded-xl border border-line text-left"
        aria-label={`Agrandir : ${altText(set.set, piece, cls)}`}
        disabled={!img?.screenshot}
      >
        <ArmorImage
          src={img?.screenshot}
          alt={altText(set.set, piece, cls)}
          ratio="aspect-[16/9]"
          eager
          imgClassName="transition-transform duration-[250ms] group-hover:scale-[1.02]"
          fallbackLabel={`${classLabel(cls)} · ${pieceLabel(piece)} · image indisponible`}
        />
        {img?.screenshot && (
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-md border border-line bg-bg/75 px-2.5 py-1.5 text-xs text-ink-2 backdrop-blur">
            <Icon name="expand" size={14} /> Plein écran
          </span>
        )}
      </button>

      <div role="tablist" aria-label="Pièces de l'armure" className="grid grid-cols-5 gap-2 sm:gap-3">
        {PIECES.map((p, i) => {
          const t = getPiece(set.slug, cls, p.key);
          const on = i === index;
          return (
            <button
              key={p.key}
              ref={(el) => { thumbs.current[i] = el; }}
              type="button"
              role="tab"
              aria-selected={on}
              tabIndex={on ? 0 : -1}
              onClick={() => setIndex(i)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') { e.preventDefault(); go(1, true); }
                if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1, true); }
                if (e.key === 'Enter' && t?.screenshot) setZoom(true);
              }}
              className={`group flex flex-col gap-1.5 rounded-lg border p-1.5 text-left transition-colors duration-150 ${on ? 'border-ink-2/70 bg-surface-2' : 'border-line bg-surface hover:border-ink-3/50'}`}
            >
              <ArmorImage src={t?.icon} alt={altText(set.set, p.key, cls)} ratio="aspect-square" className="rounded-md" />
              <span className={`truncate px-0.5 text-[11px] font-medium sm:text-xs ${on ? 'text-ink' : 'text-ink-3'}`}>{p.label}</span>
            </button>
          );
        })}
      </div>

      {zoom && (
        <Lightbox
          title={altText(set.set, piece, cls)}
          src={img?.screenshot}
          caption={img?.name}
          onClose={() => setZoom(false)}
          onPrev={() => go(-1)}
          onNext={() => go(1)}
        />
      )}
    </section>
  );
}

function Lightbox({ title, src, caption, onClose, onPrev, onNext }: { title: string; src?: string | null; caption?: string; onClose: () => void; onPrev: () => void; onNext: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const handlers = useRef({ onClose, onPrev, onNext });
  handlers.current = { onClose, onPrev, onNext };

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handlers.current.onClose();
      else if (e.key === 'ArrowLeft') handlers.current.onPrev();
      else if (e.key === 'ArrowRight') handlers.current.onNext();
      else if (e.key === 'Tab') {
        // Piège de focus simple dans la boîte de dialogue.
        const f = dialogRef.current?.querySelectorAll<HTMLElement>('button');
        if (!f?.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      opener?.focus();
    };
  }, []);

  return (
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={title} className="animate-fade-up fixed inset-0 z-50 flex flex-col bg-[#06080c]/95 backdrop-blur-sm" onClick={onClose}>
      <div className="flex items-center justify-between gap-4 p-3 sm:p-4" onClick={(e) => e.stopPropagation()}>
        <p className="truncate font-display text-lg font-semibold">{title}{caption && <span className="ml-2 font-sans text-sm font-normal text-ink-3">{caption}</span>}</p>
        <button ref={closeRef} type="button" onClick={onClose} className="btn btn-ghost" aria-label="Fermer (Échap)">
          <Icon name="close" />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-4 sm:px-16">
        {src && <img src={src} alt={title} className="max-h-full max-w-full rounded-lg object-contain" onClick={(e) => e.stopPropagation()} />}
        <button type="button" onClick={(e) => { e.stopPropagation(); onPrev(); }} className="btn absolute top-1/2 left-2 -translate-y-1/2 rounded-full p-2.5 sm:left-4" aria-label="Pièce précédente">
          <Icon name="chevronLeft" />
        </button>
        <button type="button" onClick={(e) => { e.stopPropagation(); onNext(); }} className="btn absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-2.5 sm:right-4" aria-label="Pièce suivante">
          <Icon name="chevronRight" />
        </button>
      </div>
    </div>
  );
}
