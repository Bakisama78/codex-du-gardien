import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useBonus } from '../hooks/useBonus';
import type { Doctrine } from '../lib/doctrines';
import { statutsDe, type Lie } from '../lib/statuts';
import { BuffList } from './BuffList';

const N = 6;

/** Les statuts de la doctrine : d'où chacun vient, ce qu'il vaut, et ce qui en profite. */
export function Statuts({ doctrine, color }: { doctrine: Doctrine; color: string }) {
  const groupes = useMemo(() => statutsDe(doctrine), [doctrine]);
  const [cle, setCle] = useState(groupes[0]?.statuts[0]?.cle);
  const bonus = useBonus();
  const s = groupes.flatMap((g) => g.statuts).find((x) => x.cle === cle);
  if (!s) return null;
  const fiche = s.fiche ? bonus?.bonusEn('doctrine', s.fiche) : undefined;
  return (
    <section id="doc-statuts" aria-labelledby="doc-statuts-titre" className="scroll-mt-20">
      <h3 id="doc-statuts-titre" className="text-2xl font-bold">Qui donne quoi</h3>
      <p className="mb-4 max-w-3xl text-sm text-ink-3">Un build marche quand une pièce donne un statut et qu'une autre s'en sert. Choisis un statut pour voir les deux côtés.</p>
      <div className="mb-4 flex flex-col gap-x-8 gap-y-3 sm:flex-row sm:flex-wrap">
        {groupes.map((g) => (
          <div key={g.nom} role="group" aria-label={g.nom}>
            <p className="mb-1.5 text-sm text-ink-3">{g.nom}</p>
            <ul className="flex flex-wrap gap-1.5">
              {g.statuts.map((x) => (
                <li key={x.cle}>
                  <button type="button" aria-pressed={x.cle === cle} onClick={() => setCle(x.cle)} className="min-h-9 rounded-md border px-2.5 py-1 text-sm font-semibold transition-colors hover:border-ink-3/60"
                    style={x.cle === cle ? { borderColor: x.color, background: `${x.color}22`, color: x.color } : { borderColor: 'var(--color-line)' }}>{x.nom}</button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_minmax(17rem,20rem)_1fr]" aria-live="polite">
        <div className="order-first rounded-xl border-2 p-4 lg:order-none lg:col-start-2 lg:row-start-1" style={{ borderColor: s.color, background: `${s.color}12` }}>
          <p className="font-display text-2xl leading-tight font-bold" style={{ color: s.color }}>{s.nom}</p>
          {fiche && <div className="mt-2"><BuffList bonus={fiche} /></div>}
          <p className="mt-3 text-sm text-ink-2">{s.regle}</p>
        </div>
        <Cote key={`d${s.cle}`} titre="Ce qui le donne" vide="Aucun pouvoir ni exotique ne le donne directement." l={s.donne} color={color} className="lg:col-start-1 lg:row-start-1" />
        <Cote key={`v${s.cle}`} titre="Ce qui en profite" vide="Rien ne s'en sert de façon particulière : il vaut pour lui-même." l={s.sert} color={color} className="lg:col-start-3 lg:row-start-1" />
      </div>
    </section>
  );
}

function Cote({ titre, vide, l, color, className }: { titre: string; vide: string; l: Lie[]; color: string; className: string }) {
  const [tout, setTout] = useState(false);
  return (
    <div className={className}>
      <h4 className="mb-2 text-lg font-bold">{titre} <span className="text-sm font-normal text-ink-3">{l.length || ''}</span></h4>
      {l.length ? (
        <ul className="flex flex-col divide-y divide-line/70">
          {(tout ? l : l.slice(0, N)).map((x) => (
            <li key={x.genre + x.nom} className="flex gap-3 py-2">
              {x.icon && <img src={x.icon} alt="" className="h-9 w-9 shrink-0 rounded" loading="lazy" />}
              <div className="min-w-0 text-sm">
                <p className="leading-tight">{x.href ? <Link to={x.href} className="font-semibold underline-offset-4 hover:text-gold hover:underline">{x.nom}</Link> : <span className="font-semibold">{x.nom}</span>} <span className="text-xs text-ink-3">{x.genre}</span></p>
                <p className="text-ink-2 first-letter:uppercase">{x.phrase}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-ink-3">{vide}</p>}
      {l.length > N && <button type="button" className="mt-2 min-h-9 text-sm font-semibold underline underline-offset-4" style={{ color }} onClick={() => setTout(!tout)}>{tout ? 'Réduire la liste' : `Voir les ${l.length - N} autres`}</button>}
    </div>
  );
}
