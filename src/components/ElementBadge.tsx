import { ELEMENT_COLORS } from '../lib/exotics';

export function ElementBadge({ element }: { element: string | null }) {
  if (!element) return null;
  const c = ELEMENT_COLORS[element] ?? '#C3CAD6';
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold" style={{ color: c, borderColor: `${c}55`, background: `${c}14` }}>
      <span className="h-1.5 w-1.5 rotate-45" style={{ background: c }} aria-hidden="true" />
      {element}
    </span>
  );
}
