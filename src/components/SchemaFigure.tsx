import type { ReactNode } from 'react';
import { SCHEMAS, type Forme, type Style, type Ton } from '../lib/schemas';

const TONS: Record<Ton, string> = {
  encre: '#c3cad6', gris: '#8792a4', or: '#e0b44c', bleu: '#7fa8ff', vert: '#5fd3a6', rouge: '#ff7a66', violet: '#c58bff', orange: '#f59a4c', blanc: '#f4f6fa',
};
const FOND = '#171d28';
const TRAIT = '#4a566c';
/** Fond opaque posé sous chaque forme : les traits passent derrière. */
const DOS = '#0f131c';

function Texte({ x, y, s, o }: { x: number; y: number; s: string; o: Style }) {
  if (!s) return null;
  const lignes = s.split('\n');
  const taille = o.petit ? 12 : 13;
  const pas = taille + 2;
  return (
    <text
      x={x} textAnchor={o.ancre ?? 'middle'} fontSize={taille} fontWeight={o.gras ? 650 : 500}
      fill={o.ton ? TONS[o.ton] : '#e6eaf1'}
    >
      {lignes.map((l, i) => <tspan key={i} x={x} y={y + taille * 0.36 + (i - (lignes.length - 1) / 2) * pas}>{l}</tspan>)}
    </text>
  );
}

/** Pointe de flèche dessinée à la main : pas de marqueur partagé, donc pas d'identifiant en double sur la page. */
function Pointe({ x, y, dx, dy, c, e }: { x: number; y: number; dx: number; dy: number; c: string; e: number }) {
  const n = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / n, dy / n];
  const t = 6 + e;
  return <path d={`M${x} ${y}L${x - ux * t - uy * t * 0.6} ${y - uy * t + ux * t * 0.6}L${x - ux * t + uy * t * 0.6} ${y - uy * t - ux * t * 0.6}Z`} fill={c} />;
}

function dessine(f: Forme, i: number): ReactNode {
  const c = f.o.ton ? TONS[f.o.ton] : null;
  const tirets = f.o.tirets ? '5 4' : undefined;
  switch (f.k) {
    case 'rect': return (
      <g key={i}>
        <rect x={f.x} y={f.y} width={f.w} height={f.h} rx={f.o.arrondi ?? 8} fill={DOS} />
        <rect x={f.x} y={f.y} width={f.w} height={f.h} rx={f.o.arrondi ?? 8} fill={c && f.o.ton !== 'gris' ? c : FOND} fillOpacity={c && f.o.ton !== 'gris' ? (f.o.plein ? 0.85 : 0.12) : f.o.plein ? 0 : 1} stroke={c ?? TRAIT} strokeWidth={1.4} strokeDasharray={tirets} />
        <Texte x={f.x + f.w / 2} y={f.o.haut ? f.y + 24 : f.y + f.h / 2} s={f.s} o={{ ...f.o, ton: f.o.plein ? undefined : f.o.ton === 'gris' ? 'gris' : undefined }} />
      </g>
    );
    case 'rond': return (
      <g key={i}>
        <circle cx={f.x} cy={f.y} r={f.r} fill={DOS} />
        <circle cx={f.x} cy={f.y} r={f.r} fill={c && f.o.ton !== 'gris' ? c : FOND} fillOpacity={c && f.o.ton !== 'gris' ? (f.o.plein ? 0.85 : 0.12) : 1} stroke={c ?? TRAIT} strokeWidth={1.4} strokeDasharray={tirets} />
        <Texte x={f.x} y={f.y} s={f.s} o={{ ...f.o, ton: undefined }} />
      </g>
    );
    case 'texte': return <Texte key={i} x={f.x} y={f.y} s={f.s} o={f.o} />;
    case 'num': return (
      <g key={i}>
        <circle cx={f.x} cy={f.y} r={13} fill="#0d1017" stroke={c!} strokeWidth={1.8} />
        <Texte x={f.x} y={f.y} s={f.s} o={{ petit: true, gras: true }} />
      </g>
    );
    case 'plaque': return (
      <g key={i}>
        <rect x={f.x - 13} y={f.y - 13} width={26} height={26} rx={4} fill={DOS} />
        <rect x={f.x - 13} y={f.y - 13} width={26} height={26} rx={4} fill={c!} fillOpacity={0.2} stroke={c!} strokeWidth={1.8} />
        <Texte x={f.x} y={f.y} s={f.s} o={{ petit: true, gras: true }} />
      </g>
    );
    case 'boss': return (
      <g key={i}>
        <path d={`M${f.x} ${f.y - 14}L${f.x + 12} ${f.y}L${f.x} ${f.y + 14}L${f.x - 12} ${f.y}Z`} fill={c!} fillOpacity={0.3} stroke={c!} strokeWidth={1.8} />
        <Texte x={f.x} y={f.y + 25} s={f.s} o={{ petit: true, gras: true, ton: f.o.ton }} />
      </g>
    );
    case 'entree': return (
      <g key={i}>
        <path d={`M${f.x} ${f.y - 8}L${f.x + 9} ${f.y + 5}L${f.x - 9} ${f.y + 5}Z`} fill={TONS.blanc} />
        <Texte x={f.x} y={f.y + 16} s={f.s} o={{ petit: true, ton: 'blanc' }} />
      </g>
    );
    case 'trait': {
      const p = f.p;
      const e = f.o.epais ?? 1.8;
      const n = p.length;
      const col = c ?? TONS.encre;
      return (
        <g key={i}>
          <polyline points={p.join(' ')} fill="none" stroke={col} strokeWidth={e} strokeDasharray={tirets} strokeLinejoin="round" strokeLinecap="round" />
          {f.o.fleche && <Pointe x={p[n - 2]} y={p[n - 1]} dx={p[n - 2] - p[n - 4]} dy={p[n - 1] - p[n - 3]} c={col} e={e} />}
          {f.o.fleche === 2 && <Pointe x={p[0]} y={p[1]} dx={p[0] - p[2]} dy={p[1] - p[3]} c={col} e={e} />}
        </g>
      );
    }
    case 'arc': {
      const [x1, y1, cx, cy, x2, y2] = f.p;
      const e = f.o.epais ?? 1.8;
      const col = c ?? TONS.encre;
      return (
        <g key={i}>
          <path d={`M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`} fill="none" stroke={col} strokeWidth={e} strokeDasharray={tirets} strokeLinecap="round" />
          {f.o.fleche && <Pointe x={x2} y={y2} dx={x2 - cx} dy={y2 - cy} c={col} e={e} />}
        </g>
      );
    }
    case 'signe': {
      const col = c ?? TONS.encre;
      const p = { fill: col, fillOpacity: 0.2, stroke: col, strokeWidth: 1.8, strokeLinejoin: 'round' as const };
      if (f.f === 'cercle') return <circle key={i} cx={f.x} cy={f.y} r={f.r} {...p} />;
      if (f.f === 'carre') return <rect key={i} x={f.x - f.r * 0.9} y={f.y - f.r * 0.9} width={f.r * 1.8} height={f.r * 1.8} {...p} />;
      return <path key={i} d={`M${f.x} ${f.y - f.r}L${f.x + f.r} ${f.y + f.r * 0.85}L${f.x - f.r} ${f.y + f.r * 0.85}Z`} {...p} />;
    }
    case 'croix': return <path key={i} d={`M${f.x - f.r} ${f.y - f.r}L${f.x + f.r} ${f.y + f.r}M${f.x + f.r} ${f.y - f.r}L${f.x - f.r} ${f.y + f.r}`} stroke={c ?? TONS.rouge} strokeWidth={2} strokeLinecap="round" />;
  }
}

/** Dessin seul (utilisé aussi par la planche de contrôle). */
export function SchemaDessin({ id }: { id: string }) {
  const s = SCHEMAS[id];
  if (!s) return null;
  return (
    <svg viewBox={`0 0 360 ${s.h}`} role="img" aria-label={`${s.titre}. ${s.lire}`} className="block h-auto w-full font-sans">
      {s.f.map(dessine)}
    </svg>
  );
}

/** Schéma d'un guide : le dessin, son titre et comment le lire. */
export function SchemaFigure({ id, className = '' }: { id: string; className?: string }) {
  const s = SCHEMAS[id];
  if (!s) return null;
  return (
    <figure className={`rounded-lg border border-line bg-bg p-3 sm:p-4 ${className}`}>
      <SchemaDessin id={id} />
      <figcaption className="mt-3 border-t border-line pt-3 text-[13px] leading-relaxed text-ink-3">
        <span className="font-semibold text-ink-2">{s.titre}. </span>{s.lire} <span className="whitespace-nowrap">(Schéma simplifié.)</span>
      </figcaption>
    </figure>
  );
}
