import { useSearchParams } from 'react-router';
import { ARTIFACTS, ARTIFACTS_SOURCE, ARTIFACTS_VERIFIED } from '../lib/artifact';
import { ELEMENT_COLORS, ELEMENTS } from '../lib/exotics';
import { PageHeader } from '../components/Layout';
import { ArtifactGrid } from '../components/ArtifactGrid';

const color = (e: string) => ELEMENT_COLORS[e] ?? '#C9B8FF';

/** Section Artefact : les 7 artefacts, leurs 3 colonnes d'attributs, filtrables par élément. */
export function ArtifactPage() {
  const [params, setParams] = useSearchParams();
  const element = params.get('element');
  const current = ARTIFACTS.find((a) => a.slug === params.get('a')) ?? ARTIFACTS.find((a) => a.actif) ?? ARTIFACTS[0];
  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    setParams(next, { replace: true });
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader eyebrow="Artefact" title="Les 7 artefacts">
        Depuis la mise à jour « Monument des Triomphes » (9 juin 2026), 7 artefacts sont disponibles en même temps. Chacun a 3 paliers de 7 attributs et 7 emplacements : les 2 premiers acceptent les attributs ★, les 3 suivants ★ ou ★★, les 2 derniers tous les paliers. Choisis un artefact, puis un élément pour faire ressortir les attributs qui vont avec.
      </PageHeader>

      <ul className="mb-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7" aria-label="Artefacts">
        {ARTIFACTS.map((a) => (
          <li key={a.slug}>
            <button type="button" aria-pressed={a.slug === current.slug} onClick={() => set({ a: a.slug })}
              className={`flex h-full w-full items-center gap-2 rounded-lg border p-2 text-left transition-colors ${a.slug === current.slug ? 'border-gold bg-surface-2' : 'border-line bg-surface hover:border-ink-3/40'}`}>
              {a.icon && <img src={a.icon} alt="" className="h-10 w-10 shrink-0 rounded" />}
              <span className="min-w-0">
                <span className="block text-sm leading-tight font-semibold">{a.nom}</span>
                <span className="block text-[11px] text-ink-3">{a.origine}{a.actif ? ' · actif' : ''}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <section aria-labelledby="artefact-titre" className="panel mb-6 flex flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-4">
          {current.icon && <img src={current.icon} alt="" className="h-16 w-16 rounded border border-line" />}
          <div>
            <h2 id="artefact-titre" className="text-3xl font-bold">{current.nom}</h2>
            <p className="text-sm text-ink-3">{current.origine}{current.actif ? ' · actif sur ton compte' : ''}</p>
          </div>
        </div>
        {current.description && <p className="text-sm text-ink-2 italic">{current.description}</p>}
        <p className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-ink-3">Met en avant :</span>
          {current.elements.map((e) => <span key={e} className="rounded-full border px-1.5" style={{ borderColor: `${color(e)}80`, color: color(e) }}>{e}</span>)}
          {current.armes.map((w) => <span key={w} className="rounded-full border border-line px-1.5 text-ink-2">{w}</span>)}
        </p>
      </section>

      <div className="mb-6 flex flex-wrap gap-2">
        {ELEMENTS.map((el) => (
          <button key={el} type="button" className="chip" aria-pressed={element === el} onClick={() => set({ element: element === el ? null : el })}
            style={element === el ? { borderColor: color(el), color: color(el) } : undefined}>
            <span className="h-2 w-2 rotate-45" style={{ background: color(el) }} aria-hidden="true" />{el}
          </button>
        ))}
      </div>

      <ArtifactGrid key={current.slug} artifact={current} element={element} />

      <p className="mt-8 text-xs text-ink-3">
        Composition des artefacts : <a href={ARTIFACTS_SOURCE} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-gold">GameRant (19 juin 2026)</a>.
        Noms, effets et icônes : données du jeu en français au {ARTIFACTS_VERIFIED}. Les éléments et types d'armes de chaque attribut sont déduits de son texte.
        Données régénérables avec <code>npm run artefact</code>.
      </p>
    </div>
  );
}
