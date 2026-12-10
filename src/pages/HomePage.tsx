import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { coverPiece, FAMILIES, FAMILY_COLORS, SETS, type ClassKey } from '../lib/data';
import { SetCard } from '../components/SetCard';
import { ClassToggle } from '../components/ClassToggle';
import { Icon } from '../components/Icon';
import { ArmorImage } from '../components/ArmorImage';
import { useGuardian } from '../hooks/useStore';

const META = SETS.filter((s) => s.meta_s_plus);
const HERO = (() => {
  for (const s of [...META, ...SETS]) {
    for (const c of ['titan', 'arcaniste', 'chasseur'] as ClassKey[]) {
      const { img } = coverPiece(s.slug, c);
      if (img?.screenshot) return { set: s, src: img.screenshot };
    }
  }
  return null;
})();
const EXAMPLES = ['survie épée', 'DPS boss', 'grenades Solaire', 'orbes équipe'];

export function HomePage() {
  const { defaultClass } = useGuardian();
  const [picked, setCls] = useState<ClassKey | null>(null);
  const cls = picked ?? defaultClass;
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const go = (text: string) => navigate(`/envie?q=${encodeURIComponent(text)}`);

  return (
    <>
      <section className="relative isolate flex min-h-[calc(100dvh-3.5rem)] items-end overflow-hidden">
        {HERO && (
          <img src={HERO.src} alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-70" />
        )}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#0D1017_0%,#0D1017e6_35%,#0D101766_70%,#0D101740_100%)]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,#0D1017_0%,transparent_45%)]" />

        <div className="mx-auto w-full max-w-[1400px] px-4 pb-14 sm:px-6 sm:pb-20">
          <div className="animate-fade-up max-w-2xl">
            <p className="label mb-4 text-gold">Destiny 2 · Armure 3.0 · {SETS.length} sets</p>
            <h1 className="text-5xl leading-[0.95] font-bold sm:text-7xl">
              Trouve l'armure<br />qui fait ton build.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-ink-2">
              Explore les bonus 2 et 4 pièces, compare les sets par classe et compose ta combinaison idéale.
            </p>

            <form
              className="mt-8 flex max-w-xl flex-col gap-2 sm:flex-row"
              onSubmit={(e) => { e.preventDefault(); if (q.trim()) go(q); }}
              role="search"
              aria-label="Trouve ton set"
            >
              <label htmlFor="envie-rapide" className="sr-only">Décris ton envie</label>
              <div className="relative flex-1">
                <Icon name="search" className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
                <input id="envie-rapide" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Décris ton envie : « survie épée »…" className="input h-12 bg-surface/90 pl-10 text-base backdrop-blur" />
              </div>
              <button type="submit" className="btn btn-primary h-12 px-5">Trouve ton set</button>
            </form>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-3">
              Essaie :
              {EXAMPLES.map((ex) => (
                <button key={ex} type="button" className="chip bg-surface/70 backdrop-blur" onClick={() => go(ex)}>{ex}</button>
              ))}
            </div>
          </div>
          {HERO && (
            <Link to={`/sets/${HERO.set.slug}`} className="absolute right-6 bottom-6 hidden text-xs text-ink-3 hover:text-ink sm:block">
              En fond : {HERO.set.nom}
            </Link>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <section aria-labelledby="familles" className="py-14">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 id="familles" className="text-3xl font-bold">Familles</h2>
            <Link to="/sets" className="inline-flex items-center gap-1.5 text-sm text-ink-2 hover:text-ink">Tout le catalogue <Icon name="arrowRight" size={16} /></Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
            {FAMILIES.map((f) => {
              const sample = SETS.find((s) => s.family === f.key && coverPiece(s.slug, 'titan').img);
              const img = sample ? coverPiece(sample.slug, 'arcaniste').img ?? coverPiece(sample.slug, 'titan').img : undefined;
              return (
                <li key={f.key}>
                  <Link to={`/sets?famille=${f.key}`} className="group relative block overflow-hidden rounded-xl border border-line transition-[border-color] duration-200 hover:border-[color:var(--c)]" style={{ ['--c' as string]: FAMILY_COLORS[f.key] }}>
                    <ArmorImage src={img?.screenshot} alt="" ratio="aspect-[4/5]" imgClassName="opacity-60 transition-[transform,opacity] duration-[250ms] group-hover:scale-105 group-hover:opacity-75" />
                    <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/50 to-transparent" />
                    <span className="absolute inset-x-0 top-0 h-1" style={{ background: FAMILY_COLORS[f.key] }} />
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <p className="font-display text-4xl font-bold" style={{ color: FAMILY_COLORS[f.key] }}>{f.count}</p>
                      <p className="font-display text-lg leading-tight font-semibold">{f.label}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="meta" className="pb-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label text-gold">Sélection</p>
              <h2 id="meta" className="text-3xl font-bold">Combos méta S+</h2>
              <p className="mt-1 text-ink-3">Les {META.length} sets marqués S+ dans tes données.</p>
            </div>
            <ClassToggle value={cls} onChange={setCls} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {META.map((s) => <SetCard key={s.slug} set={s} cls={cls} />)}
          </div>
          <div className="mt-8 flex justify-center">
            <Link to="/sets?meta=1" className="btn">Voir les sets S+ dans le catalogue <Icon name="arrowRight" size={16} /></Link>
          </div>
        </section>
      </div>
    </>
  );
}
