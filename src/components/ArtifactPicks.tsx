import { Link } from 'react-router';
import { artifactAdviceFor, loadoutFor, type ArtifactAdvice } from '../lib/artifact';

/** Artefact conseillé pour une arme (selon son élément et son type) et ses meilleurs attributs. */
export function ArtifactPicks({ weapon, advice, doctrineName }: { weapon: { element: string | null; type: string }; /** Conseil déjà calculé avec la doctrine (buildSynergy). */ advice?: ArtifactAdvice[]; doctrineName?: string }) {
  const [best, second] = advice ?? artifactAdviceFor(weapon);
  if (!best || !best.score) return null;
  return (
    <section aria-labelledby="artefact-conseil" className="flex flex-col gap-2 rounded-lg border border-line bg-bg/60 p-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="artefact-conseil" className="label text-gold">Artefact conseillé</h3>
        <Link to={`/artefact?a=${best.artifact.slug}`} className="text-xs text-ink-3 underline underline-offset-2 hover:text-gold">Voir l'artefact</Link>
      </div>
      <div className="flex items-center gap-3">
        {best.artifact.icon && <img src={best.artifact.icon} alt="" className="h-12 w-12 shrink-0 rounded border border-line" />}
        <div>
          <p className="font-display text-lg leading-tight font-bold">{best.artifact.nom}{best.artifact.actif && <span className="ml-2 text-xs font-semibold text-gold">actif sur ton compte</span>}</p>
          <p className="text-xs text-ink-3">{best.artifact.origine} · {best.artifact.elements.join(', ')} · {best.artifact.armes.join(', ')}</p>
        </div>
      </div>
      {doctrineName && <p className="text-xs text-[#5FD3A6]">Choisi pour aller avec la doctrine {doctrineName} et ses aspects et fragments.</p>}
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
                    <p className="font-semibold text-ink">{mod.nom} <span className="text-xs font-normal text-ink-3">· {raisons.length ? `pour ${raisons.join(' et ')}` : 'polyvalent'}</span></p>
                    <p className="text-xs text-ink-2">{mod.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      {second && second.score > 0 && (
        <p className="text-xs text-ink-3">
          Autre bon choix : <Link to={`/artefact?a=${second.artifact.slug}`} className="underline underline-offset-2 hover:text-gold">{second.artifact.nom}</Link>.
        </p>
      )}
    </section>
  );
}
