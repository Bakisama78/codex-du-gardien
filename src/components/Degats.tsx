import type { Calcul, Ecarte, PartCalcul } from '../lib/degats';

const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
const nf1 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const POURQUOI: Partial<Record<PartCalcul['f'], string>> = {
  renforcant: 'un seul bonus renforçant compte à la fois', surcharge: 'une seule surcharge compte à la fois', affaiblissement: "seul l'affaiblissement le plus fort compte",
};
export type CalculVu = Pick<Calcul, 'label' | 'arme' | 'parts' | 'min' | 'max'> & { ecartes?: Ecarte[] };

/** Combien ça tape : ce qui s'ajoute, ce qui multiplie, et ce qui ne compte pas. */
export function Degats({ calculs }: { calculs: readonly CalculVu[] }) {
  return (
    <ul className="grid items-start gap-3 lg:grid-cols-2">
      {calculs.map((c) => {
        const melee = c.label === 'Dégâts de mêlée';
        const comp = c.parts.filter((p) => p.f === 'competence');
        const reste = c.parts.filter((p) => p.f !== 'competence');
        const somme = comp.reduce((n, p) => n + p.v, 0);
        const flou = c.max > c.min;
        return (
          <li key={`${c.label}${c.arme ?? ''}`} className="panel flex flex-col gap-3 p-4">
            <div className="flex items-end justify-between gap-3">
              <p className="font-display text-xl leading-tight font-bold">{c.label}{c.arme ? `, ${c.arme}` : ''}</p>
              <p className="shrink-0 font-display text-4xl leading-none font-bold text-gold tabular-nums">×{nf1.format(c.min)}{flou && <span className="text-2xl"> à {nf1.format(c.max)}</span>}</p>
            </div>
            {comp.length > 1 ? (
              <>
                <Bloc titre={flou ? 'Bonus du même genre' : `Ils s'ajoutent entre eux : +${nf.format(somme)} %`} parts={comp} />
                {reste.length > 0 && <Bloc titre={reste.length > 1 ? 'Puis chacun multiplie le résultat' : 'Puis ceci multiplie le résultat'} parts={reste} fois />}
              </>
            ) : <Bloc parts={c.parts} fois titre={c.parts.length > 1 ? 'Chacun multiplie les autres' : undefined} />}
            {flou && <p className="text-xs text-ink-3">Bungie n'a pas publié la règle pour ces bonus-là : le premier chiffre vaut s'ils s'ajoutent, le second s'ils se multiplient.</p>}
            {melee && comp.length > 1 && <p className="text-xs text-ink-3">Règle donnée par Bungie : en mêlée, les bonus s'ajoutent, et la stat Mêlée multiplie le tout.</p>}
            {!!c.ecartes?.length && (
              <div className="rounded-lg bg-surface-2/60 p-3 text-sm">
                <p className="font-semibold">Ne compte pas en plus</p>
                <ul className="mt-1 flex flex-col gap-1 text-ink-2">
                  {c.ecartes.map((p, i) => <li key={i}>{p.nom} (+{nf.format(p.v)} %) : {p.a} est déjà là, et {POURQUOI[p.f] ?? 'les deux ne se cumulent pas'}.</li>)}
                </ul>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Bloc({ titre, parts, fois }: { titre?: string; parts: PartCalcul[]; fois?: boolean }) {
  return (
    <div>
      {titre && <p className="text-xs text-ink-3">{titre}</p>}
      <ul className="flex flex-col divide-y divide-line/70 text-sm">
        {parts.map((p, i) => (
          <li key={i} className="flex items-start justify-between gap-3 py-2">
            <div className="min-w-0"><p className="font-semibold">{p.nom}</p>{p.c && <p className="text-xs text-ink-3">{cap(p.c)}</p>}</div>
            <p className="shrink-0 text-right font-semibold tabular-nums">{fois ? `×${nf.format(1 + p.v / 100)}` : `+${nf.format(p.v)} %`}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
