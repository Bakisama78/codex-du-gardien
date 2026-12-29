import { useId, useState } from 'react';
import type { Compte, Objet, Personnage } from '../lib/coffre';
import { adresse, NOM_MAX, type Partage } from '../lib/lien';

type Etat = { phase: 'repos' | 'cours' } | { phase: 'pret'; build: Partage; copie: boolean } | { phase: 'erreur'; texte: string };

/** Crée le lien d'un build pour un ami. Le lien porte tout le build : rien n'est envoyé ailleurs. */
export function Partager({ compte, perso, nom, objets, pouvoirs, plugs }: { compte: Compte; perso: Personnage; nom: string; objets: Objet[]; pouvoirs?: number[]; plugs?: Record<string, number[]> }) {
  const [etat, setEtat] = useState<Etat>({ phase: 'repos' });
  const id = useId();
  const creer = async () => {
    setEtat({ phase: 'cours' });
    try {
      const { partager } = await import('../lib/partage');
      setEtat({ phase: 'pret', copie: false, build: await partager(compte, perso, { nom, objets, pouvoirs, plugs }) });
    } catch (e) { setEtat({ phase: 'erreur', texte: (e as Error).message }); }
  };
  if (etat.phase !== 'pret') return (
    <div>
      <button type="button" className="btn h-9" disabled={etat.phase === 'cours' || !objets.length} onClick={() => void creer()}>{etat.phase === 'cours' ? 'Création du lien…' : 'Partager'}</button>
      {etat.phase === 'erreur' && <p role="alert" className="mt-2 text-sm text-[#FF8A80]">{etat.texte}</p>}
    </div>
  );
  const url = `${location.origin}${import.meta.env.BASE_URL}partage?${adresse(etat.build)}`;
  const copier = async () => {
    try { await navigator.clipboard.writeText(url); } catch { document.querySelector<HTMLInputElement>(`[id="${id}"]`)?.select(); document.execCommand('copy'); }
    setEtat({ ...etat, copie: true });
  };
  return (
    <div className="w-full rounded-lg bg-surface-2/60 p-3">
      <label htmlFor={`${id}n`} className="text-sm font-semibold">Nom du build</label>
      <input id={`${id}n`} value={etat.build.nom} maxLength={NOM_MAX} className="input mt-1.5 mb-3" onChange={(e) => setEtat({ ...etat, copie: false, build: { ...etat.build, nom: e.target.value } })} />
      <label htmlFor={id} className="text-sm font-semibold">Lien à envoyer à ton ami</label>
      <input id={id} readOnly value={url} className="input mt-1.5" onFocus={(e) => e.target.select()} />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-primary h-9" onClick={() => void copier()}>{etat.copie ? 'Lien copié' : 'Copier le lien'}</button>
        {'share' in navigator && <button type="button" className="btn h-9" onClick={() => void navigator.share({ title: etat.build.nom, url }).catch(() => {})}>Envoyer</button>}
        <a href={url} target="_blank" rel="noreferrer" className="btn btn-ghost h-9">Voir la page</a>
      </div>
      <p className="mt-2 text-xs text-ink-3">Il voit tout sans se connecter. Ton nom et ton compte Bungie ne sont pas dans le lien.</p>
      <span role="status" className="sr-only">{etat.copie ? 'Lien copié' : 'Lien prêt'}</span>
    </div>
  );
}
