import type { MouseEvent } from 'react';
import { TYPES, type Etape, type EtapeType } from '../../lib/parcours';
import { Icon } from '../Icon';

const FAIT = '#5FD3A6';
/** Les affrontements et les chemins sont sur la ligne ; coffres, effigies et bonus en sont des embranchements. */
export const surLaLigne = (t: EtapeType) => t === 'chemin' || t === 'affrontement';

/** Marque d'une étape : numéro pour un affrontement, icône pour le reste. */
export function Marque({ type, rang, fait = false, active = false, taille = 28 }: { type: EtapeType; rang?: number; fait?: boolean; active?: boolean; taille?: number }) {
  const t = TYPES[type];
  const couleur = fait ? FAIT : t.couleur;
  if (type === 'affrontement') return (
    <span aria-hidden="true" className="relative z-20 grid shrink-0 place-items-center rounded-full border-2 font-display leading-none font-bold tabular-nums"
      style={{ width: taille, height: taille, fontSize: taille * 0.56, borderColor: couleur, background: active ? couleur : 'var(--color-bg)', color: active ? '#0d1017' : couleur }}>
      {rang}
    </span>
  );
  return (
    <span aria-hidden="true" className="relative z-20 grid shrink-0 place-items-center rounded-md border"
      style={{ width: taille, height: taille, borderColor: `${couleur}${active ? '' : '80'}`, background: active ? couleur : 'var(--color-bg)', color: active ? '#0d1017' : couleur }}>
      <Icon name={t.icon} size={Math.round(taille * 0.58)} />
    </span>
  );
}

interface Props {
  etapes: Etape[];
  rang: Map<string, number>;
  faits: Set<string>;
  courante: string | null;
  onAller: (id: string) => void;
}

/** Plan de route : l'activité dessinée comme une ligne de métro, chaque station mène à son étape. */
export function RouteMap({ etapes, rang, faits, courante, onAller }: Props) {
  const clic = (e: MouseEvent, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    onAller(id);
  };
  return (
    <ol>
      {etapes.map((e, i) => {
        const ici = e.id === courante;
        const fait = faits.has(e.id);
        const ligne = surLaLigne(e.type);
        const trait = fait ? FAIT : '#5b6679';
        const [haut, bas] = [i === 0 ? '50%' : 0, i === etapes.length - 1 ? '50%' : 0];
        return (
          <li key={e.id} className="relative">
            <span aria-hidden="true" className="absolute left-[15px] z-10 w-0.5" style={{ top: haut, bottom: bas, background: e.type === 'chemin' ? `repeating-linear-gradient(to bottom, ${trait} 0 4px, transparent 4px 8px)` : trait }} />
            {!ligne && <span aria-hidden="true" className="absolute top-1/2 left-4 z-10 h-0.5 w-5 -translate-y-1/2" style={{ background: trait }} />}
            <a
              href={`#${e.id}`} onClick={(ev) => clic(ev, e.id)} aria-current={ici ? 'step' : undefined}
              className={`relative flex items-center gap-3 rounded-md pr-2 transition-colors duration-150 ${ligne ? 'pl-0.5' : 'pl-8'} ${e.type === 'affrontement' ? 'min-h-11 py-1' : 'min-h-9 py-0.5'} ${ici ? 'bg-surface-2' : 'hover:bg-surface'}`}
            >
              {e.type === 'chemin'
                ? <span aria-hidden="true" className="relative z-20 grid w-7 shrink-0 place-items-center"><span className="h-3 w-3 rounded-full border-2" style={{ borderColor: fait ? FAIT : TYPES.chemin.couleur, background: ici ? (fait ? FAIT : TYPES.chemin.couleur) : 'var(--color-bg)' }} /></span>
                : <Marque type={e.type} rang={rang.get(e.id)} fait={fait} active={ici} taille={e.type === 'affrontement' ? 28 : 22} />}
              <span className={`min-w-0 flex-1 leading-tight ${e.type === 'affrontement' ? 'font-display text-[17px] font-semibold text-ink' : e.type === 'coffre' ? 'text-[13px] text-gold' : 'text-[13px] text-ink-2'} ${ici ? 'text-ink!' : ''}`}>
                <span className="sr-only">{TYPES[e.type].nom}{e.type === 'affrontement' ? ` ${rang.get(e.id)}` : ''} : </span>
                {e.titre}
              </span>
              {fait && <span className="shrink-0 text-planete"><Icon name="check" size={15} /><span className="sr-only">(fait)</span></span>}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

/** La même ligne en miniature, pour reconnaître une activité d'un coup d'œil dans la liste. */
export function MiniLigne({ etapes, faits }: { etapes: { id: string; type: EtapeType }[]; faits: Set<string> }) {
  return (
    <span aria-hidden="true" className="flex h-4 items-center">
      {etapes.map((e, i) => {
        const c = faits.has(e.id) ? FAIT : undefined;
        if (e.type === 'chemin') return <span key={i} className="h-0.5 w-4 shrink" style={{ background: `repeating-linear-gradient(to right, ${c ?? '#8792a4'} 0 3px, transparent 3px 5px)` }} />;
        if (e.type === 'affrontement') return <span key={i} className="mx-px h-3 w-3 shrink-0 rounded-full border-2" style={{ borderColor: c ?? TYPES.affrontement.couleur, background: c }} />;
        if (e.type === 'coffre') return <span key={i} className="mx-[3px] h-2 w-2 shrink-0 rotate-45" style={{ background: c ?? TYPES.coffre.couleur }} />;
        return null;
      })}
    </span>
  );
}
