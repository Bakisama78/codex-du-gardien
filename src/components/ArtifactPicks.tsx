import { Link } from 'react-router';
import { loadoutFor, type ArtifactAdvice } from '../lib/artifact';
import { ArtifactBuffs } from './BuffList';
import { ChoixArtefact } from './ChoixArtefact';

/** L'artefact du build et ses 7 attributs. Le joueur peut en prendre un autre : tout se recalcule sur place. */
export function ArtifactPicks({ advice, artefact: best, onChoisir, doctrineName }: { advice: ArtifactAdvice[]; artefact: ArtifactAdvice | null; onChoisir: (slug: string) => void; doctrineName?: string }) {
  if (!best) return null;
  const premier = advice[0].artifact.slug;
  const conseille = best.artifact.slug === premier;
  return (
    <section aria-labelledby="artefact-conseil" className="panel flex flex-col gap-2 p-5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="artefact-conseil" className="text-2xl font-bold">{conseille ? 'Artefact conseillé' : 'Ton artefact'}</h3>
        <Link to={`/artefact?a=${best.artifact.slug}`} className="text-xs text-ink-3 underline underline-offset-2 hover:text-gold">Voir l'artefact</Link>
      </div>
      <ChoixArtefact advice={advice} choisi={best.artifact.slug} premier={premier} repere="Conseillé" onChoisir={onChoisir} />
      <div className="mt-2 flex items-center gap-3">
        {best.artifact.icon && <img src={best.artifact.icon} alt="" className="h-12 w-12 shrink-0 rounded border border-line" />}
        <div>
          <p className="font-display text-lg leading-tight font-bold">{best.artifact.nom}</p>
          <p className="text-xs text-ink-3">{best.artifact.origine} · {best.artifact.elements.join(', ')} · {best.artifact.armes.join(', ')}</p>
        </div>
      </div>
      {doctrineName && <p className="text-xs text-[#5FD3A6]">{conseille ? `Choisi pour aller avec la doctrine ${doctrineName} et ses aspects et fragments.` : `Voici ses 7 attributs les plus utiles avec la doctrine ${doctrineName}.`}</p>}
      <p className="text-xs text-ink-3">Sélection de 7 attributs, placés comme en jeu : emplacements 1-2 ★, 3-5 ★ ou ★★, 6-7 tous paliers.</p>
      <ol className="flex flex-col gap-3">
        {loadoutFor(best).map((slots, n) => slots.length > 0 && (
          <li key={n}>
            <p className="mb-1 text-xs font-semibold text-ink-3">Palier {'★'.repeat(n + 1)} · {slots.length}</p>
            <ul className="flex flex-col gap-2">
              {slots.map(({ mod, raisons }) => (
                <li key={mod.nomEn} className="flex gap-2.5">
                  {mod.icon && <img src={mod.icon} alt="" className="h-9 w-9 shrink-0 rounded border border-line bg-surface" />}
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{mod.nom}</p>
                    <p className="text-xs text-ink-2">{mod.description}</p>
                    {raisons[0] && <p className="text-xs text-[#5FD3A6]">{raisons[0]}</p>}
                    <ArtifactBuffs nomEn={mod.nomEn} />
                  </div>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
