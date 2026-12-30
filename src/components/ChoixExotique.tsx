import { useRef, type ReactNode } from 'react';
import { Link } from 'react-router';
import { THEMES } from '../data/liens/themes';
import { DOCTRINE_COLORS } from '../lib/doctrines';
import { classLabel, pieceLabel, type ClassKey } from '../lib/data';
import type { ExoticArmor, ExoticWeapon } from '../lib/exotics';
import { elementsDe, famillePlurielle, type Raison } from '../lib/liens';
import type { Affinite, ArmesPour, ArmuresPour } from '../lib/recos';
import type { Possedes } from '../hooks/usePossedes';
import { NOMS, sansArmure } from './Affinites';
import { ArmorImage } from './ArmorImage';
import { ExoticHighlights } from './BuffList';
import { ChampionBadge } from './ChampionBadge';
import { ElementBadge } from './ElementBadge';

const VERT = '#5FD3A6';
const couleurDe = (theme?: string) => DOCTRINE_COLORS[THEMES[theme ?? '']?.element ?? ''] ?? '#C3CAD6';
const phrase = (t: string) => `${t.charAt(0).toUpperCase()}${t.slice(1)}${/[.!?]$/.test(t) ? '' : '.'}`;
/** Les éléments à afficher : ceux dans lesquels l'arme tire vraiment (« * » : tous, on garde celui du jeu). */
const elements = (w: Affinite['arme']) => { const l = elementsDe(w); return l.includes('*') ? [w.element ?? 'Cinétique'] : l; };
/** La pièce proposée ; l'autre est celle de la fiche. */
type Montre = 'arme' | 'armure';
/** Ce qui rend la pièce utile ici, en une phrase : ce qu'elle fait, sinon ce que l'autre lui apporte. */
const enBref = (x: Affinite, montre: Montre) => {
  const r = x.raisons[0];
  if (!r) return montre === 'arme' ? 'Jouée avec cette armure par des créateurs.' : 'Jouée avec cette arme par des créateurs.';
  return phrase(montre === 'arme' || r.theme === 'duo' ? r.a[0] ?? r.b[0] : r.b[0] ?? r.a[0]);
};
const lieu = (source: string | null) => source ?? 'source non indiquée';

/** L'arme exotique d'une armure : la meilleure de sa doctrine en grand, puis de quoi la remplacer. */
export function ArmesExotiques({ armor, armes, choix, choisie, onChoisir, possedes }: { armor: ExoticArmor; armes: ArmesPour; choix: Affinite | null; /** Le joueur l'a choisie lui-même. */ choisie: boolean; onChoisir: (slug: string) => void; possedes: Possedes }) {
  const haut = useRef<HTMLHeadingElement>(null);
  const { element, doctrine, ailleurs, familles, partout } = armes;
  const famille = element ? famillePlurielle(element) : null;
  const premiere = doctrine[0] ?? ailleurs[0];
  const prendre = (slug: string) => { onChoisir(slug); haut.current?.focus({ preventScroll: true }); haut.current?.scrollIntoView({ block: 'start' }); };
  // Celles que le joueur a passent devant ; l'ordre d'utilité reste le même entre elles.
  const reste = (l: Affinite[]) => l.filter((x) => x !== choix).sort((a, b) => Number(possedes.a(b.arme.slug)) - Number(possedes.a(a.arme.slug)));
  // Rien dans la doctrine : les autres armes deviennent les remplaçantes, il n'y a plus de « hors doctrine ».
  const autres = reste(doctrine.length ? doctrine : ailleurs);
  const dehors = doctrine.length ? reste(ailleurs) : [];
  const aMoi = !!choix && possedes.a(choix.arme.slug);
  const role = choix === premiere ? (doctrine.length && famille ? `Le meilleur choix parmi les armes ${famille}` : 'Le meilleur choix') : choisie ? 'Ton choix pour ce build' : aMoi ? 'La plus utile parmi celles que tu as' : 'Le meilleur choix';
  const ligne = (x: Affinite) => <Ligne key={x.arme.slug} x={x} montre="arme" aMoi={possedes.a(x.arme.slug)} aChercher={possedes.coffre && x === premiere && !possedes.a(x.arme.slug)} onChoisir={() => prendre(x.arme.slug)} />;

  return (
    <section id="armes" tabIndex={-1} className="partie outline-none" aria-labelledby="armes-titre">
      <h2 id="armes-titre" ref={haut} tabIndex={-1} className="scroll-mt-32 text-3xl font-bold outline-none">Quelle arme exotique avec {armor.nom} ?</h2>
      {!choix && <p className="mt-1 text-sm text-ink-2">Aucune arme exotique n'a de lien propre avec {armor.nom} : prends celle que tu préfères.</p>}
      {choix && element && !doctrine.length && <p className="mt-1 text-sm text-ink-2">Aucune arme {famille!.replace(/s$/, '')} n'a de lien propre avec {armor.nom}. Voici les plus utiles quand même.</p>}

      {choix && <Vedette x={choix} montre="arme" aMoi={aMoi} coffre={possedes.coffre} role={role} />}

      {autres.length > 0 && (
        <>
          <h3 className="mt-8 text-2xl font-bold">{aMoi ? 'Pour changer' : "Si tu ne l'as pas"}</h3>
          <p className="mb-3 max-w-[70ch] text-sm text-ink-2">
            {doctrine.length && famille ? `D'autres armes ${famille} qui marchent avec ${armor.nom}, de la plus utile à la moins utile.` : `D'autres armes qui marchent avec ${armor.nom}, de la plus utile à la moins utile.`}{' '}
            {possedes.coffre ? 'Celles de ton coffre passent devant.' : <><Link to="/mes-builds" className="text-gold underline underline-offset-2">Connecte ton compte Bungie</Link> pour voir celles que tu as.</>}
          </p>
          <ul className="grid gap-x-8 md:grid-cols-2">{autres.map(ligne)}</ul>
        </>
      )}
      {dehors.length > 0 && (
        <>
          <h3 className="mt-8 text-2xl font-bold">Hors doctrine, mais ça marche</h3>
          <p className="mb-3 max-w-[70ch] text-sm text-ink-2">Elles ne sont pas {famille}, mais leur effet sert vraiment {armor.nom}.</p>
          <ul className="grid gap-x-8 md:grid-cols-2">{dehors.map(ligne)}</ul>
        </>
      )}
      {(familles.length > 0 || partout) && (
        <ul className="mt-5 flex flex-col gap-1 text-sm text-ink-2">
          {familles.map((f) => <li key={f}>{choix ? 'Les autres armes en profitent aussi' : 'Ce que ton arme y gagne'} : {f}.</li>)}
          {partout && <li>Avec n'importe quelle arme : {partout}.</li>}
        </ul>
      )}
    </section>
  );
}

/** L'armure exotique d'une arme : même présentation, pour la classe choisie. */
export function ArmuresExotiques({ arme, classe, armures, armure, choisie, onChoisir, possedes, children }: { arme: ExoticWeapon; classe: ClassKey; armures: ArmuresPour; armure: ExoticArmor | null; choisie: boolean; onChoisir: (slug: string) => void; possedes: Possedes; /** Le choix de la classe. */ children: ReactNode }) {
  const haut = useRef<HTMLHeadingElement>(null);
  const { cartes, famille, partout } = armures;
  const prendre = (slug: string) => { onChoisir(slug); haut.current?.focus({ preventScroll: true }); haut.current?.scrollIntoView({ block: 'start' }); };
  // Une armure qui va avec tout n'a pas de duo avec cette arme : seul son effet est à dire.
  const general = partout.find((x) => x.armure === armure);
  const choix: Affinite | null = [...cartes, ...famille].find((x) => x.armure === armure)
    ?? (general ? { arme, armure: general.armure, score: 0, raisons: [{ theme: 'partout', a: [], b: [general.phrase], poids: general.force }], builds: [], general: true } : null);
  const aMoi = !!armure && possedes.a(armure.slug);
  const premiere = cartes[0];
  const role = choix && choix === premiere ? `Le meilleur choix pour ${classLabel(classe)}` : choisie ? 'Ton choix pour ce build' : aMoi ? 'La plus utile parmi celles que tu as' : `Le meilleur choix pour ${classLabel(classe)}`;
  const autres = cartes.filter((x) => x.armure !== armure).sort((a, b) => Number(possedes.a(b.armure.slug)) - Number(possedes.a(a.armure.slug)));
  return (
    <section id="armures" tabIndex={-1} className="partie outline-none" aria-labelledby="armures-titre">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="armures-titre" ref={haut} tabIndex={-1} className="scroll-mt-32 text-3xl font-bold outline-none">Quelle armure exotique avec {arme.nom} ?</h2>
        {children}
      </div>
      {!cartes.length && <p className="mt-1 text-sm text-ink-2">{sansArmure(classe)}{choix ? ' Voici ce qui aide quand même.' : ''}</p>}
      {choix && <Vedette x={choix} montre="armure" aMoi={aMoi} coffre={possedes.coffre} role={role} />}
      {autres.length > 0 && (
        <>
          <h3 className="mt-8 text-2xl font-bold">{aMoi ? 'Pour changer' : "Si tu ne l'as pas"}</h3>
          <p className="mb-3 max-w-[70ch] text-sm text-ink-2">
            D'autres armures de {classLabel(classe)} qui marchent avec {arme.nom}, de la plus utile à la moins utile.{' '}
            {possedes.coffre ? 'Celles de ton coffre passent devant.' : <><Link to="/mes-builds" className="text-gold underline underline-offset-2">Connecte ton compte Bungie</Link> pour voir celles que tu as.</>}
          </p>
          <ul className="grid gap-x-8 md:grid-cols-2">{autres.map((x) => <Ligne key={x.armure.slug} x={x} montre="armure" aMoi={possedes.a(x.armure.slug)} aChercher={possedes.coffre && x === premiere && !possedes.a(x.armure.slug)} onChoisir={() => prendre(x.armure.slug)} />)}</ul>
        </>
      )}
      <Generales titre="Elles renforcent aussi toute la famille de cette arme" lignes={famille.map((x) => ({ armure: x.armure, phrase: x.raisons[0].b[0] }))} choisie={armure} onChoisir={prendre} />
      <Generales titre="Elles vont avec n'importe quelle arme" lignes={partout} choisie={armure} onChoisir={prendre} />
    </section>
  );
}

/** Armures sans lien propre à l'arme : une ligne chacune. */
function Generales({ titre, lignes, choisie, onChoisir }: { titre: string; lignes: { armure: ExoticArmor; phrase: string }[]; choisie: ExoticArmor | null; onChoisir: (slug: string) => void }) {
  if (!lignes.length) return null;
  return (
    <details className="mt-5">
      <summary className="cursor-pointer py-1 text-sm font-semibold text-ink-2 hover:text-gold">{titre} ({lignes.length})</summary>
      <ul className="divide-y divide-line">
        {lignes.map(({ armure, phrase: texte }) => (
          <li key={armure.slug} className="flex items-center gap-3 py-2 text-sm">
            {armure.icon && <img src={armure.icon} alt="" className="h-9 w-9 shrink-0 rounded" loading="lazy" />}
            <p className="min-w-0 flex-1 text-ink-2"><Link to={`/envie?armure=${armure.slug}`} className="font-semibold text-ink hover:text-gold">{armure.nom}</Link> : {texte}</p>
            <button type="button" aria-pressed={choisie === armure} onClick={() => onChoisir(armure.slug)} className="shrink-0 font-semibold text-gold underline-offset-2 hover:underline">{choisie === armure ? 'Dans le build' : 'Choisir'}<span className="sr-only"> {armure.nom}</span></button>
          </li>
        ))}
      </ul>
    </details>
  );
}

function Vedette({ x, montre, aMoi, coffre, role }: { x: Affinite; montre: Montre; aMoi: boolean; coffre: boolean; role: string }) {
  const { arme, armure: armor } = x;
  const item = montre === 'arme' ? arme : armor;
  const [principale, ...suite] = x.raisons;
  // Le même effet d'arme peut servir deux fois : on dit alors ce que l'armure en fait, sans répéter.
  const enPlus = (r: Raison) => (r.a[0] && !principale.a.includes(r.a[0]) ? `En plus : ${r.a[0]}.` : `${r.de ?? armor.nom} : ${r.b[0] ?? r.a[0]}.`);
  return (
    <div className="panel mt-4 overflow-hidden border-gold/50">
      <div className="grid md:grid-cols-2">
        <ArmorImage src={item.screenshot ?? item.icon} alt="" ratio="aspect-video md:aspect-auto md:min-h-80" imgClassName={montre === 'arme' ? 'md:object-[82%_50%]!' : 'md:object-[88%_50%]!'} />
        <div className="flex flex-col gap-4 p-5">
          <div>
            <p className="label">{role}</p>
            <p className="font-display text-4xl leading-none font-bold">{item.nom}</p>
            <p className="mt-2 flex flex-wrap items-center gap-1.5 text-sm text-ink-3">{montre === 'armure' ? pieceLabel(armor.piece) : <>{elements(arme).map((e) => <ElementBadge key={e} element={e} />)} <ChampionBadge slug={arme.slug} /> <span>{arme.type}, munitions {arme.munition === 'Principale' ? 'principales' : arme.munition === 'Spéciale' ? 'spéciales' : 'lourdes'}</span></>}</p>
          </div>
          {!!x.esprits?.length && <p className="text-sm text-ink-2">Cherche {x.esprits.map((e) => e.esprit.nom).join(' et ')} sur l'objet de classe. Seulement en Prismatique.</p>}
          {principale ? <Boucle r={principale} x={x} armor={armor} /> : <p className="text-sm text-ink-2">Des créateurs les jouent ensemble : chacune fait son travail de son côté.</p>}
          {suite.length > 0 && <ul className="flex flex-col gap-1.5 text-sm text-ink-2">{suite.map((r) => <li key={r.theme} className="flex gap-2.5"><span aria-hidden="true" className="mt-[0.5em] h-1.5 w-1.5 shrink-0 rotate-45" style={{ background: couleurDe(r.theme) }} /><span>{enPlus(r)}</span></li>)}</ul>}
          {x.reserve && <p className="text-sm text-[#FFB86B]">À savoir : {x.reserve}.</p>}
          <ExoticHighlights kind={montre} item={item} n={3} />
          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            {aMoi ? <span className="font-semibold" style={{ color: VERT }}>{coffre ? 'Dans ton coffre' : "Tu l'as"}</span> : <span className="text-ink-2">{coffre ? "Tu ne l'as pas. " : ''}Où : {lieu(item.source)}</span>}
            <Link to={`/envie?${montre}=${item.slug}`} className="text-ink-2 underline underline-offset-2 hover:text-gold">{montre === 'arme' ? "Fiche de l'arme" : "Fiche de l'armure"}</Link>
          </div>
          {x.builds.length > 0 && <p className="text-sm text-ink-3">Jouées ensemble dans <Link to={`/builds/${x.builds[0].slug}`} className="text-ink-2 underline underline-offset-2 hover:text-gold">{x.builds[0].titre}</Link>{x.builds.length > 1 ? ` et ${x.builds.length - 1} autre${x.builds.length > 2 ? 's' : ''}` : ''}.</p>}
        </div>
      </div>
    </div>
  );
}

/** L'arme, l'effet qui passe de l'une à l'autre, l'armure : le lien se lit d'un trait. */
function Boucle({ r, x, armor }: { r: Raison; x: Affinite; armor: ExoticArmor }) {
  const c = couleurDe(r.theme);
  const nom = NOMS[r.theme] ?? THEMES[r.theme]?.nom;
  // Un effet qui n'existe que pour ces deux-là : une seule phrase le dit.
  if (r.theme === 'duo') return <div className="border-l-2 border-ink-3 pl-3 text-sm"><p className="font-semibold">{nom}</p><p className="text-ink-2">{phrase(r.a[0])}</p></div>;
  const bouts = [
    { cle: 'arme', icone: x.arme.icon, nom: x.arme.nom, dit: r.a },
    { cle: 'armure', icone: armor.icon, nom: r.de ?? armor.nom, dit: r.b },
  ].filter((b) => b.dit.length > 0);
  return (
    <ol className="flex flex-col">
      {bouts.map((b, i) => (
        <li key={b.cle} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-3">
          <img src={b.icone ?? undefined} alt="" width={48} height={48} className="rounded-md border-2" style={{ borderColor: c }} />
          <div className="self-center text-sm">
            <p className="font-semibold">{b.nom}</p>
            {b.dit.map((t) => <p key={t} className="text-ink-2">{phrase(t)}</p>)}
          </div>
          {i < bouts.length - 1 && (
            <>
              <span aria-hidden="true" className="mx-auto min-h-9 w-0.5" style={{ background: c }} />
              <span className="self-center text-sm font-semibold" style={{ color: c }}>{nom}</span>
            </>
          )}
        </li>
      ))}
    </ol>
  );
}

function Ligne({ x, montre, aMoi, aChercher, onChoisir }: { x: Affinite; montre: Montre; aMoi: boolean; aChercher: boolean; onChoisir: () => void }) {
  const { arme } = x;
  const item = x[montre];
  return (
    <li className="border-t border-line">
      <button type="button" onClick={onChoisir} className="group grid w-full grid-cols-[3.5rem_minmax(0,1fr)] gap-3 py-3 text-left">
        <img src={item.icon ?? undefined} alt="" width={56} height={56} loading="lazy" className="rounded-md border border-line" />
        <span className="min-w-0 text-sm">
          <span className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="font-display text-xl leading-tight font-bold group-hover:text-gold">{item.nom}</span>
            {aMoi && <span className="text-xs font-semibold" style={{ color: VERT }}>Tu l'as</span>}
          </span>
          <span className="block text-xs text-ink-3">{montre === 'arme' ? `${arme.type} · ${elements(arme).join(' et ')} · ${arme.munition}` : pieceLabel(x.armure.piece)}</span>
          <span className="mt-1 block text-ink-2">{enBref(x, montre)}</span>
          {aChercher && <span className="mt-0.5 block text-gold">La meilleure, à aller chercher : {lieu(item.source)}</span>}
          <span className="mt-1 block text-xs font-semibold text-gold underline-offset-2 group-hover:underline">Mettre dans le build</span>
        </span>
      </button>
    </li>
  );
}
