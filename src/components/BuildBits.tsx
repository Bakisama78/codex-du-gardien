import { Link } from 'react-router';
import { OBTAIN, obtainKey, sortieLabel, type Sortie } from '../lib/exotics';
import { activityLabel, type Legendary } from '../lib/legendaries';
import { ElementBadge } from './WeaponBuild';

/** Comment obtenir un exotique : catégorie, texte du jeu et extension de sortie. */
export function ObtainInfo({ source, sortie }: { source: string | null; sortie: Sortie | null }) {
  const cat = OBTAIN.find((o) => o.key === obtainKey(source))!;
  const ext = sortieLabel(sortie);
  return (
    <dl className="grid gap-3 rounded-lg border border-line bg-bg/60 p-3 text-sm sm:grid-cols-2">
      <div>
        <dt className="label">Comment l'obtenir</dt>
        <dd className="mt-0.5 text-ink">{source ?? <span className="text-ink-3">Source non indiquée par le jeu</span>}</dd>
        <dd className="mt-1 text-xs text-ink-3">{cat.hint}</dd>
      </div>
      <div>
        <dt className="label">Extension de sortie</dt>
        <dd className="mt-0.5 text-ink">{ext ?? <span className="text-ink-3">Non déterminée</span>}</dd>
        <dd className="mt-1 text-xs text-ink-3">Pour une quête, un raid ou un donjon, il faut en général posséder cette extension (ou la clé de donjon).</dd>
      </div>
    </dl>
  );
}

/** Liste d'armes légendaires avec l'activité où les trouver. */
export function LegendaryList({ weapons, empty }: { weapons: Legendary[]; empty: string }) {
  if (!weapons.length) return <p className="panel p-4 text-sm text-ink-3">{empty}</p>;
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {weapons.map((w) => (
        <li key={w.nom} className="panel flex gap-3 p-3">
          {w.icon && <img src={w.icon} alt="" className="h-14 w-14 shrink-0 rounded border border-line" loading="lazy" />}
          <div className="min-w-0">
            <p className="font-display text-lg leading-tight font-bold">{w.nom}</p>
            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-3">{w.type} <ElementBadge element={w.element} /></p>
            <p className="mt-1 text-xs text-ink-2">
              Où : {w.activites.slice(0, 2).map((a, i) => (
                <span key={a.slug}>{i > 0 && ' ou '}<Link to={`/butin${a.categorie === 'raid' ? '' : a.categorie === 'donjon' ? '?vue=donjons' : '?vue=conquetes'}`} className="underline underline-offset-2 hover:text-gold">{activityLabel(a)}</Link></span>
              ))}{w.activites.length > 2 ? ` et ${w.activites.length - 2} autre${w.activites.length > 3 ? 's' : ''}` : ''}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
