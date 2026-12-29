import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { altText, coverPiece } from '../lib/data';
import { searchByIntent } from '../lib/search';
import { ARMOR_BY_SLUG, findWeapon, WEAPON_BY_SLUG } from '../lib/exotics';
import { ArmorBuild } from '../components/ArmorBuild';
import { WeaponBuild } from '../components/WeaponBuild';
import { GuardianPicker } from '../components/GuardianPicker';
import { useGuardian } from '../hooks/useStore';
import { BackLink, PageHeader } from '../components/PageHeader';
import { ArmorImage } from '../components/ArmorImage';
import { FamilyBadge, FavoriteButton, MetaBadge } from '../components/Badges';
import { Icon } from '../components/Icon';

const EXAMPLES = ['survie épée', 'DPS boss', 'grenades Solaire', 'orbes équipe', 'mêlée cryo-électrique'];

/** « /envie » : fiche d'un exotique (?arme= ou ?armure=), ou recherche d'un set selon ce qu'on veut jouer. */
export function IntentPage() {
  const [params] = useSearchParams();
  const armor = ARMOR_BY_SLUG.get(params.get('armure') ?? '');
  const weapon = WEAPON_BY_SLUG.get(params.get('arme') ?? '');
  if (!armor && !weapon) return <Envie />;
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6 sm:py-8">
      <BackLink to={armor ? '/exotiques?vue=armures' : '/exotiques'} className="mb-4">{armor ? 'Toutes les armures exotiques' : 'Toutes les armes exotiques'}</BackLink>
      {armor ? <ArmorBuild key={armor.slug} armor={armor} /> : <WeaponBuild key={weapon!.slug} weapon={weapon!} />}
    </div>
  );
}

function Envie() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);
  // Une arme exotique citée dans l'envie : on montre son build plutôt qu'une liste de sets.
  const weapon = useMemo(() => findWeapon(q), [q]);
  const results = useMemo(() => (weapon ? [] : searchByIntent(q)), [q, weapon]);
  const top = results[0]?.score ?? 1;
  const { defaultClass } = useGuardian();

  const submit = (value: string) => setParams(value.trim() ? { q: value.trim() } : {});

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 sm:py-10">
      <BackLink to="/sets" className="mb-3">Tous les sets d'armure</BackLink>
      <PageHeader title="Décris ton envie">
        En quelques mots, comment veux-tu jouer ? Tu obtiens les sets d'armure qui vont avec, et pourquoi.
      </PageHeader>

      <form role="search" onSubmit={(e) => { e.preventDefault(); submit(text); }} className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="envie" className="sr-only">Ton envie</label>
        <div className="relative flex-1">
          <Icon name="search" className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
          <input id="envie" value={text} onChange={(e) => setText(e.target.value)} placeholder="ex. survie épée, DPS boss, grenades solaires" className="input h-12 pl-10 text-base" autoFocus />
        </div>
        <button type="submit" className="btn btn-primary h-12 px-6">Chercher</button>
      </form>
      <GuardianPicker className="mt-4" />
      <div className="mt-3 flex flex-wrap gap-2">
        {EXAMPLES.map((ex) => (
          <button key={ex} type="button" className="chip" aria-pressed={q === ex} onClick={() => { setText(ex); submit(ex); }}>{ex}</button>
        ))}
      </div>

      <div className="mt-10" aria-live="polite">
        {weapon ? (
          <WeaponBuild key={weapon.slug} weapon={weapon} />
        ) : !q ? null : results.length === 0 ? (
          <div className="panel px-6 py-12 text-center">
            <p className="font-display text-2xl font-semibold">Aucun set pour « {q} ».</p>
            <p className="mt-1 text-ink-3">Essaie un mot plus général : survie, grenades, orbes, épée, boss…</p>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-ink-3">{results.length} set{results.length > 1 ? 's' : ''} pour « {q} »</p>
            <ol className="flex flex-col gap-3">
              {results.slice(0, 20).map((m, i) => {
                const { piece, img } = coverPiece(m.set.slug, defaultClass);
                const pct = Math.round((m.score / top) * 100);
                return (
                  <li key={m.set.slug} className="animate-fade-up group panel relative flex gap-4 p-3 transition-colors duration-200 hover:border-ink-3/40 sm:p-4" style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}>
                    <ArmorImage src={img?.screenshot} alt={altText(m.set.nom, piece, defaultClass)} ratio="aspect-[4/3]" className="w-28 shrink-0 rounded-lg sm:w-44" imgClassName="transition-transform duration-[250ms] group-hover:scale-105" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-bold text-ink-3">#{i + 1}</span>
                        <FamilyBadge family={m.set.family} />
                        {m.set.meta_s_plus && <MetaBadge />}
                      </div>
                      <h2 className="text-2xl leading-tight font-bold">
                        <Link to={`/sets/${m.set.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-gold">{m.set.nom}</Link>
                      </h2>
                      <p className="text-sm text-ink-2"><span className="text-ink-3">Build :</span> {m.set.build} · <span className="text-ink-3">{m.set.bonus4Fr} :</span> {m.set.bonus4_effet}</p>
                      <p className="text-sm text-[#5FD3A6]">Pourquoi : {m.reasons.join(' ; ')}.</p>
                      <div className="mt-auto flex items-center gap-2 pt-1">
                        <div className="h-1 w-28 overflow-hidden rounded-full bg-line" role="meter" aria-label="Pertinence" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                          <div className="h-full rounded-full bg-gold" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-ink-3">{pct} %</span>
                      </div>
                    </div>
                    <FavoriteButton slug={m.set.slug} name={m.set.nom} className="relative z-10 shrink-0" />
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
