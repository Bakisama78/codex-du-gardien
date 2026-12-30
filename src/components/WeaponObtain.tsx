import { OBTAIN, obtainKey, sortieLabel, type ExoticWeapon } from '../lib/exotics';
import { guideFor, GUIDES_VERIFIED } from '../lib/guides';
import { pasAPasPour } from '../data/guidesPasAPas';
import { championsOf } from '../lib/champions';
import { ChampionBadge } from './ChampionBadge';

const KIND_LABEL = { wiki: 'Wiki', article: 'Article', video: 'Vidéo' } as const;

/** Source de l'arme et catalyseur (où l'obtenir, comment le débloquer, ce qu'il ajoute). */
export function WeaponObtain({ weapon, compact = false }: { weapon: ExoticWeapon; compact?: boolean }) {
  const c = weapon.catalyseur;
  const guide = guideFor(weapon.slug);
  const champ = championsOf(weapon.slug).length > 0;
  return (
    <dl className={`grid gap-3 rounded-lg border border-line bg-bg/60 p-3 text-sm ${compact ? '' : 'sm:grid-cols-2'}`}>
      <div className={compact ? '' : 'sm:col-span-2'}>
        <dt className="label">Anti-champion</dt>
        {champ ? (
          <dd className="mt-1 flex flex-wrap items-center gap-2"><ChampionBadge slug={weapon.slug} full /><span className="text-xs text-ink-3">Atout intégré à l'arme depuis la mise à jour du 9 juin 2026.</span></dd>
        ) : (
          <dd className="mt-0.5 text-xs text-ink-3">Depuis la mise à jour du 9 juin 2026, chaque arme a un atout anti-champion, mais le jeu ne précise pas lequel dans ses données pour celle-ci : regarde la description de l'arme en jeu.</dd>
        )}
      </div>
      <div>
        <dt className="label">Obtenir l'arme</dt>
        <dd className="mt-0.5 text-ink">{weapon.source ?? <span className="text-ink-3">Source non indiquée par le jeu</span>}</dd>
        <dd className="mt-1 text-xs text-ink-3">{OBTAIN.find((o) => o.key === obtainKey(weapon.source))!.hint}</dd>
        <dd className="mt-1 text-xs text-ink-2">Extension de sortie : <span className="text-ink">{sortieLabel(weapon.sortie) ?? 'non déterminée'}</span>{weapon.emplacement ? ` · Emplacement ${weapon.emplacement.toLowerCase()}` : ''}</dd>
      </div>
      <div>
        <dt className="label">Catalyseur</dt>
        {c ? (
          <dd className="mt-0.5 flex flex-col gap-1">
            <span className="text-ink">{c.obtention ?? <span className="text-ink-3">Source non indiquée par le jeu</span>}</span>
            {c.deblocage && <span className="text-xs text-ink-3">Déblocage : {c.deblocage}</span>}
            {c.effets.map((e) => (
              <span key={e.nom} className="text-xs text-ink-2"><span className="font-semibold text-gold">{e.nom}</span> — {e.description}</span>
            ))}
          </dd>
        ) : (
          <dd className="mt-0.5 text-ink-3">Pas de catalyseur</dd>
        )}
      </div>
      {guide && (
        <div className={compact ? '' : 'sm:col-span-2'}>
          <dt className="label text-gold">Guides</dt>
          <dd className="mt-0.5 flex flex-col gap-1.5">
            <span className="text-xs text-ink-2">{guide.raison}</span>
            {pasAPasPour(weapon.slug) && <a href="#obtenir" className="font-semibold text-gold underline-offset-4 hover:underline">Suivre le guide pas à pas</a>}
            <ul className="flex flex-col gap-1">
              {guide.liens.map((l) => (
                <li key={l.url}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-baseline gap-2 text-sm text-ink underline decoration-ink-3/50 underline-offset-2 hover:text-gold">
                    <span className="rounded border border-line px-1 text-[10px] font-semibold tracking-wide text-ink-3 uppercase no-underline">{KIND_LABEL[l.kind]}</span>
                    {l.label}
                    <span className="sr-only"> (s'ouvre dans un nouvel onglet)</span>
                  </a>
                </li>
              ))}
            </ul>
            <span className="text-[11px] text-ink-3">Liens vérifiés le {GUIDES_VERIFIED}. Les guides peuvent dater d'avant les dernières mises à jour.</span>
          </dd>
        </div>
      )}
    </dl>
  );
}
