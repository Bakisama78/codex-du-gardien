import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useGuardian } from '../hooks/useStore';
import { precharger } from '../lib/pages';
import { chargerFiches, chercherDans, PAGES_DU_SITE, type Fiche, type Resultat } from '../lib/siteSearch';
import { Icon } from './Icon';

/** Recherche dans tout le site (Ctrl+K). Vide, elle liste les pages ; dès la première lettre, elle cherche partout. */
export function SearchDialog({ ouverte, onFermer }: { ouverte: boolean; onFermer: () => void }) {
  const boite = useRef<HTMLDialogElement>(null);
  const champ = useRef<HTMLInputElement>(null);
  const liste = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { defaultClass } = useGuardian();
  const [saisie, setSaisie] = useState('');
  const [fiches, setFiches] = useState<Fiche[] | null>(null);
  const [erreur, setErreur] = useState(false);
  const [choix, setChoix] = useState(0);

  useEffect(() => {
    const d = boite.current!;
    if (ouverte && !d.open) { d.showModal(); champ.current?.select(); }
    if (!ouverte && d.open) d.close();
  }, [ouverte]);
  useEffect(() => {
    let utile = true;
    setErreur(false);
    chargerFiches(defaultClass).then((f) => { if (utile) setFiches(f); }, () => { if (utile) setErreur(true); });
    return () => { utile = false; };
  }, [defaultClass]);

  const q = useDeferredValue(saisie.trim());
  const { liste: trouves, approchants } = useMemo(() => (q ? chercherDans(fiches ?? PAGES_DU_SITE, q) : { liste: PAGES_DU_SITE, approchants: false }), [fiches, q]);
  const lignes: Resultat[] = useMemo(() => (q && (fiches || erreur) ? [...trouves, {
    id: 'envie', genre: 'Autre recherche', nom: `Sets d'armure pour « ${q} »`, detail: 'Cherche dans les bonus des sets, selon ce que tu veux jouer', to: `/envie?q=${encodeURIComponent(q)}`, icone: 'spark',
  }] : trouves), [q, trouves, fiches, erreur]);
  useEffect(() => { setChoix(0); liste.current?.scrollTo({ top: 0 }); }, [q]);
  const actuel = Math.min(choix, lignes.length - 1);

  const ouvrir = (r: Resultat) => {
    onFermer();
    navigate(r.to);
    // Le clavier et les lecteurs d'écran repartent du contenu de la page ouverte.
    requestAnimationFrame(() => document.getElementById('contenu')?.focus({ preventScroll: true }));
  };
  const viser = (i: number) => {
    const n = (i + lignes.length) % lignes.length;
    setChoix(n);
    precharger(lignes[n].to);
    document.getElementById(`trouve-${n}`)?.scrollIntoView({ block: 'nearest' });
  };
  const touche = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing || !lignes.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); viser(actuel + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); viser(actuel - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); ouvrir(lignes[actuel]); }
  };

  return (
    <dialog ref={boite} aria-label="Chercher dans le site" onClose={onFermer} onClick={(e) => { if (e.target === boite.current) onFermer(); }}
      className="m-0 mx-auto mt-[9vh] max-h-[76vh] w-[min(43rem,calc(100vw-2rem))] max-w-none flex-col overflow-hidden rounded-xl border border-line bg-surface p-0 text-ink backdrop:bg-black/65 open:flex max-sm:mt-0 max-sm:h-dvh max-sm:max-h-none max-sm:w-screen max-sm:rounded-none max-sm:border-0">
      <div className="flex shrink-0 items-center gap-3 border-b border-line pr-2 pl-4">
        <Icon name="search" size={20} className="shrink-0 text-ink-3" />
        <input ref={champ} type="text" inputMode="search" enterKeyHint="go" autoComplete="off" autoCorrect="off" spellCheck={false}
          role="combobox" aria-expanded={lignes.length > 0} aria-controls="trouves" aria-autocomplete="list" aria-activedescendant={lignes.length ? `trouve-${actuel}` : undefined} aria-label="Chercher dans le site"
          value={saisie} onChange={(e) => setSaisie(e.target.value)} onKeyDown={touche}
          placeholder="Exotique, raid, arme, pouvoir…" className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-3" />
        <button type="button" onClick={onFermer} className="btn btn-ghost h-10 px-3 text-sm">Fermer</button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain" ref={liste}>
        <p role="status" className={q && fiches && (approchants || !trouves.length) ? 'px-4 pt-4 text-ink-2' : 'sr-only'}>
          {!q ? '' : !fiches ? 'Chargement…' : !trouves.length ? 'Rien ne porte ce nom. Essaie un mot plus court, ou le nom anglais : les deux marchent.'
            : approchants ? 'Rien ne porte exactement ce nom. Les plus ressemblants :' : `${trouves.length} résultat${trouves.length > 1 ? 's' : ''}`}
        </p>
        {!q && <p className="px-4 pt-4 text-sm text-ink-3">Écris un nom, même en anglais. Ou va directement à une page :</p>}
        {erreur && <p className="px-4 pt-4 text-sm text-ink-2">La recherche complète n'a pas pu se charger. Vérifie ta connexion, puis recharge la page.</p>}
        <ul id="trouves" role="listbox" aria-label="Résultats" className="p-2">
          {lignes.map((r, i) => (
            <li key={r.id} id={`trouve-${i}`} role="option" aria-selected={i === actuel}
              onPointerMove={() => { if (i !== actuel) { setChoix(i); precharger(r.to); } }} onClick={() => ouvrir(r)}
              className={`flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 ${i === actuel ? 'bg-surface-2 shadow-[inset_2px_0_0_var(--color-gold)]' : ''}`}>
              {r.image
                ? <img src={r.image} alt="" loading="lazy" className="h-10 w-10 shrink-0 rounded-md bg-bg object-cover" />
                : <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-bg text-ink-2"><Icon name={r.icone} size={20} /></span>}
              <span className="min-w-0 flex-1 leading-snug">
                <span className="block truncate font-semibold">{r.nom}</span>
                <span className="block truncate text-sm text-ink-3"><span className="sm:hidden">{r.genre === 'Page' || r.id === 'envie' ? '' : `${r.genre}. `}</span>{r.detail}</span>
              </span>
              <span className="shrink-0 text-sm text-ink-3 max-sm:hidden">{r.genre}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="hidden shrink-0 border-t border-line px-4 py-2.5 text-sm text-ink-3 sm:block">Flèches pour choisir, Entrée pour ouvrir, Échap pour fermer.</p>
    </dialog>
  );
}
