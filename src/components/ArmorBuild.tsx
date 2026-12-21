import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { altText, classLabel, coverPiece, pieceLabel } from '../lib/data';
import { recommendForArmor, suggestCombo, type ExoticArmor } from '../lib/exotics';
import { legendaryWeapons } from '../lib/legendaries';
import { EMPTY_SLOTS, useDraft } from '../hooks/useStore';
import { ArmorImage } from './ArmorImage';
import { ArtifactPicks } from './ArtifactPicks';
import { FamilyBadge, MetaBadge } from './Badges';
import { Icon } from './Icon';
import { ElementBadge } from './WeaponBuild';
import { LegendaryList, ObtainInfo } from './BuildBits';
import { ChampionBadge } from './ChampionBadge';
import { ModsPlan } from './ModsPlan';
import { ChampionPlan, FarmFilter } from './ChampionPlan';
import { FARM_FILTERS, type FarmKey } from '../lib/championPlan';
import { DoctrinePlan } from './DoctrinePlan';
import { DOCTRINE_COLORS } from '../lib/doctrines';
import { buildSynergy } from '../lib/synergy';

/** Build proposé autour d'une armure exotique : arme exotique, armes légendaires, artefact, sets, doctrine. */
export function ArmorBuild({ armor }: { armor: ExoticArmor }) {
  const reco = useMemo(() => recommendForArmor(armor), [armor]);
  const [pick, setPick] = useState(0);
  const weapon = reco.weapons[Math.min(pick, reco.weapons.length - 1)];
  const doctrine = reco.element ?? (weapon?.weapon.element && weapon.weapon.element !== 'Cinétique' ? weapon.weapon.element : null);
  const types = reco.types.length ? reco.types : weapon ? [weapon.weapon.type] : [];
  const combo = suggestCombo(reco.sets, { armor, score: 1, reasons: [], element: reco.element });
  const cls = armor.classe;
  const docText = `${armor.perk.nom} ${armor.perk.description}`;
  const docWhy = reco.element ? "élément cité par l'armure" : doctrine ? "élément de l'arme exotique conseillée" : undefined;
  const [choice, setChoice] = useState<{ key: string; el: string | null }>({ key: '', el: null });
  const [farm, setFarm] = useState<FarmKey>('tout');
  const choiceKey = armor.slug;
  const forced = choice.key === choiceKey ? choice.el : null;
  const { plan, advice, champions, recommended, mods } = buildSynergy({ classe: cls, element: doctrine, force: forced, text: docText, why: docWhy, farm, weapon: { element: weapon?.weapon.element ?? null, type: types[0] ?? '' }, exotic: weapon?.weapon ?? null, types });
  const legendaries = useMemo(() => legendaryWeapons({ types, element: forced ?? doctrine, only: FARM_FILTERS.find((f) => f.key === farm)?.cats ?? null, limit: 6 }), [types.join(), doctrine, forced, farm]); // eslint-disable-line react-hooks/exhaustive-deps
  const legNames = champions.slots.flatMap((s) => (s.legendary ? [s.legendary] : []));
  const artifactName = advice[0]?.score ? advice[0].artifact.nom : undefined;
  const [, setDraft] = useDraft();
  const navigate = useNavigate();

  const openBuilder = () => {
    if (!combo) return;
    setDraft({ classe: cls, slots: { ...EMPTY_SLOTS, ...combo.slots }, exotique: armor.slug, arme: weapon?.weapon.slug ?? null });
    navigate('/builder');
  };

  return (
    <section aria-labelledby="armure-titre" className="flex flex-col gap-6">
      <div className="panel overflow-hidden">
        <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <ArmorImage src={armor.screenshot ?? armor.icon} alt={`${armor.nom} – ${pieceLabel(armor.piece)} – ${classLabel(cls)}`} ratio="aspect-[4/3]" eager />
          <div className="flex flex-col gap-3 p-5">
            <p className="label text-gold">Armure exotique · {pieceLabel(armor.piece)} · {classLabel(cls)}</p>
            <h2 id="armure-titre" className="text-4xl leading-none font-bold">{armor.nom}</h2>
            {armor.nomEn && armor.nomEn !== armor.nom && <p className="-mt-1 text-sm text-ink-3" lang="en">{armor.nomEn}</p>}
            <p className="text-sm"><span className="font-semibold text-gold">{armor.perk.nom}</span> <span className="text-ink-2">— {armor.perk.description}</span></p>
            <ObtainInfo source={armor.source} sortie={armor.sortie} />
            {(reco.element || reco.types.length > 0 || reco.themes.length > 0) && (
              <p className="text-sm text-[#5FD3A6]">
                Ce que l'armure appelle : {[reco.element && `doctrine ${reco.element}`, ...reco.types.map((t) => t.toLowerCase()), ...reco.themes.map((t) => t.label)].filter(Boolean).join(', ')}.
              </p>
            )}
          </div>
        </div>
      </div>

      <h2 className="text-3xl font-bold">Build conseillé · {classLabel(cls)}</h2>

      {/* Résumé rapide */}
      <div className="panel flex flex-col gap-4 border-gold/40 p-5">
        <p className="label text-gold">En bref, pour être opérationnel</p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Item label="Doctrine" value={plan ? `${plan.doctrine.element} · ${plan.doctrine.nom}` : 'Au choix'} hint={plan ? `Super : ${plan.super.item.nom} ; aspects : ${plan.aspects.map((a) => a.item.nom).join(' + ')}` : "l'armure ne cite pas d'élément"} color={plan ? DOCTRINE_COLORS[plan.doctrine.element] : undefined} />
          <Item label="Arme exotique" value={weapon?.weapon.nom ?? 'Au choix'} hint={weapon ? weapon.reasons.map((r) => r.text).join(', ') : "aucune arme exotique n'est citée"} />
          <Item label="Armes légendaires" value={legNames.length ? legNames.map((l) => l.nom).join(' + ') : 'Au choix'} hint={champions.missing.length ? 'complète selon les champions de l’activité' : 'avec l’exotique : Barrière, Surchargé et Implacable couverts'} />
          <Item label={combo?.mix ? 'Sets · 2 + 2' : 'Set · 4 pièces'} value={combo ? (combo.mix && combo.second ? `${combo.main.set.nom} + ${combo.second.set.nom}` : combo.main.set.nom) : 'Au choix'} hint={combo ? combo.main.reasons.map((r) => r.text).join(', ') : "aucun set n'a d'effet lié"} />
        </ul>
        {combo && (
          <button type="button" className="btn btn-primary self-start" onClick={openBuilder}>
            Ouvrir ce build dans le constructeur <Icon name="arrowRight" size={16} />
          </button>
        )}
      </div>

      {/* Artefact */}
      <ArtifactPicks weapon={{ element: plan?.doctrine.element ?? doctrine, type: types[0] ?? '' }} advice={advice} doctrineName={plan?.doctrine.nom} />

      <DoctrinePlan classe={cls} element={doctrine} text={docText} why={docWhy} plan={plan} artifactName={artifactName} recommended={recommended} chosen={forced} onChoose={(el) => setChoice({ key: choiceKey, el })} id="armure-doctrine" />

      <ChampionPlan plan={champions} id="armure-champions" farm={farm} onFarm={setFarm} />

      <ModsPlan plan={mods} id="armure-mods" />

      {/* Armes exotiques */}
      <section aria-labelledby="armure-armes">
        <h3 id="armure-armes" className="mb-3 text-2xl font-bold">Armes exotiques qui vont avec</h3>
        {reco.weapons.length === 0 ? (
          <p className="panel p-4 text-sm text-ink-3">Le texte de l'armure ne cite ni type d'arme, ni élément, ni effet d'arme : choisis l'arme exotique que tu préfères.</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {reco.weapons.map((w, i) => (
              <li key={w.weapon.slug}>
                <div className={`panel flex gap-3 p-3 ${weapon?.weapon.slug === w.weapon.slug ? 'border-gold/60 bg-surface-2' : ''}`}>
                  <ArmorImage src={w.weapon.icon} alt="" ratio="aspect-square" className="w-16 shrink-0 rounded-md" />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-lg leading-tight font-bold">{w.weapon.nom}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-3">{w.weapon.type} <ElementBadge element={w.weapon.element} /> <ChampionBadge slug={w.weapon.slug} /></p>
                    <p className="mt-1 text-xs text-[#5FD3A6]">Pourquoi : {w.reasons.map((r) => r.text).join(' ; ')}.</p>
                    <p className="mt-1 text-xs text-ink-3">Obtenir : {w.weapon.source ?? 'non indiqué'}</p>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs">
                      <button type="button" className="font-semibold text-gold underline-offset-2 hover:underline" aria-pressed={weapon?.weapon.slug === w.weapon.slug} onClick={() => setPick(i)}>
                        {weapon?.weapon.slug === w.weapon.slug ? 'Choisie pour le build' : 'Choisir pour le build'}
                      </button>
                      <Link to={`/envie?arme=${w.weapon.slug}`} className="text-ink-3 underline underline-offset-2 hover:text-gold">Fiche de l'arme</Link>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Armes légendaires */}
      <section aria-labelledby="armure-legendaires">
        <h3 id="armure-legendaires" className="mb-1 text-2xl font-bold">Armes légendaires conseillées</h3>
        <p className="mb-3 text-sm text-ink-3">Armes de raid, de donjon, de Conquête, du butin du monde ou des vendeurs{types.length ? ` du type ${types.map((t) => t.toLowerCase()).join(' ou ')}` : ''}{doctrine && doctrine !== 'Prismatique' ? `, de préférence ${doctrine}` : ''}.</p>
        <div className="mb-3"><FarmFilter farm={farm} onFarm={setFarm} /></div>
        <LegendaryList weapons={legendaries} empty="Aucune arme de cette provenance ne correspond : choisis « Toutes » ou garde tes armes préférées." />
      </section>

      {/* Sets */}
      <section aria-labelledby="armure-sets">
        <h3 id="armure-sets" className="mb-3 text-2xl font-bold">Sets d'armure légendaires en synergie</h3>
        {reco.sets.length === 0 ? (
          <p className="panel p-4 text-sm text-ink-3">Aucun set ne cite l'élément, les armes ou les effets de cette armure.</p>
        ) : (
          <ol className="grid gap-3 md:grid-cols-2">
            {reco.sets.map((s, i) => {
              const { piece, img } = coverPiece(s.set.slug, cls);
              return (
                <li key={s.set.slug}>
                  <Link to={`/sets/${s.set.slug}?classe=${cls}`} className="group panel flex gap-3 p-3 transition-colors duration-150 hover:border-ink-3/40">
                    <ArmorImage src={img?.screenshot} alt={altText(s.set.nom, piece, cls)} ratio="aspect-[4/3]" className="w-28 shrink-0 rounded-md" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-bold text-ink-3">#{i + 1}</span>
                        <FamilyBadge family={s.set.family} />
                        {s.set.meta_s_plus && <MetaBadge />}
                      </div>
                      <p className="font-display text-lg leading-tight font-bold group-hover:text-gold">{s.set.nom}</p>
                      <p className="text-xs text-ink-3">Où : {s.set.activite} · {s.set.build}</p>
                      <p className="mt-1 text-xs text-[#5FD3A6]">Pourquoi : {s.reasons.map((r) => r.text).join(' ; ')}.</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <p className="text-xs text-ink-3">Associations calculées à partir des textes du jeu (élément, types d'armes et effets cités par l'armure) : une base de départ, pas un classement méta.</p>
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
