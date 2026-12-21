import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CLASSES, classLabel, fold, isClassKey, PIECES, pieceLabel, type ClassKey, type PieceKey } from '../lib/data';
import {
  AMMOS, ARMORS, ELEMENT_COLORS, ELEMENTS, EXTENSIONS, OBTAIN, obtainKey, sortieLabel, WEAPON_SLOTS, WEAPON_TYPES, WEAPONS,
  type ExoticArmor, type ExoticWeapon, type ObtainKey,
} from '../lib/exotics';
import { guideFor } from '../lib/guides';
import { CHAMPIONS, championsOf, isChampionKey } from '../lib/champions';
import { ChampionBadge } from '../components/ChampionBadge';
import { PageHeader } from '../components/Layout';
import { useGuardian } from '../hooks/useStore';
import { ArmorImage } from '../components/ArmorImage';
import { ClassToggle } from '../components/ClassToggle';
import { ElementBadge } from '../components/WeaponBuild';
import { Icon } from '../components/Icon';

type Tab = 'armes' | 'armures' | 'obtenir';
const TABS: { key: Tab; label: string }[] = [
  { key: 'armes', label: `Armes ${WEAPONS.length}` },
  { key: 'armures', label: `Armures ${ARMORS.length}` },
  { key: 'obtenir', label: 'Comment obtenir' },
];

/** Section « Exotiques » : armes et armures (avec leur build) et sous-onglet « Comment obtenir ». */
export function ExoticsPage() {
  const [params, setParams] = useSearchParams();
  const v = params.get('vue');
  const tab: Tab = v === 'armures' || v === 'obtenir' ? v : 'armes';
  const q = params.get('q') ?? '';
  const element = params.get('element');
  const ammo = params.get('munition');
  const type = params.get('type');
  const slot = params.get('emplacement');
  const ext = params.get('extension');
  const champ = params.get('champion');
  const champion = isChampionKey(champ) ? champ : null;
  const c = params.get('classe');
  const { defaultClass } = useGuardian();
  const cls: ClassKey = isClassKey(c) ? c : defaultClass;
  const piece = params.get('piece') as PieceKey | null;
  const genre = params.get('genre') === 'armures' ? 'armures' : params.get('genre') === 'armes' ? 'armes' : null;
  const how = params.get('comment') as ObtainKey | null;

  const set = (patch: Record<string, string | null>, replace = false) => {
    const next = new URLSearchParams(window.location.search);
    for (const [k, val] of Object.entries(patch)) (val ? next.set(k, val) : next.delete(k));
    setParams(next, { replace });
  };
  const extOk = (x: { sortie: ExoticWeapon['sortie'] }) => !ext || x.sortie?.extension === ext;

  const weapons = useMemo(() => {
    const w = fold(q);
    return WEAPONS.filter((x) =>
      (!element || x.element === element) && (!ammo || x.munition === ammo) && (!type || x.type === type) && (!slot || x.emplacement === slot) && extOk(x) &&
      (!champion || championsOf(x.slug).some((k) => k.key === champion)) &&
      (!w || fold([x.nom, x.nomEn ?? '', x.type, x.source ?? '', x.catalyseur?.obtention ?? '', ...x.perks.map((p) => `${p.nom} ${p.description}`)].join(' ')).includes(w)));
  }, [q, element, ammo, type, slot, champion, ext]); // eslint-disable-line react-hooks/exhaustive-deps

  const armors = useMemo(() => {
    const w = fold(q);
    return ARMORS.filter((a) => a.classe === cls && (!piece || a.piece === piece) && extOk(a) &&
      (!w || fold([a.nom, a.nomEn ?? '', a.perk.nom, a.perk.description, a.source ?? ''].join(' ')).includes(w)));
  }, [q, cls, piece, ext]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Sous-onglet « Comment obtenir » : armes et armures mélangées, groupées par manière de les obtenir. */
  const obtain = useMemo(() => {
    const w = fold(q);
    const rows: { kind: 'arme' | 'armure'; item: ExoticWeapon | ExoticArmor; key: ObtainKey }[] = [
      ...(genre === 'armures' ? [] : WEAPONS.map((x) => ({ kind: 'arme' as const, item: x, key: obtainKey(x.source) }))),
      ...(genre === 'armes' ? [] : ARMORS.filter((a) => a.classe === cls).map((x) => ({ kind: 'armure' as const, item: x, key: obtainKey(x.source) }))),
    ].filter((r) => extOk(r.item) && (!how || r.key === how) && (!w || fold(`${r.item.nom} ${r.item.nomEn ?? ''} ${r.item.source ?? ''}`).includes(w)));
    return OBTAIN.map((o) => ({ ...o, rows: rows.filter((r) => r.key === o.key).sort((a, b) => a.item.nom.localeCompare(b.item.nom, 'fr')) })).filter((g) => g.rows.length);
  }, [q, genre, cls, how, ext]); // eslint-disable-line react-hooks/exhaustive-deps
  const obtainCount = obtain.reduce((n, g) => n + g.rows.length, 0);

  const extensionChips = (
    <label className="flex items-center gap-2 text-sm text-ink-3">
      Extension
      <select className="input h-9 w-auto py-0" value={ext ?? ''} onChange={(e) => set({ extension: e.target.value || null })}>
        <option value="">Toutes</option>
        {EXTENSIONS.map((x) => <option key={x} value={x}>{x}</option>)}
      </select>
    </label>
  );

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

        {tab === 'armes' && (
          <>
            <div className="flex flex-wrap gap-2">
              {ELEMENTS.map((el) => (
                <button key={el} type="button" className="chip" aria-pressed={element === el} onClick={() => set({ element: element === el ? null : el })}
                  style={element === el ? { borderColor: ELEMENT_COLORS[el], color: ELEMENT_COLORS[el] } : undefined}>
                  <span className="h-2 w-2 rotate-45" style={{ background: ELEMENT_COLORS[el] }} aria-hidden="true" />{el}
                </button>
              ))}
              <span className="mx-1 h-5 w-px self-center bg-line" aria-hidden="true" />
              {AMMOS.map((m) => (
                <button key={m} type="button" className="chip" aria-pressed={ammo === m} onClick={() => set({ munition: ammo === m ? null : m })}>{m}</button>
              ))}
              <span className="mx-1 h-5 w-px self-center bg-line" aria-hidden="true" />
              {CHAMPIONS.map((k) => (
                <button key={k.key} type="button" className="chip" aria-pressed={champion === k.key} onClick={() => set({ champion: champion === k.key ? null : k.key })}
                  title={`Armes avec ${k.type.nom} (anti-${k.label})`} style={champion === k.key ? { borderColor: k.color, color: k.color } : undefined}>
                  {k.type.icon && <img src={k.type.icon} alt="" className="h-4 w-4" />}{k.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-ink-3">Emplacement</span>
              {WEAPON_SLOTS.map((s) => (
                <button key={s} type="button" className="chip" aria-pressed={slot === s} onClick={() => set({ emplacement: slot === s ? null : s })}>{s}</button>
              ))}
              <span className="mx-1 h-5 w-px self-center bg-line" aria-hidden="true" />
              {extensionChips}
            </div>
            <div className="flex flex-wrap items-center gap-2" aria-label="Types d'armes">
              <span className="text-sm text-ink-3">Type</span>
              {WEAPON_TYPES.map((t) => (
                <button key={t} type="button" className="chip text-xs" aria-pressed={type === t} onClick={() => set({ type: type === t ? null : t })}>{t}</button>
              ))}
            </div>
          </>
        )}
        {tab === 'armures' && (
          <div className="flex flex-wrap items-center gap-2">
            <ClassToggle value={cls} onChange={(k) => set({ classe: k === defaultClass ? null : k }, true)} label="Classe" />
            {PIECES.map((p) => (
              <button key={p.key} type="button" className="chip" aria-pressed={piece === p.key} onClick={() => set({ piece: piece === p.key ? null : p.key })}>{p.label}</button>
            ))}
            <span className="mx-1 h-5 w-px self-center bg-line" aria-hidden="true" />
            {extensionChips}
          </div>
        )}
        {tab === 'obtenir' && (
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {(['armes', 'armures'] as const).map((g) => (
                <button key={g} type="button" className="chip" aria-pressed={genre === g} onClick={() => set({ genre: genre === g ? null : g })}>{g === 'armes' ? 'Armes seulement' : 'Armures seulement'}</button>
              ))}
              {genre !== 'armes' && <ClassToggle value={cls} onChange={(k) => set({ classe: k === defaultClass ? null : k }, true)} label="Classe des armures" />}
              <span className="mx-1 h-5 w-px self-center bg-line" aria-hidden="true" />
              {extensionChips}
            </div>
            <div className="flex flex-wrap gap-2">
              {OBTAIN.map((o) => (
                <button key={o.key} type="button" className="chip" aria-pressed={how === o.key} onClick={() => set({ comment: how === o.key ? null : o.key })}>{o.label}</button>
              ))}
            </div>
          </div>
        )}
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
