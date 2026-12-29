import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { FacetChip, FacetRow, MoreFilters } from '../components/Facets';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/PageHeader';
import { RichText, plainText } from '../components/RichText';
import { StatIcon } from '../components/StatsPlan';
import { useGuardian } from '../hooks/useStore';
import { BUILD_ACTIVITIES, buildActivity, coversLevel, LEVEL_LABELS, levelRange, LEVELS } from '../lib/buildRefs';
import { BUILDS, BUILDS_DATE, exoticsOf, objectOf, OLD_BATTLES, videoUrl, type CreatorBuild } from '../lib/builds';
import { CLASSES, classLabel, fold } from '../lib/base';
import { DOCTRINE_COLORS, DOCTRINE_ELEMENTS } from '../lib/doctrines';
import { facetFilter, type Facets } from '../lib/facets';
import { FOCUS_LABELS, STATS, type Focus } from '../lib/stats';

const SAVED_KEY = 'd2a:builds-filtres';
const FACETS: Facets<CreatorBuild> = {
  activite: (b) => b.activites,
  niveau: (b) => LEVELS.filter((l) => coversLevel(b.niveau, l)),
  classe: (b) => [b.classe],
  doctrine: (b) => [b.element],
  style: (b) => [b.focus],
  createur: (b) => [b.createur, b.buildBattle ? 'Build Battle' : null],
};
const KEYS = Object.keys(FACETS);
/** Aztecross d'abord (demandé en premier), puis les créateurs les plus présents. */
const CREATORS = [...new Set(BUILDS.map((b) => b.createur))].sort((a, b) => Number(b === 'Aztecross') - Number(a === 'Aztecross') || BUILDS.filter((x) => x.createur === b).length - BUILDS.filter((x) => x.createur === a).length || a.localeCompare(b, 'fr'));
const haystack = new Map(BUILDS.map((b) => [b.slug, fold([
  b.titre, b.createur, classLabel(b.classe), b.element, b.doctrine.nom, plainText(b.resume), b.preuve,
  ...[...b.armes, b.armure, ...b.doctrine.super, ...b.doctrine.aspects, ...b.doctrine.melee, ...b.doctrine.grenade].flatMap((h) => { const o = objectOf(h); return [o.nom, o.nomEn]; }),
].join(' '))]));
const fmtDate = (d: string) => new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${d}T12:00:00`));
const PAGE = 24;

/** Section « Builds » : builds complets de créateurs, triés par activité et par difficulté. */
export function BuildsPage() {
  const [params, setParams] = useSearchParams();
  const { guardian } = useGuardian();
  const classeVue = useRef(guardian);
  // Première visite : les builds de sa classe. Ensuite, on retrouve les derniers filtres choisis.
  useEffect(() => {
    if (window.location.search) return;
    const saved = localStorage.getItem(SAVED_KEY);
    if (saved) setParams(new URLSearchParams(saved), { replace: true });
    else if (saved === null && guardian) setParams({ classe: guardian }, { replace: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // « Ma classe » change en haut du site : la liste suit.
  useEffect(() => {
    if (classeVue.current === guardian) return;
    classeVue.current = guardian;
    set({ classe: guardian }, true);
  }, [guardian]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { localStorage.setItem(SAVED_KEY, params.toString()); setLimit(PAGE); }, [params]);
  const [limit, setLimit] = useState(PAGE);
  const [more, setMore] = useState(false);
  const q = params.get('q') ?? '';
  const sel = useMemo(() => Object.fromEntries(KEYS.map((k) => [k, (params.get(k) ?? '').split(',').filter(Boolean)])), [params]);
  const set = (patch: Record<string, string | null>, replace = false) => {
    const next = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    setParams(next, { replace });
  };
  const toggle = (k: string, v: string) => set({ [k]: (sel[k].includes(v) ? sel[k].filter((x) => x !== v) : [...sel[k], v]).join(',') || null });
  const { result, counts } = useMemo(() => {
    const words = fold(q).split(/\s+/).filter(Boolean);
    return facetFilter(BUILDS, FACETS, sel, (b) => words.every((w) => haystack.get(b.slug)!.includes(w)));
  }, [sel, q]);
  const active = KEYS.reduce((n, k) => n + sel[k].length, 0) + (q ? 1 : 0);
  const chip = (k: string, v: string, label: React.ReactNode, extra: { color?: string; title?: string } = {}) => {
    const n = counts[k]?.get(v) ?? 0;
    return sel[k].includes(v) || n ? <FacetChip key={v} on={sel[k].includes(v)} count={n} onClick={() => toggle(k, v)} {...extra}>{label}</FacetChip> : null;
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader title="Builds de créateurs">
        Choisis où tu joues et à quelle difficulté. {BUILDS.length} builds complets, joués en vidéo depuis juin 2026 : exotiques, doctrine, mods, artefact, et les stats à pousser avec leur raison.
      </PageHeader>

      <section aria-label="Filtres" className="panel mb-6 flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-3 border-b border-line pb-3">
          <div className="relative min-w-0 flex-1 basis-60">
            <label htmlFor="build-recherche" className="sr-only">Rechercher un build</label>
            <Icon name="search" className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
            <input id="build-recherche" type="search" value={q} onChange={(e) => set({ q: e.target.value || null }, true)} placeholder="Exotique, arme, pouvoir, créateur…" className="input pl-10" autoComplete="off" />
          </div>
          <button type="button" className="btn btn-ghost h-8 px-3 text-sm" onClick={() => setParams(new URLSearchParams())} disabled={!active}><Icon name="close" size={14} /> Réinitialiser</button>
        </div>
        <FacetRow label="Activité">{BUILD_ACTIVITIES.map((a) => chip('activite', a.key, a.label, { title: a.hint, color: '#E0B44C' }))}</FacetRow>
        <FacetRow label="Difficulté">{LEVELS.map((l) => chip('niveau', l, LEVEL_LABELS[l]))}</FacetRow>
        <FacetRow label="Classe">{CLASSES.map((c) => chip('classe', c.key, c.label))}</FacetRow>
        <FacetRow label="Doctrine" folded={!more}>{DOCTRINE_ELEMENTS.map((e) => chip('doctrine', e, <><span className="h-2 w-2 rotate-45" style={{ background: DOCTRINE_COLORS[e] }} aria-hidden="true" />{e}</>, { color: DOCTRINE_COLORS[e] }))}</FacetRow>
        <FacetRow label="Dégâts avec" folded={!more}>{(Object.keys(FOCUS_LABELS) as Focus[]).map((f) => chip('style', f, FOCUS_LABELS[f]))}</FacetRow>
        <FacetRow label="Créateur" folded={!more}>{['Build Battle', ...CREATORS].map((c) => chip('createur', c, c === 'Build Battle' ? 'Build Battle (Aztecross)' : c))}</FacetRow>
        <MoreFilters open={more} onToggle={() => setMore(!more)} active={sel.doctrine.length + sel.style.length + sel.createur.length} />
      </section>

      <p className="mb-4 text-sm text-ink-3"><span aria-live="polite">{result.length} build{result.length > 1 ? 's' : ''}.</span> En Entraînement et en Normal, tous passent. Sur chaque fiche, « Où vas-tu jouer ce build ? » dit quoi changer selon l'activité et la difficulté.</p>
      {result.length ? (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{result.slice(0, limit).map((b) => <li key={b.slug}><BuildCard build={b} /></li>)}</ul>
      ) : <p className="panel p-6 text-center text-ink-3">Aucun build pour ces choix. Retire un filtre, ou ouvre un exotique : sa fiche calcule un build complet.</p>}
      {result.length > limit && <button type="button" className="btn mx-auto mt-6 flex" onClick={() => setLimit((n) => n + PAGE)}>Voir {Math.min(PAGE, result.length - limit)} builds de plus</button>}

      <section aria-labelledby="battles" className="mt-12">
        <h2 id="battles" className="text-3xl font-bold">Les anciennes « Build Battle » d'Aztecross</h2>
        <p className="mb-4 max-w-3xl text-sm text-ink-3">
          Aztecross fait s'affronter des builds envoyés par la communauté. Les deux épisodes joués depuis juin 2026 sont dans la liste au-dessus (filtre « Build Battle »). Ceux-ci sont plus anciens : le jeu a changé depuis, ils servent surtout d'inspiration.
        </p>
        <ul className="grid gap-2 md:grid-cols-2">
          {OLD_BATTLES.map((v) => (
            <li key={v.id}><a href={videoUrl(v.id)} target="_blank" rel="noreferrer" className="panel flex items-center justify-between gap-3 p-3 text-sm transition-colors hover:border-ink-3/40"><span lang="en">{v.titre}</span><Icon name="arrowRight" size={14} className="shrink-0 text-ink-3" /></a></li>
          ))}
        </ul>
      </section>

      <p className="mt-8 text-xs text-ink-3">
        Relevé du {fmtDate(BUILDS_DATE)}. Chaque fiche cite son créateur, sa vidéo et son lien DIM quand il existe ; les explications sont écrites pour ce site. Équipements retrouvés grâce à <a className="underline underline-offset-2 hover:text-gold" href="https://d2forever.build" target="_blank" rel="noreferrer">d2forever.build</a> et aux liens DIM des auteurs.
      </p>
    </div>
  );
}

function BuildCard({ build: b }: { build: CreatorBuild }) {
  const color = DOCTRINE_COLORS[b.element];
  const { armure, arme } = exoticsOf(b);
  return (
    <Link to={`/builds/${b.slug}`} className="group panel flex h-full flex-col gap-3 p-4 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-ink-3/40">
      <div className="flex items-start gap-3">
        <span className="flex shrink-0 gap-1.5">
          {[armure, arme].map((o, i) => o?.icon && <img key={i} src={o.icon} alt="" className="h-12 w-12 rounded-md border border-line" loading="lazy" />)}
        </span>
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[11px] font-semibold" style={{ color }}><span className="h-1.5 w-1.5 rotate-45" style={{ background: color }} aria-hidden="true" />{classLabel(b.classe)} · {b.element}</p>
          <h2 className="text-xl leading-tight font-bold group-hover:text-gold">{b.titre}</h2>
        </div>
      </div>
      <p className="text-xs text-ink-3">{[armure.nom, arme?.nom].filter(Boolean).join(' + ')}</p>
      <p className="line-clamp-3 text-sm text-ink-2"><RichText text={b.resume} /></p>
      <ul className="flex flex-wrap gap-2">
        {b.stats.map((s) => (
          <li key={s.stat} className="inline-flex items-center gap-1.5 rounded-md bg-surface-2 px-2 py-1 text-xs"><StatIcon stat={s.stat} size={16} /><span className="text-ink-2">{STATS[s.stat].nom}</span><span className="font-semibold tabular-nums" style={{ color: STATS[s.stat].color }}>{s.valeur}</span></li>
        ))}
      </ul>
      <div className="mt-auto flex flex-col gap-1 border-t border-line pt-3 text-xs">
        <p className="text-ink-2">{b.activites.map((a) => buildActivity(a)?.label).filter(Boolean).join(' · ')}</p>
        <p className="text-ink-3">{levelRange(b.niveau)} · {b.createur}{b.buildBattle ? ' · Build Battle' : ''} · {fmtDate(b.date)}</p>
      </div>
    </Link>
  );
}
