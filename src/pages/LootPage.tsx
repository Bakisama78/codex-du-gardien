import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { type ClassKey } from '../lib/base';
import { guideHref } from '../lib/guideHref';
import { CONQUEST_COMMON, LEVELS, LOOT, LOOT_VERIFIED, WORLD_SOURCES, sortWeapons, tierOf, type LootActivity, type LootCategory } from '../lib/loot';
import { useGuardian } from '../hooks/useStore';
import { PageHeader } from '../components/PageHeader';
import { ArmorImage } from '../components/ArmorImage';
import { ClassToggle } from '../components/ClassToggle';
import { Icon } from '../components/Icon';
import { SetList, WeaponGrid } from '../components/LootLists';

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
      <PageHeader title="Où trouver armes et butin">
        Ce que donne chaque raid, donjon et Conquête et qu'on ne trouve pas ailleurs, puis les armes légendaires du monde et des vendeurs.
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

      <p className="mt-8 max-w-4xl text-sm text-ink-3">
        D'après les données du jeu au {LOOT_VERIFIED}. Un objet donné par plusieurs activités n'est pas affiché. Raids et donjons : source indiquée dans les Collections du jeu. Conquêtes : récompenses de fin et butin de chaque mission. Monde et vendeurs : contenu de l'engramme légendaire actuel et stock des vendeurs (Xûr change chaque semaine). Bungie ne publie pas les chances d'obtenir chaque arme.
      </p>
    </div>
  );
}

function ActivityCard({ a, cls }: { a: LootActivity; cls: ClassKey }) {
  const tier = tierOf(a);
  const empty = !a.sets.length && !a.armes.length;
  const weapons = sortWeapons(a.armes);
  const color = a.niveau ? LEVEL_COLORS[a.niveau] : a.categorie === 'raid' ? '#E0B44C' : a.categorie === 'monde' ? '#5FD3A6' : a.categorie === 'vendeur' ? '#FF9B5E' : '#7FA8FF';
  return (
    <li id={a.slug} className="panel flex scroll-mt-24 flex-col overflow-hidden">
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
        {(a.categorie === 'raid' || a.categorie === 'donjon') && (
          <Link to={guideHref(a.slug)} className="btn self-start"><Icon name="route" size={18} className="text-gold" /> Guide et coffres cachés</Link>
        )}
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
