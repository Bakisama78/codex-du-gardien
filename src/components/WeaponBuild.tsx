import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { altText, classLabel, coverPiece, pieceLabel, type ClassKey } from '../lib/data';
import { ELEMENT_COLORS, recommendFor, suggestCombo, type ExoticWeapon, type ScoredArmor } from '../lib/exotics';
import { WeaponObtain } from './WeaponObtain';
import { ArtifactPicks } from './ArtifactPicks';
import { ModsPlan } from './ModsPlan';
import { ChampionPlan } from './ChampionPlan';
import type { FarmKey } from '../lib/championPlan';
import { usePageTitle } from '../hooks/usePageTitle';
import { useGuardian } from '../hooks/useStore';
import { ArmorImage } from './ArmorImage';
import { ClassToggle } from './ClassToggle';
import { FamilyBadge, MetaBadge } from './Badges';
import { DoctrinePlan } from './DoctrinePlan';
import { DOCTRINE_COLORS } from '../lib/doctrines';
import { buildSynergy, loadoutOf } from '../lib/synergy';
import { buildsUsing, priorityOf } from '../lib/stats';
import { ActivityPrep } from './ActivityPrep';
import { ExoticBuffs, ExoticHighlights } from './BuffList';
import { CreatorBuilds } from './CreatorBuilds';
import { Partie, Sommaire } from './Sommaire';
import { StatsPlan } from './StatsPlan';

export function ElementBadge({ element }: { element: string | null }) {
  if (!element) return null;
  const c = ELEMENT_COLORS[element] ?? '#C3CAD6';
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold" style={{ color: c, borderColor: `${c}55`, background: `${c}14` }}>
      <span className="h-1.5 w-1.5 rotate-45" style={{ background: c }} aria-hidden="true" />
      {element}
    </span>
  );
}

/** Build proposé autour d'une arme exotique : armures exotiques par classe, sets, combinaison et sous-classe. */
export function WeaponBuild({ weapon }: { weapon: ExoticWeapon }) {
  usePageTitle(weapon.nom);
  const { defaultClass } = useGuardian();
  const [picked, setCls] = useState<ClassKey | null>(null);
  const cls = picked ?? defaultClass;
  const reco = useMemo(() => recommendFor(weapon), [weapon]);
  const exotics = reco.armorsByClass[cls];
  const [pick, setPick] = useState(0);
  const exotic: ScoredArmor | undefined = exotics[Math.min(pick, exotics.length - 1)];
  const combo = suggestCombo(reco.sets);
  const subclass = weapon.element && weapon.element !== 'Cinétique' ? weapon.element : exotic?.element ?? null;
  const docText = [...weapon.perks.map((p) => `${p.nom} ${p.description}`), exotic ? `${exotic.armor.perk.nom} ${exotic.armor.perk.description}` : ''].join(' ');
  const docWhy = subclass ? (weapon.element === subclass ? "même élément que l'arme" : "élément de l'armure exotique") : undefined;
  // Doctrine choisie par le joueur (sinon, la conseillée) : vaut pour cette arme et cette classe.
  const [choice, setChoice] = useState<{ key: string; el: string | null }>({ key: '', el: null });
  const [farm, setFarm] = useState<FarmKey>('tout');
  const choiceKey = `${weapon.slug}:${cls}`;
  const forced = choice.key === choiceKey ? choice.el : null;
  const syn = useMemo(() => buildSynergy({ classe: cls, element: subclass, force: forced, text: docText, why: docWhy, farm, weapon: { element: weapon.element, type: weapon.type }, exotic: weapon, priority: priorityOf('arme', weapon.slug) }), [cls, subclass, forced, docText, docWhy, farm, weapon]);
  const { plan, advice, champions, recommended, mods, stats } = syn;
  const loadout = useMemo(() => loadoutOf(syn), [syn]);
  const artifactName = advice[0]?.score ? advice[0].artifact.nom : undefined;

  return (
    <section aria-labelledby="arme-titre" className="flex flex-col gap-6">
      {/* Arme */}
      <div className="panel overflow-hidden">
        <div className="grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <ArmorImage src={weapon.screenshot} alt={`${weapon.nom} – arme exotique`} ratio="aspect-[16/9]" imgClassName="object-center!" eager />
          <div className="flex flex-col gap-3 p-5">
            <h1 id="arme-titre" className="text-5xl leading-none font-bold">{weapon.nom}</h1>
            {weapon.nomEn && weapon.nomEn !== weapon.nom && <p className="-mt-1 text-sm text-ink-3" lang="en">{weapon.nomEn}</p>}
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-md bg-surface-2 px-2 py-1 text-ink-2">{weapon.type} exotique</span>
              <ElementBadge element={weapon.element} />
              {weapon.munition && <span className="rounded-md bg-surface-2 px-2 py-1 text-ink-2">Munitions {weapon.munition.toLowerCase()}s</span>}
            </div>
            <ul className="flex flex-col gap-2">
              {weapon.perks.map((p) => (
                <li key={p.nom} className="text-sm"><span className="font-semibold text-ink">{p.nom}</span> <span className="text-ink-2">— {p.description}</span></li>
              ))}
            </ul>
            <WeaponObtain weapon={weapon} />
            {reco.profile.themes.length > 0 && (
              <p className="text-sm text-[#5FD3A6]">Ce que l'arme appelle : {reco.profile.themes.map((t) => t.theme.label).join(', ')}.</p>
            )}
          </div>
        </div>
      </div>

      <ExoticBuffs kind="arme" item={weapon} id="arme-bonus" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl font-bold">Build conseillé</h2>
        <ClassToggle value={cls} onChange={(c) => { setCls(c); setPick(0); }} label="Classe du build" />
      </div>

      <Sommaire parties={[['en-bref', 'En bref'], ['doctrine', 'Doctrine'], ['artefact', 'Artefact'], ['champions', 'Champions'], ['stats', 'Stats'], ['mods', 'Mods'], ['activite', 'Selon l\'activité'], ['createurs', 'Créateurs'], ['armures', 'Armures exotiques'], ['sets', 'Sets']]} />

      {/* Combinaison */}
      {combo && (
        <Partie id="en-bref"><div className="panel flex flex-col gap-4 border-gold/40 p-5">
          <h3 className="text-2xl font-bold">La combinaison en bref</h3>
          <ul className="grid gap-3 sm:grid-cols-3">
            <ComboItem label="Doctrine" value={plan ? `${plan.doctrine.element} · ${plan.doctrine.nom}` : 'Au choix'} hint={plan ? `Super : ${plan.super.item.nom} ; aspects : ${plan.aspects.map((a) => a.item.nom).join(' + ')}` : "arme cinétique : choisis selon l'exotique"} color={plan ? DOCTRINE_COLORS[plan.doctrine.element] : undefined} />
            <ComboItem label={`Exotique${exotic ? ` · ${pieceLabel(exotic.armor.piece)}` : ''}`} value={exotic?.armor.nom ?? 'Aucune trouvée'} hint={exotic ? exotic.reasons.map((r) => r.text).join(', ') : 'aucune armure exotique ne cite cette arme'} />
            <ComboItem
              label={combo.mix ? 'Sets · mix 2 + 2' : 'Set · 4 pièces'}
              value={combo.mix && combo.second ? `${combo.main.set.nom} + ${combo.second.set.nom}` : combo.main.set.nom}
              hint={combo.mix ? 'deux bonus 2 pièces' : 'bonus 2 et 4 pièces actifs'}
            />
          </ul>
        </div></Partie>
      )}

      <Partie id="doctrine"><DoctrinePlan classe={cls} element={subclass} text={docText} why={docWhy} plan={plan} artifactName={artifactName} recommended={recommended} chosen={forced} onChoose={(el) => setChoice({ key: choiceKey, el })} id="arme-doctrine" /></Partie>

      {!!advice[0]?.score && <Partie id="artefact"><ArtifactPicks weapon={weapon} advice={advice} doctrineName={plan?.doctrine.nom} /></Partie>}

      <Partie id="champions"><ChampionPlan plan={champions} id="arme-champions" farm={farm} onFarm={setFarm} /></Partie>

      <Partie id="stats"><StatsPlan plan={stats} id="arme-stats" /></Partie>

      <Partie id="mods"><ModsPlan plan={mods} id="arme-mods" /></Partie>

      <Partie id="activite"><ActivityPrep loadout={loadout} id="arme-activite" /></Partie>

      {buildsUsing('arme', weapon.slug).length > 0 && <Partie id="createurs"><CreatorBuilds kind="arme" slug={weapon.slug} nom={weapon.nom} id="arme-createurs" /></Partie>}

      <section id="armures" tabIndex={-1} className="partie outline-none" aria-labelledby="exo-armures">
        <h3 id="exo-armures" className="mb-3 text-2xl font-bold">Armures exotiques qui vont avec · {classLabel(cls)}</h3>
        {exotics.length === 0 ? (
          <p className="panel p-4 text-ink-3">Aucune armure exotique de cette classe ne fait référence à cette arme, à son type, à ses munitions ou à son élément.</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {exotics.map((e, i) => (
              <li key={e.armor.slug}>
                <button
                  type="button"
                  onClick={() => setPick(i)}
                  aria-pressed={exotic?.armor.slug === e.armor.slug}
                  className={`panel flex w-full gap-3 p-3 text-left transition-colors duration-150 ${exotic?.armor.slug === e.armor.slug ? 'border-gold/60 bg-surface-2' : 'hover:border-ink-3/40'}`}
                >
                  <ArmorImage src={e.armor.icon} alt={`${e.armor.nom} – ${pieceLabel(e.armor.piece)} – ${classLabel(e.armor.classe)}`} ratio="aspect-square" className="w-16 shrink-0 rounded-md" />
                  <div className="min-w-0">
                    <p className="font-display text-lg leading-tight font-bold">{e.armor.nom} <span className="text-sm font-semibold text-ink-3">· {pieceLabel(e.armor.piece)}</span></p>
                    <p className="text-sm text-ink-2"><span className="font-semibold text-ink">{e.armor.perk.nom}</span> — {e.armor.perk.description}</p>
                    <p className="mt-1 text-xs text-[#5FD3A6]">Pourquoi : {e.reasons.map((r) => r.text).join(' ; ')}.</p>
                    <ExoticHighlights kind="armure" item={e.armor} n={2} />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Sets */}
      <section id="sets" tabIndex={-1} className="partie outline-none" aria-labelledby="exo-sets">
        <h3 id="exo-sets" className="mb-3 text-2xl font-bold">Sets d'armure en synergie</h3>
        {reco.sets.length === 0 ? (
          <p className="panel p-4 text-ink-3">Aucun set ne cite le type, les munitions, l'élément ou les effets de cette arme.</p>
        ) : (
          <ol className="grid gap-3 md:grid-cols-2">
            {reco.sets.map((s, i) => {
              const { piece, img } = coverPiece(s.set.slug, cls);
              return (
                <li key={s.set.slug}>
                  <Link to={`/sets/${s.set.slug}?classe=${cls}`} className="group panel flex gap-3 p-3 transition-colors duration-150 hover:border-ink-3/40">
                    <ArmorImage src={img?.screenshot} alt={altText(s.set.nom, piece, cls)} ratio="aspect-[4/3]" className="w-28 shrink-0 rounded-md" imgClassName="transition-transform duration-200 group-hover:scale-105" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-bold text-ink-3">#{i + 1}</span>
                        <FamilyBadge family={s.set.family} />
                        {s.set.meta_s_plus && <MetaBadge />}
                      </div>
                      <p className="font-display text-lg leading-tight font-bold group-hover:text-gold">{s.set.nom}</p>
                      <p className="text-xs text-ink-3">{s.set.activite} · {s.set.build}</p>
                      <p className="mt-1 text-xs text-[#5FD3A6]">Pourquoi : {s.reasons.map((r) => r.text).join(' ; ')}.</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <p className="text-xs text-ink-3">
        Associations calculées à partir des textes du jeu (type d'arme, munitions, élément, mots des perks) : c'est une base de départ, pas un classement méta.
      </p>
    </section>
  );
}

function ComboItem({ label, value, hint, color }: { label: string; value: string; hint: string; color?: string }) {
  return (
    <li className="rounded-lg border border-line bg-bg/60 p-3">
      <p className="label">{label}</p>
      <p className="font-display text-xl leading-tight font-bold" style={color ? { color } : undefined}>{value}</p>
      <p className="mt-1 text-xs text-ink-3">{hint}</p>
    </li>
  );
}
