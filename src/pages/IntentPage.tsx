import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { altText, coverPiece } from '../lib/data';
import { searchByIntent } from '../lib/search';
import { PageHeader } from '../components/Layout';
import { ArmorImage } from '../components/ArmorImage';
import { FamilyBadge, FavoriteButton, MetaBadge } from '../components/Badges';
import { Icon } from '../components/Icon';

const EXAMPLES = ['survie épée', 'DPS boss', 'grenades Solaire', 'orbes équipe', 'mêlée Arc', 'munitions lourdes', 'PvP précision'];

export function IntentPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);
  const results = useMemo(() => searchByIntent(q), [q]);
  const top = results[0]?.score ?? 1;

  const submit = (value: string) => setParams(value.trim() ? { q: value.trim() } : {});

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader eyebrow="Trouve ton set" title="Quelle est ton envie ?">
        Décris ce que tu veux jouer. Les sets sont classés selon les mots-clés trouvés dans leur build, leurs effets et leurs noms.
      </PageHeader>

      <form role="search" onSubmit={(e) => { e.preventDefault(); submit(text); }} className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="envie" className="sr-only">Ton envie</label>
        <div className="relative flex-1">
          <Icon name="search" className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
          <input id="envie" value={text} onChange={(e) => setText(e.target.value)} placeholder="ex. survie épée, DPS boss, grenades Solaire" className="input h-12 pl-10 text-base" autoFocus />
        </div>
        <button type="submit" className="btn btn-primary h-12 px-6">Chercher</button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {EXAMPLES.map((ex) => (
          <button key={ex} type="button" className="chip" aria-pressed={q === ex} onClick={() => { setText(ex); submit(ex); }}>{ex}</button>
        ))}
      </div>

      <div className="mt-10" aria-live="polite">
        {!q ? null : results.length === 0 ? (
          <div className="panel px-6 py-12 text-center">
            <p className="font-display text-2xl font-semibold">Aucun set pour « {q} ».</p>
            <p className="mt-1 text-ink-3">Essaie un mot plus général : survie, grenades, orbes, épée, boss…</p>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-ink-3">{results.length} set{results.length > 1 ? 's' : ''} pour « {q} »</p>
            <ol className="flex flex-col gap-3">
              {results.slice(0, 20).map((m, i) => {
                const { piece, img } = coverPiece(m.set.slug, 'titan');
                const pct = Math.round((m.score / top) * 100);
                return (
                  <li key={m.set.slug} className="animate-fade-up group panel relative flex gap-4 p-3 transition-colors duration-200 hover:border-ink-3/40 sm:p-4" style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}>
                    <ArmorImage src={img?.screenshot} alt={altText(m.set.set, piece, 'titan')} ratio="aspect-[4/3]" className="w-28 shrink-0 rounded-lg sm:w-44" imgClassName="transition-transform duration-[250ms] group-hover:scale-105" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-bold text-ink-3">#{i + 1}</span>
                        <FamilyBadge family={m.set.family} />
                        {m.set.meta_s_plus && <MetaBadge />}
                      </div>
                      <h2 className="text-2xl leading-tight font-bold">
                        <Link to={`/sets/${m.set.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-gold">{m.set.set}</Link>
                      </h2>
                      <p className="text-sm text-ink-2"><span className="text-ink-3">Build :</span> {m.set.build} · <span className="text-ink-3">{m.set.bonus4_nom} :</span> {m.set.bonus4_effet}</p>
                      <p className="text-sm text-[#5FD3A6]">Pourquoi : {m.reasons.join(' ; ')}.</p>
                      <div className="mt-auto flex items-center gap-2 pt-1">
                        <div className="h-1 w-28 overflow-hidden rounded-full bg-line" role="meter" aria-label="Pertinence" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                          <div className="h-full rounded-full bg-gold" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-ink-3">{pct} %</span>
                      </div>
                    </div>
                    <FavoriteButton slug={m.set.slug} name={m.set.set} className="relative z-10 shrink-0" />
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>
    </div>
  );
}
