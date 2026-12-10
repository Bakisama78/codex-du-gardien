import { useRef } from 'react';
import { CLASSES, type ClassKey } from '../lib/data';

interface Props {
  value: ClassKey;
  onChange: (c: ClassKey) => void;
  label?: string;
  className?: string;
}

/** Bascule Titan / Chasseur / Arcaniste (groupe radio, flèches clavier). */
export function ClassToggle({ value, onChange, label = 'Classe', className = '' }: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + CLASSES.length) % CLASSES.length;
    onChange(CLASSES[n].key);
    refs.current[n]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} className={`inline-flex rounded-lg border border-line bg-surface p-1 ${className}`}>
      {CLASSES.map((c, i) => {
        const on = c.key === value;
        return (
          <button
            key={c.key}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(c.key)}
            onKeyDown={(e) => onKey(e, i)}
            className={`rounded-md px-3 py-1.5 font-display text-sm font-semibold tracking-wide transition-colors duration-150 ${on ? 'bg-surface-2 text-ink shadow-[inset_0_0_0_1px_#2f3746]' : 'text-ink-3 hover:text-ink'}`}
          >
            {c.label}
          </button>
        );
      })}
    </div>
  );
}
