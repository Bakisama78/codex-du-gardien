import { Link } from 'react-router';
import { altText, classLabel, coverPiece, FAMILY_COLORS, type ArmorSet, type ClassKey } from '../lib/data';
import { ArmorImage } from './ArmorImage';
import { AvailabilityBadge, FamilyBadge, FavoriteButton, MetaBadge, TagChip } from './Badges';

export function SetCard({ set, cls }: { set: ArmorSet; cls: ClassKey }) {
  const { piece, img } = coverPiece(set.slug, cls);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[#36405180] focus-within:border-ink-3/60">
      <div className="relative">
        <ArmorImage
          src={img?.screenshot}
          alt={altText(set.nom, piece, cls)}
          ratio="aspect-[4/3]"
          imgClassName="transition-transform duration-[250ms] ease-out group-hover:scale-[1.04]"
          fallbackLabel={`${classLabel(cls)} · image indisponible`}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-surface to-transparent" />
        <span className="absolute inset-x-0 top-0 h-0.5" style={{ background: FAMILY_COLORS[set.family] }} aria-hidden="true" />
        <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
          {set.meta_s_plus && <MetaBadge />}
          <FavoriteButton slug={set.slug} name={set.nom} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4 pt-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <FamilyBadge family={set.family} />
          {set.destination && <span className="text-xs text-ink-3">{set.destination}</span>}
          <AvailabilityBadge set={set} className="ml-auto" />
        </div>
        {/* L'activité qui donne le set est mise en avant ; le nom du set vient en second. */}
        <h3 className="text-xl leading-tight font-bold">
          <Link
            to={`/sets/${set.slug}`}
            aria-label={`${set.nom} – ${set.activite}`}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {set.activite}
          </Link>
        </h3>
        <p className="-mt-1 font-display text-base font-semibold text-ink-2">{set.nom}</p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
          {set.tags.map((t) => <TagChip key={t} tag={t} />)}
        </div>
      </div>
    </article>
  );
}
