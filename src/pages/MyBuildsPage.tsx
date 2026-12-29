import { useState } from 'react';
import { Link } from 'react-router';
import { BarreCompte, Connexion } from '../components/Connexion';
import { Equiper, Vignette } from '../components/Equiper';
import { Partager } from '../components/Partager';
import { PageHeader } from '../components/PageHeader';
import { actualiser, useCompte } from '../hooks/useCompte';
import { useEquipements, type Equipement } from '../hooks/useEquipements';
import { useGuardian } from '../hooks/useStore';
import { classLabel } from '../lib/base';
import { equiperDuJeu, type Compte, type EquipementJeu, type Personnage } from '../lib/coffre';

/** Les équipements enregistrés dans le jeu, et ceux composés dans le Constructeur. */
export function MyBuildsPage() {
  const { compte } = useCompte();
  const { liste } = useEquipements();
  const { guardian } = useGuardian();
  const [voulu, setVoulu] = useState<string | null>(null);
  if (!compte) return (
    <Connexion titre="Mes builds" points={['Retrouver les équipements enregistrés sur chacun de tes personnages.', 'Garder les builds que tu composes dans le Constructeur.', 'Les équiper dans le jeu en un clic.']}>
      {liste.length > 0 && <p className="mt-6 text-ink-2">Tu as {liste.length} build{liste.length > 1 ? 's' : ''} enregistré{liste.length > 1 ? 's' : ''} sur cet appareil. {liste.length > 1 ? 'Ils' : 'Il'} t'attend{liste.length > 1 ? 'ent' : ''} après la connexion.</p>}
    </Connexion>
  );
  const perso = compte.persos.find((p) => p.id === voulu) ?? compte.persos.find((p) => p.classe === guardian) ?? compte.persos[0];
  if (!perso) return <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6"><PageHeader title="Mes builds">Aucun personnage trouvé sur ce compte.</PageHeader></div>;
  const miens = liste.filter((e) => e.classe === perso.classe);
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader title="Mes builds">Tes builds, prêts à équiper. En jeu, sois en orbite ou dans un espace social.</PageHeader>
      <BarreCompte perso={perso.id} onPerso={setVoulu} />
      <section aria-labelledby="mb-codex" className="mb-10">
        <h2 id="mb-codex" className="mb-3 text-3xl font-bold">Composés dans le Constructeur</h2>
        {miens.length ? <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">{miens.map((e) => <Garde key={`${perso.id}${e.id}`} e={e} compte={compte} perso={perso} />)}</ul>
          : <p className="panel p-5 text-ink-2">Aucun build enregistré pour ton {classLabel(perso.classe)}. <Link to="/builder" className="text-gold underline underline-offset-4">Composer un build</Link></p>}
      </section>
      <section aria-labelledby="mb-jeu">
        <h2 id="mb-jeu" className="mb-3 text-3xl font-bold">Enregistrés dans le jeu</h2>
        {perso.equipements.length ? <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">{perso.equipements.map((l) => <DuJeu key={`${perso.id}${l.index}`} l={l} compte={compte} perso={perso} />)}</ul>
          : <p className="panel p-5 text-ink-2">Ton {classLabel(perso.classe)} n'a aucun équipement enregistré dans le jeu.</p>}
      </section>
    </div>
  );
}

function Garde({ e, compte, perso }: { e: Equipement; compte: Compte; perso: Personnage }) {
  const { supprimer } = useEquipements();
  const [sur, setSur] = useState(false);
  const objets = e.objets.flatMap((g) => compte.objets.find((o) => o.id === g.id) ?? []);
  const perdus = e.objets.filter((g) => !objets.some((o) => o.id === g.id));
  return (
    <li className="panel flex flex-col gap-3 p-4">
      <h3 className="text-xl font-bold">{e.nom}</h3>
      <div className="flex flex-wrap gap-1.5">{objets.map((o) => <span key={o.id} title={o.nom}><Vignette o={o} taille={44} /><span className="sr-only">{o.nom}</span></span>)}</div>
      {perdus.length > 0 && <p className="text-sm text-gold">Plus dans ton coffre : {perdus.map((o) => o.nom).join(', ')}.</p>}
      <Equiper compte={compte} perso={perso} choix={objets} pouvoirs={e.pouvoirs} mods={e.mods} />
      <div className="flex flex-wrap gap-2">
        <Link to={`/builder?equipement=${e.id}`} className="btn h-9">Modifier</Link>
        <Partager compte={compte} perso={perso} nom={e.nom} objets={objets} pouvoirs={e.pouvoirs} />
        {sur ? <><button type="button" className="btn h-9 border-[#FF8A80]/60" onClick={() => supprimer(e.id)}>Supprimer pour de bon</button><button type="button" className="btn btn-ghost h-9" onClick={() => setSur(false)}>Garder</button></>
          : <button type="button" className="btn btn-ghost h-9" onClick={() => setSur(true)}>Supprimer</button>}
      </div>
    </li>
  );
}

function DuJeu({ l, compte, perso }: { l: EquipementJeu; compte: Compte; perso: Personnage }) {
  const [etat, setEtat] = useState<{ cours?: boolean; ok?: boolean; texte?: string }>({});
  const lancer = async () => {
    setEtat({ cours: true });
    try { await equiperDuJeu(compte, perso.id, l.index); setEtat({ ok: true, texte: "C'est équipé." }); } catch (e) { setEtat({ texte: (e as Error).message }); }
    await actualiser();
  };
  return (
    <li className="panel flex flex-col gap-3 p-4">
      <h3 className="flex items-center gap-3 text-xl font-bold">
        {l.icone && <span className="h-9 w-9 rounded bg-surface-2 bg-cover" style={l.fond ? { backgroundImage: `url(${l.fond})` } : undefined}><img src={l.icone} alt="" width={36} height={36} /></span>}
        {l.nom}
      </h3>
      <div className="flex flex-1 flex-wrap content-start gap-1.5">{l.objets.map((o) => <span key={o.id} title={o.nom}><Vignette o={o} taille={44} /><span className="sr-only">{o.nom}</span></span>)}</div>
      <button type="button" className="btn" disabled={etat.cours} onClick={() => void lancer()}>{etat.cours ? 'Équipement en cours…' : 'Équiper'}</button>
      <Partager compte={compte} perso={perso} nom={l.nom} objets={l.objets} plugs={l.plugs} />
      <p role="status" className={`text-sm ${etat.ok ? 'text-planete' : 'text-[#FF8A80]'}`}>{etat.texte}</p>
    </li>
  );
}
