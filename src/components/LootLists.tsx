import { Link } from 'react-router';
import { CHAMPIONS } from '../lib/champions';
import { altText, coverPiece, SET_BY_SLUG, type ClassKey } from '../lib/data';
import { LOOT_WEAPONS, WORLD_WEAPONS } from '../lib/loot';
import { ArmorImage } from './ArmorImage';
import { AvailabilityBadge } from './Badges';
import { ElementBadge } from './ElementBadge';

/** Sets d'armure d'une activité. */
export function SetList({ slugs, cls }: { slugs: string[]; cls: ClassKey }) {
  return (
    <ul className="flex flex-col gap-2">
      {slugs.map((slug) => {
        const set = SET_BY_SLUG.get(slug);
        if (!set) return null;
        const { piece, img } = coverPiece(slug, cls);
        return (
          <li key={slug}>
            <Link to={`/sets/${slug}?classe=${cls}`} className="group flex items-center gap-3 rounded-lg border border-line bg-bg/50 p-2 transition-colors duration-150 hover:border-ink-3/40">
              <ArmorImage src={img?.screenshot} alt={altText(set.nom, piece, cls)} ratio="aspect-square" className="w-14 shrink-0 rounded-md" />
              <div className="min-w-0">
                <p className="font-display text-lg leading-tight font-bold group-hover:text-gold">{set.nom}</p>
                <p className="truncate text-xs text-ink-3">{set.bonus2Fr} · {set.bonus4Fr}</p>
                <AvailabilityBadge set={set} className="mt-1" />
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ChampTag({ k }: { k: string }) {
  const c = CHAMPIONS.find((x) => x.key === k);
  if (!c) return null;
  return <span className="inline-flex items-center gap-0.5 font-semibold" style={{ color: c.color }} title={`Étourdit les champions ${c.label}`}>{c.type.icon && <img src={c.type.icon} alt="" className="h-3.5 w-3.5" />}{c.label}</span>;
}

/** Armes d'une activité, les exotiques d'abord. */
export function WeaponGrid({ names }: { names: string[] }) {
  return (
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {names.map((n) => {
        const w = LOOT_WEAPONS[n];
        return (
          <li key={n} className={`flex items-center gap-2.5 rounded-lg border bg-bg/50 p-1.5 ${w?.exotique ? 'border-gold/50' : 'border-line'}`}>
            <ArmorImage src={w?.icon} alt="" ratio="aspect-square" className="w-10 shrink-0 rounded" />
            <div className="min-w-0">
              <p className={`truncate text-sm font-semibold ${w?.exotique ? 'text-gold' : 'text-ink'}`}>{n}{w?.exotique ? ' · exotique' : ''}</p>
              <p className="flex flex-wrap items-center gap-1.5 text-xs text-ink-3">{w?.type}{w?.element && <ElementBadge element={w.element} />}{WORLD_WEAPONS[n]?.champions.map((k) => <ChampTag key={k} k={k} />)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
