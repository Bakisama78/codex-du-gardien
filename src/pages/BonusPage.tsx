import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { BuffList } from '../components/BuffList';
import { FacetChip, FacetRow, MoreFilters } from '../components/Facets';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/PageHeader';
import { Partie, Sommaire } from '../components/Sommaire';
import { StatIcon } from '../components/StatsPlan';
import { BONUS, BONUS_VERIFIED, BUFF_GROUPS, BUFF_TAGS, CAT_LABELS, CLARITY_VERSION, groupOfBuff, type Bonus, type BonusCat, type BuffTag } from '../lib/bonus';
import { CLASSES, classLabel, fold, type ClassKey } from '../lib/base';
import { DOCTRINE_COLORS, DOCTRINE_ELEMENTS } from '../lib/doctrines';
import { facetFilter, type Facets } from '../lib/facets';
import { STAT_KEYS, STATS, statLines, type StatKey } from '../lib/stats';

const SAVED_KEY = 'd2a:bonus-filtres';
const PAGE = 24;
const CATS = Object.keys(CAT_LABELS) as BonusCat[];
const FACETS: Facets<Bonus> = {
  cat: (b) => [b.cat],
  effet: (b) => b.effets.map((x) => groupOfBuff(x.t).key),
  classe: (b) => [b.classe],
  element: (b) => [b.element],
};
const KEYS = Object.keys(FACETS);
const haystack = new Map(BONUS.map((b) => [b, fold([b.nom, b.nomEn, b.genre ?? '', b.set ?? '', ...(b.famille ?? []), ...b.effets.map((x) => `${x.e} ${x.v ?? ''} ${x.c ?? ''}`)].join(' '))]));
/** Un nom trouvé passe avant un mot trouvé dans le détail d'un effet. */
const names = new Map(BONUS.map((b) => [b, fold(`${b.nom} ${b.nomEn}`)]));
const fmtDate = (d: string) => new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${d}T12:00:00`));

/** « Bonus et pourcentages » : ce que rapporte chaque stat, ce qui se cumule, et tous les bonus du jeu. */
export function BonusPage() {
  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-14 px-4 py-8 sm:px-6 sm:py-10">
      <div className="-mb-14">
        <PageHeader title="Bonus et pourcentages">
          Combien vaut chaque bonus ? {BONUS.length} exotiques, pouvoirs, mods, sets et attributs, avec leurs chiffres contre les ennemis du jeu. Le jeu ne les affiche presque jamais : la communauté les mesure.
        </PageHeader>
      </div>
      <Sommaire parties={[['recherche', 'Chercher un bonus'], ['stats', 'Ce que rapporte chaque stat'], ['cumul', 'Ce qui se cumule'], ['sources', 'Sources']]} />
      <Partie id="recherche"><Finder /></Partie>
      <Stats />
      <Stacking />
      <Sources />
    </div>
  );
}

function Finder() {
  const [params, setParams] = useSearchParams();
  const [limit, setLimit] = useState(PAGE);
  const [more, setMore] = useState(false);
  useEffect(() => {
    if (!window.location.search && !window.location.hash) {
      const saved = localStorage.getItem(SAVED_KEY);
      if (saved) setParams(new URLSearchParams(saved), { replace: true });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { localStorage.setItem(SAVED_KEY, params.toString()); setLimit(PAGE); }, [params]);
  const q = params.get('q') ?? '';
  const sel = useMemo(() => Object.fromEntries(KEYS.map((k) => [k, (params.get(k) ?? '').split(',').filter(Boolean)])), [params]);
  const set = (patch: Record<string, string | null>, replace = false) => {
    const next = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    setParams(next, { replace, preventScrollReset: true });
  };
  const toggle = (k: string, v: string) => set({ [k]: (sel[k].includes(v) ? sel[k].filter((x) => x !== v) : [...sel[k], v]).join(',') || null });
  const { result, counts } = useMemo(() => {
    const words = fold(q).split(/\s+/).filter(Boolean);
    const f = facetFilter(BONUS, FACETS, sel, (b) => words.every((w) => haystack.get(b)!.includes(w)));
    const hit = (b: Bonus) => (words.length && words.every((w) => names.get(b)!.includes(w)) ? 0 : 1);
    return { ...f, result: [...f.result].sort((a, b) => hit(a) - hit(b)) };
  }, [sel, q]);
  const active = KEYS.reduce((n, k) => n + sel[k].length, 0) + (q ? 1 : 0);
  const chip = (k: string, v: string, label: React.ReactNode, color?: string) => {
    const n = counts[k]?.get(v) ?? 0;
    return sel[k].includes(v) || n ? <FacetChip key={v} on={sel[k].includes(v)} count={n} onClick={() => toggle(k, v)} color={color}>{label}</FacetChip> : null;
  };
  const dot = (c: string) => <span className="h-2 w-2 rotate-45" style={{ background: c }} aria-hidden="true" />;

  return (
    <>
      <section aria-label="Filtres" className="panel mb-4 flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-3 border-b border-line pb-3">
          <div className="relative min-w-0 flex-1 basis-60">
            <label htmlFor="bonus-recherche" className="sr-only">Rechercher un bonus</label>
            <Icon name="search" className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
            <input id="bonus-recherche" type="search" value={q} onChange={(e) => set({ q: e.target.value || null }, true)} placeholder="Caresse du ver divin, Radiance, énergie de mêlée…" className="input pl-10" autoComplete="off" />
          </div>
          <button type="button" className="btn btn-ghost h-8 px-3 text-sm" onClick={() => setParams(new URLSearchParams(), { preventScrollReset: true })} disabled={!active}><Icon name="close" size={14} /> Réinitialiser</button>
        </div>
        <FacetRow label="Où">{CATS.map((c) => chip('cat', c, CAT_LABELS[c]))}</FacetRow>
        <FacetRow label="Ce que ça donne" folded={!more}>{BUFF_GROUPS.map((g) => chip('effet', g.key, <>{dot(g.color)}{g.label}</>, g.color))}</FacetRow>
        <FacetRow label="Classe" folded={!more}>{CLASSES.map((c) => chip('classe', c.key, c.label))}</FacetRow>
        <FacetRow label="Élément" folded={!more}>{['Cinétique', ...DOCTRINE_ELEMENTS].map((e) => chip('element', e, <>{dot(DOCTRINE_COLORS[e] ?? '#C3CAD6')}{e}</>, DOCTRINE_COLORS[e]))}</FacetRow>
        <MoreFilters open={more} onToggle={() => setMore(!more)} active={sel.effet.length + sel.classe.length + sel.element.length} />
      </section>
      <p className="mb-4 text-sm text-ink-3" aria-live="polite">{result.length} résultat{result.length > 1 ? 's' : ''}</p>
      {result.length ? <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{result.slice(0, limit).map((b) => <li key={`${b.cat}:${b.nomEn}:${b.classe ?? ''}`}><BonusCard b={b} /></li>)}</ul>
        : <p className="panel p-6 text-center text-ink-3">Aucun bonus pour ces choix. Essaie un mot plus court, ou le nom anglais.</p>}
      {result.length > limit && <button type="button" className="btn mx-auto mt-6 flex" onClick={() => setLimit((n) => n + PAGE)}>Voir {Math.min(PAGE, result.length - limit)} résultats de plus</button>}
    </>
  );
}

function BonusCard({ b }: { b: Bonus }) {
  const color = b.element ? DOCTRINE_COLORS[b.element] : undefined;
  const where = [b.genre ?? CAT_LABELS[b.cat].replace(/s d'/, " d'").replace(/s\b/g, ''), b.classe && classLabel(b.classe as ClassKey), b.element, b.set && `${b.set}, ${b.pieces} pièces`].filter(Boolean).join(' · ');
  const href = b.cat === 'arme' ? `/envie?arme=${b.slug}` : b.cat === 'armure' && b.slug !== 'secte' ? `/envie?armure=${b.slug}` : b.cat === 'set' && b.slug ? `/sets/${b.slug}` : null;
  return (
    <article className="panel flex h-full flex-col gap-2 p-4">
      <header className="flex items-start gap-3">
        {b.icon && <img src={b.icon} alt="" className="h-12 w-12 shrink-0 rounded-md border border-line object-cover" loading="lazy" />}
        <div className="min-w-0">
          <p className="text-xs text-ink-3" style={color ? { color } : undefined}>{where}</p>
          <h2 className="text-xl leading-tight font-bold">{href ? <Link to={href} className="hover:text-gold">{b.nom}</Link> : b.nom}</h2>
          {b.nomEn && b.nomEn !== b.nom && <p className="text-xs text-ink-3" lang="en">{b.nomEn.replace(/^\*/, '')}</p>}
        </div>
      </header>
      <BuffList bonus={b} />
      {b.famille && b.famille.length > 1 && <p className="text-xs text-ink-3">Vaut pour : {b.famille.join(', ')}.</p>}
      {b.fiab === 0 && <p className="mt-auto text-xs text-ink-3">Au moins une valeur est calculée, ou non chiffrée par les sources.</p>}
    </article>
  );
}

/** Une carte par stat, avec un curseur de 0 à 200. */
function Stats() {
  return (
    <section id="stats" tabIndex={-1} aria-labelledby="bonus-stats" className="partie outline-none">
      <h2 id="bonus-stats" className="text-3xl font-bold sm:text-4xl">Ce que rapporte chaque stat</h2>
      <p className="mt-1 mb-5 max-w-3xl text-ink-2">Chaque stat va de 0 à 200. Jusqu'à 100, elle donne son effet de base ; au-dessus, un deuxième effet s'ajoute. Fais glisser le curseur pour voir ce que tu gagnes.</p>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{STAT_KEYS.map((k) => <li key={k}><StatCard k={k} /></li>)}</ul>
      <p className="mt-4 max-w-3xl text-sm text-ink-3">
        Un effet qui rend « 20 % d'énergie de mêlée » est affiché en valeur de base : il est ensuite multiplié par la stat (×0,4 à 0 point, ×0,9 à 100) et par un facteur propre à la compétence, plus bas pour les plus puissantes. À 100 en Mêlée, 20 % affichés rendent donc 18 % au mieux.
      </p>
    </section>
  );
}
function StatCard({ k }: { k: StatKey }) {
  const s = STATS[k];
  const [v, setV] = useState(200);
  return (
    <article className="panel flex h-full flex-col gap-3 p-4">
      <div className="flex items-center gap-3">
        <StatIcon stat={k} size={36} />
        <h3 className="flex-1 text-2xl leading-none font-bold">{s.nom}</h3>
        <output htmlFor={`curseur-${k}`} className="font-display text-4xl leading-none font-bold tabular-nums" style={{ color: s.color }}>{v}</output>
      </div>
      <label className="sr-only" htmlFor={`curseur-${k}`}>Valeur de {s.nom}</label>
      <input id={`curseur-${k}`} type="range" min={0} max={200} step={5} value={v} onChange={(e) => setV(Number(e.target.value))} className="w-full" style={{ accentColor: s.color }} />
      <ul className="flex flex-col divide-y divide-line/70 text-sm">
        {statLines(k, v).map((l) => (
          <li key={l.label} className="flex items-baseline justify-between gap-3 py-2">
            <span className="text-ink-2">{l.label}</span>
            <span className={`shrink-0 text-right font-semibold tabular-nums ${/à partir de/.test(l.valeur) ? 'text-ink-3' : ''}`} style={/à partir de/.test(l.valeur) ? undefined : { color: s.color }}>{l.valeur}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

const RULES: { titre: string; texte: string; tag?: BuffTag }[] = [
  { tag: 'emp', titre: 'Bonus renforçants : un seul', texte: "Radiance, faille renforçante, Source de radiance, Rempart d'aurore, Lumina, Bottes de l'assembleur… Si plusieurs sont actifs, seul le plus fort compte. En équipe, un seul joueur suffit pour l'apporter." },
  { tag: 'surge', titre: "Surcharges d'arme : la plus haute", texte: "Mods de jambes, artefact et certains exotiques donnent des niveaux de surcharge. Ils ne s'additionnent pas entre eux : seul le niveau le plus haut compte. En revanche, il se multiplie avec le bonus renforçant." },
  { titre: 'Ennemi affaibli : le plus fort', texte: "Affaiblissement, Canon tracteur, Traquenard, Divinité… Un seul malus de ce type agit sur la cible, le plus fort, et toute l'équipe en profite." },
  { titre: "Bonus de mêlée : ils s'ajoutent", texte: "Caresse du ver divin, Bannière de guerre, Knockout, mods d'artefact : +400 % et +100 % donnent +500 %, donc ×6. C'est la règle annoncée par Bungie en juin 2025. La stat Mêlée, elle, multiplie le total. Exception : Hurlement de la tempête ne se cumule pas avec Caresse du ver divin." },
  { titre: 'Bonus de grenade et de Super : règle inconnue', texte: "Bungie n'a rien publié pour deux bonus du même genre, par exemple Flammes vives et Cœur des flammes sanctifiées. Les fiches de builds donnent les deux résultats possibles : s'ils s'ajoutent, et s'ils se multiplient." },
  { titre: 'Tout le reste se multiplie', texte: "Un attribut d'arme, un exotique et une stat au-dessus de 100 se multiplient entre eux. +25 % et +25 % donnent +56 %, pas +50 %." },
  { titre: 'Résistances : elles se multiplient aussi', texte: "30 % puis 15 % de résistance ne font pas 45 % : tu reçois 0,7 × 0,85, soit 59,5 % des dégâts. Trois mods de résistance identiques sur le torse plafonnent à 30 %." },
];
const TABLES: { titre: string; note: string; cols: string[]; rows: [string, ...string[]][] }[] = [
  { titre: "Surcharge d'arme", note: "Mods de jambes de l'élément de ton arme, actifs tant qu'il reste de la charge d'armure. Le niveau 4 vient de l'artefact ou d'un exotique.", cols: ['Niveau 1', '2', '3', '4'], rows: [['Dégâts', '+10 %', '+17 %', '+22 %', '+25 %']] },
  { titre: 'Mods de résistance (torse)', note: "Un seul type par mod. Deux types différents se multiplient.", cols: ['1 mod', '2', '3'], rows: [['Dégâts reçus', '−15 %', '−25 %', '−30 %']] },
  { titre: 'Écart de puissance', note: "L'écran de la mission affiche ton retard avant de lancer.", cols: ['−30', '−50'], rows: [['Dégâts reçus', '+85 %', '+150 %'], ['Dégâts infligés', '×0,45', '×0,14']] },
];

function Stacking() {
  return (
    <section id="cumul" tabIndex={-1} aria-labelledby="bonus-cumul" className="partie outline-none">
      <h2 id="bonus-cumul" className="text-3xl font-bold sm:text-4xl">Ce qui se cumule, ce qui ne se cumule pas</h2>
      <p className="mt-1 mb-5 max-w-3xl text-ink-2">Le build le plus fort n'empile pas dix bonus du même genre : il en prend un de chaque famille.</p>
      <ul className="grid gap-x-10 gap-y-6 md:grid-cols-2 xl:grid-cols-3">
        {RULES.map((r) => (
          <li key={r.titre} className="border-l-2 border-gold/60 pl-4">
            <h3 className="text-xl leading-tight font-bold">{r.titre}</h3>
            <p className="mt-1 text-sm text-ink-2">{r.texte}</p>
            {r.tag && <p className="mt-1.5 text-xs text-ink-3">Repéré par l'étiquette « {BUFF_TAGS[r.tag].label} » dans les fiches.</p>}
          </li>
        ))}
      </ul>
      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {TABLES.map((t) => (
          <div key={t.titre} className="panel flex flex-col p-4">
            <h3 className="text-xl font-bold">{t.titre}</h3>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs text-ink-3"><th scope="col" className="py-1 pr-3 font-medium"><span className="sr-only">Effet</span></th>{t.cols.map((c) => <th key={c} scope="col" className="py-1 pr-3 font-medium whitespace-nowrap">{c}</th>)}</tr></thead>
                <tbody>{t.rows.map(([h, ...cells]) => <tr key={h} className="border-t border-line/70"><th scope="row" className="py-2 pr-3 text-left font-medium text-ink-2">{h}</th>{cells.map((c, i) => <td key={i} className="py-2 pr-3 font-semibold whitespace-nowrap tabular-nums">{c}</td>)}</tr>)}</tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-ink-3">{t.note}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-gold">{children}</a>;
}
function Sources() {
  return (
    <section id="sources" tabIndex={-1} aria-labelledby="bonus-sources" className="partie outline-none">
      <h2 id="bonus-sources" className="text-3xl font-bold sm:text-4xl">D'où viennent ces chiffres</h2>
      <div className="mt-4 grid gap-6 text-sm text-ink-2 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <p><span className="font-semibold text-ink">Clarity.</span> Base de données de la communauté (version {CLARITY_VERSION}) : <Ext href="https://d2clarity.com">d2clarity.com</Ext>. Une erreur dans leurs chiffres se signale sur <Ext href="https://d2clarity.com/discord">leur Discord</Ext>. Ces données ne sont pas à nous : elles sont reformulées et traduites en français par ce site.</p>
          <p><span className="font-semibold text-ink">Destiny Data Compendium.</span> Tableur de mesures tenu par la communauté, d'où viennent aussi les effets des stats et les écarts de puissance. Contact de son auteur sur Discord : destinydatacompendium.</p>
          <p><span className="font-semibold text-ink">Bungie.</span> Noms, icônes et descriptions officielles, lus dans les données du jeu.</p>
        </div>
        <div className="flex flex-col gap-3">
          <p>Chaque valeur a été comparée entre les deux sources quand elle y figure. Une fiche signale quand un chiffre est calculé ou non mesuré.</p>
          <p>Ce ne sont pas des chiffres officiels, et un correctif du jeu peut les changer. Relevé du {fmtDate(BONUS_VERIFIED)}. Ils valent contre les ennemis du jeu, pas en Épreuve.</p>
        </div>
      </div>
    </section>
  );
}
