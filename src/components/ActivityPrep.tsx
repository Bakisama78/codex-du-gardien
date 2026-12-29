import { useMemo, type ReactNode } from 'react';
import { championByKey } from '../lib/champions';
import type { Loadout, Prep, PrepMod } from '../lib/activity';
import { useActivity, useActivityChoice, type ActivityChoice } from '../hooks/useActivity';
import { Icon } from './Icon';

const ELEMENT_COLOR: Record<string, string> = { Solaire: '#FF9F5A', 'Cryo-électrique': '#7CC7FF', Abyssal: '#B38BFF', Stase: '#5C8CFF', Filobscur: '#4FD18B' };

/** « Où vas-tu jouer ce build ? » : activité, difficulté et mission, puis ce qui change dans le build. */
export function ActivityPrep({ loadout, id, initial = { kind: 'nuit-noire', tier: 'grand-maitre', mission: null } }: { loadout: Loadout; id: string; initial?: ActivityChoice }) {
  const m = useActivity();
  const [choice, setChoice] = useActivityChoice(initial);
  const data = useMemo(() => {
    if (!m) return null;
    const { kind } = choice;
    if (kind === 'donjon' || kind === 'raid') return { end: m.prepareEndgame(loadout, kind) };
    if (kind === 'conquete') {
      const conquest = m.CONQUESTS.find((c) => c.nom === choice.mission) ?? m.CONQUESTS[0];
      return { conquest, prep: m.prepare(loadout, kind, conquest.palier, null, conquest) };
    }
    const mission = m.missionsOf(kind).find((x) => x.nom === choice.mission) ?? null;
    const tiers = m.tiersOf(kind, mission);
    // Une difficulté qui n'existe pas ici laisse la place à la plus proche.
    const tier = tiers.find((t) => t.key === choice.tier) ?? [...tiers].sort((a, b) => Math.abs(m.tierRank(a.key) - m.tierRank(choice.tier)) - Math.abs(m.tierRank(b.key) - m.tierRank(choice.tier)))[0];
    return { mission, tiers, tier, prep: m.prepare(loadout, kind, tier.key, mission) };
  }, [m, choice, loadout]);
  if (!m || !data) return <div className="panel skeleton h-72" aria-hidden="true" />;
  const missions = choice.kind === 'conquete' ? [] : m.missionsOf(choice.kind);

  return (
    <section aria-labelledby={id} className="panel flex flex-col gap-5 p-5">
      <div>
        <h3 id={id} className="text-2xl font-bold">Où vas-tu jouer ce build ?</h3>
        <p className="text-sm text-ink-3">Un même build ne se prépare pas pareil en Entraînement et en Ultime. Choisis l'activité et la difficulté : ce qui change s'affiche en dessous.</p>
      </div>

      <div className="flex flex-col gap-4">
        <fieldset>
          <legend className="label mb-2">Activité</legend>
          <div className="flex flex-wrap gap-2">
            {m.KINDS.map((k) => (
              <button key={k.key} type="button" className="chip" aria-pressed={choice.kind === k.key} title={k.hint} onClick={() => setChoice({ ...choice, kind: k.key, mission: null })}>{k.label}</button>
            ))}
          </div>
        </fieldset>
        {data.tiers && (
          <fieldset>
            <legend className="label mb-2">Difficulté</legend>
            <div className="flex flex-wrap gap-2">
              {data.tiers.map((t) => (
                <button key={t.key} type="button" className="chip" aria-pressed={data.tier?.key === t.key} onClick={() => setChoice({ ...choice, tier: t.key })}>{t.nom}</button>
              ))}
            </div>
            {choice.kind === 'nuit-noire' && <p className="mt-2 text-xs text-ink-3">La Nuit noire commence en Normal. Le mode Entraînement existe pour les assauts classiques et les missions solo.</p>}
          </fieldset>
        )}
        {(missions.length > 0 || choice.kind === 'conquete') && (
          <label className="flex max-w-xl flex-col gap-1.5">
            <span className="label">{choice.kind === 'conquete' ? 'Conquête' : 'Mission (facultatif)'}</span>
            <select className="input" value={data.conquest?.nom ?? data.mission?.nom ?? ''} onChange={(e) => setChoice({ ...choice, mission: e.target.value || null })}>
              {choice.kind === 'conquete'
                ? m.CONQUESTS.map((c) => <option key={c.nom} value={c.nom}>{c.nom} — {m.TIERS.find((t) => t.key === c.palier)?.nom}, niveau {c.niveau}</option>)
                : <><option value="">Toutes : conseils généraux</option>{missions.map((x) => <option key={x.nom} value={x.nom}>{x.nom}</option>)}</>}
            </select>
          </label>
        )}
      </div>

      {data.end ? (
        <Result title={data.end.titre}>
          <Lines lignes={data.end.lignes} />
          <Champions list={data.end.champions} note="Les versions difficiles ajoutent des Champions : ce build arrête ceux-ci." />
        </Result>
      ) : data.prep && <PrepView prep={data.prep} />}
    </section>
  );
}

function Result({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-5 border-t border-line pt-5" aria-live="polite">
      <p className="font-display text-xl font-bold text-gold">{title}</p>
      {children}
    </div>
  );
}

function Lines({ lignes }: { lignes: { titre: string; texte: string }[] }) {
  return (
    <ul className="grid gap-x-8 gap-y-4 lg:grid-cols-2">
      {lignes.map((l) => (
        <li key={l.titre} className="border-l-2 border-gold/50 pl-3">
          <p className="font-display text-lg leading-tight font-bold">{l.titre}</p>
          <p className="text-sm text-ink-2">{l.texte}</p>
        </li>
      ))}
    </ul>
  );
}

function Champions({ list, note }: { list: Prep['champions']; note?: string | null }) {
  if (!list.length && !note) return null;
  return (
    <div>
      <p className="label mb-2">Champions</p>
      {note && <p className="mb-2 text-sm text-ink-3">{note}</p>}
      <ul className="grid gap-3 md:grid-cols-3">
        {list.map((c) => {
          const ch = championByKey(c.key);
          const ok = c.par.length > 0;
          return (
            <li key={c.key} className="rounded-lg border p-3" style={{ borderColor: ok ? '#5FD3A655' : '#FF8A8066' }}>
              <p className="flex items-center gap-2 font-display text-lg leading-tight font-bold">
                {ch.type.icon && <img src={ch.type.icon} alt="" className="h-6 w-6" loading="lazy" />}{c.label}
              </p>
              {ok ? <p className="mt-1 text-sm text-ink-2"><span className="font-semibold text-[#5FD3A6]">Arrêté par :</span> {c.par.join(', ')}</p> : (
                <p className="mt-1 text-sm text-ink-2">
                  <span className="font-semibold text-[#FF8A80]">Rien ne l'arrête.</span>{' '}
                  {c.ajouter.length ? <>À équiper : {c.ajouter.join(' ; ')}.</> : "Prendre une arme anti-champion de ce type dans l'emplacement libre."}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ModifierList({ title, list, color }: { title: string; list: PrepMod[]; color: string }) {
  if (!list.length) return null;
  return (
    <div>
      <p className="label mb-2" style={{ color }}>{title}</p>
      <ul className="flex flex-col gap-2.5">
        {list.map((x) => (
          <li key={x.nom} className="text-sm">
            <span className="font-semibold">{x.nom}</span> <span className="text-xs text-ink-3">· {x.pourquoi}</span>
            <p className="text-xs text-ink-2">{x.contre}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PrepView({ prep }: { prep: Prep }) {
  return (
    <Result title={prep.titre}>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div>
          <p className="font-display text-2xl leading-tight font-bold">{prep.stance.titre}</p>
          <p className="mt-1 text-sm text-ink-2">{prep.stance.texte}</p>
          <p className="mt-3 text-sm text-ink"><span className="font-semibold text-gold">Avec ce build :</span> {prep.jeu}</p>
        </div>
        <ul className="flex flex-col gap-2 text-sm">
          {prep.menace && (
            <li className="rounded-lg border p-3" style={{ borderColor: `${ELEMENT_COLOR[prep.menace.element]}66` }}>
              <span className="font-semibold" style={{ color: ELEMENT_COLOR[prep.menace.element] }}>Menace : {prep.menace.element}</span>
              <p className="text-ink-2">{prep.menace.texte}</p>
            </li>
          )}
          {prep.puissance && <li className="rounded-lg border border-line p-3 text-ink-2">{prep.puissance}</li>}
        </ul>
      </div>

      <div>
        <p className="label mb-3">Ce qu'il faut régler</p>
        <Lines lignes={prep.changer} />
      </div>

      <Champions list={prep.champions} note={prep.championsNote} />

      {(prep.prendre.length > 0 || prep.eviter.length > 0) && (
        <div>
          <p className="mb-3 text-sm text-ink-3">Avant de lancer, l'écran de la mission propose des modificateurs. Pour ce build :</p>
          <div className="grid gap-5 md:grid-cols-2">
            <ModifierList title="À prendre" list={prep.prendre} color="#5FD3A6" />
            <ModifierList title="À éviter" list={prep.eviter} color="#FF8A80" />
          </div>
        </div>
      )}

      {prep.fleaux.length > 0 && (
        <div>
          <p className="label mb-2">Fléaux imposés</p>
          <ul className="grid gap-3 md:grid-cols-2">{prep.fleaux.map((f) => <li key={f.nom} className="text-sm"><span className="font-semibold">{f.nom}</span><p className="text-xs text-ink-2">{f.contre}</p></li>)}</ul>
        </div>
      )}

      {prep.regles.length > 0 && (
        <details className="group rounded-lg border border-line">
          <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm font-semibold">
            Règles actives dans cette difficulté, et comment y répondre ({prep.regles.length})
            <Icon name="chevronRight" size={16} className="transition-transform group-open:rotate-90" />
          </summary>
          <ul className="grid gap-3 border-t border-line p-4 md:grid-cols-2">
            {prep.regles.map((r) => <li key={r.nom} className="text-sm"><span className="font-semibold">{r.nom}</span><p className="text-xs text-ink-2">{r.contre}</p></li>)}
          </ul>
        </details>
      )}
    </Result>
  );
}
