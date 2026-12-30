import { useMemo, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { ActivityPrep } from '../components/ActivityPrep';
import { ArtifactBuffs, ExoticHighlights, ModBuffs, SetBuffs } from '../components/BuffList';
import { Degats } from '../components/Degats';
import { Revue } from '../components/Revue';
import { ChampionBadge } from '../components/ChampionBadge';
import { Icon } from '../components/Icon';
import { BackLink } from '../components/PageHeader';
import { RichText } from '../components/RichText';
import { Partie, Sommaire } from '../components/Sommaire';
import { StatsPlan } from '../components/StatsPlan';
import { ElementBadge } from '../components/ElementBadge';
import { ARTIFACTS, artifactAdviceFor, loadoutFor } from '../lib/artifact';
import { ChoixArtefact } from '../components/ChoixArtefact';
import { buildActivity, levelRange } from '../lib/buildRefs';
import { reviser, survie } from '../lib/revue';
import { buildBySlug, BUILDS, dimUrl, ficheDuBuild, loadoutOfBuild, objectOf, videoUrl, weaponsOf, type CreatorBuild } from '../lib/builds';
import { CHAMPIONS } from '../lib/champions';
import { classLabel, fold } from '../lib/base';
import { usePageTitle } from '../hooks/usePageTitle';
import { DOCTRINE_COLORS, DOCTRINES } from '../lib/doctrines';
import { liensActifs, liensArme, liensArmure } from '../lib/liens';
import { pieceDe } from '../lib/montage';
import { ARMORS, WEAPONS } from '../lib/exotics';
import { activityLabel, UNIQUE_LEGENDARIES } from '../lib/legendaries';
import { lootHref } from '../lib/loot';
import { archetypeFor, STAT_KEYS, STATS, type StatPlan } from '../lib/stats';
import { PowerCard } from './DoctrinesPage';

const fmtDate = (d: string) => new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${d}T12:00:00`));

/** Fiche complète d'un build de créateur. */
export function BuildPage() {
  const { slug } = useParams();
  const b = buildBySlug(slug ?? '');
  usePageTitle(b?.titre ?? 'Build introuvable');
  if (!b) return (
    <div className="mx-auto max-w-[1400px] px-4 py-16 text-center sm:px-6">
      <h1 className="text-4xl font-bold">Build introuvable</h1>
      <p className="mt-2 text-ink-2">Ce build n'existe pas ou a changé d'adresse.</p>
      <Link to="/builds" className="btn btn-primary mt-6">Voir tous les builds</Link>
    </div>
  );
  return <Build key={b.slug} b={b} />;
}

function Build({ b }: { b: CreatorBuild }) {
  const color = DOCTRINE_COLORS[b.element];
  const loadout = useMemo(() => loadoutOfBuild(b), [b]);
  const weapons = weaponsOf(b);
  const armure = objectOf(b.armure);
  const armor = ARMORS.find((a) => a.slug === armure.slug);
  const doctrine = DOCTRINES.find((d) => d.slug === b.doctrine.slug);
  const powers = (l: number[]) => l.map((h) => { const o = objectOf(h); return [...(doctrine ? [...doctrine.supers, ...doctrine.grenades, ...doctrine.melees, ...doctrine.capaciteClasse, ...doctrine.sauts, ...doctrine.aspects, ...doctrine.fragments] : [])].find((i) => i.hash === h || i.nomEn === o.nomEn); }).filter((x) => !!x);
  const plan: StatPlan = useMemo(() => {
    const order = b.stats.map((s) => s.stat);
    return { focus: b.focus, buts: b.stats.map((s) => ({ stat: s.stat, valeur: s.valeur, raison: s.raison })), sacrifiees: STAT_KEYS.filter((k) => !order.includes(k)).sort((x, y) => Number(y === 'sante') - Number(x === 'sante')), archetype: archetypeFor(order), createurs: 1 };
  }, [b]);
  const { remarques, vie } = useMemo(() => { const f = ficheDuBuild(b); return { remarques: reviser(f, DOCTRINES), vie: survie(f) }; }, [b]);
  const others = BUILDS.filter((x) => x.slug !== b.slug && (x.armure === b.armure || x.armes.some((h) => objectOf(h).slug && b.armes.includes(h)))).slice(0, 6);

  return (
    <article className="mx-auto flex max-w-[1400px] flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
      <header className="flex flex-col gap-4">
        <BackLink to="/builds">Tous les builds</BackLink>
        <p className="flex items-center gap-2 font-display text-sm font-semibold tracking-wide" style={{ color }}><span className="h-2 w-2 rotate-45" style={{ background: color }} aria-hidden="true" />{classLabel(b.classe)} · {b.element} · {b.doctrine.nom}</p>
        <h1 className="text-4xl leading-none font-bold sm:text-6xl">{b.titre}</h1>
        <p className="max-w-3xl text-lg text-ink-2"><RichText text={b.resume} /></p>
        <ul className="flex flex-wrap gap-2 text-sm">
          {b.activites.map((a) => <li key={a} className="rounded-md bg-gold/15 px-2.5 py-1 font-semibold text-gold">{buildActivity(a)?.label ?? a}</li>)}
          <li className="rounded-md bg-surface-2 px-2.5 py-1 text-ink-2">{levelRange(b.niveau)}</li>
        </ul>
        <p className="text-sm text-ink-3">Joué par son auteur : {b.preuve}.</p>
        <div className="flex flex-wrap items-center gap-3">
          <a className="btn btn-primary" href={videoUrl(b.video)} target="_blank" rel="noreferrer">Voir la vidéo de {b.createur}</a>
          <Link to={`/builder?build=${b.slug}`} className="btn">Faire ce build avec mon coffre</Link>
          {b.dim && <a className="btn" href={dimUrl(b.dim)} target="_blank" rel="noreferrer">Ouvrir l'équipement dans DIM</a>}
          <span className="text-xs text-ink-3">{b.buildBattle ? 'Build Battle · ' : ''}{fmtDate(b.date)} · <span lang="en">{b.titreVideo}</span></span>
        </div>
      </header>

      <Sommaire parties={[['jeu', 'Comment le jouer'], ['equipement', 'Équipement'], ['calc', 'Combien ça tape'], ['mieux', 'À améliorer'], ['stats', 'Stats'], ['doctrine', 'Doctrine'], ['champions', 'Champions'], ['mods', 'Mods'], ['artefact', 'Artefact'], ['sets', 'Sets'], ['activite', 'Selon l\'activité'], ['autres', 'Autres builds']]} />

      <Section id="jeu" title="Comment le jouer">
        <ol className="grid gap-3 md:grid-cols-2">
          {b.etapes.map((e, i) => (
            <li key={i} className="panel flex gap-3 p-4"><span className="font-display text-3xl leading-none font-bold text-gold tabular-nums">{i + 1}</span><p className="text-sm text-ink-2"><RichText text={e} /></p></li>
          ))}
        </ol>
        <p className="mt-3 rounded-lg border border-[#FF8A80]/40 p-4 text-sm text-ink-2"><span className="font-semibold text-[#FF8A80]">À surveiller : </span><RichText text={b.limite} /></p>
      </Section>

      <Section id="equipement" title="Armes et exotiques">
        <ul className="grid gap-3 lg:grid-cols-2">
          <li className="panel flex flex-col gap-3 border-gold/40 p-4">
            <ItemHead icon={armure.icon} nom={armure.nom} sub={`Armure exotique${armor ? ` · ${armor.perk.nom}` : ''}`} href={`/envie?armure=${armure.slug}`} />
            {armor && <p className="text-sm text-ink-2">{armor.perk.description}</p>}
            {b.esprits && <p className="text-sm text-ink-2"><span className="font-semibold text-gold">{b.esprits.noms.map((n) => n.nom).join(' + ')}</span>{b.esprits.source === 'conseil' ? ' — combinaison conseillée par le Codex, l’auteur ne la précise pas.' : ''} {b.esprits.raison && <RichText text={b.esprits.raison} />}</p>}
            {armor && <ExoticHighlights kind="armure" item={armor} n={6} />}
          </li>
          {weapons.map((w) => {
            const leg = w.exotique ? null : UNIQUE_LEGENDARIES.find((l) => l.nom === w.nom);
            return (
              <li key={w.hash} className={`panel flex flex-col gap-3 p-4 ${w.exotique ? 'border-gold/40' : ''}`}>
                <ItemHead icon={w.icon} nom={w.nom} sub={`${w.exotique ? 'Arme exotique · ' : ''}${w.type}${w.emplacement ? ` · ${w.emplacement}` : ''}`} href={w.slug ? `/envie?arme=${w.slug}` : null}>
                  <span className="mt-1 flex flex-wrap items-center gap-1.5"><ElementBadge element={w.element} />{w.slug && <ChampionBadge slug={w.slug} />}</span>
                </ItemHead>
                {w.slug && <ExoticHighlights kind="arme" item={{ slug: w.slug, nomEn: objectOf(w.hash).nomEn }} n={6} />}
                {!w.exotique && (leg ? (
                  <p className="text-xs text-ink-2">Où : {leg.activites.slice(0, 2).map((a, i) => <span key={a.slug}>{i > 0 && ' ou '}<Link to={lootHref(a)} className="underline underline-offset-2 hover:text-gold">{activityLabel(a)}</Link></span>)}</p>
                ) : <p className="text-xs text-ink-3">Provenance non relevée : une arme du même type et du même élément fait l'affaire.</p>)}
              </li>
            );
          })}
        </ul>
      </Section>

      {b.calc.length > 0 && <Calc b={b} />}

      <Section id="mieux" title="Ce qu'on peut améliorer" note={`${remarques.length ? 'Remarques du Codex, qui a relu chaque pièce avec les autres.' : 'Rien à redire : chaque pièce relue trouve son utilité dans ce build.'} Le build reste affiché tel que ${b.createur} l'a publié.`}>
        <Revue remarques={remarques} soin={vie.soin} />
      </Section>

      <Partie id="stats"><StatsPlan plan={plan} id="build-stats" origine={b.statsAuteur ? `Objectifs donnés par ${b.createur}.` : `Valeurs du build publié par ${b.createur}.`} raisons={Object.fromEntries(b.stats.map((s) => [s.stat, <RichText key={s.stat} text={cap(s.raison)} />]))} armure={<ArmorNotes b={b} plan={plan} />} /></Partie>

      <Section id="doctrine" title={`Doctrine · ${b.doctrine.nom}`} note={b.doctrineReprise ? "L'auteur ne publie pas son équipement : la doctrine est reprise d'un build proche." : undefined}>
        <ul className="grid gap-3 md:grid-cols-2">
          {([['Super', b.doctrine.super], ['Grenade', b.doctrine.grenade], ['Mêlée', b.doctrine.melee], ['Compétence de classe', b.doctrine.classe]] as const).map(([label, l]) => powers(l).map((p) => <li key={p.hash} className="flex flex-col gap-1"><p className="label">{label}</p><PowerCard item={p} color={color} /></li>))}
        </ul>
        <p className="label mt-5 mb-1">Aspects</p>
        <ul className="grid gap-3 md:grid-cols-2">{powers(b.doctrine.aspects).map((p) => <li key={p.hash}><PowerCard item={p} color={color} /></li>)}</ul>
        <p className="label mt-5 mb-1">Fragments</p>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{powers(b.doctrine.fragments).map((p) => <li key={p.hash}><PowerCard item={p} color={color} /></li>)}</ul>
      </Section>

      <Champions b={b} />
      <Mods b={b} />
      <Artifact key={b.slug} b={b} loadout={loadout} />

      {b.sets.length > 0 && (
        <Section id="sets" title="Sets d'armure">
          <ul className="grid gap-3 md:grid-cols-2">
            {b.sets.map((s) => (
              <li key={s.nom} className="panel p-4">
                <p className="font-display text-xl font-bold">{s.slug ? <Link to={`/sets/${s.slug}?classe=${b.classe}`} className="hover:text-gold">{s.nom}</Link> : s.nom} <span className="text-sm text-ink-3">· {s.n} pièces</span></p>
                {s.bonus.map((x) => <div key={x.nomEn} className="mt-2 text-sm"><span className="font-semibold text-gold">{x.nom}</span><SetBuffs nomEn={x.nomEn} /></div>)}
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Partie id="activite"><ActivityPrep loadout={loadout} id="build-activite" /></Partie>

      {others.length > 0 && (
        <Section id="autres" title="Autres builds avec les mêmes exotiques">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((x) => <li key={x.slug}><Link to={`/builds/${x.slug}`} className="group panel flex h-full flex-col gap-1 p-4 transition-colors hover:border-ink-3/40"><span className="text-xs font-semibold" style={{ color: DOCTRINE_COLORS[x.element] }}>{classLabel(x.classe)} · {x.element}</span><span className="font-display text-lg leading-tight font-bold group-hover:text-gold">{x.titre}</span><span className="text-xs text-ink-3">{x.createur} · {levelRange(x.niveau)}</span></Link></li>)}
          </ul>
        </Section>
      )}

      <p className="text-xs text-ink-3">
        Build de {b.createur}, retrouvé grâce à <a className="underline underline-offset-2 hover:text-gold" href="https://d2forever.build" target="_blank" rel="noreferrer">d2forever.build</a>{b.dim ? ' et à son lien DIM' : ''}. Les explications, les calculs et les conseils par activité sont écrits par ce site : ils n'engagent pas l'auteur. Chiffres : <Link to="/bonus#sources" className="underline underline-offset-2 hover:text-gold">sources</Link>.
      </p>
    </article>
  );
}

const cap = (s: string) => s.replace(/^(\{?)(.)/, (_, a: string, c: string) => a + c.toUpperCase());

function Section({ id, title, note, children }: { id: string; title: string; note?: string; children: ReactNode }) {
  return (
    <section id={id} tabIndex={-1} className="partie outline-none" aria-labelledby={`b-${id}`}>
      <h2 id={`b-${id}`} className={`text-3xl font-bold ${note ? '' : 'mb-3'}`}>{title}</h2>
      {note && <p className="mb-3 text-sm text-ink-3">{note}</p>}
      {children}
    </section>
  );
}

function ItemHead({ icon, nom, sub, href, children }: { icon: string | null; nom: string; sub: string; href: string | null; children?: ReactNode }) {
  return (
    <div className="flex gap-3">
      {icon && <img src={icon} alt="" className="h-16 w-16 shrink-0 rounded-md border border-line" loading="lazy" />}
      <div className="min-w-0">
        <p className="font-display text-xl leading-tight font-bold">{href ? <Link to={href} className="hover:text-gold">{nom}</Link> : nom}</p>
        <p className="text-xs text-ink-3">{sub}</p>
        {children}
      </div>
    </div>
  );
}

/** Combien ça tape : les bonus du build, avec les règles de cumul du jeu. */
function Calc({ b }: { b: CreatorBuild }) {
  return (
    <Section id="calc" title="Combien ça tape" note="Ce que valent les coups quand tous ces bonus sont actifs en même temps, face à un ennemi du jeu. C'est le mieux possible, pas une moyenne.">
      <Degats calculs={b.calc} />
    </Section>
  );
}

/** Mods généraux et réglages réellement portés par l'auteur. */
function ArmorNotes({ b, plan }: { b: CreatorBuild; plan: StatPlan }) {
  const { archetype, tertiaire } = plan.archetype;
  return (
    <>
      <p className="text-sm text-ink-2">
        Archétype à chercher : <span className="font-semibold text-ink">{archetype.nom}</span> ({STATS[archetype.principale].nom} + {STATS[archetype.secondaire].nom}), avec {STATS[tertiaire].nom} en troisième stat.
      </p>
      {b.generaux.length > 0 && <p className="mt-2 text-sm text-ink-2">Mods généraux de l'auteur : {b.generaux.map((g) => `${g.n} × ${objectOf(g.h).nom}`).join(', ')}.</p>}
      {b.reglages.length > 0 && <p className="mt-2 text-sm text-ink-2">Réglages de palier 5 : {b.reglages.map((g) => `${g.n} × ${objectOf(g.h).nom}`).join(', ')}.</p>}
      <p className="mt-2 text-xs text-ink-3">Avec des pièces plus modestes, garder le même ordre : d'abord 100 dans la première stat, puis la monter, puis les deux autres.</p>
    </>
  );
}

function Champions({ b }: { b: CreatorBuild }) {
  return (
    <Section id="champions" title="Contre les Champions">
      <ul className="grid gap-3 md:grid-cols-3">
        {CHAMPIONS.map((c) => {
          const l = b.champions[c.key] ?? [];
          return (
            <li key={c.key} className="panel p-4" style={{ borderColor: l.length ? '#5FD3A655' : '#FF8A8055' }}>
              <p className="flex items-center gap-2 font-display text-xl font-bold">{c.type.icon && <img src={c.type.icon} alt="" className="h-7 w-7" loading="lazy" />}{c.label}</p>
              {l.length ? <ul className="mt-2 flex flex-col gap-1 text-sm">{l.map((x) => <li key={x.par + x.comment}><span className="font-semibold">{x.par}</span> <span className="text-ink-3">— {x.comment}</span></li>)}</ul>
                : <p className="mt-2 text-sm text-ink-2">Rien ne l'arrête dans ce build : change une arme si la mission en annonce.</p>}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

const PIECES = [['casque', 'Casque'], ['gants', 'Gants'], ['torse', 'Torse'], ['jambes', 'Jambes'], ['classe', 'Objet de classe']] as const;
function Mods({ b }: { b: CreatorBuild }) {
  if (!PIECES.some(([k]) => b.mods[k]?.length)) return null;
  return (
    <Section id="mods" title="Mods de l'auteur">
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {PIECES.map(([k, label]) => {
          const uniq = [...new Set(b.mods[k] ?? [])];
          return uniq.length > 0 && (
            <li key={k} className="panel p-4">
              <p className="label mb-2">{label}</p>
              <ul className="flex flex-col gap-3">
                {uniq.map((h) => {
                  const o = objectOf(h);
                  const n = b.mods[k].filter((x) => x === h).length;
                  return (
                    <li key={h} className="flex gap-2.5">
                      {o.icon ? <img src={o.icon} alt="" className="h-10 w-10 shrink-0 rounded border border-line" loading="lazy" /> : <span className="h-10 w-10 shrink-0 rounded border border-line" />}
                      <div className="min-w-0"><p className="text-sm leading-tight font-semibold">{o.nom}{n > 1 ? ` ×${n}` : ''}{o.cout ? <span className="text-xs font-normal text-ink-3"> · {o.cout} énergie</span> : null}</p><ModBuffs nom={o.nom} /></div>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/** Artefact de l'auteur, ou celui que le Codex conseille ; attributs choisis pour les armes et la doctrine du build. */
function Artifact({ b, loadout }: { b: CreatorBuild; loadout: ReturnType<typeof loadoutOfBuild> }) {
  const [voulu, setVoulu] = useState<string | null>(null);
  const { advice, premier, artifact, loads, own } = useMemo(() => {
    const doc = loadout.doctrine;
    const armure = ARMORS.find((a) => a.hash === b.armure);
    const pouvoirs = doc ? [...doc.supers, ...doc.grenades, ...doc.melees, ...doc.capaciteClasse, ...doc.aspects, ...doc.fragments].filter((i) => loadout.equipes.includes(i.nomEn)) : [];
    const armes = loadout.armes.map((a) => ({ a, slug: a.exotique ? WEAPONS.find((w) => w.nom === a.nom)?.slug ?? '' : '' })).map(({ a, slug }) => ({ nom: a.nom, liens: liensArme(slug), arme: { slug, type: a.type, element: a.element, munition: a.munition }, part: a.exotique ? 0.7 : 0.4 }));
    const advice = artifactAdviceFor([...(armure ? [{ nom: armure.nom, liens: liensActifs(liensArmure(armure.slug), armes.map((a) => a.arme)) }] : []), ...armes, ...pouvoirs.map((p) => pieceDe(p, 0.6))], loadout.armes.map((a) => a.type));
    const mine = b.artefact ? advice.find((a) => a.artifact.slug === b.artefact) : undefined;
    const depart = mine ?? advice[0];
    const pick = advice.find((a) => a.artifact.slug === voulu) ?? depart;
    // Les attributs de l'auteur ne valent que dans son artefact.
    return { advice, premier: depart?.artifact.slug ?? '', artifact: pick?.artifact ?? ARTIFACTS.find((a) => a.slug === b.artefact), loads: pick ? loadoutFor(pick, pick === depart ? b.attributs : []) : [], own: !!b.artefact };
  }, [b, loadout, voulu]);
  const deCreateur = /^[aeiouy]/i.test(b.createur) ? `d'${b.createur}` : `de ${b.createur}`;
  const autre = !!artifact && !!premier && artifact.slug !== premier;
  const list = loads.flat();
  if (!artifact) return null;
  const given = new Set(b.attributs.map(fold));
  return (
    <Section id="artefact" title={`Artefact · ${artifact.nom}`} note={autre ? `Ton choix, à la place ${own ? `de celui ${deCreateur}` : 'du conseillé'} : voici ses 7 attributs les plus utiles pour ce build.` : own ? `${b.attributs.length ? `Équipé par ${b.createur}. Ses attributs passent d'abord, le Codex complète.` : `Choisi par ${b.createur}. Les attributs sont ceux que le Codex retient pour ce build.`}` : `${b.createur} ne précise pas son artefact : celui-ci est conseillé par le Codex pour ces armes et cette doctrine.`}>
      <div className="panel p-4">
        <div className="mb-4"><ChoixArtefact advice={advice} choisi={artifact.slug} premier={premier} repere={own ? `Celui ${deCreateur}` : 'Conseillé'} onChoisir={setVoulu} /></div>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((s) => (
            <li key={s.mod.nomEn ?? s.mod.nom} className="flex gap-2.5">
              {s.mod.icon && <img src={s.mod.icon} alt="" className="h-10 w-10 shrink-0 rounded" loading="lazy" />}
              <div className="min-w-0"><p className="text-sm leading-tight font-semibold">{s.mod.nom}{!autre && given.has(fold(s.mod.nomEn ?? '')) ? <span className="text-xs font-normal text-gold"> · choisi par l'auteur</span> : ''}</p><p className="text-xs text-ink-2">{s.mod.description}</p><ArtifactBuffs nomEn={s.mod.nomEn} /></div>
            </li>
          ))}
        </ul>
        <Link to={`/artefact?a=${artifact.slug}`} className="btn btn-ghost mt-4 text-sm">Voir tout l'artefact <Icon name="arrowRight" size={14} /></Link>
      </div>
    </Section>
  );
}
