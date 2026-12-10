import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { altText, coverPiece, DESTINATIONS, FAMILY_COLORS, type ArmorSet, type ClassKey, type DestinationGroup } from '../lib/data';
import { PageHeader } from '../components/Layout';
import { ClassToggle } from '../components/ClassToggle';
import { ArmorImage } from '../components/ArmorImage';
import { AvailabilityBadge, FamilyBadge, MetaBadge } from '../components/Badges';
import { useGuardian } from '../hooks/useStore';

const ALL = [...DESTINATIONS.planets, DESTINATIONS.offPlanet];

export function DestinationsPage() {
  const { defaultClass } = useGuardian();
  const [picked, setCls] = useState<ClassKey | null>(null);
  const cls = picked ?? defaultClass;
  const { hash } = useLocation();
  // Arrivée depuis une fiche set (« /destinations#la-lune ») : on descend jusqu'à la planète.
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [hash]);
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader eyebrow="Destinations" title="Où récupérer chaque armure">
        Les sets classés par planète, puis par activité. Planètes et noms d'activités viennent du manifest du jeu en français.
      </PageHeader>

      <div className="mb-8 flex flex-col gap-4">
        <nav aria-label="Aller à une planète">
          <ul className="flex flex-wrap gap-2">
            {ALL.map((d) => (
              <li key={d.slug}>
                <a href={`#${d.slug}`} className="chip">
                  {d.name}<span className="text-ink-3">{d.count}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ClassToggle value={cls} onChange={setCls} label="Classe des vignettes" className="self-start" />
      </div>

      <div className="flex flex-col gap-12">
        {ALL.map((d) => <DestinationSection key={d.slug} dest={d} cls={cls} offPlanet={d === DESTINATIONS.offPlanet} />)}
      </div>
    </div>
  );
}

function DestinationSection({ dest, cls, offPlanet }: { dest: DestinationGroup; cls: ClassKey; offPlanet: boolean }) {
  return (
    <section id={dest.slug} aria-labelledby={`${dest.slug}-titre`} className="scroll-mt-20">
      <header className="relative mb-4 overflow-hidden rounded-xl border border-line">
        {dest.image && !offPlanet ? (
          <ArmorImage src={dest.image} alt="" ratio="aspect-[16/5] sm:aspect-[16/3]" imgClassName="opacity-55 object-center!" />
        ) : (
          <div className="aspect-[16/5] bg-[radial-gradient(ellipse_at_top_right,#1d2430_0%,#151a23_60%)] sm:aspect-[16/3]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/70 to-transparent" />
        <div className="absolute inset-y-0 left-0 flex flex-col justify-end p-4 sm:p-6">
          <p className="label text-gold">{offPlanet ? 'Portail, PvP, événements' : dest.lieu ? dest.lieu : 'Planète'}</p>
          <h2 id={`${dest.slug}-titre`} className="text-3xl leading-none font-bold sm:text-5xl">{dest.name}</h2>
          <p className="mt-1 text-sm text-ink-2">
            {dest.activities.length} activité{dest.activities.length > 1 ? 's' : ''} · {dest.count} set{dest.count > 1 ? 's' : ''}
          </p>
        </div>
      </header>

      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {dest.activities.map((a) => (
          <li key={a.name} className="panel flex flex-col overflow-hidden">
            <div className="relative">
              {a.image ? (
                <ArmorImage src={a.image} alt={`Activité ${a.name}`} ratio="aspect-[16/6]" imgClassName="object-center!" />
              ) : (
                <div className="aspect-[16/6] bg-surface-2" />
              )}
              <span className="absolute inset-x-0 top-0 h-0.5" style={{ background: FAMILY_COLORS[a.family] }} aria-hidden="true" />
              <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
                <h3 className="text-2xl leading-tight font-bold">{a.name}</h3>
                <FamilyBadge family={a.family} className="shrink-0 bg-bg/80" />
              </div>
            </div>
            {a.correction && (
              <p className="border-b border-line px-3 py-2 text-xs text-ink-3">À vérifier en jeu : {a.correction}</p>
            )}
            <ul className="flex flex-col divide-y divide-line">
              {a.sets.map((s) => <SetRow key={s.slug} set={s} cls={cls} />)}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SetRow({ set, cls }: { set: ArmorSet; cls: ClassKey }) {
  const { piece, img } = coverPiece(set.slug, cls);
  return (
    <li>
      <Link to={`/sets/${set.slug}?classe=${cls}`} className="group flex items-center gap-3 p-3 transition-colors duration-150 hover:bg-surface-2">
        <ArmorImage src={img?.screenshot} alt={altText(set.nom, piece, cls)} ratio="aspect-square" className="w-16 shrink-0 rounded-md" imgClassName="transition-transform duration-200 group-hover:scale-105" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 font-display text-lg leading-tight font-bold group-hover:text-gold">
            <span className="truncate">{set.nom}</span>
            {set.meta_s_plus && <MetaBadge />}
            <AvailabilityBadge set={set} />
          </p>
          <p className="truncate text-xs text-ink-3">{set.bonus2Fr} · {set.bonus4Fr}</p>
          <p className="truncate text-xs text-ink-3">{set.build}</p>
        </div>
      </Link>
    </li>
  );
}
