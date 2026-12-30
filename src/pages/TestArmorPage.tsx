import { Link, useSearchParams } from 'react-router';
import { ArmorBuild } from '../components/ArmorBuild';
import { ARMOR_BY_SLUG } from '../lib/exotics';

const EXEMPLES = ['main-de-caliban', 'conviction-donnee', 'forteresse-cranienne'];

/** Page d'essai : la future fiche d'une armure exotique, à relire avant de remplacer la vraie (/envie?armure=). */
export function TestArmorPage() {
  const [params] = useSearchParams();
  const armor = ARMOR_BY_SLUG.get(params.get('armure') ?? '') ?? ARMOR_BY_SLUG.get(EXEMPLES[0])!;
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6 sm:py-8">
      <p className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-gold/40 px-4 py-3 text-sm text-ink-2">
        <span className="font-semibold text-gold">Version test</span>
        {EXEMPLES.map((s) => <Link key={s} to={`?armure=${s}`} aria-current={s === armor.slug ? 'page' : undefined} className="underline underline-offset-2 hover:text-gold aria-[current]:text-ink aria-[current]:no-underline">{ARMOR_BY_SLUG.get(s)!.nom}</Link>)}
      </p>
      <ArmorBuild key={armor.slug} armor={armor} essai />
    </div>
  );
}
