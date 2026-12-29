import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLoaderData, useSearchParams, type LoaderFunctionArgs, type ShouldRevalidateFunctionArgs } from 'react-router';
import { Icon } from '../components/Icon';
import { SetList, WeaponGrid } from '../components/LootLists';
import { BackLink } from '../components/PageHeader';
import { RouteMap } from '../components/route/RouteMap';
import { StepCard } from '../components/route/StepCard';
import { VideoCard } from '../components/VideoCard';
import { usePageTitle } from '../hooks/usePageTitle';
import { useProgress } from '../hooks/useProgress';
import { useStepNav } from '../hooks/useStepNav';
import { useGuardian } from '../hooks/useStore';
import { LOOT, sortWeapons } from '../lib/loot';
import { GUIDES_VERIFIED, JOUEURS, TYPES, VUES, chargerGuide, compter, pluriel, rangs, type Etape, type Guide } from '../lib/parcours';

export const loader = ({ params }: LoaderFunctionArgs) => chargerGuide(params.slug ?? '');
/** Changer de filtre ou d'étape ne recharge pas le guide. */
export const shouldRevalidate = ({ currentParams, nextParams }: ShouldRevalidateFunctionArgs) => currentParams.slug !== nextParams.slug;

/** Guide d'un raid ou d'un donjon : le plan de route à gauche, les étapes à droite. */
export function RaidGuidePage() {
  const g = useLoaderData() as Guide | null;
  if (!g) return <GuideIntrouvable />;
  return <Parcours key={g.slug} g={g} />;
}

function GuideIntrouvable() {
  usePageTitle('Guide introuvable');
  return (
    <div className="mx-auto max-w-xl px-6 py-20 text-center">
      <h1 className="text-4xl font-bold">Ce guide n'existe pas</h1>
      <p className="mt-2 text-ink-2">L'adresse a peut-être changé. Les 21 raids et donjons sont dans la liste.</p>
      <Link to="/raids-et-donjons" className="btn btn-primary mt-6">Voir tous les guides</Link>
    </div>
  );
}

function Parcours({ g }: { g: Guide }) {
  usePageTitle(`${g.nom}, guide du ${g.categorie}`);
  const [params, setParams] = useSearchParams();
  const vues = useMemo(() => (params.get('voir') ?? '').split(',').filter((k) => VUES.some((v) => v.key === k)), [params]);
  const etapes = useMemo(() => {
    const types = VUES.filter((v) => vues.includes(v.key)).flatMap((v) => v.types);
    return types.length ? g.etapes.filter((e) => types.includes(e.type)) : g.etapes;
  }, [g, vues]);
  const rang = useMemo(() => rangs(g.etapes), [g]);
  const { fait, basculer, vider, dernier, retenir } = useProgress();
  const faites = useMemo(() => new Set(g.etapes.filter((e) => fait(g.slug, e.id)).map((e) => e.id)), [fait, g]);
  const { courante, aller } = useStepNav(useMemo(() => etapes.map((e) => e.id), [etapes]));
  const liste = useRef<HTMLDivElement>(null);
  const plan = useRef<HTMLDialogElement>(null);

  // Là où on s'était arrêté la dernière fois : relevé à l'ouverture, avant que la lecture d'aujourd'hui ne le remplace.
  const [reprise] = useState(() => (dernier?.slug === g.slug && dernier.id !== g.etapes[0].id ? g.etapes.find((e) => e.id === dernier.id) ?? null : null));
  useEffect(() => {
    if (!courante) return;
    const t = setTimeout(() => {
      const i = g.etapes.findIndex((e) => e.id === courante);
      retenir({ slug: g.slug, nom: g.nom, id: courante, titre: g.etapes[i].titre, rang: i + 1, total: g.etapes.length });
    }, 1200);
    return () => clearTimeout(t);
  }, [courante, g, retenir]);

  const filtrer = (key: string | null) => {
    const next = key === null ? [] : vues.includes(key) ? vues.filter((k) => k !== key) : [...vues, key];
    setParams(next.length ? { voir: next.join(',') } : {}, { replace: true, preventScrollReset: true });
    const haut = liste.current?.getBoundingClientRect().top ?? 0;
    if (haut < 0) liste.current?.scrollIntoView({ block: 'start' });
  };
  const rejoindre = (id: string) => {
    plan.current?.close();
    aller(id);
  };

  const nbAff = rang.size;
  const coffres = compter(g.etapes, 'coffre');
  const indexCourant = etapes.findIndex((e) => e.id === courante);
  const depart = reprise ?? g.etapes[0];
  const carte = (
    <Plan g={g} etapes={etapes} rang={rang} vues={vues} faites={faites} courante={courante}
      onFiltrer={filtrer} onAller={rejoindre} onVider={() => vider(g.slug)} />
  );

  return (
    <article className="mx-auto max-w-[1400px] px-4 pb-28 sm:px-6 lg:pb-16">
      <header className="relative -mx-4 overflow-hidden sm:-mx-6 lg:mx-0 lg:mt-6 lg:rounded-xl">
        {g.image && <img src={g.image} alt="" className="absolute inset-0 h-full w-full object-cover object-[60%_35%]" />}
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,var(--color-bg)_4%,rgb(13_16_23/0.82)_42%,rgb(13_16_23/0.25)_100%)] lg:bg-[linear-gradient(90deg,rgb(13_16_23/0.94)_0%,rgb(13_16_23/0.78)_42%,rgb(13_16_23/0.1)_85%)]" />
        <div className="relative flex min-h-72 flex-col justify-end gap-4 px-4 pt-14 pb-5 sm:px-6 lg:min-h-80 lg:max-w-3xl lg:justify-center lg:px-10 lg:py-10">
          <BackLink to="/raids-et-donjons" className="max-lg:absolute max-lg:top-3">Tous les raids et donjons</BackLink>
          <p className="text-ink-2">{g.categorie === 'raid' ? 'Raid' : 'Donjon'}, {g.categorie === 'raid' ? `${JOUEURS.raid} joueurs` : `1 à ${JOUEURS.donjon} joueurs`}, {pluriel(nbAff, 'affrontement')}, {pluriel(coffres, 'coffre caché', 'coffres cachés')}</p>
          <h1 className="text-5xl leading-[0.95] font-bold sm:text-6xl lg:text-7xl">{g.nom}</h1>
          <p className="max-w-[60ch] text-lg leading-relaxed text-ink">{g.intro}</p>
          <div className="mt-1 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary h-11 px-5" onClick={() => aller(depart.id)}>
              {reprise ? <>Reprendre à « {reprise.titre} »</> : 'Commencer le guide'}
            </button>
            <a href="#butin" className="btn h-11">Butin à gagner</a>
            <Link to={`/builds?activite=${g.categorie}`} className="btn h-11">Builds pour un {g.categorie}</Link>
          </div>
        </div>
      </header>

      <div className="mt-8 grid gap-10 lg:mt-10 lg:grid-cols-[290px_minmax(0,1fr)] lg:gap-14">
        <aside aria-label="Plan de route" className="lg:sticky lg:top-20 lg:self-start">{carte}</aside>

        <div className="min-w-0">
          <div className="mb-14 grid gap-8 xl:grid-cols-2 xl:gap-12">
            <section aria-labelledby="avant">
              <h2 id="avant" className="mb-3 text-2xl font-bold">Avant de partir</h2>
              <ul className="flex max-w-[60ch] flex-col gap-2.5 leading-relaxed text-ink-2">
                {g.prep.map((p) => <li key={p} className="grid grid-cols-[1.25rem_minmax(0,1fr)]"><span aria-hidden="true" className="mt-[0.7em] h-1.5 w-1.5 rounded-full bg-gold" /><span>{p}</span></li>)}
              </ul>
            </section>
            {g.videos.length > 0 && (
              <section aria-labelledby="videos">
                <h2 id="videos" className="mb-3 text-2xl font-bold">{g.categorie === 'raid' ? 'Le raid complet en vidéo' : 'Le donjon complet en vidéo'}</h2>
                <div className="flex flex-col gap-2">{g.videos.map((v) => <VideoCard key={v.id} v={v} />)}</div>
              </section>
            )}
          </div>

          <div ref={liste} className="flex scroll-mt-6 flex-col gap-16 lg:scroll-mt-24">
            {vues.length > 0 && (
              <p className="-mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-2">
                {pluriel(etapes.length, 'étape')} sur {g.etapes.length}, selon ton filtre.
                <button type="button" onClick={() => filtrer(null)} className="font-semibold text-gold underline-offset-4 hover:underline">Tout afficher</button>
              </p>
            )}
            {etapes.map((e) => (
              <StepCard key={e.id} e={e} rang={rang.get(e.id)} nbAffrontements={nbAff} fait={faites.has(e.id)} onFait={() => basculer(g.slug, e)} />
            ))}
          </div>

          {g.glyphes && <Glyphes liste={g.glyphes} />}

          <Butin g={g} />

          <footer className="mt-20 border-t border-line pt-8">
            <h2 className="text-2xl font-bold">Et après ?</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to={`/builds?activite=${g.categorie}`} className="btn">Builds pour un {g.categorie}</Link>
              <Link to="/coffres-caches" className="btn">Coffres cachés des autres activités</Link>
              <Link to="/raids-et-donjons" className="btn">Tous les guides</Link>
            </div>
            <details className="mt-8 max-w-[75ch] text-sm text-ink-3">
              <summary className="cursor-pointer font-semibold text-ink-2">Sources de ce guide ({g.sources.length})</summary>
              <p className="mt-3 leading-relaxed">Rédigé en croisant ces guides, relus le {GUIDES_VERIFIED}. Les schémas sont dessinés pour le Codex et simplifiés. Les vidéos ont été choisies d'après leur titre et leur auteur.</p>
              <ul className="mt-3 flex flex-col gap-1.5">{g.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-gold">{s.nom}</a></li>)}</ul>
            </details>
          </footer>
        </div>
      </div>

      {/* Sur téléphone et tablette : où on en est, l'étape d'avant, celle d'après, et le plan. */}
      <div className="fixed inset-x-0 bottom-[var(--barre-onglets)] z-30 border-t border-line bg-surface/95 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex h-14 max-w-2xl items-stretch">
          <button type="button" aria-label="Étape précédente" disabled={indexCourant <= 0} onClick={() => rejoindre(etapes[indexCourant - 1].id)} className="grid w-14 shrink-0 place-items-center disabled:opacity-30"><Icon name="chevronLeft" size={22} /></button>
          <button type="button" onClick={() => plan.current?.showModal()} className="flex min-w-0 flex-1 items-center justify-center gap-2.5 border-x border-line px-3 text-left">
            <Icon name="route" size={20} className="shrink-0 text-gold" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-semibold">{indexCourant >= 0 ? etapes[indexCourant].titre : 'Plan de route'}</span>
              <span className="block text-xs text-ink-3">{indexCourant >= 0 ? `Étape ${indexCourant + 1} sur ${etapes.length}` : `${etapes.length} étapes`}</span>
            </span>
          </button>
          <button type="button" aria-label="Étape suivante" disabled={indexCourant >= etapes.length - 1} onClick={() => rejoindre(etapes[indexCourant + 1].id)} className="grid w-14 shrink-0 place-items-center disabled:opacity-30"><Icon name="chevronRight" size={22} /></button>
        </div>
      </div>
      <dialog ref={plan} aria-label={`Plan de route : ${g.nom}`} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        className="m-0 mt-auto max-h-[85dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-2xl border-t border-line bg-bg text-ink backdrop:bg-black/60 lg:hidden">
        <div className="relative mx-auto max-w-2xl p-4 pb-8">
          <button type="button" onClick={() => plan.current?.close()} className="btn btn-ghost absolute top-2 right-2 h-11 w-11 p-0" aria-label="Fermer le plan"><Icon name="close" size={20} /></button>
          {carte}
        </div>
      </dialog>
    </article>
  );
}

interface PlanProps {
  g: Guide; etapes: Etape[]; rang: Map<string, number>; vues: string[]; faites: Set<string>; courante: string | null;
  onFiltrer: (key: string | null) => void; onAller: (id: string) => void; onVider: () => void;
}

/** Le plan de route et sa légende ; chaque ligne de la légende sert aussi de filtre. */
function Plan({ g, etapes, rang, vues, faites, courante, onFiltrer, onAller, onVider }: PlanProps) {
  const nb = g.etapes.filter((e) => e.type !== 'effigie' && faites.has(e.id)).length;
  const zone = useRef<HTMLDivElement>(null);
  // Le plan défile tout seul pour garder l'étape courante visible, sans bouger la page.
  useEffect(() => {
    const boite = zone.current;
    const el = boite?.querySelector<HTMLElement>('[aria-current="step"]');
    if (!boite || !el || boite.scrollHeight <= boite.clientHeight) return;
    const [b, r] = [boite.getBoundingClientRect(), el.getBoundingClientRect()];
    if (r.top < b.top + 24) boite.scrollTop += r.top - b.top - 24;
    else if (r.bottom > b.bottom - 24) boite.scrollTop += r.bottom - b.bottom + 24;
  }, [courante]);

  return (
    <div className="flex flex-col lg:max-h-[calc(100dvh-6.5rem)]">
      <h2 className="mb-3 text-2xl font-bold">Plan de route</h2>
      <div role="group" aria-label="N'afficher que certaines étapes" className="mb-2 grid grid-cols-2 gap-1.5">
        {VUES.map((v) => {
          const n = g.etapes.filter((e) => v.types.includes(e.type)).length;
          const on = vues.includes(v.key);
          return (
            <button key={v.key} type="button" aria-pressed={on} onClick={() => onFiltrer(v.key)}
              className={`flex min-h-9 items-center gap-2 rounded-md border px-2 py-1 text-left text-[13px] leading-tight transition-colors duration-150 ${on ? 'border-ink-2 bg-surface-2 text-ink' : 'border-line text-ink-2 hover:border-ink-3/60 hover:text-ink'}`}>
              <Icon name={TYPES[v.types[0]].icon} size={16} className="shrink-0" style={{ color: TYPES[v.types[0]].couleur }} />
              <span className="min-w-0 flex-1">{v.label}</span><span className="text-ink-3 tabular-nums">{n}</span>
            </button>
          );
        })}
      </div>
      <div ref={zone} className="-ml-1 min-h-0 flex-1 overscroll-contain pl-1 lg:overflow-y-auto">
        <RouteMap etapes={etapes} rang={rang} faits={faites} courante={courante} onAller={onAller} />
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 border-t border-line pt-2.5 text-[13px] text-ink-3">
        <p>{nb ? <>{pluriel(nb, 'étape faite', 'étapes faites')} cette semaine</> : 'Les coches s\'effacent chaque mardi.'}</p>
        {nb > 0 && <button type="button" onClick={onVider} className="shrink-0 underline underline-offset-4 hover:text-ink">Tout décocher</button>}
      </div>
    </div>
  );
}

/** Ce que l'activité est seule à donner. */
function Butin({ g }: { g: Guide }) {
  const { defaultClass } = useGuardian();
  const a = LOOT.find((x) => x.slug === g.slug);
  if (!a || (!a.sets.length && !a.armes.length)) return null;
  return (
    <section id="butin" aria-labelledby="butin-titre" className="mt-20 scroll-mt-6 lg:scroll-mt-24">
      <h2 id="butin-titre" className="text-3xl font-bold">Butin à gagner</h2>
      <p className="mt-2 mb-5 max-w-[65ch] text-ink-2">Les armes et les armures qu'on ne trouve que dans ce {g.categorie}.</p>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        {a.sets.length > 0 && <SetList slugs={a.sets} cls={defaultClass} />}
        <WeaponGrid names={sortWeapons(a.armes)} />
      </div>
    </section>
  );
}

function Glyphes({ liste }: { liste: NonNullable<Guide['glyphes']> }) {
  return (
    <section id="glyphes" aria-labelledby="glyphes-titre" className="mt-20 scroll-mt-6 lg:scroll-mt-24">
      <h2 id="glyphes-titre" className="text-3xl font-bold">Les {liste.length} glyphes à connaître</h2>
      <p className="mt-2 max-w-[65ch] text-ink-2">Mettez-vous d'accord sur les noms avant de commencer. Le nom anglais sert dans les vidéos.</p>
      <dl className="mt-5 grid gap-x-10 gap-y-3 sm:grid-cols-2">
        {liste.map((x) => (
          <div key={x.nom} className="border-b border-line pb-3">
            <dt className="font-semibold">{x.nom} <span className="font-normal text-ink-3" lang="en">({x.en})</span></dt>
            <dd className="text-sm text-ink-2">{x.desc}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

