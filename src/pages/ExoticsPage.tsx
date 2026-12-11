import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CLASSES, classLabel, fold, isClassKey, PIECES, pieceLabel, type ClassKey, type PieceKey } from '../lib/data';
import { AMMOS, ARMORS, ELEMENT_COLORS, ELEMENTS, WEAPONS } from '../lib/exotics';
import { guideFor } from '../lib/guides';
import { CHAMPIONS, championsOf, isChampionKey } from '../lib/champions';
import { ChampionBadge } from '../components/ChampionBadge';
import { PageHeader } from '../components/Layout';
import { useGuardian } from '../hooks/useStore';
import { ArmorImage } from '../components/ArmorImage';
import { ClassToggle } from '../components/ClassToggle';
import { ElementBadge } from '../components/WeaponBuild';
import { Icon } from '../components/Icon';

/** Section « Exotiques » : armes (avec lien vers le build conseillé) et armures par classe. */
export function ExoticsPage() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('vue') === 'armures' ? 'armures' : 'armes';
  const q = params.get('q') ?? '';
  const element = params.get('element');
  const ammo = params.get('munition');
  const champ = params.get('champion');
  const champion = isChampionKey(champ) ? champ : null;
  const c = params.get('classe');
  const { defaultClass } = useGuardian();
  const cls: ClassKey = isClassKey(c) ? c : defaultClass;
  const piece = params.get('piece') as PieceKey | null;

  const set = (patch: Record<string, string | null>, replace = false) => {
    const next = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    setParams(next, { replace });
  };

  const weapons = useMemo(() => {
    const w = fold(q);
    return WEAPONS.filter((x) =>
      (!element || x.element === element) && (!ammo || x.munition === ammo) && (!champion || championsOf(x.slug).some((c) => c.key === champion)) &&
      (!w || fold([x.nom, x.nomEn ?? '', x.type, x.source ?? '', x.catalyseur?.obtention ?? '', ...x.perks.map((p) => `${p.nom} ${p.description}`)].join(' ')).includes(w)));
  }, [q, element, ammo, champion]);

  const armors = useMemo(() => {
    const w = fold(q);
    return ARMORS.filter((a) => a.classe === cls && (!piece || a.piece === piece) &&
      (!w || fold([a.nom, a.nomEn ?? '', a.perk.nom, a.perk.description].join(' ')).includes(w)));
  }, [q, cls, piece]);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader eyebrow="Exotiques" title="Armes et armures exotiques">
        Choisis une arme exotique pour voir l'armure exotique, les sets et la sous-classe qui l'accompagnent. Noms et perks tirés du jeu en français.
      </PageHeader>

      <div className="mb-6 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div role="tablist" aria-label="Type d'exotique" className="inline-flex rounded-lg border border-line bg-surface p-1">
            {(['armes', 'armures'] as const).map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => set({ vue: t === 'armes' ? null : t })}
                className={`rounded-md px-4 py-1.5 font-display text-sm font-semibold ${tab === t ? 'bg-surface-2 text-ink' : 'text-ink-3 hover:text-ink'}`}>
                {t === 'armes' ? `Armes ${WEAPONS.length}` : `Armures ${ARMORS.length}`}
              </button>
            ))}
          </div>
          <div className="relative min-w-0 flex-1 basis-60">
            <label htmlFor="exo-recherche" className="sr-only">Rechercher un exotique</label>
            <Icon name="search" className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
            <input id="exo-recherche" type="search" value={q} onChange={(e) => set({ q: e.target.value || null }, true)} placeholder="Nom, type, perk, source…" className="input pl-10" autoComplete="off" />
          </div>
        </div>

        {tab === 'armes' ? (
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
            {CHAMPIONS.map((c) => (
              <button key={c.key} type="button" className="chip" aria-pressed={champion === c.key} onClick={() => set({ champion: champion === c.key ? null : c.key })}
                title={`Armes avec ${c.type.nom} (anti-${c.label})`} style={champion === c.key ? { borderColor: c.color, color: c.color } : undefined}>
                {c.type.icon && <img src={c.type.icon} alt="" className="h-4 w-4" />}{c.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <ClassToggle value={cls} onChange={(k) => set({ classe: k === defaultClass ? null : k }, true)} label="Classe" />
            {PIECES.map((p) => (
              <button key={p.key} type="button" className="chip" aria-pressed={piece === p.key} onClick={() => set({ piece: piece === p.key ? null : p.key })}>{p.label}</button>
            ))}
          </div>
        )}
      </div>

      <p className="mb-4 text-sm text-ink-3" aria-live="polite">
        {tab === 'armes' ? `${weapons.length} arme${weapons.length > 1 ? 's' : ''}` : `${armors.length} armure${armors.length > 1 ? 's' : ''} · ${classLabel(cls)}`}
      </p>
      {tab === 'armes' && champion && (
        <p className="-mt-2 mb-4 text-xs text-ink-3">
          Toutes les armes ont un atout anti-champion depuis le 9 juin 2026, mais le jeu ne le décrit que pour 24 exotiques : seules celles-ci sont filtrées. Pour les autres, regarde l'arme en jeu.
        </p>
      )}

      {tab === 'armes' ? (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {weapons.map((w) => (
            <li key={w.slug}>
              <Link to={`/envie?arme=${w.slug}`} className="group panel flex h-full flex-col overflow-hidden transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-ink-3/40">
                <ArmorImage src={w.screenshot} alt={`${w.nom} – arme exotique`} ratio="aspect-[16/9]" imgClassName="object-center! transition-transform duration-[250ms] group-hover:scale-[1.04]" />
                <div className="flex flex-1 flex-col gap-1.5 p-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <ElementBadge element={w.element} />
                    <span className="text-xs text-ink-3">{w.type}{w.munition ? ` · ${w.munition}` : ''}</span>
                    <span className="ml-auto flex gap-1"><ChampionBadge slug={w.slug} /></span>
                  </div>
                  <h2 className="text-xl leading-tight font-bold group-hover:text-gold">{w.nom}</h2>
                  {w.perks[0] && <p className="line-clamp-2 text-sm text-ink-3"><span className="font-semibold text-ink-2">{w.perks[0].nom}</span> — {w.perks[0].description}</p>}
                  <dl className="mt-1 flex flex-col gap-1 border-t border-line pt-2 text-xs">
                    <div><dt className="inline text-ink-3">Source : </dt><dd className="inline text-ink-2">{w.source ?? 'non indiquée'}</dd></div>
                    <div><dt className="inline text-ink-3">Catalyseur : </dt><dd className="inline text-ink-2">{w.catalyseur ? (w.catalyseur.obtention ?? 'source non indiquée') : 'aucun'}</dd></div>
                    {w.catalyseur?.effets[0] && <div><dt className="inline text-ink-3">Effet : </dt><dd className="inline text-gold">{w.catalyseur.effets[0].nom}</dd></div>}
                    {guideFor(w.slug) && <div><dt className="inline text-ink-3">Guide : </dt><dd className="inline font-semibold text-gold">disponible sur la fiche</dd></div>}
                  </dl>
                  <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-gold">Voir le build <Icon name="arrowRight" size={14} /></span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {armors.map((a) => (
            <li key={a.slug} className="panel flex flex-col overflow-hidden">
              <ArmorImage src={a.screenshot ?? a.icon} alt={`${a.nom} – ${pieceLabel(a.piece)} – ${classLabel(a.classe)}`} ratio="aspect-[4/3]" />
              <div className="flex flex-1 flex-col gap-1.5 p-4">
                <p className="label">{pieceLabel(a.piece)} · {CLASSES.find((x) => x.key === a.classe)?.label}</p>
                <h2 className="text-xl leading-tight font-bold">{a.nom}</h2>
                {a.nomEn && a.nomEn !== a.nom && <p className="-mt-1 text-xs text-ink-3" lang="en">{a.nomEn}</p>}
                <p className="text-sm text-ink-2"><span className="font-semibold text-gold">{a.perk.nom}</span> — {a.perk.description}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
