import { availabilityOf } from '../lib/availability';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { altText, byNom, coverPiece, FAMILIES, fold, SETS, type ArmorSet } from '../lib/data';
import { useCatalogFilters, type SortKey } from '../hooks/useCatalogFilters';
import { useFavorites } from '../hooks/useStore';
import { FilterBar } from '../components/FilterBar';
import { ClassToggle } from '../components/ClassToggle';
import { SetCard } from '../components/SetCard';
import { FamilyBadge, FavoriteButton, MetaBadge } from '../components/Badges';
import { ArmorImage } from '../components/ArmorImage';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/PageHeader';

const familyOrder = new Map(FAMILIES.map((f, i) => [f.key, i]));
const haystack = new Map(SETS.map((s) => [s.slug, fold([s.nom, s.set, s.famille, s.source, s.activite, s.destination ?? '', s.build, s.bonus2Fr, s.bonus2_nom, s.bonus2_effet, s.bonus4Fr, s.bonus4_nom, s.bonus4_effet].join(' '))]));

export function CatalogPage() {
  const { filters, update, reset, activeCount } = useCatalogFilters();
  const { favs } = useFavorites();
  // Saisie locale pour une recherche instantanée ; l'URL est mise à jour sans empiler l'historique.
  const [q, setQ] = useState(filters.q);
  useEffect(() => setQ(filters.q), [filters.q]);

  const results = useMemo(() => {
    const words = fold(q).split(/\s+/).filter(Boolean);
    const list = SETS.filter((s) =>
      (!filters.familles.length || filters.familles.includes(s.family)) &&
      (!filters.sources.length || filters.sources.includes(s.source)) &&
      (!filters.tags.length || filters.tags.every((t) => s.tags.includes(t))) &&
      (!filters.meta || s.meta_s_plus) &&
      (!filters.fav || favs.includes(s.slug)) &&
      (!filters.dispo || availabilityOf(s).now) &&
      words.every((w) => haystack.get(s.slug)!.includes(w)),
    );
    // Les cartes affichent l'activité en titre : le tri A → Z suit ce titre, puis le nom du set.
    const az = (a: ArmorSet, b: ArmorSet) => a.activite.localeCompare(b.activite, 'fr') || byNom(a, b);
    const sorters: Record<SortKey, (a: ArmorSet, b: ArmorSet) => number> = {
      az,
      famille: (a, b) => familyOrder.get(a.family)! - familyOrder.get(b.family)! || az(a, b),
      meta: (a, b) => Number(b.meta_s_plus) - Number(a.meta_s_plus) || az(a, b),
    };
    return [...list].sort(sorters[filters.tri]);
  }, [q, filters, favs]);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader title="Sets d'armure">
        {SETS.length} sets et leurs bonus à 2 et 4 pièces. Tu sais comment tu veux jouer mais pas quel set prendre ? <Link to="/envie" className="text-gold underline-offset-4 hover:underline">Décris ton envie</Link>.
      </PageHeader>

      <div className="z-30 -mx-4 lg:sticky lg:top-14 mb-6 flex flex-col gap-3 border-b border-line/70 bg-bg/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="relative min-w-0 flex-1 basis-60">
            <label htmlFor="recherche" className="sr-only">Rechercher un set</label>
            <Icon name="search" className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
            <input
              id="recherche"
              type="search"
              value={q}
              onChange={(e) => { setQ(e.target.value); update({ q: e.target.value }, { replace: true }); }}
              placeholder="Nom, activité, planète, bonus, effet…"
              className="input pl-10"
              autoComplete="off"
            />
          </div>
          <FilterBar filters={filters} update={update} reset={reset} activeCount={activeCount} favCount={favs.length} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ClassToggle value={filters.classe} onChange={(c) => update({ classe: c }, { replace: true })} label="Classe des vignettes" />
          <div className="flex items-center gap-2">
            <label htmlFor="tri" className="text-sm text-ink-3">Trier</label>
            <select id="tri" value={filters.tri} onChange={(e) => update({ tri: e.target.value as SortKey })} className="input w-auto py-1.5">
              <option value="az">A → Z</option>
              <option value="famille">Famille</option>
              <option value="meta">Méta d'abord</option>
            </select>
            <div role="radiogroup" aria-label="Vue" className="inline-flex rounded-lg border border-line bg-surface p-1">
              {(['cartes', 'tableau'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={filters.vue === v}
                  aria-label={v === 'cartes' ? 'Vue cartes' : 'Vue tableau'}
                  onClick={() => update({ vue: v }, { replace: true })}
                  className={`rounded-md p-1.5 ${filters.vue === v ? 'bg-surface-2 text-ink' : 'text-ink-3 hover:text-ink'}`}
                >
                  <Icon name={v === 'cartes' ? 'grid' : 'list'} size={16} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <p className="mb-4 text-sm text-ink-3" aria-live="polite">
        {results.length} set{results.length > 1 ? 's' : ''} sur {SETS.length}
      </p>

      {results.length === 0 ? (
        <div className="panel flex flex-col items-center gap-3 px-6 py-16 text-center">
          <p className="font-display text-2xl font-semibold">Aucun set ne correspond.</p>
          <p className="text-ink-3">Retire un filtre ou essaie une autre recherche.</p>
          <button type="button" className="btn" onClick={() => { setQ(''); reset(); }}>Réinitialiser les filtres</button>
        </div>
      ) : filters.vue === 'cartes' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {results.map((s) => <SetCard key={s.slug} set={s} cls={filters.classe} />)}
        </div>
      ) : (
        <SetTable sets={results} cls={filters.classe} />
      )}
    </div>
  );
}

function SetTable({ sets, cls }: { sets: ArmorSet[]; cls: Parameters<typeof SetCard>[0]['cls'] }) {
  return (
    <div className="panel overflow-x-auto">
      <table className="w-full min-w-[860px] text-left text-sm">
        <caption className="sr-only">Liste des sets filtrés</caption>
        <thead className="border-b border-line text-ink-3">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">Set</th>
            <th scope="col" className="px-4 py-3 font-medium">Famille / source</th>
            <th scope="col" className="px-4 py-3 font-medium">Bonus 2 pièces</th>
            <th scope="col" className="px-4 py-3 font-medium">Bonus 4 pièces</th>
            <th scope="col" className="px-4 py-3 font-medium">Build</th>
            <th scope="col" className="px-4 py-3"><span className="sr-only">Favori</span></th>
          </tr>
        </thead>
        <tbody>
          {sets.map((s) => {
            const { piece, img } = coverPiece(s.slug, cls);
            return (
              <tr key={s.slug} className="border-b border-line/60 align-top transition-colors duration-150 last:border-0 hover:bg-surface-2/60">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <ArmorImage src={img?.screenshot} alt={altText(s.nom, piece, cls)} ratio="aspect-square" className="w-14 shrink-0 rounded-md" />
                    <div>
                      <Link to={`/sets/${s.slug}`} className="font-display text-base font-bold hover:text-gold">{s.nom}</Link>
                      {s.meta_s_plus && <MetaBadge className="ml-2 align-middle" />}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3"><FamilyBadge family={s.family} /><p className="mt-1 text-ink-3">{s.source}</p></td>
                <td className="max-w-[240px] px-4 py-3"><p className="font-semibold text-ink">{s.bonus2Fr}</p><p className="text-ink-3">{s.bonus2_effet}</p></td>
                <td className="max-w-[240px] px-4 py-3"><p className="font-semibold text-ink">{s.bonus4Fr}</p><p className="text-ink-3">{s.bonus4_effet}</p></td>
                <td className="px-4 py-3 text-ink-2">{s.build}</td>
                <td className="px-4 py-3"><FavoriteButton slug={s.slug} name={s.nom} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
