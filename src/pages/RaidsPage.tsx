import { Link } from 'react-router';
import { ArmorImage } from '../components/ArmorImage';
import { Icon } from '../components/Icon';
import { MiniLigne } from '../components/route/RouteMap';
import { usePageTitle } from '../hooks/usePageTitle';
import { useProgress } from '../hooks/useProgress';
import { guideHref } from '../lib/guideHref';
import { compter, GUIDES, pluriel, type Categorie, type GuideResume } from '../lib/parcours';

const GROUPES: { key: Categorie; titre: string; texte: string }[] = [
  { key: 'raid', titre: 'Raids', texte: 'À six joueurs. Chaque combat demande de se répartir des rôles.' },
  { key: 'donjon', titre: 'Donjons', texte: 'Seul, ou jusqu\'à trois joueurs. Le meilleur endroit pour apprendre.' },
];

/** Liste des guides : chaque activité montre sa ligne en miniature. */
export function RaidsPage() {
  usePageTitle('Raids et donjons');
  const { dernier, fait } = useProgress();
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10">
      <header className="max-w-3xl">
        <h1 className="text-5xl leading-none font-bold sm:text-6xl">Raids et donjons</h1>
        <p className="mt-3 max-w-[60ch] text-lg leading-relaxed text-ink-2">Un guide pas à pas pour chaque activité : les chemins entre les combats, le déroulé de chaque affrontement avec son schéma, et les coffres cachés.</p>
      </header>

      {dernier && (
        <Link to={guideHref(dernier.slug, dernier.id)} className="group mt-6 flex max-w-3xl items-center gap-4 rounded-xl border border-gold/40 bg-gold/[0.06] px-4 py-3 transition-colors duration-150 hover:border-gold">
          <Icon name="route" size={24} className="shrink-0 text-gold" />
          <span className="min-w-0 flex-1 leading-snug">
            <span className="block font-semibold">Reprendre {dernier.nom}</span>
            <span className="block text-sm text-ink-2">Étape {dernier.rang} sur {dernier.total} : {dernier.titre}</span>
          </span>
          <Icon name="chevronRight" size={20} className="shrink-0 text-ink-3 group-hover:text-gold" />
        </Link>
      )}

      <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-3">
        <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="h-3 w-3 rounded-full border-2 border-ink" />affrontement</span>
        <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="h-0.5 w-5" style={{ background: 'repeating-linear-gradient(to right, #8792a4 0 3px, transparent 3px 5px)' }} />chemin</span>
        <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="h-2 w-2 rotate-45 bg-gold" />coffre caché</span>
      </p>

      {GROUPES.map((x) => (
        <section key={x.key} aria-labelledby={`${x.key}s`} className="mt-8">
          <div className="mb-4 flex flex-wrap items-baseline gap-x-4">
            <h2 id={`${x.key}s`} className="scroll-mt-24 text-3xl font-bold">{x.titre}</h2>
            <p className="text-ink-3">{x.texte}</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {GUIDES.filter((g) => g.categorie === x.key).map((g) => <li key={g.slug}><Carte g={g} fait={(id) => fait(g.slug, id)} /></li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Carte({ g, fait }: { g: GuideResume; fait: (id: string) => boolean }) {
  const faites = new Set(g.etapes.filter((e) => e.type !== 'effigie' && fait(e.id)).map((e) => e.id));
  return (
    <Link to={guideHref(g.slug)} className="group relative block h-full overflow-hidden rounded-xl border border-line bg-surface transition-colors duration-150 hover:border-ink-3/60">
      <ArmorImage src={g.image} alt="" ratio="aspect-[5/2]" imgClassName="object-center! transition-transform duration-300 group-hover:scale-[1.03]" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 aspect-[5/2] bg-gradient-to-t from-surface via-surface/25 to-transparent" />
      <div className="relative -mt-9 px-4 pb-4">
        <h3 className="text-[26px] leading-none font-bold">{g.nom}</h3>
        <div className="mt-3 mb-2.5"><MiniLigne etapes={g.etapes} faits={faites} /></div>
        <p className="text-sm text-ink-3">
          {pluriel(compter(g.etapes, 'affrontement'), 'affrontement')}, {pluriel(compter(g.etapes, 'coffre'), 'coffre caché', 'coffres cachés')}
          {faites.size > 0 && <span className="text-planete">, {pluriel(faites.size, 'étape faite', 'étapes faites')} cette semaine</span>}
        </p>
      </div>
    </Link>
  );
}
