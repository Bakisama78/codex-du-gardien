import { Link } from 'react-router';
import { THEMES } from '../data/liens/themes';
import type { Lien } from '../data/liens/types';
import { altText, classLabel, coverPiece, type ClassKey } from '../lib/data';
import { DOCTRINE_COLORS } from '../lib/doctrines';
import { dire, nomCle } from '../lib/liens';
import type { SetNote } from '../lib/recos';
import { ArmorImage } from './ArmorImage';
import { FamilyBadge, MetaBadge } from './Badges';

const NEUTRE = '#C3CAD6';
export const NOMS: Record<string, string> = { duo: 'Rien que ces deux-là', type: "Type d'arme", munitions: 'Munitions', element: 'Élément' };
const couleurDe = (theme: string) => DOCTRINE_COLORS[THEMES[theme]?.element ?? ''] ?? NEUTRE;

/** Ce qu'un exotique apporte et ce qu'il réclame, en quelques mots. */
export function DonneEtSert({ liens }: { liens: readonly Lien[] }) {
  const cles = (sens: 'd' | 'v') => [...new Map([...liens].filter((l) => l[0] === sens && l[1].split('|').length <= 3).sort((a, b) => (b[3] ?? 2) - (a[3] ?? 2)).flatMap((l) => l[1].split('|')).map((k) => [nomCle(k), k])).entries()].slice(0, 6);
  const lignes = [['Apporte', cles('d')], ['Se nourrit de', cles('v')]] as const;
  if (!lignes.some(([, l]) => l.length)) return null;
  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
      {lignes.map(([titre, l]) => l.length > 0 && (
        <div key={titre} className="contents">
          <dt className="text-ink-3">{titre}</dt>
          <dd className="text-ink">{l.map(([nom, k], i) => <span key={k}>{i > 0 && ', '}<span style={{ color: THEMES[k]?.element ? couleurDe(k) : undefined }}>{nom}</span></span>)}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Les sets qui servent le build, bonus par bonus. */
export function SetsListe({ sets, classe, vide }: { sets: SetNote[]; classe: ClassKey; vide: string }) {
  if (!sets.length) return <p className="panel p-4 text-sm text-ink-3">{vide}</p>;
  return (
    <ol className="grid gap-3 md:grid-cols-2">
      {sets.map(({ set, deux, quatre }) => {
        const { piece, img } = coverPiece(set.slug, classe);
        return (
          <li key={set.slug}>
            <Link to={`/sets/${set.slug}?classe=${classe}`} className="group panel flex h-full gap-3 p-3 transition-colors duration-150 hover:border-ink-3/40">
              <ArmorImage src={img?.screenshot} alt={altText(set.nom, piece, classe)} ratio="aspect-[4/3]" className="w-28 shrink-0 self-start rounded-md" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2"><FamilyBadge family={set.family} />{set.meta_s_plus && <MetaBadge />}</div>
                <p className="font-display text-lg leading-tight font-bold group-hover:text-gold">{set.nom}</p>
                <p className="text-xs text-ink-3">{set.activite}</p>
                {([[2, deux], [4, quatre]] as const).map(([n, c]) => c.raisons[0] && <p key={n} className="mt-1 text-sm text-ink-2"><span className="font-semibold text-ink">{n} pièces.</span> {dire(c.raisons[0])}</p>)}
              </div>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export const sansArmure = (classe: ClassKey) => `Aucune armure exotique de ${classLabel(classe)} n'a de lien direct avec cette arme.`;
