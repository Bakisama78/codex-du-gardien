import { useState } from 'react';
import { classLabel } from '../lib/base';
import { equiper, preparer, type Compte, type Etape, type ModAPoser, type Objet, type Personnage } from '../lib/coffre';
import { actualiser } from '../hooks/useCompte';
import { Icon } from './Icon';

/** Icône d'un objet du joueur. */
export function Vignette({ o, taille = 48 }: { o: Objet; taille?: number }) {
  return <span className={`block shrink-0 overflow-hidden rounded border ${o.exotique ? 'border-gold/70' : 'border-line'}`} style={{ width: taille, height: taille }}>{o.icone && <img src={o.icone} alt="" width={taille} height={taille} loading="lazy" />}</span>;
}

/** Noms, coûts et emplacements des mods ; ceux qui n'ont pas de place fixe (raid, réglages) sont laissés au joueur. */
async function lireMods(mods: number[][]): Promise<ModAPoser[][]> {
  const { plugs } = (await import('../data/plugs.json')).default as unknown as { plugs: Record<string, [string, string, number, number?, number?]> };
  return mods.map((l, slot) => l.flatMap((hash) => { const p = plugs[hash]; return p?.[2] === 0 && (p[4] === 0 || p[4] === slot) ? [{ hash, nom: p[0], cout: p[3] ?? 0, general: p[4] === 0 }] : []; }));
}

/** Bouton « Équiper » : annonce les déplacements, puis montre chaque étape. */
export function Equiper({ compte, perso, choix, pouvoirs = [], mods = [], bloque }: { compte: Compte; perso: Personnage; choix: Objet[]; pouvoirs?: number[]; /** Mods voulus, par emplacement. */ mods?: number[][]; bloque?: string }) {
  const [etapes, setEtapes] = useState<Etape[]>([]);
  const [etat, setEtat] = useState<'pret' | 'cours' | 'fini'>('pret');
  const [avecMods, setAvecMods] = useState(true);
  const [arret, setArret] = useState<string | null>(null);
  const { aVenir, sortis } = preparer(compte, perso.id, choix);
  const aMods = choix.some((o) => mods[o.slot]?.length);
  const rien = choix.every((o) => o.perso === perso.id && o.equipe) && !pouvoirs.length && !(aMods && avecMods);
  const lancer = async () => {
    setEtapes([]); setArret(null); setEtat('cours');
    try { await equiper(compte, perso.id, choix, pouvoirs, (e) => setEtapes((l) => [...l, e]), aMods && avecMods ? await lireMods(mods) : []); } catch (e) { setArret((e as Error).message); }
    await actualiser();
    setEtat('fini');
  };
  const rates = etapes.filter((e) => !e.ok).length;
  return (
    <div>
      {aMods && (
        <label className="mb-3 flex cursor-pointer items-start gap-2.5 text-sm">
          <input type="checkbox" checked={avecMods} disabled={etat === 'cours'} onChange={(e) => setAvecMods(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-gold" />
          <span>Poser aussi les mods d'armure du build<span className="block text-ink-3">Ils prennent la place de ceux qui sont sur ces pièces. Compte une demi-minute.</span></span>
        </label>
      )}
      <button type="button" className="btn btn-primary h-11 w-full px-5" disabled={etat === 'cours' || !!bloque || rien} onClick={() => void lancer()}>
        {etat === 'cours' ? 'Équipement en cours…' : rien ? 'Déjà équipé' : `Équiper sur mon ${classLabel(perso.classe)}`}
      </button>
      {bloque ? <p className="mt-2 text-sm text-gold">{bloque}</p> : etat === 'pret' && !rien && (
        <p className="mt-2 text-sm text-ink-3">
          {aVenir.length > 0 && `${aVenir.length} objet${aVenir.length > 1 ? 's viendront' : ' viendra'} de ton coffre ou d'un autre personnage. `}
          {sortis.length > 0 && `Pour faire de la place, ${sortis.map((o) => o.nom).join(', ')} ${sortis.length > 1 ? 'iront' : 'ira'} au coffre. `}
          En jeu, sois en orbite ou dans un espace social.
        </p>
      )}
      <div role="status">
        {etapes.length > 0 && (
          <ul className="mt-3 flex flex-col gap-1.5 text-sm">
            {etapes.map((e, i) => (
              <li key={i} className="flex gap-2"><Icon name={e.ok ? 'check' : 'close'} size={16} className={`mt-0.5 shrink-0 ${e.ok ? 'text-planete' : 'text-[#FF8A80]'}`} /><span>{e.texte}{e.erreur && <span className="block text-ink-3">{e.erreur}</span>}</span></li>
            ))}
          </ul>
        )}
        {arret && <p className="mt-3 rounded-lg border border-[#FF8A80]/50 p-3 text-sm">{arret}</p>}
        {etat === 'fini' && !arret && <p className="mt-3 text-sm font-semibold">{rates ? `Terminé, sauf ${rates} étape${rates > 1 ? 's' : ''}.` : "C'est équipé."}</p>}
      </div>
    </div>
  );
}
