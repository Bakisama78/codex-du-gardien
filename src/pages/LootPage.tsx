import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { altText, coverPiece, SET_BY_SLUG, type ClassKey } from '../lib/data';
import { CONQUEST_COMMON, LEVELS, LOOT, LOOT_VERIFIED, LOOT_WEAPONS, WORLD_SOURCES, WORLD_WEAPONS, tierOf, type LootActivity, type LootCategory } from '../lib/loot';
import { useGuardian } from '../hooks/useStore';
import { PageHeader } from '../components/Layout';
import { ArmorImage } from '../components/ArmorImage';
import { ClassToggle } from '../components/ClassToggle';
import { AvailabilityBadge } from '../components/Badges';
import { ElementBadge } from '../components/WeaponBuild';
import { CHAMPIONS } from '../lib/champions';

const TABS: { key: LootCategory; label: string; param: string }[] = [
  { key: 'raid', label: 'Raids', param: 'raids' },
  { key: 'donjon', label: 'Donjons', param: 'donjons' },
  { key: 'conquete', label: 'Conquêtes', param: 'conquetes' },
  { key: 'monde', label: 'Monde et vendeurs', param: 'monde' },
];
const inTab = (key: LootCategory) => (key === 'monde' ? WORLD_SOURCES : LOOT.filter((a) => a.categorie === key));
const LEVEL_COLORS: Record<string, string> = { Expert: '#5FD3A6', Maîtrise: '#7FA8FF', 'Grand-maître': '#C58BFF', Ultime: '#E0B44C' };

/** Butin propre à chaque raid, donjon et Conquête (ce qu'on ne trouve nulle part ailleurs parmi ces activités). */
export function LootPage() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((t) => t.param === params.get('vue')) ?? TABS[0];
  const { defaultClass } = useGuardian();
  const [picked, setCls] = useState<ClassKey | null>(null);
  const cls = picked ?? defaultClass;
  const list = inTab(tab.key);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader eyebrow="Butin" title="Le butin de chaque activité">
        Les sets d'armure et les armes propres à chaque raid, donjon et Conquête, puis les armes légendaires du monde et des vendeurs. Pour les activités, un objet que d'autres activités donnent aussi n'est pas affiché : il n'a rien d'exceptionnel. Données du jeu au {LOOT_VERIFIED}.
      </PageHeader>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Type d'activité" className="inline-flex rounded-lg border border-line bg-surface p-1">
          {TABS.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={tab.key === t.key} onClick={() => setParams(t.key === 'raid' ? {} : { vue: t.param })}
              className={`rounded-md px-4 py-1.5 font-display text-sm font-semibold ${tab.key === t.key ? 'bg-surface-2 text-ink' : 'text-ink-3 hover:text-ink'}`}>
              {t.label} <span className="text-ink-3">{inTab(t.key).length}</span>
            </button>
          ))}
        </div>
        <ClassToggle value={cls} onChange={setCls} label="Classe des vignettes" />
      </div>

      {tab.key === 'conquete' ? (
        <>
          <section aria-labelledby="commun" className="panel mb-8 flex flex-col gap-4 border-gold/40 p-5">
            <h2 id="commun" className="text-2xl font-bold">Récompense de fin, commune à toutes les Conquêtes</h2>
            <p className="text-sm text-ink-2">
              Engramme « Équipement des Opérations d'escouade » : palier 3 en Expert, 4 en Maîtrise, 5 en Grand-maître et Ultime. Une arme ou une pièce d'armure au hasard parmi :
            </p>
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
              <SetList slugs={CONQUEST_COMMON.sets} cls={cls} />
              <WeaponGrid names={CONQUEST_COMMON.armes} />
            </div>
          </section>
          {LEVELS.map((lvl) => {
            const group = list.filter((c) => c.niveau === lvl);
            if (!group.length) return null;
            return (
              <section key={lvl} aria-labelledby={`niv-${lvl}`} className="mb-10">
                <h2 id={`niv-${lvl}`} className="mb-3 text-2xl font-bold" style={{ color: LEVEL_COLORS[lvl] }}>Conquêtes {lvl}</h2>
                <ul className="grid gap-5 xl:grid-cols-2">{group.map((a) => <ActivityCard key={a.slug} a={a} cls={cls} />)}</ul>
              </section>
            );
          })}
        </>
      ) : (
        <ul className="grid gap-5 xl:grid-cols-2">{list.map((a) => <ActivityCard key={a.slug} a={a} cls={cls} />)}</ul>
      )}

      <p className="mt-8 text-xs text-ink-3">
        Sources : Collections (« Source : Raid… », « Source : Donjon… ») pour les raids et donjons ; récompenses de fin et tables de butin des missions pour les Conquêtes, dans le manifest Bungie en français.
        Monde et vendeurs : aperçu de l'engramme légendaire actuel et stock des vendeurs actifs dans le manifest (Xûr change chaque semaine). Les taux de drop ne sont pas publiés. Données régénérables avec <code>npm run butin</code>.
      </p>
    </div>
  );
}

function ActivityCard({ a, cls }: { a: LootActivity; cls: ClassKey }) {
  const tier = tierOf(a);
  const empty = !a.sets.length && !a.armes.length;
  const weapons = [...a.armes].sort((x, y) => Number(!!LOOT_WEAPONS[y]?.exotique) - Number(!!LOOT_WEAPONS[x]?.exotique) || x.localeCompare(y, 'fr'));
  const color = a.niveau ? LEVEL_COLORS[a.niveau] : a.categorie === 'raid' ? '#E0B44C' : a.categorie === 'monde' ? '#5FD3A6' : a.categorie === 'vendeur' ? '#FF9B5E' : '#7FA8FF';
  return (
    <li className="panel flex flex-col overflow-hidden">
      {a.image === null && (a.categorie === 'monde' || a.categorie === 'vendeur') ? (
        <div className="border-b border-line p-4" style={{ borderTop: `3px solid ${color}` }}>
          <p className="label" style={{ color }}>{a.type}</p>
          <h3 className="text-2xl leading-tight font-bold">{a.nom}</h3>
        </div>
      ) : (
      <div className="relative">
        <ArmorImage src={a.image} alt="" ratio={empty ? 'aspect-[16/4]' : 'aspect-[16/6]'} imgClassName="object-center! opacity-70" />
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-surface via-surface/40 to-transparent p-4">
          <p className="label" style={{ color }}>
            {a.categorie === 'conquete' ? `Conquête ${a.niveau} · ${a.type}${tier ? ` · engramme palier ${tier}` : ''}` : a.type}
          </p>
          <h3 className="text-2xl leading-tight font-bold">{a.nom}</h3>
        </div>
      </div>
      )}
      <div className="flex flex-1 flex-col gap-4 p-4">
        {a.description && <p className="text-sm text-ink-2">{a.description}</p>}
        {empty ? (
          <p className="text-sm text-ink-3">
            Rien d'exclusif : {a.categorie === 'conquete' ? 'la récompense de fin commune et' : ''} des objets que d'autres activités donnent aussi.
          </p>
        ) : (
          <>
            {a.sets.length > 0 && (
              <div>
                <p className="label mb-2">Set{a.sets.length > 1 ? 's' : ''} d'armure</p>
                <SetList slugs={a.sets} cls={cls} />
              </div>
            )}
            {weapons.length > 0 && (
              <div>
                <p className="label mb-2">Armes <span className="text-ink-3">{weapons.length}</span></p>
                <WeaponGrid names={weapons} />
              </div>
            )}
          </>
        )}
        {a.partages > 0 && (
          <p className="mt-auto text-xs text-ink-3">
            {a.partages} objet{a.partages > 1 ? 's' : ''} non affiché{a.partages > 1 ? 's' : ''}, car donné{a.partages > 1 ? 's' : ''} aussi par d'autres activités.
          </p>
        )}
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

function ChampTag({ k }: { k: string }) {
  const c = CHAMPIONS.find((x) => x.key === k);
  if (!c) return null;
  return <span className="inline-flex items-center gap-0.5 font-semibold" style={{ color: c.color }} title={`Étourdit les champions ${c.label}`}>{c.type.icon && <img src={c.type.icon} alt="" className="h-3.5 w-3.5" />}{c.label}</span>;
}

function WeaponGrid({ names }: { names: string[] }) {
  return (
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {names.map((n) => {
        const w = LOOT_WEAPONS[n];
        return (
          <li key={n} className={`flex items-center gap-2.5 rounded-lg border bg-bg/50 p-1.5 ${w?.exotique ? 'border-gold/50' : 'border-line'}`}>
            <ArmorImage src={w?.icon} alt="" ratio="aspect-square" className="w-10 shrink-0 rounded" />
            <div className="min-w-0">
              <p className={`truncate text-sm font-semibold ${w?.exotique ? 'text-gold' : 'text-ink'}`}>{n}{w?.exotique ? ' · exotique' : ''}</p>
              <p className="flex flex-wrap items-center gap-1.5 text-xs text-ink-3">{w?.type}{w?.element && <ElementBadge element={w.element} />}{WORLD_WEAPONS[n]?.champions.map((k) => <ChampTag key={k} k={k} />)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
