import type { ExoticWeapon } from '../lib/exotics';

/** Source de l'arme et catalyseur (où l'obtenir, comment le débloquer, ce qu'il ajoute). */
export function WeaponObtain({ weapon, compact = false }: { weapon: ExoticWeapon; compact?: boolean }) {
  const c = weapon.catalyseur;
  return (
    <dl className={`grid gap-3 rounded-lg border border-line bg-bg/60 p-3 text-sm ${compact ? '' : 'sm:grid-cols-2'}`}>
      <div>
        <dt className="label">Obtenir l'arme</dt>
        <dd className="mt-0.5 text-ink">{weapon.source ?? <span className="text-ink-3">Source non indiquée par le jeu</span>}</dd>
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
    </dl>
  );
}
