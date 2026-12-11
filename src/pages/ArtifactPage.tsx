import { useSearchParams } from 'react-router';
import { ARTIFACT } from '../lib/artifact';
import { ELEMENT_COLORS, ELEMENTS } from '../lib/exotics';
import { PageHeader } from '../components/Layout';

/** Section Artefact : paliers et attributs de l'artefact actif, filtrables par élément. */
export function ArtifactPage() {
  const [params, setParams] = useSearchParams();
  const element = params.get('element');
  const match = (m: (typeof ARTIFACT.paliers)[number]['mods'][number]) => !element || m.elements.includes(element);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader eyebrow="Artefact" title={ARTIFACT.nom}>
        {ARTIFACT.depuisProfil ? "L'artefact actif sur ton compte" : "L'artefact présent dans les données du jeu"}, avec ses attributs par palier. Choisis un élément pour voir ceux qui vont avec. Données du jeu au {ARTIFACT.verifie}.
      </PageHeader>

      <div className="mb-6 flex flex-wrap gap-2">
        {ELEMENTS.map((el) => (
          <button key={el} type="button" className="chip" aria-pressed={element === el} onClick={() => setParams(element === el ? {} : { element: el })}
            style={element === el ? { borderColor: ELEMENT_COLORS[el], color: ELEMENT_COLORS[el] } : undefined}>
            <span className="h-2 w-2 rotate-45" style={{ background: ELEMENT_COLORS[el] }} aria-hidden="true" />{el}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-8">
        {ARTIFACT.paliers.map((p) => {
          const mods = p.mods.filter(match);
          return (
            <section key={p.titre} aria-labelledby={`palier-${p.points}`}>
              <h2 id={`palier-${p.points}`} className="mb-3 flex items-baseline gap-3 text-2xl font-bold">
                {p.titre} <span className="text-sm font-semibold text-ink-3">dès {p.points} point{p.points > 1 ? 's' : ''} dépensé{p.points > 1 ? 's' : ''}</span>
              </h2>
              {mods.length ? (
                <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {mods.map((m) => (
                    <li key={m.nom} className={`panel flex gap-3 p-3 ${m.champion ? 'opacity-60' : ''}`}>
                      {m.icon && <img src={m.icon} alt="" className="h-12 w-12 shrink-0 rounded border border-line bg-bg" />}
                      <div className="min-w-0">
                        <p className="font-display text-lg leading-tight font-bold">{m.nom}</p>
                        <p className="mt-1 text-sm text-ink-2">{m.description}</p>
                        <p className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
                          {m.elements.map((e) => <span key={e} className="rounded-full border px-1.5" style={{ borderColor: `${ELEMENT_COLORS[e]}80`, color: ELEMENT_COLORS[e] }}>{e}</span>)}
                          {m.armes.map((a) => <span key={a} className="rounded-full border border-line px-1.5 text-ink-3">{a}</span>)}
                          {m.champion && <span className="text-ink-3">Anti-champion : déjà intégré aux armes depuis le 9 juin 2026</span>}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-ink-3">Aucun attribut lié à cet élément dans ce palier.</p>
              )}
            </section>
          );
        })}
      </div>

      <p className="mt-8 text-xs text-ink-3">
        Depuis la mise à jour du 9 juin 2026, 7 artefacts sont disponibles en jeu. Les données publiques de Bungie n'en décrivent qu'un : celui-ci, actif sur ton compte.
        Les éléments et types d'armes de chaque attribut sont déduits de son texte. Données régénérables avec <code>npm run artefact</code>.
      </p>
    </div>
  );
}
