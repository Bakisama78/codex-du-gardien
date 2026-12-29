import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router';
import { allerSurBungie, finDeConnexion, SITE } from '../lib/bungie';
import { asset, classLabel } from '../lib/base';
import type { Personnage } from '../lib/coffre';
import { actualiser, seDeconnecter, useCompte } from '../hooks/useCompte';
import { PageHeader } from './PageHeader';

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

/** Page sans compte connecté : ce que la connexion apporte, ce qu'elle permet, et le bouton. */
export function Connexion({ titre, points, children }: { titre: string; points: string[]; children?: ReactNode }) {
  const { phase, erreur } = useCompte();
  const occupe = phase === 'connexion' || phase === 'lecture';
  const ici = location.origin === SITE;
  return (
    <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-2 lg:items-start lg:gap-16 lg:py-16">
      <div>
        <PageHeader title={titre}>Connecte ton compte Bungie pour utiliser ton coffre ici.</PageHeader>
        <ul className="flex max-w-[52ch] flex-col gap-2.5 text-lg leading-snug text-ink-2">
          {points.map((p) => <li key={p} className="flex gap-3"><span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" />{p}</li>)}
        </ul>
        {erreur && <p role="alert" className="mt-6 max-w-[60ch] rounded-lg border border-[#FF8A80]/50 p-4 text-ink">{erreur}</p>}
        <div className="mt-8 flex flex-wrap gap-3">
          {phase === 'erreur'
            ? <button type="button" className="btn btn-primary h-11 px-5" onClick={() => void actualiser()}>Réessayer</button>
            : <button type="button" className="btn btn-primary h-11 px-5" disabled={occupe || !ici} onClick={allerSurBungie}>{occupe ? 'Lecture de ton coffre…' : 'Se connecter avec Bungie'}</button>}
          <Link to="/builds" className="btn h-11">Voir les builds de créateurs</Link>
        </div>
        {!ici && <p className="mt-3 text-sm text-gold">La connexion ne marche que sur le site en ligne.</p>}
        <p className="mt-6 max-w-[62ch] text-sm leading-relaxed text-ink-3">
          Tu donnes ton accord sur bungie.net : le site ne voit jamais ton mot de passe. Il peut lire ton coffre, déplacer et équiper tes objets, régler leurs mods et ta doctrine, rien d'autre. Tout reste dans ton navigateur, et la connexion dure une heure.
        </p>
        {children}
      </div>
      <div aria-hidden="true" className="coffre max-lg:hidden">
        {COFFRE.map((image, i) => <span key={i} style={{ '--i': i } as CSSProperties}>{image && <img src={asset(image)} alt="" width={96} height={96} />}</span>)}
      </div>
    </div>
  );
}

/** Choix du personnage, actualisation et déconnexion. */
export function BarreCompte({ perso, onPerso }: { perso: string; onPerso: (id: string) => void }) {
  const { compte, phase, erreur } = useCompte();
  if (!compte) return null;
  const fin = new Date(finDeConnexion()).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return (
    <div className="mb-6 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Personnage" className="flex flex-wrap gap-2">
          {compte.persos.map((p) => <BoutonPerso key={p.id} p={p} actif={p.id === perso} onClick={() => onPerso(p.id)} />)}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-ink-3">
          <span>{compte.pseudo}, connecté jusqu'à {fin}</span>
          <button type="button" className="btn h-9" disabled={phase === 'lecture'} onClick={() => void actualiser()}>{phase === 'lecture' ? 'Lecture…' : 'Actualiser'}</button>
          <button type="button" className="btn btn-ghost h-9" onClick={seDeconnecter}>Se déconnecter</button>
        </div>
      </div>
      {erreur && <p role="alert" className="rounded-lg border border-[#FF8A80]/50 p-3 text-sm">{erreur}</p>}
    </div>
  );
}
function BoutonPerso({ p, actif, onClick }: { p: Personnage; actif: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={actif} onClick={onClick}
      className={`relative flex h-12 min-w-40 items-center justify-between gap-4 overflow-hidden rounded-md border bg-surface-2 bg-cover pr-3 pl-14 text-left ${actif ? 'border-gold' : 'border-line opacity-70 hover:opacity-100'}`}
      style={p.embleme ? { backgroundImage: `linear-gradient(90deg, transparent 20%, rgb(13 16 23 / .75) 60%), url(${p.embleme})` } : undefined}>
      <span className="font-display text-lg font-bold">{classLabel(p.classe)}</span>
      <span className="font-display text-lg font-bold text-gold tabular-nums">{p.puissance}</span>
    </button>
  );
}
