import { useMemo, useRef, useState, useEffect } from 'react';
import { Link } from 'react-router';
import { CLASSES, classLabel, fold, PIECES, pieceLabel, type ClassKey } from '../lib/data';
import { ARMORS, ELEMENT_COLORS, ELEMENTS, WEAPON_SLOTS, sortieLabel, WEAPON_TYPES, WEAPONS, type ExoticArmor, type ExoticWeapon } from '../lib/exotics';
import { elementArmure } from '../lib/recos';
import { ACTIVITIES, DOCTRINES, envieDe, quizPriority, quizResult, quizSets, STYLES, type ActivityKey, type Doctrine, type Pick, type QuizAnswers, type StyleKey } from '../lib/quiz';
import { loadoutFor } from '../lib/artifact';
import { ChoixArtefact } from '../components/ChoixArtefact';
import { useGuardian, useOwnedExotics } from '../hooks/useStore';
import type { ActivityChoice } from '../hooks/useActivity';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { PageHeader } from '../components/PageHeader';
import { ArmorImage } from '../components/ArmorImage';
import { LegendaryList } from '../components/BuildBits';
import { SetsListe } from '../components/Affinites';
import { Icon } from '../components/Icon';
import { DoctrinePlan } from '../components/DoctrinePlan';
import { buildSynergy, loadoutOf } from '../lib/synergy';
import { priorityOf } from '../lib/stats';
import { ActivityPrep } from '../components/ActivityPrep';
import { ModsPlan } from '../components/ModsPlan';
import { Partie, Sommaire } from '../components/Sommaire';
import { StatsPlan } from '../components/StatsPlan';
import { ChampionPlan, FarmFilter } from '../components/ChampionPlan';
import { FARM_FILTERS, type FarmKey } from '../lib/championPlan';
import { legendaryWeapons } from '../lib/legendaries';
import { ExoticHighlights } from '../components/BuffList';

interface Draft { classe: ClassKey | null; doctrine: Doctrine | null; activite: ActivityKey | null; style: StyleKey | null; arme: string | null | undefined }
const EMPTY: Draft = { classe: null, doctrine: null, activite: null, style: null, arme: undefined };
const STEPS = ['Classe', 'Doctrine', 'Activité', 'Style', "Type d'arme", 'Tes exotiques'] as const;
const DOCTRINE_COLOR: Record<string, string> = { ...ELEMENT_COLORS, Prismatique: '#F2A6E8' };
/** Activité préparée par défaut selon la réponse au questionnaire (le joueur peut en changer). */
const QUIZ_ACTIVITY: Record<ActivityKey, ActivityChoice> = {
  decouverte: { kind: 'mission', tier: 'entrainement', mission: null },
  pve: { kind: 'nuit-noire', tier: 'grand-maitre', mission: null },
  raid: { kind: 'raid', tier: 'normal', mission: null },
  pvp: { kind: 'mission', tier: 'normal', mission: null },
};

/** Questionnaire « Guide pour les nuls » : quelques questions, puis un build complet et où trouver chaque pièce. */
export function QuizPage() {
  const { guardian } = useGuardian();
  const [draft, setDraft] = useLocalStorage<Draft>('d2a:questionnaire', { ...EMPTY, classe: guardian });
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { headingRef.current?.focus(); }, [step, done]);

  const set = (patch: Partial<Draft>, next = true) => { setDraft({ ...draft, ...patch }); if (next) setStep((s) => Math.min(s + 1, STEPS.length - 1)); };
  const { owned } = useOwnedExotics();
  const nCoches = cochesDe(owned, draft.classe).length;
  const answered = [draft.classe, draft.doctrine, draft.activite, draft.style, draft.arme !== undefined, true];
  const complete = answered.every(Boolean);

  if (done && complete) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
        <Results draft={draft as Required<Draft>} headingRef={headingRef} onEdit={(s) => { setStep(s); setDone(false); }} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[900px] px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader title="Guide pour les nuls">
        Six questions, et tu as ton build : les exotiques, les armes, les armures et l'artefact qui vont ensemble, et surtout où les trouver.
      </PageHeader>

      <ol className="mb-6 flex flex-wrap gap-1.5" aria-label="Étapes">
        {STEPS.map((s, i) => (
          <li key={s}>
            <button type="button" onClick={() => setStep(i)} aria-current={i === step ? 'step' : undefined}
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${i === step ? 'border-gold text-gold' : answered[i] && (i < STEPS.length - 1 || nCoches > 0) ? 'border-[#5FD3A6]/60 text-[#5FD3A6]' : 'border-line text-ink-3'}`}>
              {i + 1}. {s}
            </button>
          </li>
        ))}
      </ol>

      <section className="panel flex flex-col gap-4 p-5" aria-labelledby="question">
        <h2 id="question" ref={headingRef} tabIndex={-1} className="text-2xl font-bold outline-none">
          {['Quelle est ta classe ?', 'Quelle doctrine (sous-classe) joues-tu ?', 'Où veux-tu jouer surtout ?', 'Quel style te plaît ?', "Quel type d'arme préfères-tu ?", 'Quels exotiques veux-tu jouer ?'][step]}
        </h2>

        {step === 0 && (
          <Choices value={draft.classe} onPick={(v) => set({ classe: v as ClassKey })} options={CLASSES.map((c) => ({ key: c.key, label: c.label }))} />
        )}
        {step === 1 && (
          <Choices value={draft.doctrine} onPick={(v) => set({ doctrine: v as Doctrine })}
            options={DOCTRINES.map((d) => ({ key: d, label: d, color: DOCTRINE_COLOR[d], hint: d === 'Prismatique' ? 'Mélange de Lumière et de Ténèbres' : undefined }))} />
        )}
        {step === 2 && (
          <Choices value={draft.activite} onPick={(v) => set({ activite: v as ActivityKey })} options={ACTIVITIES.map((a) => ({ key: a.key, label: a.label, hint: a.hint }))} />
        )}
        {step === 3 && (
          <Choices value={draft.style} onPick={(v) => set({ style: v as StyleKey })} options={STYLES.map((s) => ({ key: s.key, label: s.label, hint: s.hint }))} />
        )}
        {step === 4 && (
          <Choices value={draft.arme === null ? '_' : draft.arme ?? null} onPick={(v) => set({ arme: v === '_' ? null : v })}
            options={[{ key: '_', label: 'Peu importe', hint: 'On choisit pour toi' }, ...WEAPON_TYPES.map((t) => ({ key: t, label: t }))]} small />
        )}
        {step === 5 && draft.classe && <OwnedPicker classe={draft.classe} />}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <button type="button" className="btn btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Retour</button>
          {step < STEPS.length - 1 ? (
            <button type="button" className="btn btn-ghost" disabled={!answered[step]} onClick={() => setStep(step + 1)}>Suivant <Icon name="arrowRight" size={16} /></button>
          ) : (
            <button type="button" className="btn btn-primary" disabled={!complete} onClick={() => setDone(true)}>
              {complete ? 'Voir mon build' : 'Il manque des réponses'} <Icon name="arrowRight" size={16} />
            </button>
          )}
        </div>
      </section>
      <button type="button" className="mt-3 text-xs text-ink-3 underline underline-offset-2 hover:text-gold" onClick={() => { setDraft({ ...EMPTY, classe: guardian }); setStep(0); }}>Recommencer</button>
    </div>
  );
}

/** Les exotiques cochés qui servent à cette classe : ses armures, et toutes les armes. */
const cochesDe = (owned: string[], classe: ClassKey | null): (ExoticArmor | ExoticWeapon)[] => [...ARMORS.filter((a) => a.classe === classe), ...WEAPONS].filter((x) => owned.includes(x.slug));

function Choices({ options, value, onPick, small = false }: { options: { key: string; label: string; hint?: string; color?: string }[]; value: string | null; onPick: (k: string) => void; small?: boolean }) {
  return (
    <ul className={`grid gap-2 ${small ? 'grid-cols-2 sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
      {options.map((o) => (
        <li key={o.key}>
          <button type="button" aria-pressed={value === o.key} onClick={() => onPick(o.key)}
            className={`flex h-full w-full flex-col items-start rounded-lg border px-4 text-left transition-colors ${small ? 'py-2' : 'py-3'} ${value === o.key ? 'border-gold bg-surface-2' : 'border-line bg-bg/40 hover:border-ink-3/50'}`}>
            <span className="flex items-center gap-2 font-display text-lg font-bold" style={o.color ? { color: o.color } : undefined}>
              {o.color && <span className="h-2.5 w-2.5 rotate-45" style={{ background: o.color }} aria-hidden="true" />}{o.label}
            </span>
            {o.hint && <span className="text-xs text-ink-3">{o.hint}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Cocher les exotiques possédés (enregistré dans le navigateur). */
function OwnedPicker({ classe }: { classe: ClassKey }) {
  const { owned, toggle, setOwned } = useOwnedExotics();
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<'armures' | 'armes'>('armures');
  const list: (ExoticArmor | ExoticWeapon)[] = kind === 'armures' ? ARMORS.filter((a) => a.classe === classe) : WEAPONS;
  // Filtres faciles : doctrine, emplacement et type (armes) ; doctrine et pièce (armures). Plusieurs choix par ligne.
  const [sel, setSel] = useState<Record<string, string[]>>({});
  const facets: Record<string, (x: ExoticArmor | ExoticWeapon) => string | null> = kind === 'armes'
    ? { doctrine: (x) => (x as ExoticWeapon).element ?? null, emplacement: (x) => (x as ExoticWeapon).emplacement ?? null, type: (x) => (x as ExoticWeapon).type }
    : { doctrine: (x) => elementArmure(x as ExoticArmor), piece: (x) => (x as ExoticArmor).piece };
  const keys = Object.keys(facets);
  const okFor = (x: ExoticArmor | ExoticWeapon, k: string) => !sel[k]?.length || sel[k].includes(facets[k](x) ?? '');
  const byText = list.filter((x) => !q || fold(`${x.nom} ${x.nomEn ?? ''}`).includes(fold(q)));
  const shown = byText.filter((x) => keys.every((k) => okFor(x, k)));
  const count = (k: string, v: string) => byText.filter((x) => facets[k](x) === v && keys.every((o) => o === k || okFor(x, o))).length;
  const flip = (k: string, v: string) => setSel((s) => ({ ...s, [k]: s[k]?.includes(v) ? s[k].filter((x) => x !== v) : [...(s[k] ?? []), v] }));
  const nSel = keys.reduce((n, k) => n + (sel[k]?.length ?? 0), 0);
  const rows: { key: string; label: string; options: { v: string; label: string; color?: string }[] }[] = [
    { key: 'doctrine', label: 'Doctrine', options: ELEMENTS.filter((e) => kind === 'armes' || e !== 'Cinétique').map((e) => ({ v: e, label: e, color: ELEMENT_COLORS[e] })) },
    ...(kind === 'armes'
      ? [{ key: 'emplacement', label: 'Emplacement', options: WEAPON_SLOTS.map((v) => ({ v, label: v })) }, { key: 'type', label: "Type d'arme", options: WEAPON_TYPES.map((v) => ({ v, label: v })) }]
      : [{ key: 'piece', label: 'Pièce', options: PIECES.map((p) => ({ v: p.key as string, label: p.label })) }]),
  ];
  const mine = list.filter((x) => owned.includes(x.slug)).length;
  const coches = cochesDe(owned, classe);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-ink-2">Coche une armure, une arme, ou les deux : le build sera construit autour. Si tu en coches plusieurs, il prend le meilleur duo et tu pourras en changer ensuite. Tu peux aussi passer cette étape.</p>
      {coches.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Exotiques cochés">
          {coches.length <= 10 ? coches.map((x) => (
            <button key={x.slug} type="button" className="chip" onClick={() => toggle(x.slug)} aria-label={`Décocher ${x.nom}`}>{x.nom} <span aria-hidden="true">✕</span></button>
          )) : <span className="text-sm text-ink-2">{coches.length} exotiques cochés en tout</span>}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {(['armures', 'armes'] as const).map((k) => (
          <button key={k} type="button" className="chip" aria-pressed={kind === k} onClick={() => { setKind(k); setSel({}); }}>{k === 'armures' ? `Armures (${classLabel(classe)})` : 'Armes'}</button>
        ))}
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher un exotique…" aria-label="Chercher un exotique" className="input h-9 min-w-0 flex-1 basis-48" />
        <span className="text-xs text-ink-3">{mine} coché{mine > 1 ? 's' : ''}</span>
        {mine > 0 && <button type="button" className="text-xs text-ink-3 underline" onClick={() => setOwned(owned.filter((s) => !list.some((x) => x.slug === s)))}>Tout décocher</button>}
      </div>
      <div className="flex flex-col gap-2 rounded-lg border border-line bg-bg/40 p-3">
        {rows.map((r) => (
          <div key={r.key} className="grid gap-1.5 sm:grid-cols-[7rem_minmax(0,1fr)] sm:items-start">
            <p className="label pt-1.5">{r.label}</p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={r.label}>
              {r.options.map((o) => {
                const on = !!sel[r.key]?.includes(o.v);
                const n = count(r.key, o.v);
                if (!on && !n) return null;
                return (
                  <button key={o.v} type="button" className="chip" aria-pressed={on} onClick={() => flip(r.key, o.v)}
                    style={on && o.color ? { borderColor: o.color, color: o.color, background: `${o.color}1a` } : undefined}>
                    {o.color && <span className="h-2 w-2 rotate-45" style={{ background: o.color }} aria-hidden="true" />}{o.label}
                    <span className="ml-0.5 text-[11px] font-normal text-ink-3 tabular-nums">{n}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <div className="flex items-center justify-between gap-2 border-t border-line pt-2 text-xs text-ink-3">
          <span>{shown.length} {kind === 'armes' ? 'arme' : 'armure'}{shown.length > 1 ? 's' : ''} affichée{shown.length > 1 ? 's' : ''}{kind === 'armures' ? ' · doctrine devinée d\'après le perk' : ''}</span>
          <button type="button" className="underline underline-offset-2 hover:text-gold disabled:opacity-40 disabled:no-underline" disabled={!nSel} onClick={() => setSel({})}>Réinitialiser les filtres</button>
        </div>
      </div>
      <ul className="grid max-h-[420px] grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2 md:grid-cols-3">
        {shown.map((x) => {
          const on = owned.includes(x.slug);
          return (
            <li key={x.slug}>
              <button type="button" aria-pressed={on} onClick={() => toggle(x.slug)}
                className={`flex w-full items-center gap-2 rounded-md border p-1.5 text-left text-sm ${on ? 'border-[#5FD3A6] bg-[#5FD3A6]/10' : 'border-line hover:border-ink-3/50'}`}>
                {x.icon && <img src={x.icon} alt="" className="h-8 w-8 shrink-0 rounded" loading="lazy" />}
                <span className="min-w-0 flex-1 leading-tight">{x.nom}</span>
                <span aria-hidden="true" className={on ? 'text-[#5FD3A6]' : 'text-ink-3'}>{on ? '✓' : '+'}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Results({ draft, headingRef, onEdit }: { draft: Required<Draft>; headingRef: React.RefObject<HTMLHeadingElement | null>; onEdit: (step: number) => void }) {
  const { owned } = useOwnedExotics();
  const [choix, setChoix] = useState<QuizAnswers['choix']>({});
  const nCoches = cochesDe(owned, draft.classe).length;
  const ans: QuizAnswers = { classe: draft.classe!, doctrine: draft.doctrine!, activite: draft.activite!, style: draft.style!, arme: draft.arme ?? null, possedes: owned, choix };
  const r = useMemo(() => quizResult(ans), [JSON.stringify(ans)]); // eslint-disable-line react-hooks/exhaustive-deps
  const cls = ans.classe;
  const style = STYLES.find((s) => s.key === ans.style)!;
  const act = ACTIVITIES.find((a) => a.key === ans.activite)!;
  // Provenance des armes légendaires : par défaut selon l'activité choisie.
  const [artefactVoulu, setArtefactVoulu] = useState<string | null>(null);
  const [farm, setFarm] = useState<FarmKey>(ans.activite === 'raid' ? 'fin' : ans.activite === 'pve' ? 'tout' : 'facile');
  const farmCats = FARM_FILTERS.find((f) => f.key === farm)?.cats ?? null;
  const exoType = r.armeExo?.item.type;
  const legendaires = farm === 'tout' ? r.legendaires : (ans.arme && ans.arme !== exoType
    ? legendaryWeapons({ types: [ans.arme], element: r.element, only: farmCats, limit: 6 })
    : legendaryWeapons({ types: [], element: r.element, only: farmCats, limit: 40 }).filter((l) => l.type !== exoType).slice(0, 6));
  // Doctrine et artefact choisis ensemble (cohérents l'un avec l'autre).
  // Le style choisi donne la première stat ; l'armure exotique complète si les créateurs la jouent dans ce style.
  const priority = quizPriority(ans.style, r.armure ? priorityOf('armure', r.armure.item.slug) : null);
  const syn = buildSynergy({ classe: cls, armure: r.armure?.item ?? null, arme: r.armeExo?.item ?? null, esprits: r.esprits?.flatMap((e) => e.esprit.liens), force: ans.doctrine, artefact: artefactVoulu, envie: envieDe(ans), types: ans.arme ? [ans.arme] : [], farm, priority });
  const { artefact } = syn;
  // D'autres idées seulement là où le joueur n'a rien coché.
  const autresArmures = r.armuresCochees.length ? [] : r.autresArmures;
  const autresArmes = r.armesCochees.length ? [] : r.autresArmes;
  const sets = quizSets(ans, syn.contexte);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 ref={headingRef} tabIndex={-1} className="text-5xl leading-none font-bold outline-none sm:text-6xl">Ton build : {classLabel(cls)} {ans.doctrine}</h1>
        <p className="flex flex-wrap gap-2 text-sm text-ink-2">
          {[
            { t: act.label, s: 2 }, { t: style.label, s: 3 }, { t: ans.arme ?? "Type d'arme : peu importe", s: 4 }, { t: `${nCoches} exotique${nCoches > 1 ? 's' : ''} coché${nCoches > 1 ? 's' : ''}`, s: 5 },
          ].map((x) => (
            <button key={x.s} type="button" className="chip" onClick={() => onEdit(x.s)} title="Modifier cette réponse">{x.t} <Icon name="edit" size={12} /></button>
          ))}
          <button type="button" className="chip" onClick={() => onEdit(0)}>Modifier les réponses</button>
        </p>
      </div>

      <Sommaire parties={[['exotiques', 'Exotiques'], ['doctrine', 'Doctrine'], ['artefact', 'Artefact'], ['armes', 'Armes légendaires'], ['champions', 'Champions'], ['armures', 'Armures'], ['stats', 'Stats'], ['mods', 'Mods'], ['activite', 'Selon l\'activité']]} />

      {/* Exotiques */}
      <section id="exotiques" tabIndex={-1} aria-labelledby="res-exo" className="partie flex flex-col gap-3 outline-none">
        <h2 id="res-exo" className="text-3xl font-bold">Tes exotiques</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <ExoCard title="Armure exotique" pick={r.armure} kind="armure" alerte={r.armureHorsDoctrine ? `Elle ne marche pas en doctrine ${ans.doctrine} : change de doctrine, ou coche une autre armure.` : undefined} />
            <AutreCochee label="Jouer une autre armure cochée" list={r.armuresCochees} actuel={r.armure?.item.slug} onChoisir={(armure) => setChoix({ arme: r.armeExo?.possede ? r.armeExo.item.slug : undefined, armure })} />
          </div>
          <div className="flex flex-col gap-2">
            <ExoCard title="Arme exotique" pick={r.armeExo} kind="arme" />
            <AutreCochee label="Jouer une autre arme cochée" list={r.armesCochees} actuel={r.armeExo?.item.slug} onChoisir={(arme) => setChoix({ armure: r.armure?.possede ? r.armure.item.slug : undefined, arme })} />
          </div>
        </div>
        {(autresArmures.length > 0 || autresArmes.length > 0) && (
          <>
            <h3 className="mt-2 text-xl font-bold">D'autres choix possibles</h3>
            <p className="-mt-2 text-sm text-ink-3">Tu n'as coché {!r.armuresCochees.length && !r.armesCochees.length ? 'aucun exotique' : r.armuresCochees.length ? 'aucune arme' : 'aucune armure'} : voici d'autres options qui vont avec tes réponses. Coche celle que tu veux à l'étape 6, et le build se fera autour.</p>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="flex flex-col gap-3">{autresArmures.map((p) => <ExoCard key={p.item.slug} title="Autre armure exotique" pick={p} kind="armure" />)}</div>
              <div className="flex flex-col gap-3">{autresArmes.map((p) => <ExoCard key={p.item.slug} title="Autre arme exotique" pick={p} kind="arme" />)}</div>
            </div>
          </>
        )}
        {(r.armureAObtenir || r.armeExoAObtenir) && (
          <>
            <h3 className="mt-2 text-xl font-bold">À aller chercher ensuite</h3>
            <div className="grid gap-3 md:grid-cols-2">
              {r.armureAObtenir && <ExoCard title="Armure exotique encore meilleure" pick={r.armureAObtenir} kind="armure" />}
              {r.armeExoAObtenir && <ExoCard title="Arme exotique encore meilleure" pick={r.armeExoAObtenir} kind="arme" />}
            </div>
          </>
        )}
      </section>

      {/* Doctrine */}
      <section id="doctrine" tabIndex={-1} aria-labelledby="res-doc" className="partie flex flex-col gap-2 outline-none">
        <h2 id="res-doc" className="text-3xl font-bold">Ta doctrine</h2>
        <p className="text-sm text-ink-3">Ce qu'il faut équiper dans ta doctrine {ans.doctrine} : choisi d'après ton style ({style.label.toLowerCase()}) et ce que réclament tes exotiques.</p>
        <DoctrinePlan
          classe={cls}
          plan={syn.plan}
          armure={r.armure?.item.nom}
          id="res-doc-plan"
        />
      </section>

      {artefact && (
        <section id="artefact" tabIndex={-1} aria-labelledby="res-art" className="partie panel flex flex-col gap-3 p-5 outline-none">
          <h2 id="res-art" className="text-3xl font-bold">Ton artefact</h2>
          <ChoixArtefact advice={syn.advice} choisi={artefact.artifact.slug} premier={syn.advice[0].artifact.slug} repere="Conseillé" onChoisir={setArtefactVoulu} />
          <div className="flex items-center gap-3">
            {artefact.artifact.icon && <img src={artefact.artifact.icon} alt="" className="h-12 w-12 rounded border border-line" />}
            <div>
              <p className="font-display text-xl font-bold">{artefact.artifact.nom}</p>
              <p className="text-sm text-ink-3">{artefact.artifact.origine}</p>
            </div>
          </div>
          <p className="text-ink-2">Attributs à activer : {loadoutFor(artefact).flat().map((s) => s.mod.nom).join(', ')}.</p>
          {syn.plan && <p className="text-sm text-[#5FD3A6]">{artefact === syn.advice[0] ? 'Choisi' : 'Ses attributs sont triés'} pour aller avec ta doctrine {syn.plan.doctrine.nom}, ses aspects et ses fragments.</p>}
          <Link to={`/artefact?a=${artefact.artifact.slug}${r.element ? `&element=${encodeURIComponent(r.element)}` : ''}`} className="self-start font-semibold text-gold underline-offset-2 hover:underline">Voir la grille de l'artefact</Link>
        </section>
      )}

      {/* Armes légendaires */}
      <section id="armes" tabIndex={-1} aria-labelledby="res-leg" className="partie outline-none">
        <h2 id="res-leg" className="mb-1 text-3xl font-bold">Armes légendaires et où les trouver</h2>
        <p className="mb-3 text-sm text-ink-3">Armes de raid, de donjon, de Conquête, du butin du monde ou des vendeurs{r.legendairesType ? ` (${r.legendairesType.toLowerCase()})` : ", d'autres types que ton arme exotique pour compléter"}{r.element ? `, de préférence ${r.element}` : ''}.</p>
        <div className="mb-3"><FarmFilter farm={farm} onFarm={setFarm} /></div>
        <LegendaryList weapons={legendaires} empty={ans.activite === 'pvp' ? "Pour le JcJ, regarde aussi Seigneur Shaxx et Saint-14 à la Tour." : 'Aucune arme de cette provenance ne correspond à ces réponses : choisis « Toutes ».'} />
      </section>
      {ans.activite !== 'pvp' && <Partie id="champions"><ChampionPlan plan={syn.champions} id="res-champions" farm={farm} onFarm={setFarm} /></Partie>}

      {/* Sets */}
      <section id="armures" tabIndex={-1} aria-labelledby="res-sets" className="partie outline-none">
        <h2 id="res-sets" className="mb-3 text-3xl font-bold">Armures légendaires et où les trouver</h2>
        <SetsListe sets={sets} classe={cls} vide="Aucun set n'a de bonus qui serve vraiment ce build : prends d'abord les bonnes statistiques." />
      </section>

      {/* Réglages */}
      {ans.activite !== 'pvp' && (
        <section aria-labelledby="res-reglages" className="flex flex-col gap-4">
          <h2 id="res-reglages" className="text-3xl font-bold">Stats, mods et préparation</h2>
          <Partie id="stats"><StatsPlan plan={syn.stats} id="res-stats" origine={syn.stats.createurs ? undefined : `Ordre choisi pour ton style : ${style.label.toLowerCase()}.`} /></Partie>
          <Partie id="mods"><ModsPlan plan={syn.mods} id="res-mods" /></Partie>
          <Partie id="activite"><ActivityPrep loadout={loadoutOf(syn)} id="res-activite" initial={QUIZ_ACTIVITY[ans.activite]} /></Partie>
        </section>
      )}

      <p className="text-xs text-ink-3">Conseils tirés de tes réponses et des effets mesurés dans le jeu : une base pour démarrer vite, pas un classement des meilleurs builds. Tes exotiques cochés restent enregistrés dans ce navigateur.</p>
    </div>
  );
}

/** Quand le joueur a coché plusieurs exotiques : jouer celui qu'il veut. */
function AutreCochee<T extends ExoticArmor | ExoticWeapon>({ label, list, actuel, onChoisir }: { label: string; list: Pick<T>[]; actuel?: string; onChoisir: (slug: string) => void }) {
  if (list.length < 2) return null;
  return (
    <label className="flex flex-col gap-1">
      <span className="label">{label}</span>
      <select className="input h-11" value={actuel} onChange={(e) => onChoisir(e.target.value)}>
        {list.map((p) => <option key={p.item.slug} value={p.item.slug}>{p.item.nom}</option>)}
      </select>
    </label>
  );
}

function ExoCard<T extends ExoticArmor | ExoticWeapon>({ title, pick, kind, alerte }: { title: string; pick: Pick<T> | null; kind: 'arme' | 'armure'; alerte?: string }) {
  if (!pick) return <div className="panel p-4 text-sm text-ink-3">{title} : aucune ne correspond vraiment à tes réponses, prends celle que tu préfères.</div>;
  const x = pick.item;
  const sub = 'piece' in x ? `${pieceLabel(x.piece)}` : `${x.type}${x.element ? ` · ${x.element}` : ''}`;
  return (
    <Link to={`/envie?${kind}=${x.slug}`} className="group panel flex gap-3 p-3 transition-colors hover:border-ink-3/40">
      <ArmorImage src={x.icon} alt="" ratio="aspect-square" className="w-20 shrink-0 self-start rounded-md" />
      <div className="min-w-0 flex-1">
        <p className="label">{title}</p>
        <p className="font-display text-xl leading-tight font-bold group-hover:text-gold">{x.nom}</p>
        <p className="text-xs text-ink-3">{sub}</p>
        <p className={`mt-1 text-xs font-semibold ${pick.possede ? 'text-[#5FD3A6]' : 'text-gold'}`}>{pick.possede ? 'Tu l’as cochée' : 'À obtenir'}</p>
        {!pick.possede && <p className="text-xs text-ink-2">Où : {x.source ?? 'source non indiquée'}{sortieLabel(x.sortie) ? ` · ${sortieLabel(x.sortie)}` : ''}</p>}
        {alerte ? <p className="mt-1 text-xs font-semibold text-[#FFB86B]">{alerte}</p>
          : pick.reasons.length > 0 ? <p className="mt-1 text-xs text-[#5FD3A6]">Pourquoi : {pick.reasons.join(' ; ')}.</p>
          : pick.possede && <p className="mt-1 text-xs text-ink-2">C'est ton choix : le reste du build s'adapte à elle.</p>}
        <ExoticHighlights kind={kind} item={x} />
        <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-gold">Voir son build <Icon name="arrowRight" size={12} /></span>
      </div>
    </Link>
  );
}
