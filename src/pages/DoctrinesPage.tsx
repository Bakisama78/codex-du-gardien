import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { fold, isClassKey, type ClassKey } from '../lib/base';
import { DOCTRINE_COLORS, DOCTRINE_ELEMENTS, doctrineOf, KIND_LABELS, type DoctrineItem } from '../lib/doctrines';
import { useGuardian } from '../hooks/useStore';
import { PageHeader } from '../components/PageHeader';
import { ClassToggle } from '../components/ClassToggle';
import { Icon } from '../components/Icon';
import { ArtifactPicks } from '../components/ArtifactPicks';
import { artefactRetenu, artifactAdviceFor, contexteElement } from '../lib/artifact';
import { pieceDe } from '../lib/montage';
import { Statuts } from '../components/Statuts';
import { PowerBuffs } from '../components/BuffList';

/** Onglet « Doctrine » : chaque sous-classe de chaque classe, avec sa Super, ses capacités, aspects et fragments. */
export function DoctrinesPage() {
  const [params, setParams] = useSearchParams();
  const { defaultClass } = useGuardian();
  const c = params.get('classe');
  const cls: ClassKey = isClassKey(c) ? c : defaultClass;
  const e = params.get('doctrine');
  const element = e && DOCTRINE_ELEMENTS.includes(e) ? e : 'Prismatique';
  const q = params.get('q') ?? '';
  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    setParams(next, { replace: true });
  };
  const doctrine = doctrineOf(cls, element);
  const color = DOCTRINE_COLORS[element];
  // Artefact qui renforce cette doctrine : élément, attributs « doctrine … » et effets de ses aspects et fragments.
  const advice = doctrine ? artifactAdviceFor([...contexteElement(element), ...[...doctrine.aspects, ...doctrine.fragments].map((i) => pieceDe(i, 0.4))], []) : [];
  // Un choix vaut pour la doctrine où il a été fait.
  const [voulu, setVoulu] = useState({ doctrine: '', artefact: '' });
  const artefact = q ? null : artefactRetenu(advice, voulu.doctrine === doctrine?.slug ? voulu.artefact : null);
  const match = (i: DoctrineItem) => !q || fold(`${i.nom} ${i.nomEn} ${i.description}`).includes(fold(q));

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader title="Doctrines">
        Choisis ta classe et une doctrine, Prismatique comprise : tu vois ses Supers, ses aspects, ses fragments et ses autres pouvoirs, avec les textes du jeu.
      </PageHeader>

      <div className="mb-6 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <ClassToggle value={cls} onChange={(k) => set({ classe: k === defaultClass ? null : k })} />
          <div className="relative min-w-0 flex-1 basis-60">
            <label htmlFor="doc-recherche" className="sr-only">Rechercher un pouvoir</label>
            <Icon name="search" className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
            <input id="doc-recherche" type="search" value={q} onChange={(ev) => set({ q: ev.target.value || null })} placeholder="Chercher : brûlure, invisibilité, grenade…" className="input pl-10" autoComplete="off" />
          </div>
        </div>
        <div role="tablist" aria-label="Doctrine" className="flex flex-wrap gap-2">
          {DOCTRINE_ELEMENTS.map((el) => {
            const d = doctrineOf(cls, el);
            const on = el === element;
            const col = DOCTRINE_COLORS[el];
            return (
              <button key={el} type="button" role="tab" aria-selected={on} onClick={() => set({ doctrine: el === 'Prismatique' ? null : el })}
                className="flex items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors"
                style={on ? { borderColor: col, background: `${col}1a` } : { borderColor: 'var(--color-line)' }}>
                {d?.icon && <img src={d.icon} alt="" className="h-8 w-8" />}
                <span className="flex flex-col leading-tight">
                  <span className="font-display text-sm font-bold" style={{ color: on ? col : undefined }}>{el}</span>
                  <span className="text-xs text-ink-3">{d?.nom}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {doctrine && (
        <div className="flex flex-col gap-8">
          <div className="panel flex flex-wrap items-center gap-x-8 gap-y-4 p-5" style={{ borderColor: `${color}66` }}>
            <div className="flex items-center gap-4">
              {doctrine.icon && <img src={doctrine.icon} alt="" className="h-16 w-16" />}
              <div>
                <h2 className="text-3xl leading-none font-bold" style={{ color }}>{doctrine.nom}</h2>
                {doctrine.nomEn !== doctrine.nom && <p className="mt-1 text-sm text-ink-3" lang="en">{doctrine.nomEn}</p>}
              </div>
            </div>
            <nav aria-label={`Pouvoirs de la doctrine ${doctrine.nom}`} className="min-w-0">
              <ul className="flex flex-wrap gap-2">
                {!q && <li><a href="#doc-statuts" className="chip">Qui donne quoi</a></li>}
                {KIND_LABELS.map(({ key, label }) => {
                  const n = doctrine[key].filter(match).length;
                  return n > 0 && <li key={key}><a href={`#doc-${key}`} className="chip">{label}<span className="text-ink-3">{n}</span></a></li>;
                })}
                {artefact && <li><a href="#doc-artefact" className="chip">Artefact conseillé</a></li>}
              </ul>
            </nav>
          </div>

          {!q && <Statuts key={doctrine.slug} doctrine={doctrine} color={color} />}

          {KIND_LABELS.map(({ key, label, hint }) => {
            const items = doctrine[key].filter(match);
            if (!items.length) return null;
            return (
              <section key={key} id={`doc-${key}`} aria-labelledby={`doc-${key}-titre`} className="scroll-mt-20">
                <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
                  <h3 id={`doc-${key}-titre`} className="text-2xl font-bold">{label} <span className="text-base font-normal text-ink-3">{items.length}</span></h3>
                  {hint && <p className="text-sm text-ink-3">{hint}</p>}
                </div>
                <ul className={`grid gap-3 ${key === 'fragments' ? 'sm:grid-cols-2 xl:grid-cols-3' : 'md:grid-cols-2'}`}>
                  {items.map((i) => <li key={i.hash}><PowerCard item={i} color={color} /></li>)}
                </ul>
              </section>
            );
          })}
          {artefact && <div id="doc-artefact" className="scroll-mt-20"><ArtifactPicks advice={advice} artefact={artefact} onChoisir={(slug) => setVoulu({ doctrine: doctrine.slug, artefact: slug })} doctrineName={doctrine.nom} /></div>}
          {q && KIND_LABELS.every(({ key }) => !doctrine[key].some(match)) && <p className="text-ink-3">Rien ne correspond à « {q} » dans cette doctrine.</p>}
        </div>
      )}
    </div>
  );
}

export function PowerCard({ item, color, note }: { item: DoctrineItem; color: string; note?: string }) {
  return (
    <div className="panel flex h-full gap-3 p-3">
      {item.icon && <img src={item.icon} alt="" className="h-12 w-12 shrink-0 rounded" loading="lazy" />}
      <div className="min-w-0">
        <p className="font-display text-lg leading-tight font-bold">{item.nom}</p>
        {item.nomEn !== item.nom && <p className="text-xs text-ink-3" lang="en">{item.nomEn}</p>}
        {item.fragments !== undefined && <p className="mt-0.5 text-xs font-semibold" style={{ color }}>{item.fragments} emplacement{item.fragments > 1 ? 's' : ''} de fragment</p>}
        <p className="mt-1 text-sm text-ink-2 first-letter:uppercase">{item.description}</p>
        {note && <p className="mt-1 text-xs text-[#5FD3A6]">{note}</p>}
        <PowerBuffs nomEn={item.nomEn} />
      </div>
    </div>
  );
}
