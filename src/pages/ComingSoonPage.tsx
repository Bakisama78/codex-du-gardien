import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import { usePageTitle } from '../hooks/usePageTitle';
import { asset } from '../lib/base';

/** Quelques objets rangés dans le coffre dessiné à côté du texte (null : emplacement vide). */
const e = (nom: string) => `/images/exotiques/armes/${nom}-icon.jpg`;
const a = (nom: string) => `/images/exotiques/armures/${nom}-icon.jpg`;
const l = (nom: string) => `/images/butin/armes/${nom}.jpg`;
const COFFRE: (string | null)[] = [
  l('force-tekienne'), l('eyasluna'), e('gjallarhorn'), l('tolerance'), null, l('le-heron'),
  l('imminence'), a('lion-rampant'), l('omnipresence'), l('sans-amour'), e('coeur-de-glace'), l('bras-long'),
  e('infection-parfaite'), l('provenance-sacree'), null, a('ailes-de-laube-sacree'), l('pas-de-quartier'), e('monte-carlo'),
  l('jugement-dernier-de-midha'), e('le-lapin-de-jade'), l('heure-la-plus-sombre'), l('je-ne-sais-quoi'), a('dard-de-khepri'), null,
  l('reverence-de-mykel'), null, e('rapace-noir'), l('dissident-littoral'), l('tache-a-accomplir'), a('masque-du-silencieux'),
];

/** Page en travaux : ce qui arrive avec la connexion au compte Bungie, et où aller en attendant. */
function EnTravaux({ titre, points }: { titre: string; points: string[] }) {
  usePageTitle(titre);
  return (
    <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-16">
      <div>
        <h1 className="text-5xl leading-none font-bold sm:text-6xl">{titre}</h1>
        <p className="mt-4 inline-block rounded-md bg-gold px-2.5 py-1 font-display text-[17px] leading-tight font-bold text-[#1a1407]">En travaux</p>
        <p className="mt-4 max-w-[24ch] font-display text-3xl leading-tight font-semibold sm:text-4xl">Bientôt : la connexion à ton compte Bungie et à ton coffre.</p>
        <ul className="mt-6 flex max-w-[52ch] flex-col gap-2.5 text-lg leading-snug text-ink-2">
          {points.map((p) => (
            <li key={p} className="flex gap-3"><span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" />{p}</li>
          ))}
        </ul>
        <p className="mt-8 text-ink-2">En attendant, pars d'un build déjà prêt.</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <Link to="/builds" className="btn btn-primary">Voir les builds de créateurs</Link>
          <Link to="/guide" className="btn">Ouvrir le guide pour les nuls</Link>
        </div>
      </div>
      <div aria-hidden="true" className="coffre">
        {COFFRE.map((image, i) => (
          <span key={i} style={{ '--i': i } as CSSProperties}>{image && <img src={asset(image)} alt="" width={96} height={96} />}</span>
        ))}
      </div>
    </div>
  );
}

export const BuilderSoonPage = () => (
  <EnTravaux titre="Constructeur" points={[
    'Voir les armes et les armures de ton coffre et de tes personnages.',
    'Composer un build avec ce que tu possèdes vraiment.',
    'L\'équiper dans le jeu en un clic.',
  ]} />
);

export const MyBuildsSoonPage = () => (
  <EnTravaux titre="Mes builds" points={[
    'Retrouver les équipements enregistrés sur chacun de tes personnages.',
    'Garder les builds du site qui te plaisent.',
    'Les équiper dans le jeu en un clic.',
  ]} />
);
