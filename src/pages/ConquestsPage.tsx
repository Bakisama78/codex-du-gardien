import { useState } from 'react';
import { Link } from 'react-router';
import { altText, coverPiece, SET_BY_SLUG, type ClassKey } from '../lib/data';
import { COMMON, CONQUEST_WEAPONS, CONQUESTS, CONQUESTS_VERIFIED, LEVELS, tierOf, type Conquest } from '../lib/conquests';
import { useGuardian } from '../hooks/useStore';
import { PageHeader } from '../components/Layout';
import { ArmorImage } from '../components/ArmorImage';
import { ClassToggle } from '../components/ClassToggle';
import { AvailabilityBadge } from '../components/Badges';
import { ElementBadge } from '../components/WeaponBuild';

const LEVEL_COLORS: Record<string, string> = { Expert: '#5FD3A6', Maîtrise: '#7FA8FF', 'Grand-maître': '#C58BFF', Ultime: '#E0B44C' };

/** Butin des Conquêtes : engramme commun + butin propre à chaque mission (armes et sets). */
export function ConquestsPage() {
  const { defaultClass } = useGuardian();
  const [picked, setCls] = useState<ClassKey | null>(null);
  const cls = picked ?? defaultClass;
  const [onlyOwn, setOnlyOwn] = useState(true);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader eyebrow="Conquêtes" title="Le butin des Conquêtes">
        Les 12 missions de Conquête, de Expert à Ultime, avec les sets d'armure et les armes qu'elles peuvent donner. Tiré des données du jeu au {CONQUESTS_VERIFIED}.
      </PageHeader>

      <section aria-labelledby="commun" className="panel mb-10 flex flex-col gap-4 border-gold/40 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="commun" className="text-2xl font-bold">Dans toutes les Conquêtes</h2>
          <ClassToggle value={cls} onChange={setCls} label="Classe des vignettes" />
        </div>
        <p className="text-sm text-ink-2">
          Chaque Conquête terminée donne un engramme « Équipement des Opérations d'escouade » : palier 3 en Expert, 4 en Maîtrise, 5 en Grand-maître et Ultime.
          Il contient une arme ou une pièce d'armure au hasard parmi :
        </p>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <SetList slugs={COMMON.sets} cls={cls} />
          <WeaponGrid names={COMMON.weapons} />
        </div>
      </section>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl font-bold">Mission par mission</h2>
        <button type="button" className="chip" aria-pressed={onlyOwn} onClick={() => setOnlyOwn((v) => !v)}>
          Masquer le butin commun
        </button>
      </div>

      {LEVELS.map((lvl) => {
        const list = CONQUESTS.filter((c) => c.niveau === lvl);
        if (!list.length) return null;
        return (
          <section key={lvl} aria-labelledby={`niv-${lvl}`} className="mb-10">
            <h3 id={`niv-${lvl}`} className="mb-3 flex items-center gap-3 text-2xl font-bold" style={{ color: LEVEL_COLORS[lvl] }}>
              Conquêtes {lvl} <span className="text-base font-semibold text-ink-3">{list.length} mission{list.length > 1 ? 's' : ''}</span>
            </h3>
            <ul className="grid gap-5 xl:grid-cols-2">
              {list.map((c) => <ConquestCard key={c.slug} c={c} cls={cls} onlyOwn={onlyOwn} />)}
            </ul>
          </section>
        );
      })}

      <p className="text-xs text-ink-3">
        Sources : tables de récompenses des activités et aperçu de l'engramme dans le manifest Bungie (français). Le contenu de l'engramme peut changer avec les mises à jour du jeu ;
        les taux de drop ne sont pas publiés. Données régénérables avec <code>npm run conquetes</code>.
      </p>
    </div>
  );
}

function ConquestCard({ c, cls, onlyOwn }: { c: Conquest; cls: ClassKey; onlyOwn: boolean }) {
  const common = new Set(COMMON.weapons);
  const weapons = c.armes.map((a) => a.nom).filter((n) => !onlyOwn || !common.has(n));
  const sets = [...(onlyOwn ? c.setsEngramme.filter((s) => !COMMON.sets.includes(s)) : c.setsEngramme), ...c.setsActivite];
  const tier = tierOf(c);
  return (
    <li className="panel flex flex-col overflow-hidden">
      <div className="relative">
        <ArmorImage src={c.image} alt="" ratio="aspect-[16/6]" imgClassName="object-center! opacity-70" />
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-surface via-surface/40 to-transparent p-4">
          <p className="label" style={{ color: LEVEL_COLORS[c.niveau] }}>Conquête {c.niveau} · {c.type}{tier ? ` · engramme palier ${tier}` : ''}</p>
          <h4 className="text-2xl leading-tight font-bold">{c.nom}</h4>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">
        {c.description && <p className="text-sm text-ink-2">{c.description}</p>}
        <div>
          <p className="label mb-2">Sets d'armure {onlyOwn ? 'propres à la mission' : ''}</p>
          {sets.length ? <SetList slugs={sets} cls={cls} /> : <p className="text-sm text-ink-3">Aucun set en plus du butin commun.</p>}
        </div>
        <div>
          <p className="label mb-2">Armes {onlyOwn ? 'propres à la mission' : ''} <span className="text-ink-3">{weapons.length}</span></p>
          {weapons.length ? <WeaponGrid names={weapons} /> : <p className="text-sm text-ink-3">Aucune arme en plus du butin commun.</p>}
        </div>
      </div>
    </li>
  );
}

function SetList({ slugs, cls }: { slugs: string[]; cls: ClassKey }) {
  return (
    <ul className="flex flex-col gap-2">
      {slugs.map((slug) => {
        const set = SET_BY_SLUG.get(slug);
        if (!set) return null;
        const { piece, img } = coverPiece(slug, cls);
        return (
          <li key={slug}>
            <Link to={`/sets/${slug}?classe=${cls}`} className="group flex items-center gap-3 rounded-lg border border-line bg-bg/50 p-2 transition-colors duration-150 hover:border-ink-3/40">
              <ArmorImage src={img?.screenshot} alt={altText(set.nom, piece, cls)} ratio="aspect-square" className="w-14 shrink-0 rounded-md" />
              <div className="min-w-0">
                <p className="font-display text-lg leading-tight font-bold group-hover:text-gold">{set.nom}</p>
                <p className="truncate text-xs text-ink-3">{set.bonus2Fr} · {set.bonus4Fr}</p>
                <AvailabilityBadge set={set} className="mt-1" />
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function WeaponGrid({ names }: { names: string[] }) {
  return (
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {names.map((n) => {
        const w = CONQUEST_WEAPONS[n];
        return (
          <li key={n} className="flex items-center gap-2.5 rounded-lg border border-line bg-bg/50 p-1.5">
            <ArmorImage src={w?.icon} alt="" ratio="aspect-square" className="w-10 shrink-0 rounded" />
            <div className="min-w-0">
              <p className={`truncate text-sm font-semibold ${w?.exotique ? 'text-gold' : 'text-ink'}`}>{n}</p>
              <p className="flex items-center gap-1.5 truncate text-xs text-ink-3">{w?.type}{w?.element && <ElementBadge element={w.element} />}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
