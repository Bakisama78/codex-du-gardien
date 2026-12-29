import { lazy, Suspense, type CSSProperties } from 'react';
import { Link } from 'react-router';
import arcaniste from '../assets/accueil/arcaniste.jpg';
import chasseur from '../assets/accueil/chasseur.jpg';
import encyclopedie from '../assets/accueil/encyclopedie.jpg';
import guide from '../assets/accueil/guide.jpg';
import raids from '../assets/accueil/raids.jpg';
import titan from '../assets/accueil/titan.jpg';
import trouver from '../assets/accueil/trouver.jpg';
import { Icon } from '../components/Icon';
import { useSite } from '../components/Layout';
import { NavLien } from '../components/NavLien';
import { usePageTitle } from '../hooks/usePageTitle';
import { useProgress } from '../hooks/useProgress';
import { useGuardian } from '../hooks/useStore';
import { guideHref } from '../lib/guideHref';
import { ONGLETS, type Onglet } from '../lib/nav';

const DailyBuild = lazy(() => import('../components/DailyBuild').then((m) => ({ default: m.DailyBuild })));

/** Hauteur de chaque destination sur l'orbite (ordinateur), et image de son astre. */
const ORBITE: Record<Onglet['key'], { bas: string; image: string }> = {
  guide: { bas: '4rem', image: guide },
  builds: { bas: '0.9rem', image: titan },
  raids: { bas: '0rem', image: raids },
  trouver: { bas: '0.9rem', image: trouver },
  encyclopedie: { bas: '4rem', image: encyclopedie },
};
const CASQUES = { titan, chasseur, arcaniste };

/** Accueil : le Directeur du jeu, avec les cinq onglets pour destinations. */
export function HomePage() {
  usePageTitle();
  const { chercher } = useSite();
  const { defaultClass } = useGuardian();
  return (
    <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
      <section aria-labelledby="directeur" className="pt-8 pb-14 sm:pt-12">
        <div className="lg:text-center">
          <h1 id="directeur" className="text-5xl leading-[0.95] font-bold sm:text-6xl lg:text-7xl">Où vas-tu, Gardien ?</h1>
          <button type="button" onClick={chercher} className="mt-6 flex h-13 w-full max-w-xl items-center gap-3 rounded-lg border border-line bg-surface px-4 text-left text-ink-3 transition-colors duration-150 hover:border-ink-3/60 lg:mx-auto">
            <Icon name="search" size={20} className="shrink-0" />
            <span className="min-w-0 flex-1 truncate">Cherche un exotique, un raid…</span>
          </button>
        </div>

        <nav aria-label="Destinations du site" className="directeur mt-10 lg:mt-12">
          <ul className="flex flex-col gap-8 lg:grid lg:grid-cols-5 lg:gap-5 xl:gap-8">
            {ONGLETS.map((o) => <Destination key={o.key} o={o} image={o.key === 'builds' ? CASQUES[defaultClass] : ORBITE[o.key].image} bas={ORBITE[o.key].bas} />)}
          </ul>
        </nav>
      </section>

      <Reprendre />
      <div className="pb-16">
        <Suspense fallback={<div className="skeleton h-[26rem] rounded-xl" role="status" aria-label="Chargement du build du jour" />}><DailyBuild /></Suspense>
      </div>
    </div>
  );
}

/** Une destination : son astre, ce qu'on y trouve, et un accès direct à chacune de ses pages. */
function Destination({ o, image, bas }: { o: Onglet; image: string; bas: string }) {
  const acces = o.raccourcis ?? o.pages;
  return (
    <li className="destination" style={{ '--bas': bas } as CSSProperties}>
      <span aria-hidden="true" className="astre"><img src={image} alt="" width={480} height={480} /></span>
      <h2 className="text-[1.7rem] leading-none font-bold lg:mt-6">
        <NavLien to={o.to} className="entree transition-colors duration-150 hover:text-gold">{o.label}</NavLien>
      </h2>
      <div>
        <p className="mt-1.5 max-w-[38ch] leading-snug text-ink-2 lg:mx-auto lg:text-[15px]">{o.texte}</p>
        {acces.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-x-4 lg:justify-center lg:gap-x-3.5">
            {acces.map((p) => <li key={p.to}><NavLien to={p.to} className="inline-block py-1.5 text-[15px] font-medium text-gold underline-offset-4 hover:underline">{p.label}</NavLien></li>)}
          </ul>
        )}
      </div>
    </li>
  );
}

/** Le guide de raid ou de donjon commencé. Rien à reprendre, rien d'affiché. */
function Reprendre() {
  const { dernier } = useProgress();
  if (!dernier) return null;
  return (
    <section aria-labelledby="reprendre" className="mb-14">
      <h2 id="reprendre" className="mb-4 text-3xl font-bold sm:text-4xl">Reprendre</h2>
      <Link to={guideHref(dernier.slug, dernier.id)} className="group flex max-w-2xl items-center gap-4 rounded-xl border border-line bg-surface px-4 py-3.5 transition-colors duration-150 hover:border-gold/60">
        <Icon name="route" size={24} className="shrink-0 text-gold" />
        <span className="min-w-0 flex-1 leading-snug">
          <span className="block font-semibold">{dernier.nom}</span>
          <span className="block truncate text-sm text-ink-2">Étape {dernier.rang} sur {dernier.total} : {dernier.titre}</span>
        </span>
        <Icon name="chevronRight" size={20} className="shrink-0 text-ink-3 group-hover:text-gold" />
      </Link>
    </section>
  );
}
