import { useState } from 'react';
import { artifactAdviceFor, canAdd, contexteElement, loadoutFor, MAX_TOTAL, placeInSlots, SLOT_MAX_TIER, type Artifact, type ArtifactMod } from '../lib/artifact';
import { ELEMENT_COLORS } from '../lib/exotics';
import { ArtifactBuffs } from './BuffList';

const color = (e: string) => ELEMENT_COLORS[e] ?? '#C9B8FF';
const stars = (n: number) => '★'.repeat(n + 1);
const keyOf = (tier: number, m: ArtifactMod) => `${tier}:${m.nomEn}`;

/**
 * Grille de l'artefact comme en jeu : 3 rangées de 7 attributs (★ en bas, ★★★ en haut)
 * et 7 emplacements : 1-2 pour ★, 3-5 pour ★ ou ★★, 6-7 pour tous. Cliquer un attribut l'active ou le retire.
 */
export function ArtifactGrid({ artifact, element, montrer }: { artifact: Artifact; element: string | null; /** Attribut (nom anglais) à montrer en arrivant. */ montrer?: string | null }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [focus, setFocus] = useState<{ tier: number; mod: ArtifactMod } | null>(() => {
    const tier = montrer ? artifact.colonnes.findIndex((c) => c.mods.some((m) => m.nomEn === montrer)) : -1;
    return tier < 0 ? null : { tier, mod: artifact.colonnes[tier].mods.find((m) => m.nomEn === montrer)! };
  });
  const [message, setMessage] = useState('');

  const tiersOf = (keys: string[]) => keys.map((k) => Number(k.split(':')[0]));
  const toggle = (tier: number, mod: ArtifactMod) => {
    setFocus({ tier, mod });
    const k = keyOf(tier, mod);
    if (chosen.includes(k)) { setChosen(chosen.filter((x) => x !== k)); setMessage(''); return; }
    if (!canAdd(tiersOf(chosen), tier)) {
      setMessage(chosen.length >= MAX_TOTAL ? 'Les 7 emplacements sont pris : retire un attribut d\'abord.' : `Plus d'emplacement libre pour un attribut ${stars(tier)} : retire-en un de palier ${stars(tier)} ou plus haut.`);
      return;
    }
    setChosen([...chosen, k]);
    setMessage('');
  };
  const suggest = () => {
    if (!element) return;
    const advice = artifactAdviceFor(contexteElement(element), []).find((a) => a.artifact.slug === artifact.slug);
    if (!advice) return;
    setChosen(loadoutFor(advice).flatMap((slots, tier) => slots.map((s) => keyOf(tier, s.mod))));
    setMessage(`Sélection proposée pour l'élément ${element}. Les places sans attribut ${element} sont complétées par des attributs polyvalents.`);
  };
  const modOf = (k: string) => {
    const [t, en] = [Number(k.split(':')[0]), k.slice(k.indexOf(':') + 1)];
    return { tier: t, mod: artifact.colonnes[t]?.mods.find((m) => m.nomEn === en) };
  };
  const dim = (m: ArtifactMod) => !!element && !m.elements.includes(element);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
      <div className="panel flex flex-col gap-4 p-4">
        {/* 7 emplacements, groupés comme en jeu : ★ | ★★ | ★★★ */}
        <div className="flex flex-wrap items-end gap-3" aria-label="Attributs actifs">
          {(() => {
            const placed = placeInSlots(chosen.map((k) => ({ k, ...modOf(k) })));
            return [0, 1, 2].map((group) => (
              <div key={group} className="flex flex-col items-center gap-1">
                <span className="text-xs text-gold" aria-hidden="true">{stars(group)}</span>
                <div className="flex gap-1.5 border-t border-ink-3/40 pt-1.5">
                  {SLOT_MAX_TIER.map((max, i) => max !== group ? null : (
                    <button key={i} type="button" disabled={!placed[i]?.mod} onClick={() => { const s = placed[i]; if (s?.mod) toggle(s.tier, s.mod); }}
                      aria-label={placed[i]?.mod ? `Retirer ${placed[i]!.mod!.nom}` : `Emplacement ${i + 1} libre (jusqu'à ${stars(max)})`}
                      className="flex h-12 w-12 items-center justify-center rounded border border-[#3fb7c4]/60 bg-[#0d2a30]">
                      {placed[i]?.mod?.icon ? <img src={placed[i]!.mod!.icon!} alt="" className="h-10 w-10 rounded" /> : <span className="text-ink-3" aria-hidden="true">+</span>}
                    </button>
                  ))}
                </div>
              </div>
            ));
          })()}
          <span className="ml-auto text-sm text-ink-3">{chosen.length}/{MAX_TOTAL}</span>
        </div>

        {/* Rangées d'attributs, ★★★ en haut comme en jeu */}
        <div className="flex flex-col gap-1.5">
          {[2, 1, 0].map((tier) => (
            <div key={tier} className="flex items-center gap-2">
              <span className="w-8 shrink-0 text-right text-xs text-gold" aria-label={`Palier ${tier + 1}`}>{stars(tier)}</span>
              <ul className="grid flex-1 grid-cols-7 gap-1.5 rounded border border-[#3fb7c4]/30 bg-[#0d2a30]/60 p-1.5">
                {artifact.colonnes[tier]?.mods.map((m) => {
                  const on = chosen.includes(keyOf(tier, m));
                  return (
                    <li key={m.nomEn}>
                      <button type="button" onClick={() => toggle(tier, m)} onMouseEnter={() => setFocus({ tier, mod: m })} onFocus={() => setFocus({ tier, mod: m })}
                        aria-pressed={on} aria-label={`${m.nom} (palier ${stars(tier)})`} title={m.nom}
                        className={`relative aspect-square w-full rounded border transition-[opacity,border-color] ${on ? 'border-gold ring-2 ring-gold/60' : focus?.mod.nomEn === m.nomEn ? 'border-[#7fe3ec] ring-2 ring-[#7fe3ec]/50' : 'border-[#3fb7c4]/50 hover:border-[#7fe3ec]'} ${dim(m) && !on ? 'opacity-30' : ''}`}>
                        {m.icon && <img src={m.icon} alt="" className="h-full w-full rounded" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {element && <button type="button" className="btn btn-ghost text-sm" onClick={suggest}>Proposer 7 attributs {element}</button>}
          {chosen.length > 0 && <button type="button" className="btn btn-ghost text-sm" onClick={() => { setChosen([]); setMessage(''); }}>Tout retirer</button>}
          <p className="text-xs text-ink-3" aria-live="polite">{message}</p>
        </div>
      </div>

      {/* Détail de l'attribut survolé ou cliqué */}
      <aside className="panel flex flex-col gap-2 p-4" aria-live="polite">
        {focus ? (
          <>
            <div className="flex items-center gap-3">
              {focus.mod.icon && <img src={focus.mod.icon} alt="" className="h-14 w-14 rounded border border-line" />}
              <div>
                <p className="font-display text-xl leading-tight font-bold">{focus.mod.nom}</p>
                <p className="text-xs text-gold">Palier {stars(focus.tier)}</p>
              </div>
            </div>
            <p className="text-sm text-ink-2">{focus.mod.description}</p>
            <ArtifactBuffs nomEn={focus.mod.nomEn} />
            {(focus.mod.elements.length > 0 || focus.mod.armes.length > 0) && (
              <p className="flex flex-wrap gap-1.5 text-xs">
                {focus.mod.elements.map((e) => <span key={e} className="rounded-full border px-1.5" style={{ borderColor: `${color(e)}80`, color: color(e) }}>{e}</span>)}
                {focus.mod.armes.map((w) => <span key={w} className="rounded-full border border-line px-1.5 text-ink-3">{w}</span>)}
              </p>
            )}
          </>
        ) : (
          <p className="text-sm text-ink-3">Survole ou clique un attribut pour voir son effet. Clique pour l'activer. Emplacements 1-2 : ★ seulement ; 3-5 : ★ ou ★★ ; 6-7 : tous les paliers.</p>
        )}
        {chosen.length > 0 && (
          <div className="mt-2 border-t border-line pt-2">
            <p className="label mb-1">Ta sélection</p>
            <ul className="flex flex-col gap-1 text-sm">
              {[0, 1, 2].flatMap((tier) => chosen.filter((k) => k.startsWith(`${tier}:`)).map((k) => {
                const { mod } = modOf(k);
                return mod ? <li key={k}><span className="text-gold">{stars(tier)}</span> {mod.nom}</li> : null;
              }))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}
