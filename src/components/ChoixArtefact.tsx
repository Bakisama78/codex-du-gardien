import { useLayoutEffect, useRef, useState } from 'react';
import type { ArtifactAdvice } from '../lib/artifact';

/** Changer d'artefact sans quitter le build. `repere` : ce qui distingue le premier (conseillé, ou celui de l'auteur). */
export function ChoixArtefact({ advice, choisi, premier, repere, onChoisir }: { advice: ArtifactAdvice[]; choisi: string; premier: string; repere: string; onChoisir: (slug: string) => void }) {
  const [tous, setTous] = useState(false);
  const bloc = useRef<HTMLDivElement>(null);
  const avant = useRef<number | null>(null);
  // Les fragments, plus haut dans la page, changent avec l'artefact : sans ça, le bouton touché filerait sous le doigt.
  useLayoutEffect(() => {
    if (avant.current === null || !bloc.current) return;
    window.scrollBy({ top: bloc.current.getBoundingClientRect().top - avant.current, behavior: 'instant' });
    avant.current = null;
  }, [choisi]);

  const utiles = advice.filter((a) => a.score > 0 || a.artifact.slug === premier).sort((a, b) => Number(b.artifact.slug === premier) - Number(a.artifact.slug === premier));
  if (utiles.length < 2) return null;
  const montres = tous ? utiles : utiles.filter((a, i) => i < 3 || a.artifact.slug === choisi);
  const caches = utiles.length - montres.length;
  return (
    <div ref={bloc}>
      <div role="group" aria-label="Choisir l'artefact" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {montres.map(({ artifact: a }) => (
          <button key={a.slug} type="button" aria-pressed={a.slug === choisi}
            onClick={() => { if (a.slug === choisi) return; avant.current = bloc.current?.getBoundingClientRect().top ?? null; onChoisir(a.slug); }}
            className="flex items-center gap-2.5 rounded-lg border border-line bg-bg/60 p-2 text-left text-sm text-ink-2 hover:border-ink-3/60 aria-pressed:border-gold aria-pressed:bg-surface-2 aria-pressed:text-ink">
            {a.icon && <img src={a.icon} alt="" width={36} height={36} className="shrink-0 rounded" />}
            <span className="min-w-0"><span className="block leading-tight font-semibold">{a.nom}</span>{a.slug === premier && <span className="text-xs text-gold">{repere}</span>}</span>
          </button>
        ))}
      </div>
      {caches > 0 && <button type="button" onClick={() => setTous(true)} className="mt-2 py-1 text-sm text-ink-2 underline underline-offset-2 hover:text-gold">{caches === 1 ? "Voir l'autre artefact" : `Voir les ${caches} autres artefacts`}</button>}
    </div>
  );
}
