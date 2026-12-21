import { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CLASSES, classLabel, fold, isClassKey, PIECES, pieceLabel, type ClassKey } from '../lib/data';
import {
  AMMOS, ARMORS, ELEMENT_COLORS, ELEMENTS, EXTENSIONS, OBTAIN, obtainKey, sortieLabel, WEAPON_SLOTS, WEAPON_TYPES, WEAPONS,
  type ExoticArmor, type ExoticWeapon, type ObtainKey,
} from '../lib/exotics';
import { guideFor } from '../lib/guides';
import { CHAMPIONS, championsOf } from '../lib/champions';
import { ChampionBadge } from '../components/ChampionBadge';
import { PageHeader } from '../components/Layout';
import { useGuardian } from '../hooks/useStore';
import { ArmorImage } from '../components/ArmorImage';
import { ClassToggle } from '../components/ClassToggle';
import { ElementBadge } from '../components/WeaponBuild';
import { Icon } from '../components/Icon';

type Tab = 'armes' | 'armures' | 'obtenir';
const SAVED_KEY = 'd2a:exotiques-filtres';
const TABS: { key: Tab; label: string }[] = [
  { key: 'armes', label: `Armes ${WEAPONS.length}` },
  { key: 'armures', label: `Armures ${ARMORS.length}` },
  { key: 'obtenir', label: 'Comment obtenir' },
];

/** Section « Exotiques » : armes et armures (avec leur build) et sous-onglet « Comment obtenir ». */
export function ExoticsPage() {
  const [params, setParams] = useSearchParams();
  // Les filtres sont mémorisés : en revenant sur la page sans filtre dans l'adresse, on retrouve les derniers choisis.
  useEffect(() => {
    if (!window.location.search) {
      const saved = localStorage.getItem(SAVED_KEY);
      if (saved) setParams(new URLSearchParams(saved), { replace: true });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { localStorage.setItem(SAVED_KEY, params.toString()); }, [params]);
  const v = params.get('vue');
  const tab: Tab = v === 'armures' || v === 'obtenir' ? v : 'armes';
  const q = params.get('q') ?? '';
  const list = (k: string) => (params.get(k) ?? '').split(',').filter(Boolean);
  const c = params.get('classe');
  const { defaultClass } = useGuardian();
  const cls: ClassKey = isClassKey(c) ? c : defaultClass;
  const genre = params.get('genre') === 'armures' ? 'armures' : params.get('genre') === 'armes' ? 'armes' : null;

  const set = (patch: Record<string, string | null>, replace = false) => {
    const next = new URLSearchParams(window.location.search);
    for (const [k, val] of Object.entries(patch)) (val ? next.set(k, val) : next.delete(k));
    setParams(next, { replace });
  };
  /** Ajoute ou retire une valeur d'un filtre à choix multiples. */
  const toggle = (k: string, val: string) => {
    const cur = list(k);
    set({ [k]: (cur.includes(val) ? cur.filter((x) => x !== val) : [...cur, val]).join(',') || null });
  };
  const FILTER_KEYS: Record<Tab, string[]> = {
    armes: ['element', 'munition', 'champion', 'emplacement', 'type', 'extension'],
    armures: ['piece', 'extension'],
    obtenir: ['genre', 'comment', 'extension'],
  };
  const active = FILTER_KEYS[tab].reduce((n, k) => n + (k === 'genre' ? (genre ? 1 : 0) : list(k).length), 0) + (q ? 1 : 0);
  const reset = () => set(Object.fromEntries([...FILTER_KEYS[tab], 'q'].map((k) => [k, null])));
  const sel: Record<string, string[]> = Object.fromEntries(['element', 'munition', 'type', 'emplacement', 'extension', 'champion', 'piece', 'comment'].map((k) => [k, list(k)]));
  const w = fold(q);

  // Filtres « à facettes » : un choix n'est proposé que s'il reste des exotiques avec lui, compte tenu des autres lignes.
  const weaponsF = useMemo(() => facetFilter(WEAPONS, WEAPON_FACETS, sel,
    (x) => !w || fold([x.nom, x.nomEn ?? '', x.type, x.source ?? '', x.catalyseur?.obtention ?? '', ...x.perks.map((p) => `${p.nom} ${p.description}`)].join(' ')).includes(w)),
  [params]); // eslint-disable-line react-hooks/exhaustive-deps
  const weapons = weaponsF.result;

  const armorsF = useMemo(() => facetFilter(ARMORS.filter((a) => a.classe === cls), ARMOR_FACETS, sel,
    (a) => !w || fold([a.nom, a.nomEn ?? '', a.perk.nom, a.perk.description, a.source ?? ''].join(' ')).includes(w)),
  [params, cls]); // eslint-disable-line react-hooks/exhaustive-deps
  const armors = armorsF.result;

  /** Sous-onglet « Comment obtenir » : armes et armures mélangées, groupées par manière de les obtenir. */
  const obtainF = useMemo(() => {
    const rows: ObtainRow[] = [
      ...(genre === 'armures' ? [] : WEAPONS.map((x) => ({ kind: 'arme' as const, item: x, key: obtainKey(x.source) }))),
      ...(genre === 'armes' ? [] : ARMORS.filter((a) => a.classe === cls).map((x) => ({ kind: 'armure' as const, item: x, key: obtainKey(x.source) }))),
    ];
    return facetFilter(rows, OBTAIN_FACETS, sel, (r) => !w || fold(`${r.item.nom} ${r.item.nomEn ?? ''} ${r.item.source ?? ''}`).includes(w));
  }, [params, cls]); // eslint-disable-line react-hooks/exhaustive-deps
  const obtain = OBTAIN.map((o) => ({ ...o, rows: obtainF.result.filter((r) => r.key === o.key).sort((a, b) => a.item.nom.localeCompare(b.item.nom, 'fr')) })).filter((g) => g.rows.length);
  const obtainCount = obtainF.result.length;

  /** Nombre d'exotiques pour un choix d'une ligne (onglet courant). */
  const counts = tab === 'armes' ? weaponsF.counts : tab === 'armures' ? armorsF.counts : obtainF.counts;
  const n = (k: string, v: string) => counts[k]?.get(v) ?? 0;
  const show = (k: string, v: string) => sel[k]?.includes(v) || n(k, v) > 0;
  const chip = (k: string, v: string, children: React.ReactNode, extra: { color?: string; title?: string } = {}) =>
    show(k, v) ? <Chip key={v} on={!!sel[k]?.includes(v)} count={n(k, v)} onClick={() => toggle(k, v)} {...extra}>{children}</Chip> : null;

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader eyebrow="Exotiques" title="Armes et armures exotiques">
        Choisis une arme ou une armure exotique pour avoir tout de suite un build prêt à jouer : doctrine, arme exotique, armes légendaires, artefact et sets. L'onglet « Comment obtenir » dit où trouver chaque exotique et avec quelle extension il est sorti.
      </PageHeader>

      <div className="mb-6 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div role="tablist" aria-label="Type d'exotique" className="inline-flex rounded-lg border border-line bg-surface p-1">
            {TABS.map((t) => (
              <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => set({ vue: t.key === 'armes' ? null : t.key })}
                className={`rounded-md px-4 py-1.5 font-display text-sm font-semibold ${tab === t.key ? 'bg-surface-2 text-ink' : 'text-ink-3 hover:text-ink'}`}>
                {t.label}
              </button>
            ))}
          </div>
          <div className="relative min-w-0 flex-1 basis-60">
            <label htmlFor="exo-recherche" className="sr-only">Rechercher un exotique</label>
            <Icon name="search" className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
            <input id="exo-recherche" type="search" value={q} onChange={(e) => set({ q: e.target.value || null }, true)} placeholder="Nom, type, perk, source…" className="input pl-10" autoComplete="off" />
          </div>
        </div>

        <section aria-label="Filtres" className="panel flex flex-col gap-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <p className="text-sm text-ink-3">
              <span className="font-display font-semibold text-ink">Filtres</span> · plusieurs choix possibles par ligne
              {active > 0 && <span className="ml-2 rounded-full bg-gold/15 px-2 py-0.5 text-xs font-semibold text-gold">{active} actif{active > 1 ? 's' : ''}</span>}
            </p>
            <button type="button" className="btn btn-ghost h-8 px-3 text-sm" onClick={reset} disabled={!active}>
              <Icon name="close" size={14} /> Réinitialiser
            </button>
          </div>

          {tab === 'armes' && (
            <>
              <Row label="Élément">
                {ELEMENTS.map((el) => chip('element', el, <><span className="h-2 w-2 rotate-45" style={{ background: ELEMENT_COLORS[el] }} aria-hidden="true" />{el}</>, { color: ELEMENT_COLORS[el] }))}
              </Row>
              <Row label="Emplacement">
                {WEAPON_SLOTS.map((x) => chip('emplacement', x, x))}
              </Row>
              <Row label="Munitions">
                {AMMOS.map((m) => chip('munition', m, m))}
              </Row>
              <Row label="Type d'arme">
                <div className="flex w-full flex-col gap-2">
                  {TYPE_GROUPS.filter((g) => g.types.some((t) => show('type', t))).map((g) => (
                    <div key={g.label} className="flex flex-wrap items-center gap-1.5">
                      <span className="w-20 shrink-0 text-xs text-ink-3">{g.label}</span>
                      {g.types.map((t) => chip('type', t, t))}
                    </div>
                  ))}
                </div>
              </Row>
              <Row label="Anti-champion">
                {CHAMPIONS.map((k) => chip('champion', k.key, <>{k.type.icon && <img src={k.type.icon} alt="" className="h-4 w-4" />}{k.label}</>, { color: k.color, title: `Armes avec ${k.type.nom} (anti-${k.label})` }))}
              </Row>
            </>
          )}
          {tab === 'armures' && (
            <>
              <Row label="Classe"><ClassToggle value={cls} onChange={(k) => set({ classe: k === defaultClass ? null : k }, true)} label="Classe" /></Row>
              <Row label="Pièce">
                {PIECES.map((p) => chip('piece', p.key, p.label))}
              </Row>
            </>
          )}
          {tab === 'obtenir' && (
            <>
              <Row label="Afficher">
                {(['armes', 'armures'] as const).map((g) => (
                  <Chip key={g} on={genre === g} onClick={() => set({ genre: genre === g ? null : g })}>{g === 'armes' ? 'Armes seulement' : 'Armures seulement'}</Chip>
                ))}
                {genre !== 'armes' && <ClassToggle value={cls} onChange={(k) => set({ classe: k === defaultClass ? null : k }, true)} label="Classe des armures" className="ml-2" />}
              </Row>
              <Row label="Comment">
                {OBTAIN.map((o) => chip('comment', o.key, o.label))}
              </Row>
            </>
          )}
          <Row label="Extension">
            {EXTENSIONS.map((x) => chip('extension', x, x))}
          </Row>
        </section>
      </div>

      <p className="mb-4 text-sm text-ink-3" aria-live="polite">
        {tab === 'armes' ? `${weapons.length} arme${weapons.length > 1 ? 's' : ''}` : tab === 'armures' ? `${armors.length} armure${armors.length > 1 ? 's' : ''} · ${classLabel(cls)}` : `${obtainCount} exotique${obtainCount > 1 ? 's' : ''}`}
      </p>

      {tab === 'armes' && (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {weapons.map((w) => (
            <li key={w.slug}>
              <Link to={`/envie?arme=${w.slug}`} className="group panel flex h-full flex-col overflow-hidden transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-ink-3/40">
                <ArmorImage src={w.screenshot} alt={`${w.nom} – arme exotique`} ratio="aspect-[16/9]" imgClassName="object-center! transition-transform duration-[250ms] group-hover:scale-[1.04]" />
                <div className="flex flex-1 flex-col gap-1.5 p-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <ElementBadge element={w.element} />
                    <span className="text-xs text-ink-3">{w.type}{w.emplacement ? ` · ${w.emplacement}` : ''}{w.munition ? ` · ${w.munition}` : ''}</span>
                    <span className="ml-auto flex gap-1"><ChampionBadge slug={w.slug} /></span>
                  </div>
                  <h2 className="text-xl leading-tight font-bold group-hover:text-gold">{w.nom}</h2>
                  {w.perks[0] && <p className="line-clamp-2 text-sm text-ink-3"><span className="font-semibold text-ink-2">{w.perks[0].nom}</span> — {w.perks[0].description}</p>}
                  <dl className="mt-1 flex flex-col gap-1 border-t border-line pt-2 text-xs">
                    <div><dt className="inline text-ink-3">Source : </dt><dd className="inline text-ink-2">{w.source ?? 'non indiquée'}</dd></div>
                    <div><dt className="inline text-ink-3">Extension : </dt><dd className="inline text-ink-2">{sortieLabel(w.sortie) ?? 'non déterminée'}</dd></div>
                    <div><dt className="inline text-ink-3">Catalyseur : </dt><dd className="inline text-ink-2">{w.catalyseur ? (w.catalyseur.obtention ?? 'source non indiquée') : 'aucun'}</dd></div>
                    {guideFor(w.slug) && <div><dt className="inline text-ink-3">Guide : </dt><dd className="inline font-semibold text-gold">disponible sur la fiche</dd></div>}
                  </dl>
                  <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-gold">Voir le build <Icon name="arrowRight" size={14} /></span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {tab === 'armures' && (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {armors.map((a) => (
            <li key={a.slug}>
              <Link to={`/envie?armure=${a.slug}`} className="group panel flex h-full flex-col overflow-hidden transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-ink-3/40">
                <ArmorImage src={a.screenshot ?? a.icon} alt={`${a.nom} – ${pieceLabel(a.piece)} – ${classLabel(a.classe)}`} ratio="aspect-[4/3]" imgClassName="transition-transform duration-[250ms] group-hover:scale-[1.04]" />
                <div className="flex flex-1 flex-col gap-1.5 p-4">
                  <p className="label">{pieceLabel(a.piece)} · {CLASSES.find((x) => x.key === a.classe)?.label}</p>
                  <h2 className="text-xl leading-tight font-bold group-hover:text-gold">{a.nom}</h2>
                  {a.nomEn && a.nomEn !== a.nom && <p className="-mt-1 text-xs text-ink-3" lang="en">{a.nomEn}</p>}
                  <p className="line-clamp-3 text-sm text-ink-2"><span className="font-semibold text-gold">{a.perk.nom}</span> — {a.perk.description}</p>
                  <dl className="mt-1 flex flex-col gap-1 border-t border-line pt-2 text-xs">
                    <div><dt className="inline text-ink-3">Source : </dt><dd className="inline text-ink-2">{a.source ?? 'non indiquée'}</dd></div>
                    <div><dt className="inline text-ink-3">Extension : </dt><dd className="inline text-ink-2">{sortieLabel(a.sortie) ?? 'non déterminée'}</dd></div>
                  </dl>
                  <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-gold">Voir le build <Icon name="arrowRight" size={14} /></span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {tab === 'obtenir' && (
        <div className="flex flex-col gap-8">
          {obtain.map((g) => (
            <section key={g.key} aria-labelledby={`obt-${g.key}`}>
              <h2 id={`obt-${g.key}`} className="text-2xl font-bold">{g.label} <span className="text-base font-semibold text-ink-3">· {g.rows.length}</span></h2>
              <p className="mb-3 max-w-3xl text-sm text-ink-3">{g.hint}</p>
              <ul className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
                {g.rows.map(({ kind, item }) => {
                  const w = kind === 'arme' ? (item as ExoticWeapon) : null;
                  const a = kind === 'armure' ? (item as ExoticArmor) : null;
                  return (
                    <li key={`${kind}-${item.slug}`}>
                      <Link to={`/envie?${kind === 'arme' ? 'arme' : 'armure'}=${item.slug}`} className="group panel flex h-full gap-3 p-3 transition-colors hover:border-ink-3/40">
                        <ArmorImage src={item.icon} alt="" ratio="aspect-square" className="w-14 shrink-0 rounded-md" />
                        <div className="min-w-0">
                          <p className="font-display text-lg leading-tight font-bold group-hover:text-gold">{item.nom}</p>
                          <p className="text-xs text-ink-3">{w ? `${w.type}${w.element ? ` · ${w.element}` : ''}` : a ? `${pieceLabel(a.piece)} · ${classLabel(a.classe)}` : ''}</p>
                          <p className="mt-1 text-xs text-ink-2">{item.source ?? 'Source non indiquée'}</p>
                          <p className="mt-0.5 text-xs text-ink-3">Extension : {sortieLabel(item.sortie) ?? 'non déterminée'}</p>
                          {w?.catalyseur?.obtention && <p className="mt-0.5 text-xs text-ink-3">Catalyseur : {w.catalyseur.obtention}</p>}
                          {w && guideFor(w.slug) && <p className="mt-0.5 text-xs font-semibold text-gold">Guide sur la fiche</p>}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          {obtain.length === 0 && <p className="panel p-6 text-center text-ink-3">Aucun exotique pour ces filtres.</p>}
          <p className="text-xs text-ink-3">
            Sources : texte « Source » des Collections du jeu. Extension de sortie : déduite du filigrane de l'icône grâce à la table du projet DIM (d2-additional-info).
            Pour une quête, un raid ou un donjon, il faut en général posséder l'extension concernée (ou la clé de donjon).
          </p>
        </div>
      )}
    </div>
  );
}

/** Types d'armes groupés par munitions (celles de la majorité des exotiques de ce type). */
const TYPE_GROUPS = (() => {
  const ammoOf = (t: string) => {
    const n: Record<string, number> = {};
    for (const w of WEAPONS) if (w.type === t && w.munition) n[w.munition] = (n[w.munition] ?? 0) + 1;
    return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Principale';
  };
  return [['Principale', 'Principales'], ['Spéciale', 'Spéciales'], ['Lourde', 'Lourdes']].map(([k, label]) => ({ label, types: WEAPON_TYPES.filter((t) => ammoOf(t) === k) }));
})();

/** Une ligne du panneau de filtres : libellé à gauche, choix à droite. */
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:items-start">
      <p className="label pt-2">{label}</p>
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>{children}</div>
    </div>
  );
}

function Chip({ on, onClick, color, title, count, children }: { on: boolean; onClick: () => void; color?: string; title?: string; count?: number; children: React.ReactNode }) {
  return (
    <button type="button" className="chip animate-fade-up" aria-pressed={on} onClick={onClick} title={title}
      style={on && color ? { borderColor: color, color, background: `${color}1a` } : undefined}>
      {children}
      {count !== undefined && <span className="ml-0.5 text-[11px] font-normal text-ink-3 tabular-nums">{count}</span>}
    </button>
  );
}

type ObtainRow = { kind: 'arme' | 'armure'; item: ExoticWeapon | ExoticArmor; key: ObtainKey };
type Facets<T> = Record<string, (x: T) => (string | null | undefined)[]>;
const WEAPON_FACETS: Facets<ExoticWeapon> = {
  element: (x) => [x.element],
  emplacement: (x) => [x.emplacement],
  munition: (x) => [x.munition],
  type: (x) => [x.type],
  champion: (x) => championsOf(x.slug).map((k) => k.key),
  extension: (x) => [x.sortie?.extension],
};
const ARMOR_FACETS: Facets<ExoticArmor> = { piece: (x) => [x.piece], extension: (x) => [x.sortie?.extension] };
const OBTAIN_FACETS: Facets<ObtainRow> = { comment: (r) => [r.key], extension: (r) => [r.item.sortie?.extension] };

/**
 * Filtre à facettes : « ou » dans une ligne, « et » entre les lignes. Pour chaque ligne, compte les exotiques
 * qu'on aurait avec chaque choix en tenant compte des autres lignes (pas de la sienne).
 */
function facetFilter<T>(items: T[], facets: Facets<T>, sel: Record<string, string[]>, text: (x: T) => boolean) {
  const keys = Object.keys(facets);
  const ok = (x: T, k: string) => !sel[k]?.length || facets[k](x).some((v) => !!v && sel[k].includes(v));
  const base = items.filter(text);
  const result = base.filter((x) => keys.every((k) => ok(x, k)));
  const counts: Record<string, Map<string, number>> = {};
  for (const k of keys) {
    const m = new Map<string, number>();
    for (const x of base) {
      if (!keys.every((o) => o === k || ok(x, o))) continue;
      for (const v of new Set(facets[k](x))) if (v) m.set(v, (m.get(v) ?? 0) + 1);
    }
    counts[k] = m;
  }
  return { result, counts };
}
