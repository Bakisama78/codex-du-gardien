import { useRef } from 'react';
import { CLASSES, type ClassKey } from '../lib/data';
import { useGuardian } from '../hooks/useStore';

const OPTIONS: { key: ClassKey | null; label: string }[] = [{ key: null, label: 'Toutes' }, ...CLASSES];

/**
 * Choix de la classe jouée (Titan, Chasseur, Arcaniste ou toutes), mémorisé sur l'appareil.
 * « select » : version compacte pour l'en-tête ; « chips » : version large pour les pages.
 */
export function GuardianPicker({ variant = 'chips', className = '' }: { variant?: 'select' | 'chips'; className?: string }) {
  const { guardian, setGuardian } = useGuardian();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  if (variant === 'select') {
    return (
      <label className={`flex items-center gap-2 text-sm ${className}`}>
        <span className="font-display font-semibold tracking-wide text-ink-3">Mon gardien</span>
        <select
          value={guardian ?? ''}
          onChange={(e) => setGuardian((e.target.value || null) as ClassKey | null)}
          className="rounded-md border border-line bg-surface px-2 py-1.5 font-display font-semibold text-ink focus-visible:outline-2 focus-visible:outline-gold"
        >
          {OPTIONS.map((o) => <option key={o.label} value={o.key ?? ''}>{o.key ? o.label : 'Toutes les classes'}</option>)}
        </select>
      </label>
    );
  }

  const index = OPTIONS.findIndex((o) => o.key === guardian);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + OPTIONS.length) % OPTIONS.length;
    setGuardian(OPTIONS[n].key);
    refs.current[n]?.focus();
  };
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span id="gardien-label" className="label">Je joue</span>
      <div role="radiogroup" aria-labelledby="gardien-label" className="flex flex-wrap gap-2">
        {OPTIONS.map((o, i) => (
          <button
            key={o.label}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={i === index}
            tabIndex={i === index ? 0 : -1}
            onClick={() => setGuardian(o.key)}
            onKeyDown={(e) => onKey(e, i)}
            className={`chip ${i === index ? 'border-gold! text-gold!' : ''}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
