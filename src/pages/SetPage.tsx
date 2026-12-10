import { availabilityOf, EXTRA_SOURCES, VERIFIED_ON } from '../lib/availability';
import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { FAMILY_COLORS, isClassKey, PIECES, SET_BY_SLUG, similarSets, slugify, type ClassKey } from '../lib/data';
import { useDraft, useGuardian, EMPTY_SLOTS } from '../hooks/useStore';
import { Gallery } from '../components/Gallery';
import { BonusBlock } from '../components/BonusBlock';
import { FamilyBadge, FavoriteButton, MetaBadge, TagChip, AvailabilityBadge } from '../components/Badges';
import { SetCard } from '../components/SetCard';
import { Icon } from '../components/Icon';
import { NotFoundPage } from './NotFoundPage';

export function SetPage() {
  const { slug = '' } = useParams();
  const set = SET_BY_SLUG.get(slug);
  const [params, setParams] = useSearchParams();
  const c = params.get('classe');
  const { defaultClass } = useGuardian();
  const cls: ClassKey = isClassKey(c) ? c : defaultClass;
  const setCls = (k: ClassKey) => setParams(k === defaultClass ? {} : { classe: k }, { replace: true });
  const [draft, setDraft] = useDraft();
  const [added, setAdded] = useState<string | null>(null);
  const navigate = useNavigate();

  if (!set) return <NotFoundPage />;
  const similar = similarSets(set);
  const availability = availabilityOf(set);
  const extras = EXTRA_SOURCES[set.slug] ?? [];

  /** Remplit les emplacements libres du brouillon avec ce set (jusqu'à 4 pièces pour activer les deux bonus). */
  const addToBuilder = () => {
    const sameClass = draft.classe === cls;
    const slots = { ...(sameClass ? draft.slots : EMPTY_SLOTS) };
    let placed = Object.values(slots).filter((s) => s === set.slug).length;
    for (const p of PIECES) {
      if (placed >= 4) break;
      if (!slots[p.key]) { slots[p.key] = set.slug; placed++; }
    }
    setDraft({ ...draft, classe: cls, slots });
    setAdded(placed > 0 ? `${placed} pièce${placed > 1 ? 's' : ''} ${set.nom} dans le constructeur.` : 'Constructeur déjà complet.');
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-10">
      <nav aria-label="Fil d'Ariane" className="mb-5 text-sm text-ink-3">
        <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-1 hover:text-ink"><Icon name="chevronLeft" size={16} /> Retour</button>
        <span className="mx-2" aria-hidden="true">/</span>
        <Link to="/sets" className="hover:text-ink">Catalogue</Link>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-10">
        <Gallery set={set} cls={cls} onClassChange={setCls} />

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <FamilyBadge family={set.family} />
              {set.meta_s_plus && <MetaBadge />}
            </div>
            <h1 className="text-5xl leading-none font-bold sm:text-6xl" style={{ textShadow: `0 0 40px ${FAMILY_COLORS[set.family]}22` }}>{set.nom}</h1>
            {set.set !== set.nom && <p className="-mt-1 text-sm text-ink-3" lang="en">Nom anglais : {set.set}</p>}
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              <dt className="text-ink-3">Activité</dt><dd className="font-semibold text-ink">{set.activite}</dd>
              <dt className="text-ink-3">Planète</dt>
              <dd className="text-ink">
                {set.destination ? (
                  <Link to={`/destinations#${slugify(set.destination)}`} className="underline-offset-4 hover:text-gold hover:underline">{set.destination}</Link>
                ) : (
                  <span className="text-ink-3">Hors planète</span>
                )}
                {set.correction && <span className="ml-2 text-xs text-ink-3" title={set.correction}>(à vérifier en jeu)</span>}
              </dd>
              <dt className="text-ink-3">Obtenir</dt>
              <dd className="flex flex-col gap-1">
                <AvailabilityBadge set={set} className="self-start" />
                <span className="text-ink">{availability.where}</span>
                {availability.note && <span className="text-xs text-ink-3">{availability.note}</span>}
                <span className="text-xs text-ink-3">Situation vérifiée le {VERIFIED_ON}.</span>
              </dd>
              {extras.length > 0 && (
                <>
                  <dt className="text-ink-3">Autres sources</dt>
                  <dd>
                    <ul className="flex flex-col gap-1.5">
                      {extras.map((x) => (
                        <li key={x.label} className="flex flex-col">
                          <span className={x.active ? 'text-ink' : 'text-ink-3 line-through decoration-ink-3/50'}>
                            <span className="mr-1.5 rounded bg-surface-2 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-ink-2 uppercase no-underline">{x.kind === 'pass' ? 'Pass' : 'Conquête'}</span>
                            {x.label}
                          </span>
                          <span className="text-xs text-ink-3">{x.detail}</span>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </>
              )}
              <dt className="text-ink-3">Build</dt>
              <dd className="flex flex-wrap gap-1.5">
                {set.tags.map((t) => <Link key={t} to={`/sets?tag=${encodeURIComponent(t)}`} className="hover:opacity-80"><TagChip tag={t} /></Link>)}
              </dd>
            </dl>
          </div>

          <BonusBlock set={set} pieces={2} />
          <BonusBlock set={set} pieces={4} />

          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={addToBuilder}><Icon name="plus" size={16} /> Ajouter au constructeur</button>
            <FavoriteButton slug={set.slug} name={set.nom} withLabel />
          </div>
          {added && (
            <p role="status" className="animate-fade-up flex flex-wrap items-center gap-2 text-sm text-ink-2">
              {added} <Link to="/builder" className="font-semibold text-gold underline-offset-4 hover:underline">Ouvrir le constructeur</Link>
            </p>
          )}
        </div>
      </div>

      {similar.length > 0 && (
        <section aria-labelledby="similaires" className="mt-16">
          <h2 id="similaires" className="mb-1 text-3xl font-bold">Sets similaires</h2>
          <p className="mb-5 text-ink-3">Même tag de build : {set.build}.</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {similar.map((s) => <SetCard key={s.slug} set={s} cls={cls} />)}
          </div>
        </section>
      )}
    </div>
  );
}
