import { useState } from 'react';

interface Props {
  src?: string | null;
  alt: string;
  /** Classe Tailwind de ratio, ex. aspect-[4/3]. */
  ratio?: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  /** Texte affiché sur le visuel de remplacement. */
  fallbackLabel?: string;
}

/** Image d'armure : ratio constant, skeleton pendant le chargement, remplacement élégant si absente ou cassée. */
export function ArmorImage({ src, alt, ratio = 'aspect-[4/3]', className = '', imgClassName = '', eager, fallbackLabel }: Props) {
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>(src ? 'loading' : 'error');
  const [prevSrc, setPrevSrc] = useState(src);
  if (src !== prevSrc) {
    setPrevSrc(src);
    setState(src ? 'loading' : 'error');
  }

  return (
    <div className={`relative overflow-hidden bg-surface-2 ${ratio} ${className}`}>
      {state === 'loading' && <div className="skeleton absolute inset-0" aria-hidden="true" />}
      {state === 'error' ? (
        <Placeholder alt={alt} label={fallbackLabel} />
      ) : (
        <img
          src={src!}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState('loaded')}
          onError={() => setState('error')}
          className={`absolute inset-0 h-full w-full object-cover object-[70%_50%] transition-opacity duration-200 ${state === 'loaded' ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
        />
      )}
    </div>
  );
}

function Placeholder({ alt, label }: { alt: string; label?: string }) {
  return (
    <div role="img" aria-label={`${alt} (image indisponible)`} className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_center,#1d2430_0%,#151a23_70%)]">
      <svg viewBox="0 0 120 120" className="h-1/2 max-h-28 w-auto text-line" aria-hidden="true">
        <path d="M60 12l38 18v28c0 24-16 40-38 46-22-6-38-22-38-46V30z" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M60 34v40M44 54h32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {label && <span className="absolute bottom-3 px-3 text-center text-[11px] tracking-[0.14em] text-ink-3 uppercase">{label}</span>}
    </div>
  );
}
