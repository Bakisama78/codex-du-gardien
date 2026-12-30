import { useMemo, useState } from 'react';
import { classLabel, pieceLabel } from '../lib/data';
import type { ExoticArmor } from '../lib/exotics';
import { liensArmure } from '../lib/liens';
import { armesParDoctrine, armesPour } from '../lib/recos';
import { usePossedes } from '../hooks/usePossedes';
import { ArmesExotiques } from './ArmesExotiques';
import { CarteAffinite, DonneEtSert, SetsListe } from './Affinites';
import { legendaryWeapons } from '../lib/legendaries';
import { usePageTitle } from '../hooks/usePageTitle';
import { ArmorImage } from './ArmorImage';
import { ArtifactPicks } from './ArtifactPicks';
import { LegendaryList, ObtainInfo } from './BuildBits';
import { ModsPlan } from './ModsPlan';
import { ChampionPlan, FarmFilter } from './ChampionPlan';
import { FARM_FILTERS, type FarmKey } from '../lib/championPlan';
import { DoctrinePlan } from './DoctrinePlan';
import { DOCTRINE_COLORS } from '../lib/doctrines';
import { buildSynergy, loadoutOf } from '../lib/synergy';
import { buildsUsing } from '../lib/stats';
import { ActivityPrep } from './ActivityPrep';
import { ExoticBuffs } from './BuffList';
import { CreatorBuilds } from './CreatorBuilds';
import { Partie, Sommaire } from './Sommaire';
import { StatsPlan } from './StatsPlan';

/** Build proposé autour d'une armure exotique : arme exotique, armes légendaires, artefact, sets, doctrine.
 *  `essai` : la version de /test-armure, avec les armes exotiques en haut et classées par doctrine. */
export function ArmorBuild({ armor, essai = false }: { armor: ExoticArmor; essai?: boolean }) {
  usePageTitle(armor.nom);
  const reco = useMemo(() => armesPour(armor), [armor]);
  const [pick, setPick] = useState<string | null>(null);
  const cls = armor.classe;
  const possedes = usePossedes();
  const [choice, setChoice] = useState<{ key: string; el: string | null }>({ key: '', el: null });
  const [farm, setFarm] = useState<FarmKey>('tout');
  const choiceKey = armor.slug;
  const forced = choice.key === choiceKey ? choice.el : null;
  const parDoctrine = useMemo(() => armesParDoctrine(armor, forced ?? undefined), [armor, forced]);
  const proposees = essai ? [...parDoctrine.doctrine, ...parDoctrine.ailleurs] : reco.cartes;
  // Coffre connu : on part de la meilleure arme que le joueur a vraiment.
  const parDefaut = (essai && (parDoctrine.doctrine.find((x) => possedes.a(x.arme.slug)) ?? proposees.find((x) => possedes.a(x.arme.slug)))) || proposees[0];
  const choix = proposees.find((x) => x.arme.slug === pick) ?? parDefaut;
  const arme = choix?.arme ?? null;
  const objet = armor.piece === 'objet-de-classe';
  const reclame = [...new Set(liensArmure(armor.slug).flatMap(([s, k]) => (s === 'v' ? k.split('|').flatMap((x) => (x.startsWith('t:') ? [x.slice(2).split('+')[0]] : [])) : [])))];
  const types = reclame.length ? reclame : arme ? [arme.type] : [];
  const typeKey = types.join();
  const syn = useMemo(() => buildSynergy({ classe: cls, armure: armor, arme, esprits: choix?.esprits?.flatMap((e) => e.esprit.liens), force: forced, farm, types }), [cls, armor, arme, choix, forced, farm, typeKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const { plan, advice, champions, recommended, mods, stats, sets } = syn;
  const combo = sets.combo;
  const doctrine = plan?.doctrine.element ?? null;
  const loadout = useMemo(() => loadoutOf(syn), [syn]);
  const legendaries = useMemo(() => legendaryWeapons({ types, element: doctrine, only: FARM_FILTERS.find((f) => f.key === farm)?.cats ?? null, limit: 6 }), [types.join(), doctrine, forced, farm]); // eslint-disable-line react-hooks/exhaustive-deps
  const legNames = champions.slots.flatMap((s) => (s.legendary ? [s.legendary] : []));

  return (
    <section aria-labelledby="armure-titre" className="flex flex-col gap-6">
      <div className="panel overflow-hidden">
        <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <ArmorImage src={armor.screenshot ?? armor.icon} alt={`${armor.nom} – ${pieceLabel(armor.piece)} – ${classLabel(cls)}`} ratio="aspect-[4/3]" eager />
          <div className="flex flex-col gap-3 p-5">
            <h1 id="armure-titre" className="text-5xl leading-none font-bold">{armor.nom}</h1>
            {armor.nomEn && armor.nomEn !== armor.nom && <p className="-mt-1 text-sm text-ink-3" lang="en">{armor.nomEn}</p>}
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-md bg-surface-2 px-2 py-1 text-ink-2">{pieceLabel(armor.piece)} exotique{armor.piece === 'gants' || armor.piece === 'jambes' ? 's' : ''}</span>
              <span className="rounded-md bg-surface-2 px-2 py-1 text-ink-2">{classLabel(cls)}</span>
            </div>
            {objet
              ? <p className="text-sm text-ink-2">Il tombe avec deux esprits au hasard, un par colonne : chacun reprend l'effet d'une armure exotique. Il ne marche qu'en doctrine Prismatique.</p>
              : <p className="text-sm"><span className="font-semibold text-gold">{armor.perk.nom}</span> <span className="text-ink-2">: {armor.perk.description}</span></p>}
            <ObtainInfo source={armor.source} sortie={armor.sortie} />
            <DonneEtSert liens={liensArmure(armor.slug)} />
          </div>
        </div>
      </div>

      {essai && <Sommaire parties={[['armes', 'Arme exotique'], ['en-bref', 'En bref'], ['doctrine', 'Doctrine'], ['artefact', 'Artefact'], ['champions', 'Champions'], ['stats', 'Stats'], ['mods', 'Mods'], ['activite', 'Selon l\'activité'], ['createurs', 'Créateurs'], ['legendaires', 'Armes légendaires'], ['sets', 'Sets']]} />}
      {essai && choix && <ArmesExotiques armor={armor} armes={parDoctrine} choix={choix} choisie={choix.arme.slug === pick} onChoisir={setPick} possedes={possedes} />}

      <ExoticBuffs kind="armure" item={armor} id="armure-bonus" />

      <h2 className="text-3xl font-bold">Build conseillé pour {classLabel(cls)}</h2>

      {!essai && <Sommaire parties={[['en-bref', 'En bref'], ['doctrine', 'Doctrine'], ['artefact', 'Artefact'], ['champions', 'Champions'], ['stats', 'Stats'], ['mods', 'Mods'], ['activite', 'Selon l\'activité'], ['createurs', 'Créateurs'], ['armes', 'Armes exotiques'], ['legendaires', 'Armes légendaires'], ['sets', 'Sets']]} />}

      <Partie id="en-bref"><div className="panel flex flex-col gap-4 border-gold/40 p-5">
        <h3 className="text-2xl font-bold">La combinaison en bref</h3>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Item label="Doctrine" value={plan ? `${plan.doctrine.element} · ${plan.doctrine.nom}` : 'Au choix'} hint={plan ? `Super : ${plan.super.item.nom} ; aspects : ${plan.aspects.map((a) => a.item.nom).join(' et ')}` : ''} color={plan ? DOCTRINE_COLORS[plan.doctrine.element] : undefined} />
          <Item label="Arme exotique" value={arme?.nom ?? 'Au choix'} hint={choix?.raisons[0] ? choix.raisons[0].a[0] ?? choix.raisons[0].b[0] : choix ? 'joués ensemble par des créateurs' : "aucune arme exotique n'a de lien propre avec elle"} />
          <Item label="Armes légendaires" value={legNames.length ? legNames.map((l) => l.nom).join(' + ') : 'Au choix'} hint={champions.missing.length ? 'complète selon les champions de l’activité' : 'avec l’exotique : Barrière, Surchargé et Implacable couverts'} />
          <Item label={combo?.mix ? 'Sets · 2 + 2' : 'Set · 4 pièces'} value={combo ? (combo.deux ? `${combo.un.set.nom} + ${combo.deux.set.nom}` : combo.un.set.nom) : 'Au choix'} hint={combo?.mix ? 'deux bonus 2 pièces' : combo ? 'bonus 2 et 4 pièces actifs' : "aucun set n'a d'effet lié"} />
        </ul>
      </div></Partie>

      <Partie id="doctrine"><DoctrinePlan classe={cls} plan={plan} armure={armor.nom} recommended={recommended} chosen={forced} onChoose={(el) => setChoice({ key: choiceKey, el })} id="armure-doctrine" /></Partie>

      {!!advice[0]?.score && <Partie id="artefact"><ArtifactPicks advice={advice} doctrineName={plan?.doctrine.nom} /></Partie>}

      <Partie id="champions"><ChampionPlan plan={champions} id="armure-champions" farm={farm} onFarm={setFarm} /></Partie>

      <Partie id="stats"><StatsPlan plan={stats} id="armure-stats" /></Partie>

      <Partie id="mods"><ModsPlan plan={mods} id="armure-mods" /></Partie>

      <Partie id="activite"><ActivityPrep loadout={loadout} id="armure-activite" /></Partie>

      {buildsUsing('armure', armor.slug).length > 0 && <Partie id="createurs"><CreatorBuilds kind="armure" slug={armor.slug} nom={armor.nom} id="armure-createurs" /></Partie>}

      {/* Armes exotiques */}
      {!essai && <section id="armes" tabIndex={-1} className="partie outline-none" aria-labelledby="armure-armes">
        <h3 id="armure-armes" className="mb-3 text-2xl font-bold">Armes exotiques qui vont avec</h3>
        {reco.cartes.length > 0 && (
          <ul className="grid gap-3 md:grid-cols-2">
            {reco.cartes.map((a) => <CarteAffinite key={a.arme.slug} aff={a} montre="arme" choisi={a.arme === arme} onChoisir={() => setPick(a.arme.slug)} />)}
          </ul>
        )}
        {reco.cartes.length === 0 && <p className="panel p-4 text-sm text-ink-3">Aucune arme exotique n'a de lien propre avec cette armure : prends celle que tu préfères.</p>}
        {(reco.familles.length > 0 || reco.partout) && (
          <ul className="mt-3 flex flex-col gap-1 text-sm text-ink-2">
            {reco.familles.map((f) => <li key={f}>Les autres armes en profitent aussi : {f}.</li>)}
            {reco.partout && <li>Avec n'importe quelle arme : {reco.partout}.</li>}
          </ul>
        )}
      </section>}

      {/* Armes légendaires */}
      <section id="legendaires" tabIndex={-1} className="partie outline-none" aria-labelledby="armure-legendaires">
        <h3 id="armure-legendaires" className="mb-1 text-2xl font-bold">Armes légendaires conseillées</h3>
        <p className="mb-3 text-sm text-ink-3">Armes de raid, de donjon, de Conquête, du butin du monde ou des vendeurs{types.length ? ` du type ${types.map((t) => t.toLowerCase()).join(' ou ')}` : ''}{doctrine && doctrine !== 'Prismatique' ? `, de préférence ${doctrine}` : ''}.</p>
        <div className="mb-3"><FarmFilter farm={farm} onFarm={setFarm} /></div>
        <LegendaryList weapons={legendaries} empty="Aucune arme de cette provenance ne correspond : choisis « Toutes » ou garde tes armes préférées." />
      </section>

      {/* Sets */}
      <section id="sets" tabIndex={-1} className="partie outline-none" aria-labelledby="armure-sets">
        <h3 id="armure-sets" className="mb-3 text-2xl font-bold">Sets d'armure légendaires en synergie</h3>
        <SetsListe sets={sets.liste} classe={cls} vide="Aucun set n'a de bonus qui serve vraiment ce build : prends les statistiques d'abord." />
      </section>

      <p className="text-xs text-ink-3">Deux pièces sont associées quand l'une donne ce dont l'autre se sert, d'après les effets mesurés dans le jeu, ou quand des créateurs les jouent ensemble. Ce n'est pas un classement des meilleures armes.</p>
    </section>
  );
}

function Item({ label, value, hint, color }: { label: string; value: string; hint: string; color?: string }) {
  return (
    <li className="rounded-lg border border-line bg-bg/60 p-3">
      <p className="label">{label}</p>
      <p className="font-display text-xl leading-tight font-bold" style={color ? { color } : undefined}>{value}</p>
      <p className="mt-1 text-xs text-ink-3">{hint}</p>
    </li>
  );
}
