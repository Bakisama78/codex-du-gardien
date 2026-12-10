import { FAMILY_COLORS, type ArmorSet } from '../lib/data';

interface Props {
  set: ArmorSet;
  pieces: 2 | 4;
  /** undefined : simple affichage ; true/false : état dans le constructeur. */
  active?: boolean;
  compact?: boolean;
}

export function BonusBlock({ set, pieces, active, compact }: Props) {
  const name = pieces === 2 ? set.bonus2Fr : set.bonus4Fr;
  const nameEn = pieces === 2 ? set.bonus2_nom : set.bonus4_nom;
  const effect = pieces === 2 ? set.bonus2_effet : set.bonus4_effet;
  const color = FAMILY_COLORS[set.family];
  const dim = active === false;
  return (
    <div
      className={`relative overflow-hidden rounded-xl border bg-surface-2/60 transition-opacity duration-200 ${compact ? 'p-3' : 'p-5'} ${dim ? 'border-line opacity-70' : 'border-line'}`}
      style={!dim ? { borderColor: `${color}40` } : undefined}
    >
      <span className="absolute inset-y-0 left-0 w-[3px]" style={{ background: dim ? '#262D3A' : color }} aria-hidden="true" />
      <div className="flex items-center gap-3">
        <span
          className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border font-display text-lg font-bold"
          style={{ color: dim ? '#9AA4B5' : color, borderColor: dim ? '#262D3A' : `${color}66`, background: dim ? 'transparent' : `${color}12` }}
        >
          {pieces}
        </span>
        <div className="min-w-0">
          <p className="label">
            Bonus {pieces} pièces
            {active === true && <span className="ml-2 text-[#5FD3A6]">· actif</span>}
            {active === false && <span className="ml-2">· inactif</span>}
          </p>
          <h4 className={`truncate font-bold ${compact ? 'text-base' : 'text-xl'}`}>{name}</h4>
          {nameEn !== name && <p className="truncate text-xs text-ink-3" lang="en">{nameEn}</p>}
        </div>
      </div>
      <p className={`mt-3 leading-relaxed text-ink-2 ${compact ? 'text-sm' : 'text-[15px]'}`}>{effect}</p>
    </div>
  );
}
