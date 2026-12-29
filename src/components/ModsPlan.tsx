import { PIECE_ENERGY, type ModPick, type ModPlan as Plan } from '../lib/mods';
import { ModBuffs } from './BuffList';

function ModRow({ pick, general = false, weapon = false }: { pick: ModPick; general?: boolean; weapon?: boolean }) {
  return (
    <li className="flex gap-2.5">
      {pick.mod.icon ? <img src={pick.mod.icon} alt="" className="h-10 w-10 shrink-0 rounded border border-line" loading="lazy" /> : <span className="h-10 w-10 shrink-0 rounded border border-line" />}
      <div className="min-w-0">
        <p className="text-sm leading-tight font-semibold">
          {pick.mod.nom}{pick.n > 1 ? ` ×${pick.n}` : ''} {!weapon && <span className="text-xs font-normal text-ink-3">· {pick.mod.cout * pick.n} énergie{general ? ' · mod général' : ''}</span>}
        </p>
        <p className="text-xs text-ink-2">{pick.mod.description}</p>
        {pick.raisons.length > 0 && <p className="text-xs text-[#5FD3A6]">Pour : {pick.raisons.join(', ')}</p>}
        {!weapon && !general && <ModBuffs nom={pick.mod.nom} />}
        {!weapon && pick.mod.pop >= 10 && <p className="text-xs text-ink-3">{pick.mod.pop} % des builds de créateurs</p>}
      </div>
    </li>
  );
}

/** Mods d'armure pièce par pièce et mods d'arme, choisis pour les armes et la doctrine du build. */
export function ModsPlan({ plan, id }: { plan: Plan; id: string }) {
  return (
    <section aria-labelledby={id} className="panel flex flex-col gap-4 p-5">
      <div>
        <h3 id={id} className="text-2xl font-bold">Mods conseillés</h3>
        <p className="text-sm text-ink-3">
          Choisis pour les armes du build (éléments, munitions), ce que la doctrine utilise et les stats à viser, à partir de ce que portent les créateurs de builds.
          Sur chaque pièce : un mod général (+10 en {plan.stats[0]}, ta première stat) et trois mods propres à la pièce, dans les {PIECE_ENERGY} points d'énergie d'une pièce améliorée (11 au palier 5).
        </p>
      </div>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {plan.armure.map((p) => (
          <li key={p.slot} className="rounded-lg border border-line p-3">
            <p className="label mb-2 flex justify-between"><span>{p.label}</span><span className="text-ink-3">{p.cout} / {PIECE_ENERGY} énergie</span></p>
            <ul className="flex flex-col gap-2.5">
              {p.general && <ModRow pick={p.general} general />}
              {p.mods.map((m) => <ModRow key={m.mod.hash} pick={m} />)}
            </ul>
          </li>
        ))}
      </ul>
      {plan.armes.length > 0 && (
        <div>
          <p className="label mb-2">Mods d'arme</p>
          <ul className="grid gap-3 md:grid-cols-3">
            {plan.armes.map((w) => (
              <li key={w.arme} className="rounded-lg border border-line p-3">
                <p className="font-display text-lg leading-tight font-bold">{w.arme}</p>
                <p className="text-xs text-ink-3">{w.type}</p>
                {w.mod ? (
                  <>
                    <ul className="mt-2 flex flex-col gap-2">
                      <ModRow pick={{ mod: w.mod, raisons: [w.raison], n: 1 }} weapon />
                    </ul>
                    {w.alt && <p className="mt-2 text-xs text-ink-2">Autre choix : <span className="font-semibold">{w.alt.nom}</span> — {w.alt.description}</p>}
                  </>
                ) : <p className="mt-2 text-xs text-ink-3">Pas de mod : {w.raison}.</p>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
