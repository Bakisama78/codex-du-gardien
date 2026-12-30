import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { classLabel, pieceLabel, type ClassKey } from '../lib/data';
import { ARMOR_BY_SLUG, type ExoticArmor, type ExoticWeapon } from '../lib/exotics';
import { liensArme } from '../lib/liens';
import { armuresPour, premiereArmure } from '../lib/recos';
import { CarteAffinite, DonneEtSert, sansArmure, SetsListe } from './Affinites';
import { ElementBadge } from './ElementBadge';
import { WeaponObtain } from './WeaponObtain';
import { ArtifactPicks } from './ArtifactPicks';
import { ModsPlan } from './ModsPlan';
import { ChampionPlan } from './ChampionPlan';
import type { FarmKey } from '../lib/championPlan';
import { usePageTitle } from '../hooks/usePageTitle';
import { useGuardian } from '../hooks/useStore';
import { ArmorImage } from './ArmorImage';
import { ClassToggle } from './ClassToggle';
import { DoctrinePlan } from './DoctrinePlan';
import { DOCTRINE_COLORS } from '../lib/doctrines';
import { buildSynergy, loadoutOf } from '../lib/synergy';
import { buildsUsing } from '../lib/stats';
import { ActivityPrep } from './ActivityPrep';
import { ExoticBuffs } from './BuffList';
import { CreatorBuilds } from './CreatorBuilds';
import { Partie, Sommaire } from './Sommaire';
import { StatsPlan } from './StatsPlan';
import { PasAPas } from './PasAPas';
import { pasAPasPour } from '../data/guidesPasAPas';

/** Build proposé autour d'une arme exotique : armures exotiques par classe, sets, combinaison et sous-classe. */
export function WeaponBuild({ weapon }: { weapon: ExoticWeapon }) {
  usePageTitle(weapon.nom);
  const { defaultClass } = useGuardian();
  const [picked, setCls] = useState<ClassKey | null>(null);
  const cls = picked ?? defaultClass;
  const armures = useMemo(() => armuresPour(weapon, cls), [weapon, cls]);
  const [pick, setPick] = useState<string | null>(null);
  const choisie = pick ? ARMOR_BY_SLUG.get(pick) : undefined;
  const armure = choisie?.classe === cls ? choisie : premiereArmure(armures);
  const lien = armures.cartes.find((x) => x.armure === armure) ?? armures.famille.find((x) => x.armure === armure);
  // Doctrine choisie par le joueur (sinon, la conseillée) : vaut pour cette arme et cette classe.
  const [choice, setChoice] = useState<{ key: string; el: string | null }>({ key: '', el: null });
  const [artefactVoulu, setArtefactVoulu] = useState<string | null>(null);
  const [farm, setFarm] = useState<FarmKey>('tout');
  const choiceKey = `${weapon.slug}:${cls}`;
  const forced = choice.key === choiceKey ? choice.el : null;
  const syn = useMemo(() => buildSynergy({ classe: cls, armure, arme: weapon, esprits: lien?.esprits?.flatMap((e) => e.esprit.liens), force: forced, artefact: artefactVoulu, farm }), [cls, armure, weapon, lien, forced, artefactVoulu, farm]);
  const { plan, advice, artefact, champions, recommended, mods, stats, sets } = syn;
  const combo = sets.combo;
  const loadout = useMemo(() => loadoutOf(syn), [syn]);
  const pasAPas = pasAPasPour(weapon.slug);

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
            <DonneEtSert liens={liensArme(weapon.slug)} />
          </div>
        </div>
      </div>

      {pasAPas && <PasAPas key={weapon.slug} guide={pasAPas} slug={weapon.slug} nom={weapon.nom} />}

      <ExoticBuffs kind="arme" item={weapon} id="arme-bonus" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl font-bold">Build conseillé</h2>
        <ClassToggle value={cls} onChange={(c) => { setCls(c); setPick(null); }} label="Classe du build" />
      </div>

      <Sommaire parties={[['en-bref', 'En bref'], ['doctrine', 'Doctrine'], ['artefact', 'Artefact'], ['champions', 'Champions'], ['stats', 'Stats'], ['mods', 'Mods'], ['activite', 'Selon l\'activité'], ['createurs', 'Créateurs'], ['armures', 'Armures exotiques'], ['sets', 'Sets']]} />

      {/* Combinaison */}
      {combo && (
        <Partie id="en-bref"><div className="panel flex flex-col gap-4 border-gold/40 p-5">
          <h3 className="text-2xl font-bold">La combinaison en bref</h3>
          <ul className="grid gap-3 sm:grid-cols-3">
            <ComboItem label="Doctrine" value={plan ? `${plan.doctrine.element} · ${plan.doctrine.nom}` : 'Au choix'} hint={plan ? `Super : ${plan.super.item.nom} ; aspects : ${plan.aspects.map((a) => a.item.nom).join(' et ')}` : ''} color={plan ? DOCTRINE_COLORS[plan.doctrine.element] : undefined} />
            <ComboItem label={`Exotique${armure ? ` · ${pieceLabel(armure.piece)}` : ''}`} value={armure?.nom ?? 'Au choix'} hint={lien?.raisons[0] ? lien.raisons[0].b[0] ?? lien.raisons[0].a[0] : lien ? 'joués ensemble par des créateurs' : armures.partout.find((x) => x.armure === armure)?.phrase ?? sansArmure(cls)} />
            <ComboItem
              label={combo.mix ? 'Sets · mix 2 + 2' : 'Set · 4 pièces'}
              value={combo.deux ? `${combo.un.set.nom} + ${combo.deux.set.nom}` : combo.un.set.nom}
              hint={combo.mix ? 'deux bonus 2 pièces' : 'bonus 2 et 4 pièces actifs'}
            />
          </ul>
        </div></Partie>
      )}

      <Partie id="doctrine"><DoctrinePlan classe={cls} plan={plan} armure={armure?.nom} recommended={recommended} chosen={forced} onChoose={(el) => setChoice({ key: choiceKey, el })} id="arme-doctrine" /></Partie>

      {artefact && <Partie id="artefact"><ArtifactPicks advice={advice} artefact={artefact} onChoisir={setArtefactVoulu} doctrineName={plan?.doctrine.nom} /></Partie>}

      <Partie id="champions"><ChampionPlan plan={champions} id="arme-champions" farm={farm} onFarm={setFarm} /></Partie>

      <Partie id="stats"><StatsPlan plan={stats} id="arme-stats" /></Partie>

      <Partie id="mods"><ModsPlan plan={mods} id="arme-mods" /></Partie>

      <Partie id="activite"><ActivityPrep loadout={loadout} id="arme-activite" /></Partie>

      {buildsUsing('arme', weapon.slug).length > 0 && <Partie id="createurs"><CreatorBuilds kind="arme" slug={weapon.slug} nom={weapon.nom} id="arme-createurs" /></Partie>}

      <section id="armures" tabIndex={-1} className="partie outline-none" aria-labelledby="exo-armures">
        <h3 id="exo-armures" className="mb-3 text-2xl font-bold">Armures exotiques de {classLabel(cls)} qui vont avec</h3>
        {armures.cartes.length > 0 && (
          <ul className="grid gap-3 md:grid-cols-2">
            {armures.cartes.map((a) => <CarteAffinite key={a.armure.slug} aff={a} montre="armure" choisi={a.armure === armure} onChoisir={() => setPick(a.armure.slug)} />)}
          </ul>
        )}
        {armures.cartes.length === 0 && <p className="panel p-4 text-sm text-ink-3">{sansArmure(cls)} Celles d'après l'aident comme elles aident les autres armes.</p>}
        {armures.famille.length > 0 && <Autres titre="Elles renforcent aussi toute la famille de cette arme" lignes={armures.famille.map((a) => ({ armure: a.armure, phrase: a.raisons[0].b[0] }))} choisie={armure} onChoisir={setPick} />}
        {armures.partout.length > 0 && <Autres titre="Elles vont avec n'importe quelle arme" lignes={armures.partout} choisie={armure} onChoisir={setPick} />}
      </section>

      {/* Sets */}
      <section id="sets" tabIndex={-1} className="partie outline-none" aria-labelledby="exo-sets">
        <h3 id="exo-sets" className="mb-3 text-2xl font-bold">Sets d'armure en synergie</h3>
        <SetsListe sets={sets.liste} classe={cls} vide="Aucun set n'a de bonus qui serve vraiment ce build : prends les statistiques d'abord." />
      </section>

      <p className="text-xs text-ink-3">
        Deux pièces sont associées quand l'une donne ce dont l'autre se sert, d'après les effets mesurés dans le jeu, ou quand des créateurs les jouent ensemble. Ce n'est pas un classement des meilleures armes.
      </p>
    </section>
  );
}

/** Armures sans lien propre à l'arme : une ligne chacune. */
function Autres({ titre, lignes, choisie, onChoisir }: { titre: string; lignes: { armure: ExoticArmor; phrase: string }[]; choisie: ExoticArmor | null; onChoisir: (slug: string) => void }) {
  return (
    <div className="mt-4">
      <h4 className="mb-1 text-lg font-bold">{titre}</h4>
      <ul className="divide-y divide-line">
        {lignes.map(({ armure, phrase }) => (
          <li key={armure.slug} className="flex items-center gap-3 py-2 text-sm">
            {armure.icon && <img src={armure.icon} alt="" className="h-9 w-9 shrink-0 rounded" loading="lazy" />}
            <p className="min-w-0 flex-1 text-ink-2"><Link to={`/envie?armure=${armure.slug}`} className="font-semibold text-ink hover:text-gold">{armure.nom}</Link> : {phrase}</p>
            <button type="button" aria-pressed={choisie === armure} onClick={() => onChoisir(armure.slug)} className="shrink-0 font-semibold text-gold underline-offset-2 hover:underline">{choisie === armure ? 'Dans le build' : 'Choisir'}<span className="sr-only"> {armure.nom}</span></button>
          </li>
        ))}
      </ul>
    </div>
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
