import { Link } from 'react-router';
import { CHAMPIONS, championByKey, type ChampionKey } from '../lib/champions';
import { FARM_FILTERS, type ChampionPlan as Plan, type ChampionWeapon, type FarmKey } from '../lib/championPlan';
import { activityLabel } from '../lib/legendaries';
import { lootHref } from '../lib/loot';
import { ElementBadge } from './ElementBadge';
import { ChampionBadge } from './ChampionBadge';

function KeyBadge({ k }: { k: ChampionKey }) {
  const c = championByKey(k);
  return (
    <span className="inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-xs font-semibold" style={{ borderColor: `${c.color}80`, color: c.color }} title={`${c.type.nom} : efficace contre les champions ${c.label}`}>
      {c.type.icon && <img src={c.type.icon} alt="" className="h-4 w-4" />}
      {c.label}
    </span>
  );
}

const where = (w: ChampionWeapon) => w.activites[0] ? activityLabel(w.activites[0]) : '';
const lootLink = (w: ChampionWeapon) => (w.activites[0] ? lootHref(w.activites[0]) : '/butin');

/** Filtre de provenance des armes légendaires (monde et vendeurs, Conquêtes, raids et donjons). */
export function FarmFilter({ farm, onFarm }: { farm: FarmKey; onFarm: (k: FarmKey) => void }) {
  return (
    <div role="group" aria-label="Provenance des armes légendaires" className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-ink-3">Armes :</span>
      {FARM_FILTERS.map((f) => (
        <button key={f.key} type="button" aria-pressed={farm === f.key} title={f.hint} onClick={() => onFarm(f.key)}
          className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${farm === f.key ? 'border-gold bg-gold/15 text-gold' : 'border-line text-ink-2 hover:border-ink-3/60'}`}>
          {f.label}
        </button>
      ))}
      <span className="text-xs text-ink-3">{FARM_FILTERS.find((f) => f.key === farm)?.hint}</span>
    </div>
  );
}

/** Trois armes (une par emplacement) pour étourdir les trois types de Champion, avec d'autres choix. */
export function ChampionPlan({ plan, id, farm, onFarm }: { plan: Plan; id: string; /** Provenance des armes, et son changement. */ farm?: FarmKey; onFarm?: (k: FarmKey) => void }) {
  const full = plan.missing.length === 0;
  return (
    <section aria-labelledby={id} className="panel flex flex-col gap-4 p-5">
      <div>
        <h3 id={id} className="text-2xl font-bold">Anti-champions · {full ? 'les 3 types couverts' : `${3 - plan.missing.length} types sur 3`}</h3>
        <p className="text-sm text-ink-3">
          Depuis la mise à jour du 9 juin 2026, chaque arme légendaire étourdit un type de Champion selon son armature. Les armes viennent des raids, donjons, Conquêtes, du butin du monde et des vendeurs.
          Avec ces trois armes, tu réponds à la Barrière, au Surchargé et à l'Implacable, quelle que soit l'activité.
        </p>
      </div>
      {onFarm && <FarmFilter farm={farm ?? 'tout'} onFarm={onFarm} />}
      <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {CHAMPIONS.map((c) => (
          <li key={c.key} className="flex items-center gap-2">
            <KeyBadge k={c.key} />
            <span className={plan.cover[c.key].length ? 'text-ink-2' : 'text-[#FF8A80]'}>{plan.cover[c.key].length ? plan.cover[c.key].join(' + ') : 'non couvert'}</span>
          </li>
        ))}
      </ul>
      <ul className="grid gap-3 md:grid-cols-3">
        {plan.slots.map((s) => (
          <li key={s.emplacement} className={`flex gap-3 rounded-lg border p-3 ${s.exotic ? 'border-gold/50 bg-surface-2' : 'border-line'}`}>
            {(s.exotic?.icon ?? s.legendary?.icon) && <img src={(s.exotic?.icon ?? s.legendary?.icon)!} alt="" className="h-14 w-14 shrink-0 rounded border border-line" loading="lazy" />}
            <div className="min-w-0">
              <p className="label">{s.emplacement}{s.exotic ? ' · exotique' : ''}</p>
              {s.exotic ? (
                <>
                  <p className="font-display text-lg leading-tight font-bold">{s.exotic.nom}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-3">{s.exotic.type} <ElementBadge element={s.exotic.element} /> <ChampionBadge slug={s.exotic.slug} /></p>
                </>
              ) : s.legendary ? (
                <>
                  <p className="font-display text-lg leading-tight font-bold">{s.legendary.nom}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-3">{s.legendary.type} <ElementBadge element={s.legendary.element} /> {s.legendary.champions.map((k) => <KeyBadge key={k} k={k} />)}</p>
                  {s.legendary.armature && <p className="mt-1 text-xs text-ink-3">Armature : {s.legendary.armature}</p>}
                  <p className="mt-0.5 text-xs text-ink-2">Où : <Link to={lootLink(s.legendary)} className="underline underline-offset-2 hover:text-gold">{where(s.legendary)}</Link></p>
                </>
              ) : <p className="text-sm text-ink-3">Au choix</p>}
            </div>
          </li>
        ))}
      </ul>
      <details className="group">
        <summary className="cursor-pointer text-sm font-semibold text-gold">Autres armes possibles, par champion</summary>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          {CHAMPIONS.map((c) => (
            <div key={c.key}>
              <p className="mb-1"><KeyBadge k={c.key} /></p>
              {plan.others[c.key].length === 0 ? <p className="text-xs text-ink-3">Pas d'autre arme de cette provenance pour ces emplacements.</p> : (
                <ul className="flex flex-col gap-1.5 text-sm">
                  {plan.others[c.key].map((w) => (
                    <li key={w.nom}>
                      <span className="font-semibold">{w.nom}</span> <span className="text-xs text-ink-3">· {w.type} · {w.emplacement}{w.element && w.element !== 'Cinétique' ? ` · ${w.element}` : ''} · <Link to={lootLink(w)} className="underline underline-offset-2 hover:text-gold">{where(w)}</Link></span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </details>
    </section>
  );
}
