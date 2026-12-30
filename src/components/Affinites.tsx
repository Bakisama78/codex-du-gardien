import { Link } from 'react-router';
import { THEMES } from '../data/liens/themes';
import type { Lien } from '../data/liens/types';
import { altText, classLabel, coverPiece, pieceLabel, type ClassKey } from '../lib/data';
import { DOCTRINE_COLORS } from '../lib/doctrines';
import { dire, nomCle, type Raison } from '../lib/liens';
import type { Affinite, SetNote } from '../lib/recos';
import { ArmorImage } from './ArmorImage';
import { FamilyBadge, MetaBadge } from './Badges';
import { ExoticHighlights } from './BuffList';
import { ChampionBadge } from './ChampionBadge';
import { ElementBadge } from './ElementBadge';

const NEUTRE = '#C3CAD6';
export const NOMS: Record<string, string> = { duo: 'Rien que ces deux-là', type: "Type d'arme", munitions: 'Munitions', element: 'Élément' };
const couleurDe = (theme: string) => DOCTRINE_COLORS[THEMES[theme]?.element ?? ''] ?? NEUTRE;

/** Les raisons d'un duo : d'un côté ce que fait l'arme, de l'autre ce que fait l'armure. */
function Raisons({ raisons, arme, armure }: { raisons: Raison[]; arme: string; armure: string }) {
  return (
    <ul className="flex flex-col gap-2">
      {raisons.map((r) => (
        <li key={r.theme + r.b[0]} className="border-l-2 pl-2.5 text-sm" style={{ borderColor: couleurDe(r.theme) }}>
          <p className="font-semibold" style={{ color: couleurDe(r.theme) }}>{NOMS[r.theme] ?? THEMES[r.theme]?.nom ?? r.theme}</p>
          {r.theme === 'duo'
            ? <p className="text-ink-2 first-letter:uppercase">{r.a[0]}.</p>
            : <>
                {r.a.map((t) => <p key={t} className="text-ink-2"><span className="text-ink-3">{arme} :</span> {t}</p>)}
                {r.b.map((t) => <p key={t} className="text-ink-2"><span className="text-ink-3">{r.de ?? armure} :</span> {t}</p>)}
              </>}
        </li>
      ))}
    </ul>
  );
}

/** Une arme ou une armure exotique proposée, avec ce qui la lie à l'autre. */
export function CarteAffinite({ aff, montre, choisi, onChoisir }: { aff: Affinite; /** La pièce affichée ; l'autre est celle de la page. */ montre: 'arme' | 'armure'; choisi: boolean; onChoisir: () => void }) {
  const x = montre === 'arme' ? aff.arme : aff.armure;
  return (
    <li className={`panel flex flex-col gap-3 p-4 ${choisi ? 'border-gold/60 bg-surface-2' : ''}`}>
      <div className="flex gap-3">
        <ArmorImage src={x.icon} alt="" ratio="aspect-square" className="w-14 shrink-0 self-start rounded-md" />
        <div className="min-w-0">
          <p className="font-display text-xl leading-tight font-bold">{x.nom}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-3">
            {montre === 'arme' ? <>{aff.arme.type} <ElementBadge element={aff.arme.element} /> <ChampionBadge slug={aff.arme.slug} /></> : pieceLabel(aff.armure.piece)}
          </p>
          {aff.esprits && aff.esprits.length > 0 && <p className="mt-1 text-sm text-ink-2">Cherche {aff.esprits.map((e) => e.esprit.nom).join(' et ')}. Seulement en Prismatique.</p>}
        </div>
      </div>
      <Raisons raisons={aff.raisons} arme={aff.arme.nom} armure={aff.armure.nom} />
      {aff.reserve && <p className="text-sm text-[#FFB86B]">À savoir : {aff.reserve}.</p>}
      {aff.builds.length > 0 && (
        <p className="text-sm text-ink-3">
          Joués ensemble dans {aff.builds.slice(0, 2).map((b, i) => <span key={b.slug}>{i > 0 && ' et '}<Link to={`/builds/${b.slug}`} className="text-ink-2 underline underline-offset-2 hover:text-gold">{b.titre}</Link></span>)}{aff.builds.length > 2 ? ` et ${aff.builds.length - 2} autre${aff.builds.length > 3 ? 's' : ''}` : ''}{aff.raisons.length ? '.' : ' : chacun fait son travail de son côté.'}
        </p>
      )}
      <ExoticHighlights kind={montre} item={x} n={2} />
      <div className="mt-auto flex flex-wrap gap-4 text-sm">
        <button type="button" className="font-semibold text-gold underline-offset-2 hover:underline" aria-pressed={choisi} onClick={onChoisir}>{choisi ? 'Dans le build' : 'Mettre dans le build'}</button>
        <Link to={`/envie?${montre}=${x.slug}`} className="text-ink-3 underline underline-offset-2 hover:text-gold">{montre === 'arme' ? "Fiche de l'arme" : "Fiche de l'armure"}</Link>
      </div>
    </li>
  );
}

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
