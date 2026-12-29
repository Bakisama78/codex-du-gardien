import { useState } from 'react';
import { Link } from 'react-router';
import { classLabel } from '../lib/base';
import { DOCTRINE_COLORS } from '../lib/doctrines';
import { buildActivity, levelRange } from '../lib/buildRefs';
import { buildsUsing, type BuildRef } from '../lib/stats';
import { Icon } from './Icon';

/** Ligne d'un build de créateur : titre, classe et doctrine, auteur, activités, difficulté. */
export function BuildLine({ build: b }: { build: BuildRef }) {
  const color = DOCTRINE_COLORS[b.element];
  return (
    <Link to={`/builds/${b.slug}`} className="group flex h-full flex-col gap-1.5 rounded-lg border border-line p-3 transition-colors hover:border-ink-3/50">
      <p className="flex items-center gap-2 text-[11px] font-semibold" style={{ color }}>
        <span className="h-1.5 w-1.5 rotate-45" style={{ background: color }} aria-hidden="true" />{classLabel(b.classe)} · {b.element}
      </p>
      <p className="font-display text-lg leading-tight font-bold group-hover:text-gold">{b.titre}</p>
      <p className="text-xs text-ink-3">{b.createur}{b.buildBattle ? ' · Build Battle' : ''} · {levelRange(b.niveau)}</p>
      <p className="mt-auto text-xs text-ink-2">{b.activites.map((a) => buildActivity(a)?.label).filter(Boolean).slice(0, 3).join(', ')}</p>
    </Link>
  );
}

/** « Vu dans N builds de créateurs » : les builds relevés qui portent cet exotique. */
export function CreatorBuilds({ kind, slug, nom, id }: { kind: 'arme' | 'armure'; slug: string; nom: string; id: string }) {
  const list = buildsUsing(kind, slug);
  const [all, setAll] = useState(false);
  if (!list.length) return null;
  const shown = all ? list : list.slice(0, 6);
  return (
    <section aria-labelledby={id} className="panel flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 id={id} className="text-2xl font-bold">{list.length === 1 ? 'Vu dans un build de créateur' : `Vu dans ${list.length} builds de créateurs`}</h3>
          <p className="text-sm text-ink-3">Des builds complets publiés avec {nom} : doctrine, mods, stats et enchaînement.</p>
        </div>
        <Link to="/builds" className="btn btn-ghost h-9 text-sm">Tous les builds <Icon name="arrowRight" size={14} /></Link>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{shown.map((b) => <li key={b.slug}><BuildLine build={b} /></li>)}</ul>
      {list.length > 6 && <button type="button" className="btn btn-ghost self-start" onClick={() => setAll(!all)}>{all ? 'Réduire' : `Voir les ${list.length} builds`}</button>}
    </section>
  );
}
