import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { TYPES, type Etape } from '../../lib/parcours';
import { Icon, type IconName } from '../Icon';
import { SchemaFigure } from '../SchemaFigure';
import { VideoCard } from '../VideoCard';
import { Marque } from './RouteMap';

interface Props { e: Etape; rang?: number; nbAffrontements: number; fait: boolean; onFait: () => void }

/** Une étape du guide : son but, le déroulé, le schéma et la vidéo. */
export function StepCard({ e, rang, nbAffrontements, fait, onFait }: Props) {
  const nature = natureDe(e, rang, nbAffrontements);
  const titre = (
    <div className="flex items-start gap-3 sm:gap-4">
      <Marque type={e.type} rang={rang} fait={fait} taille={40} />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-ink-3">{nature}</p>
        <h2 id={`${e.id}-titre`} tabIndex={-1} className="text-[28px] leading-[1.05] font-bold outline-none sm:text-4xl">{e.titre}</h2>
        {e.en && <p className="mt-1 text-sm text-ink-3">En anglais : <span lang="en">{e.en}</span></p>}
      </div>
      <button type="button" aria-pressed={fait} onClick={onFait} className={`btn mt-1 h-9 shrink-0 px-3 ${fait ? 'border-planete/60! text-planete!' : ''}`}>
        <span aria-hidden="true" className={`grid h-4 w-4 place-items-center rounded-sm border ${fait ? 'border-planete bg-planete text-bg' : 'border-ink-3'}`}>{fait && <Icon name="check" size={12} />}</span>
        Fait<span className="sr-only"> : {e.titre}</span>
      </button>
    </div>
  );

  if (e.type === 'effigie') return (
    <article id={e.id} aria-labelledby={`${e.id}-titre`} className="scroll-mt-6 lg:scroll-mt-24">
      {titre}
      <div className="mt-4 flex flex-col gap-4 sm:pl-14">
        <p className="max-w-[65ch] leading-relaxed text-ink-2">{e.ou ?? ''}</p>
        <Videos e={e} />
      </div>
    </article>
  );

  const corps = (
    <div className={`mt-5 grid gap-6 sm:pl-14 ${e.schema ? 'xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-10' : ''}`}>
      {e.schema && <SchemaFigure id={e.schema} className="max-w-md self-start xl:sticky xl:top-24 xl:order-2 xl:max-w-none" />}
      <div className="flex min-w-0 flex-col gap-6">
        {e.ou && <p className="max-w-[60ch] text-lg leading-relaxed text-ink"><span className="font-semibold text-gold">Où : </span>{e.ou}</p>}
        {e.but && e.type !== 'bonus' && <p className="max-w-[60ch] text-lg leading-relaxed text-ink">{e.but}</p>}
        {e.roles && <Bloc titre="Rôles"><Points textes={e.roles} /></Bloc>}
        {e.suite && <Bloc titre={e.type === 'affrontement' ? 'Déroulé' : e.type === 'chemin' ? 'Le chemin' : e.type === 'coffre' ? 'Pour l\'atteindre' : 'Comment faire'}><Suite suite={e.suite} /></Bloc>}
        {e.mort && <Bloc titre="Ce qui vous tue"><Points textes={e.mort} icon="skull" couleur="#FF8A80" /></Bloc>}
        {e.astuces && <Bloc titre={e.astuces.length > 1 ? 'Astuces' : 'Astuce'}><Points textes={e.astuces} icon="bulb" couleur="#5FD3A6" /></Bloc>}
        {e.solo && <Bloc titre="Possible seul ?"><Points textes={e.solo} /></Bloc>}
        {e.defis?.map((d) => (
          <Bloc key={d.nom} titre={`Défi : ${d.nom}`}><p className="max-w-[65ch] leading-relaxed text-ink-2">{d.texte}</p></Bloc>
        ))}
        {e.notes && <ul className="flex max-w-[65ch] flex-col gap-2 text-sm leading-relaxed text-ink-3">{e.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
        {e.type === 'coffre' && !e.apart && <p className="text-sm text-ink-3">Une ouverture par semaine et par personnage. <Link to="/coffres-caches#regles" className="underline underline-offset-4 hover:text-gold">Les règles des coffres cachés</Link></p>}
        <Videos e={e} />
      </div>
    </div>
  );

  if (e.type === 'bonus') return (
    <article id={e.id} aria-labelledby={`${e.id}-titre`} className="scroll-mt-6 lg:scroll-mt-24">
      {titre}
      <details className="group mt-3 sm:pl-14">
        <summary className="flex cursor-pointer list-none flex-wrap items-baseline gap-x-3 gap-y-1 rounded-md [&::-webkit-details-marker]:hidden">
          <span className="max-w-[60ch] text-lg leading-relaxed text-ink">{e.but ?? ''}</span>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-gold"><span className="group-open:hidden">Voir comment faire</span><span className="hidden group-open:inline">Replier</span><Icon name="chevronRight" size={14} className="rotate-90 transition-transform duration-150 group-open:-rotate-90" /></span>
        </summary>
        <div className="sm:-ml-14">{corps}</div>
      </details>
    </article>
  );

  return (
    <article id={e.id} aria-labelledby={`${e.id}-titre`} className={`scroll-mt-6 lg:scroll-mt-24 ${e.type === 'coffre' ? 'rounded-xl border border-gold/35 bg-gold/[0.045] p-4 sm:-mx-5 sm:p-5' : ''}`}>
      {titre}
      {corps}
    </article>
  );
}

const bas = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
/** « Affrontement 2 sur 6 », « Chemin de Kalli à Shuro Chi », « Premier coffre caché », « Coffre caché avant Morgeth ». */
function natureDe(e: Etape, rang: number | undefined, total: number): string {
  if (e.type === 'affrontement') return `Affrontement ${rang} sur ${total}${e.repere ? ` (${e.repere})` : ''}`;
  if (e.repere?.endsWith(' coffre')) return `${e.repere} caché`;
  return `${TYPES[e.type].nom}${e.repere ? ` ${bas(e.repere)}` : ''}`;
}

function Bloc({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2.5 text-xl font-bold">{titre}</h3>
      {children}
    </section>
  );
}

/** Déroulé numéroté ; une phase de dégâts garde sa place dans la suite, sans numéro. */
function Suite({ suite }: { suite: NonNullable<Etape['suite']> }) {
  let n = 0;
  return (
    <ol className="flex max-w-[65ch] flex-col gap-3.5">
      {suite.map((s, i) => typeof s === 'string' ? (
        <li key={i} className="grid grid-cols-[2rem_minmax(0,1fr)] leading-relaxed text-ink-2">
          <span className="font-display text-xl leading-[1.3] font-bold text-ink-3 tabular-nums">{++n}</span>
          <span>{s}</span>
        </li>
      ) : (
        <li key={i} className="grid grid-cols-[2rem_minmax(0,1fr)] rounded-lg bg-[#F59A4C]/10 py-3 pr-4 leading-relaxed text-ink">
          <Icon name="target" size={20} className="mt-0.5 ml-1.5 text-[#F59A4C]" />
          <span className="pl-1.5"><strong className="font-semibold text-[#F7B27A]">Phase de dégâts. </strong>{s.dps}</span>
        </li>
      ))}
    </ol>
  );
}

function Points({ textes, icon, couleur = '#9AA4B5' }: { textes: string[]; icon?: IconName; couleur?: string }) {
  if (textes.length === 1 && !icon) return <p className="max-w-[65ch] leading-relaxed text-ink-2">{textes[0]}</p>;
  return (
    <ul className="flex max-w-[65ch] flex-col gap-2.5">
      {textes.map((x) => (
        <li key={x} className="grid grid-cols-[2rem_minmax(0,1fr)] leading-relaxed text-ink-2">
          {icon ? <Icon name={icon} size={17} className="mt-1" style={{ color: couleur }} /> : <span aria-hidden="true" className="mt-[0.7em] h-1.5 w-1.5 rounded-full bg-ink-3" />}
          <span>{x}</span>
        </li>
      ))}
    </ul>
  );
}

function Videos({ e }: { e: Etape }) {
  if (!e.videos?.length) return null;
  return <div className="flex max-w-xl flex-col gap-2">{e.videos.map((v) => <VideoCard key={v.id} v={v} />)}</div>;
}
