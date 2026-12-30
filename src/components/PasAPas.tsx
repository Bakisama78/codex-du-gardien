import { useState } from 'react';
import { objectifsDe, type GuidePasAPas, type Objectif } from '../data/guidesPasAPas';
import { useLocalStorage } from '../hooks/useLocalStorage';

const RIEN: Record<string, string[]> = {};

/** Guide pas à pas d'un exotique : chaque objet à trouver se coche, et les coches restent sur l'appareil. */
export function PasAPas({ guide, slug, nom }: { guide: GuidePasAPas; slug: string; nom: string }) {
  const [tout, setTout] = useLocalStorage<Record<string, string[]>>('d2a:pas-a-pas', RIEN);
  const faits = new Set(tout[slug] ?? []);
  const cocher = (id: string) => setTout((t) => { const l = t[slug] ?? []; return { ...t, [slug]: l.includes(id) ? l.filter((x) => x !== id) : [...l, id] }; });
  const total = guide.etapes.flatMap(objectifsDe);
  const n = total.filter((o) => faits.has(o.id)).length;
  // À l'ouverture de la page, on déplie la première étape qui n'est pas finie.
  const [depart] = useState(() => guide.etapes.find((e) => objectifsDe(e).some((o) => !faits.has(o.id)))?.id);

  const liste = (l: Objectif[]) => (
    <ul className="divide-y divide-line/70">
      {l.map((o) => {
        const fait = faits.has(o.id);
        return (
          <li key={o.id}>
            <label className="flex cursor-pointer items-start gap-3 py-2.5">
              <input type="checkbox" checked={fait} onChange={() => cocher(o.id)} className="mt-0.5 h-5 w-5 shrink-0 accent-gold" />
              <span className="min-w-0">
                <span className={`block font-semibold ${fait ? 'text-ink-3 line-through' : 'text-ink'}`}>{o.nom}</span>
                <span className={`block max-w-[70ch] text-sm leading-relaxed ${fait ? 'text-ink-3' : 'text-ink-2'}`}>{o.ou}</span>
              </span>
            </label>
          </li>
        );
      })}
    </ul>
  );

  return (
    <section id="obtenir" tabIndex={-1} className="partie outline-none" aria-labelledby="obtenir-titre">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="obtenir-titre" className="text-3xl font-bold">Comment obtenir {nom}</h2>
        <p className="text-sm text-ink-2 tabular-nums" aria-live="polite">{n} sur {total.length} faits
          {n > 0 && <button type="button" onClick={() => setTout((t) => ({ ...t, [slug]: [] }))} className="ml-3 font-semibold text-gold underline-offset-4 hover:underline">Tout décocher</button>}
        </p>
      </div>
      <p className="mt-2 max-w-[70ch] leading-relaxed text-ink-2">{guide.intro}</p>

      <h3 className="mt-5 text-xl font-bold">Avant de commencer</h3>
      <ul className="mt-2 flex max-w-[70ch] list-disc flex-col gap-1.5 pl-5 leading-relaxed text-ink-2 marker:text-gold">
        {guide.avant.map((a) => <li key={a}>{a}</li>)}
      </ul>

      <ol className="panel mt-5 divide-y divide-line">
        {guide.etapes.map((e, i) => {
          const objs = objectifsDe(e);
          const k = objs.filter((o) => faits.has(o.id)).length;
          return (
            <li key={e.id}>
              <details open={e.id === depart} className="group">
                <summary className="flex cursor-pointer list-none items-baseline gap-3 px-4 py-4 hover:bg-surface-2/50 sm:px-5 [&::-webkit-details-marker]:hidden">
                  <span className="font-display text-xl font-bold text-gold tabular-nums">{i + 1}</span>
                  <h3 className="min-w-0 flex-1 text-xl leading-tight font-bold">{e.titre}</h3>
                  <span className={`shrink-0 text-sm tabular-nums ${k === objs.length ? 'font-semibold text-gold' : 'text-ink-3'}`}>{k === objs.length ? 'Terminé' : `${k} sur ${objs.length}`}</span>
                </summary>
                <div className="px-4 pb-5 sm:px-5 sm:pl-11">
                  {e.texte.map((t) => <p key={t} className="mb-2 max-w-[70ch] leading-relaxed text-ink-2">{t}</p>)}
                  {e.objectifs && liste(e.objectifs)}
                  {e.groupes && (
                    <div className="mt-3 grid gap-x-8 gap-y-5 lg:grid-cols-3">
                      {e.groupes.map((g) => (
                        <div key={g.titre}>
                          <h4 className="border-b border-line pb-1.5 text-lg font-bold">{g.titre}</h4>
                          {liste(g.objectifs)}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </details>
            </li>
          );
        })}
      </ol>

      <p className="mt-3 text-sm text-ink-3">
        Tu veux voir les endroits en image ?{' '}
        {guide.sources.map((s, i) => (
          <span key={s.url}>{i > 0 && ' ; '}<a href={s.url} target="_blank" rel="noopener noreferrer" className="text-ink-2 underline decoration-ink-3/50 underline-offset-2 hover:text-gold">{s.label}<span className="sr-only"> (s'ouvre dans un nouvel onglet)</span></a></span>
        ))}. Guide relu le {new Date(guide.verifie).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}.
      </p>
    </section>
  );
}
