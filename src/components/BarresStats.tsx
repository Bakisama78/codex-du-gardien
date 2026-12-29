import { STAT_KEYS, STATS, type StatKey } from '../lib/stats';

/** Les six stats en barres sur 200, avec l'objectif du build en trait blanc. */
export function BarresStats({ total, buts }: { total: Partial<Record<StatKey, number>>; buts?: ReadonlyMap<StatKey, number> }) {
  return (
    <ul className="flex flex-col gap-2 text-sm">
      {STAT_KEYS.map((k) => {
        const but = buts?.get(k); const n = total[k] ?? 0;
        return (
          <li key={k}>
            <span className="flex justify-between"><span className="text-ink-2">{STATS[k].nom}</span><span className="tabular-nums"><span className="font-semibold">{n}</span>{but ? <span className="text-ink-3"> / {but}</span> : null}</span></span>
            <span aria-hidden="true" className="relative mt-1 block h-1.5 rounded bg-surface-2"><span className="block h-full rounded" style={{ width: `${Math.min(100, n / 2)}%`, background: STATS[k].color }} />{but ? <span className="absolute -top-0.5 h-2.5 w-0.5 bg-ink" style={{ left: `calc(${Math.min(100, but / 2)}% - 1px)` }} /> : null}</span>
          </li>
        );
      })}
    </ul>
  );
}
