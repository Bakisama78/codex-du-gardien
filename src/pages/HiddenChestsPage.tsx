import { useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { Icon } from '../components/Icon';
import { usePageTitle } from '../hooks/usePageTitle';
import { useProgress } from '../hooks/useProgress';
import { guideHref } from '../lib/guideHref';
import { compter, GUIDES, type EtapeResume, type EtapeType } from '../lib/parcours';

const VUES: { key: 'coffres' | 'effigies'; type: EtapeType; label: string }[] = [
  { key: 'coffres', type: 'coffre', label: 'Coffres cachés' },
  { key: 'effigies', type: 'effigie', label: 'Effigies de pillard' },
];
const total = (t: EtapeType) => GUIDES.reduce((n, g) => n + compter(g.etapes, t), 0);

/** Tous les coffres cachés et toutes les effigies, à cocher activité par activité. */
export function HiddenChestsPage() {
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView(); }, [hash]);
  const { fait, basculer } = useProgress();
  const vue = VUES.find((v) => v.key === params.get('vue')) ?? VUES[0];
  usePageTitle(vue.label);
  const cat = params.get('activite');
  const reste = params.get('reste') === '1';
  const set = (k: string, v: string | null) => setParams((p) => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); return n; }, { replace: true, preventScrollReset: true });

  const groupes = GUIDES.filter((g) => !cat || g.categorie === cat).map((g) => {
    const lignes = g.etapes.filter((e) => e.type === vue.type);
    return { g, lignes, faits: lignes.filter((e) => fait(g.slug, e.id)).length };
  });
  const visibles = groupes.map((x) => ({ ...x, lignes: reste ? x.lignes.filter((e) => !fait(x.g.slug, e.id)) : x.lignes })).filter((x) => x.lignes.length);
  const [nbFaits, nbTotal] = [groupes.reduce((n, x) => n + x.faits, 0), groupes.reduce((n, x) => n + x.lignes.length, 0)];
  const mot = vue.type === 'coffre' ? ['ouvert', 'ouverts'] : ['trouvée', 'trouvées'];

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10">
      <header className="max-w-3xl">
        <h1 className="text-5xl leading-none font-bold sm:text-6xl">{vue.label}</h1>
        <p className="mt-3 max-w-[62ch] text-lg leading-relaxed text-ink-2">
          {vue.type === 'coffre'
            ? 'Où ils se trouvent, activité par activité. Coche ceux que tu ouvres : la liste repart à zéro chaque mardi, comme dans le jeu.'
            : 'Une statuette se cache dans chaque raid et chaque donjon. Les trouver toutes valide deux triomphes. Celles que tu coches le restent.'}
        </p>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div role="tablist" aria-label="Ce que tu cherches" className="inline-flex rounded-lg border border-line bg-surface p-1">
          {VUES.map((v) => (
            <button key={v.key} type="button" role="tab" aria-selected={v.key === vue.key} onClick={() => set('vue', v.key === 'coffres' ? null : v.key)}
              className={`rounded-md px-3 py-1.5 font-display text-[15px] font-semibold sm:px-4 ${v.key === vue.key ? 'bg-surface-2 text-ink' : 'text-ink-3 hover:text-ink'}`}>
              {v.label} <span className="text-ink-3">{total(v.type)}</span>
            </button>
          ))}
        </div>
        <div role="group" aria-label="Filtrer la liste" className="flex flex-wrap gap-1.5">
          {[['raid', 'Raids'], ['donjon', 'Donjons']].map(([k, l]) => (
            <button key={k} type="button" className="chip h-9 text-sm" aria-pressed={cat === k} onClick={() => set('activite', cat === k ? null : k)}>{l}</button>
          ))}
          <button type="button" className="chip h-9 text-sm" aria-pressed={reste} onClick={() => set('reste', reste ? null : '1')}>{vue.type === 'coffre' ? 'Seulement les coffres à ouvrir' : 'Seulement celles à trouver'}</button>
        </div>
      </div>

      <div className="mt-8 grid gap-12 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <p className="mb-2 text-sm text-ink-3" aria-live="polite">{nbFaits} {mot[nbFaits > 1 ? 1 : 0]} sur {nbTotal}{vue.type === 'coffre' ? ' cette semaine' : ''}</p>
          {visibles.length === 0 && (
            <p className="rounded-xl border border-line px-5 py-8 text-ink-2">Tout est coché. <button type="button" className="font-semibold text-gold underline-offset-4 hover:underline" onClick={() => set('reste', null)}>Revoir la liste complète</button></p>
          )}
          {visibles.map(({ g, lignes, faits }) => (
            <section key={g.slug} aria-labelledby={`c-${g.slug}`} className="grid gap-x-8 gap-y-2 border-t border-line py-6 md:grid-cols-[220px_minmax(0,1fr)]">
              <div className="flex items-center gap-3 md:flex-col md:items-start">
                {g.image && <img src={g.image} alt="" loading="lazy" className="h-12 w-20 shrink-0 rounded-md object-cover md:h-24 md:w-full" />}
                <div>
                  <h2 id={`c-${g.slug}`} className="text-2xl leading-none font-bold"><Link to={guideHref(g.slug)} className="hover:text-gold">{g.nom}</Link></h2>
                  <p className="mt-1 text-sm text-ink-3">{g.categorie === 'raid' ? 'Raid' : 'Donjon'}{vue.type === 'coffre' ? `, ${faits} sur ${compter(g.etapes, 'coffre')}` : ''}</p>
                </div>
              </div>
              <ul className="flex flex-col">
                {lignes.map((e) => <Ligne key={e.id} e={e} slug={g.slug} fait={fait(g.slug, e.id)} onFait={() => basculer(g.slug, e)} />)}
              </ul>
            </section>
          ))}
        </div>
        <Regles />
      </div>
    </div>
  );
}

function Ligne({ e, slug, fait, onFait }: { e: EtapeResume; slug: string; fait: boolean; onFait: () => void }) {
  return (
    <li className="flex gap-1 py-1.5">
      <button type="button" role="checkbox" aria-checked={fait} aria-label={e.titre} onClick={onFait} className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-md hover:bg-surface">
        <span aria-hidden="true" className={`grid h-5 w-5 place-items-center rounded-sm border-2 ${fait ? 'border-planete bg-planete text-bg' : 'border-ink-3'}`}>{fait && <Icon name="check" size={14} />}</span>
      </button>
      <div className={`min-w-0 pt-2 leading-relaxed ${fait ? 'opacity-60' : ''}`}>
        <Link to={guideHref(slug, e.id)} className="font-semibold text-ink underline-offset-4 hover:text-gold hover:underline">{e.titre}</Link>
        {e.apart && <span className="text-sm text-ink-3"> (demande une clé)</span>}
        <p className="max-w-[65ch] text-ink-2">{e.ou ?? ''}</p>
        {e.solo && <p className="max-w-[65ch] text-sm text-ink-3"><span className="text-planete">Seul : </span>{e.solo.charAt(0).toLowerCase() + e.solo.slice(1)}</p>}
      </div>
    </li>
  );
}

function Regles() {
  return (
    <aside id="regles" aria-labelledby="regles-titre" className="scroll-mt-24 xl:sticky xl:top-24 xl:self-start">
      <h2 id="regles-titre" className="text-2xl font-bold">Les règles des coffres cachés</h2>
      <ul className="mt-3 flex flex-col gap-3 leading-relaxed text-ink-2">
        <li><strong className="font-semibold text-ink">Une fois par semaine et par personnage.</strong> Avec tes trois classes, tu peux donc ouvrir chaque coffre trois fois. Tes coches suivent le gardien choisi en haut de la page.</li>
        <li><strong className="font-semibold text-ink">Seulement du butin déjà débloqué.</strong> Le coffre pioche dans les armes et armures que tu as déjà obtenues dans cette activité.</li>
        <li><strong className="font-semibold text-ink">Mieux dans l'activité de la semaine.</strong> Le raid et le donjon mis en avant donnent du palier 5. Pour les autres, les sources ne sont pas d'accord entre elles.</li>
        <li><strong className="font-semibold text-ink">Un triomphe facile.</strong> « Trésors cachés » demande d'ouvrir trois coffres cachés, dans n'importe quel raid ou donjon.</li>
      </ul>
      <p className="mt-4 text-sm text-ink-3">Règles en place depuis la mise à jour 9.7.0 du 9 juin 2026.</p>
    </aside>
  );
}
