import { Link } from 'react-router';
import { ARTIFACT, artifactPicksFor, GENERIC_MODS } from '../lib/artifact';

/** Attributs d'artefact conseillés pour une arme (selon son élément et son type). */
export function ArtifactPicks({ weapon }: { weapon: { element: string | null; type: string } }) {
  const picks = artifactPicksFor(weapon);
  return (
    <section aria-labelledby="artefact-conseil" className="flex flex-col gap-2 rounded-lg border border-line bg-bg/60 p-3 text-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="artefact-conseil" className="label text-gold">Artefact conseillé · {ARTIFACT.nom}</h3>
        <Link to="/artefact" className="text-xs text-ink-3 underline underline-offset-2 hover:text-gold">Tout l'artefact</Link>
      </div>
      {picks.length ? (
        <ul className="flex flex-col gap-2">
          {picks.slice(0, 6).map(({ mod, palier, raisons }) => (
            <li key={mod.nom} className="flex gap-2.5">
              {mod.icon && <img src={mod.icon} alt="" className="h-9 w-9 shrink-0 rounded border border-line bg-surface" />}
              <div className="min-w-0">
                <p className="font-semibold text-ink">{mod.nom} <span className="text-xs font-normal text-ink-3">· {palier} · pour {raisons.join(' et ')}</span></p>
                <p className="text-xs text-ink-2">{mod.description}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-ink-3">Aucun attribut lié à l'élément {weapon.element ?? "de l'arme"} ni au type {weapon.type.toLowerCase()} dans cet artefact.</p>
      )}
      {GENERIC_MODS.length > 0 && (
        <p className="text-xs text-ink-3">
          Utiles avec toutes les armes : {GENERIC_MODS.map((g) => g.mod.nom).join(', ')}.
        </p>
      )}
    </section>
  );
}
