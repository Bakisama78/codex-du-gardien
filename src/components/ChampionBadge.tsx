import { championOf } from '../lib/champions';

/** Pastille anti-champion d'une arme exotique (icône officielle + champion visé). */
export function ChampionBadge({ slug, full = false }: { slug: string; full?: boolean }) {
  const c = championOf(slug);
  if (!c) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-xs font-semibold" style={{ borderColor: `${c.color}80`, color: c.color }}
      title={`${c.type.nom} : efficace contre les champions ${c.label}`}>
      {c.type.icon && <img src={c.type.icon} alt="" className="h-4 w-4" />}
      {full ? `${c.type.nom} · anti-${c.label}` : c.label}
    </span>
  );
}
