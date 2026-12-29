import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { CREATOR_FACTS, FOCUS_LABELS, STATS, statLines, type StatKey, type StatPlan } from '../lib/stats';

const frList = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} et ${a[a.length - 1]}`);

/** Barre d'une stat de 0 à 200, avec le repère de 100 où les effets supérieurs commencent. */
export function StatBar({ stat, value, max = 200 }: { stat: StatKey; value: number; max?: number }) {
  const s = STATS[stat];
  return (
    <div className="relative h-2 rounded-full bg-surface-2" aria-hidden="true">
      <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: s.color }} />
      <div className="absolute -inset-y-0.5 left-1/2 w-px bg-ink-3/70" />
    </div>
  );
}

export function StatIcon({ stat, size = 28 }: { stat: StatKey; size?: number }) {
  const s = STATS[stat];
  return s.icon ? <img src={s.icon} alt="" width={size} height={size} className="shrink-0" loading="lazy" /> : null;
}

/** « Stats à viser » : les trois à monter avec ce qu'elles rapportent, les trois à sacrifier, et l'armure pour y arriver. */
export function StatsPlan({ plan, id, raisons, origine, armure }: { plan: StatPlan; id: string; /** Raisons propres à ce build, par stat. */ raisons?: Partial<Record<StatKey, ReactNode>>; /** D'où vient l'ordre, si ce n'est pas des créateurs ni de l'exotique. */ origine?: string; /** Armure du build (à la place du conseil général). */ armure?: ReactNode }) {
  const { archetype, tertiaire } = plan.archetype;
  const [first, ...others] = plan.buts;
  const drop = plan.sacrifiees[0];
  return (
    <section aria-labelledby={id} className="panel flex flex-col gap-5 p-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 id={id} className="text-2xl font-bold">Stats à viser</h3>
          <p className="text-sm text-ink-3">
            Ce build fait ses dégâts avec : <span className="font-semibold text-ink-2">{FOCUS_LABELS[plan.focus].toLowerCase()}</span>.{' '}
            {origine ?? (plan.createurs > 0
              ? `Ordre tiré ${plan.createurs === 1 ? "d'un build de créateur" : `de ${plan.createurs} builds de créateurs`} avec cet exotique.`
              : "Ordre déduit de ce que l'exotique renforce et des habitudes des créateurs pour ce style.")}
          </p>
        </div>
        <Link to="/bonus#stats" className="btn btn-ghost h-9 text-sm">Ce que rapporte chaque point</Link>
      </div>

      <ol className="grid gap-3 lg:grid-cols-3">
        {plan.buts.map((g, i) => {
          const s = STATS[g.stat];
          return (
            <li key={g.stat} className="flex flex-col gap-3 rounded-lg border border-line p-4">
              <div className="flex items-center gap-3">
                <StatIcon stat={g.stat} size={34} />
                <div className="min-w-0 flex-1">
                  <p className="label">{i === 0 ? 'En premier' : i === 1 ? 'Ensuite' : 'Pour finir'}</p>
                  <p className="font-display text-2xl leading-none font-bold">{s.nom}</p>
                </div>
                <p className="font-display text-4xl leading-none font-bold tabular-nums" style={{ color: s.color }}>{g.valeur}</p>
              </div>
              <StatBar stat={g.stat} value={g.valeur} />
              {raisons?.[g.stat] && <p className="text-sm text-ink">{raisons[g.stat]}</p>}
              <ul className="flex flex-col gap-1 text-xs">
                {statLines(g.stat, g.valeur).filter((l) => !/à partir de/.test(l.valeur)).map((l) => (
                  <li key={l.label} className="flex flex-wrap justify-between gap-x-3"><span className="text-ink-3">{l.label}</span><span className="font-semibold tabular-nums" style={{ color: s.color }}>{l.valeur}</span></li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-lg border border-line p-4">
          <p className="label mb-2">L'armure pour y arriver</p>
          {armure ?? <>
          <p className="text-sm text-ink-2">
            Cinq pièces de l'archétype <span className="font-semibold text-ink">{archetype.nom}</span> ({STATS[archetype.principale].nom} + {STATS[archetype.secondaire].nom}), avec <span className="font-semibold text-ink">{STATS[tertiaire].nom}</span> en troisième stat, et cinq mods généraux « {STATS[first.stat].nom} ».
          </p>
          <p className="mt-2 text-sm text-ink-2">
            Avec des pièces de palier 5 améliorées, cela donne {plan.buts.map((g) => `${g.valeur} ${STATS[g.stat].nom}`).join(', ')}. Avec des pièces plus modestes, garder le même ordre : d'abord 100 en {STATS[first.stat].nom}, puis la monter vers 200, puis {frList(others.map((g) => STATS[g.stat].nom))}.
          </p>
          </>}
          <p className="mt-2 text-xs text-ink-3">Un mod « Source de… » ajoute 20 points dans sa stat tant qu'il reste de la charge d'armure (plafond : 200). Inutile donc de viser 200 dans une stat qui a sa Source : 180 suffit.</p>
        </div>
        <div className="rounded-lg border border-line p-4">
          <p className="label mb-2">Ce qu'on sacrifie</p>
          <ul className="flex flex-wrap gap-2">
            {plan.sacrifiees.map((k) => (
              <li key={k} className="inline-flex items-center gap-1.5 rounded-md bg-surface-2 px-2 py-1 text-sm text-ink-2"><StatIcon stat={k} size={18} />{STATS[k].nom}</li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-ink-2">
            {armure ? <>Au palier 5, un réglage retire 5 points à une stat pour les donner à une autre. Sur les {CREATOR_FACTS.reglages} builds de créateurs à réglages, {CREATOR_FACTS.moinsSante} en retirent à la <span className="font-semibold text-ink">Santé</span>.</> : drop === 'sante'
              ? <>La <span className="font-semibold text-ink">Santé</span> part en premier : au palier 5, le réglage lui retire 5 points par pièce pour les donner à {STATS[first.stat].nom}. Sur les {CREATOR_FACTS.reglages} builds de créateurs à réglages, {CREATOR_FACTS.moinsSante} font ce choix.</>
              : <>Au palier 5, le réglage retire 5 points par pièce à une stat inutile (ici {STATS[drop].nom}) pour les donner à {STATS[first.stat].nom}.</>}
          </p>
          <p className="mt-2 text-xs text-ink-3">
            Même en difficulté Grand-maître et Ultime, {CREATOR_FACTS.difficilesSante} builds sur {CREATOR_FACTS.difficiles} seulement visent la Santé : la survie vient des soins, des résistances et du placement. Si tu meurs souvent, 100 en Santé à la place de la troisième stat rend 70 PV par orbe ramassé.
          </p>
        </div>
      </div>
    </section>
  );
}
