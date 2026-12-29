import { FAMILY_COLORS, type ArmorSet } from '../lib/data';
import { SetBuffs } from './BuffList';

export function BonusBlock({ set, pieces }: { set: ArmorSet; pieces: 2 | 4 }) {
  const name = pieces === 2 ? set.bonus2Fr : set.bonus4Fr;
  const nameEn = pieces === 2 ? set.bonus2_nom : set.bonus4_nom;
  const effect = pieces === 2 ? set.bonus2_effet : set.bonus4_effet;
  const color = FAMILY_COLORS[set.family];
  return (
    <div className="relative overflow-hidden rounded-xl border bg-surface-2/60 p-5" style={{ borderColor: `${color}40` }}>
      <span className="absolute inset-y-0 left-0 w-[3px]" style={{ background: color }} aria-hidden="true" />
      <div className="flex items-center gap-3">
        <span
          className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border font-display text-lg font-bold"
          style={{ color, borderColor: `${color}66`, background: `${color}12` }}
        >
          {pieces}
        </span>
        <div className="min-w-0">
          <p className="label">Bonus {pieces} pièces</p>
          <h4 className="truncate text-xl font-bold">{name}</h4>
          {nameEn !== name && <p className="truncate text-xs text-ink-3" lang="en">{nameEn}</p>}
        </div>
      </div>
      <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{effect}</p>
      <SetBuffs nomEn={nameEn} />
    </div>
  );
}
