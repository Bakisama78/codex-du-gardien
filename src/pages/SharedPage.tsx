import { useMemo, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { BarresStats } from '../components/BarresStats';
import { Degats } from '../components/Degats';
import { ElementBadge } from '../components/ElementBadge';
import { Revue } from '../components/Revue';
import { usePageTitle } from '../hooks/usePageTitle';
import { classLabel } from '../lib/base';
import { SLOTS } from '../lib/coffre';
import { DOCTRINE_COLORS } from '../lib/doctrines';
import { decoder } from '../lib/lien';
import { analyser, lirePartage, type PartageVu, type Plug } from '../lib/partage';

/** Le build qu'un ami envoie par un lien : visible sans compte, à refaire avec son propre coffre. */
export function SharedPage() {
  const [params] = useSearchParams();
  const code = params.get('b') ?? ''; const nom = params.get('n') ?? '';
  const v = useMemo(() => { const p = decoder(code, nom); return p && lirePartage(p); }, [code, nom]);
  usePageTitle(v ? v.nom : 'Lien incomplet');
  if (!v || !(v.armes.length + v.armures.length)) return (
    <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-bold">Ce lien est incomplet</h1>
      <p className="mt-2 max-w-[60ch] text-ink-2">Il a sans doute été coupé pendant l'envoi. Demande à ton ami de te le renvoyer avec le bouton « Copier le lien ».</p>
      <Link to="/builds" className="btn btn-primary mt-6">Voir les builds de créateurs</Link>
    </div>
  );
  return <Recu v={v} refaire={`/builder?${new URLSearchParams({ partage: code, n: v.nom })}`} />;
}

function Recu({ v, refaire }: { v: PartageVu; refaire: string }) {
  const color = DOCTRINE_COLORS[v.doctrine?.element ?? ''] ?? '#C3CAD6';
  const { calculs, remarques, soin } = useMemo(() => analyser(v), [v]);
  const reglages = v.armures.filter((a) => a.reglages.length);
  return (
    <article className="mx-auto flex max-w-[1400px] flex-col gap-12 px-4 py-8 sm:px-6 sm:py-10">
      <header>
        <p className="font-semibold" style={{ color }}>{classLabel(v.classe)}{v.doctrine ? `, ${v.doctrine.nom}` : ''}</p>
        <h1 className="mt-1 text-4xl leading-none font-bold break-words sm:text-6xl">{v.nom}</h1>
        <p className="mt-3 max-w-[62ch] text-lg text-ink-2">Un ami partage ce build avec toi. Connecte ton compte Bungie, et le site cherche dans ton coffre de quoi le refaire.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to={refaire} className="btn btn-primary h-11 px-5">Le refaire avec mon coffre</Link>
          <a href="#a-la-main" className="btn h-11">Ce qu'il faut régler dans le jeu</a>
        </div>
      </header>

      {/* Comme l'écran de personnage du jeu : armes à gauche, doctrine au centre, armure à droite. */}
      <section aria-label="Équipement" className="grid items-start gap-x-8 gap-y-10 lg:grid-cols-[1fr_minmax(18rem,22rem)_1fr]">
        <ul className="flex flex-col gap-5" aria-label="Armes">
          {v.armes.map((a) => (
            <Piece key={a.slot} icone={a.icone} nom={a.nom} exotique={a.exotique} href={a.slug ? `/envie?arme=${a.slug}` : null} sous={<span className="flex flex-wrap items-center gap-1.5">{a.type} <ElementBadge element={a.element} /></span>}>
              <Plugs l={a.attributs} />
            </Piece>
          ))}
        </ul>
        <div className="max-lg:order-last">
          {v.doctrine && (
            <div className="text-center">
              {v.pouvoirs.super.map((s) => (
                <div key={s.hash}>
                  <span className="mx-auto grid h-32 w-32 place-items-center"><span className="grid h-[5.6rem] w-[5.6rem] rotate-45 place-items-center border-2" style={{ borderColor: color, background: `${color}1f` }}>{s.icon && <img src={s.icon} alt="" className="h-20 w-20 -rotate-45" />}</span></span>
                  <p className="font-display text-2xl leading-tight font-bold" style={{ color }}>{s.nom}</p>
                </div>
              ))}
              <Pouvoirs l={[...v.pouvoirs.classe, ...v.pouvoirs.saut, ...v.pouvoirs.melee, ...v.pouvoirs.grenade]} />
              {v.pouvoirs.aspects.length > 0 && <Pouvoirs titre="Aspects" l={v.pouvoirs.aspects} />}
              {v.pouvoirs.fragments.length > 0 && <Pouvoirs titre="Fragments" l={v.pouvoirs.fragments} />}
              <Link to={`/doctrines?${new URLSearchParams({ classe: v.classe, doctrine: v.doctrine.element })}`} className="mt-4 inline-block text-sm text-ink-2 underline underline-offset-4 hover:text-gold">Ce que fait chaque pouvoir</Link>
            </div>
          )}
          <div className="mt-8"><h2 className="mb-2 text-2xl font-bold">Stats</h2><BarresStats total={v.stats} /></div>
        </div>
        <ul className="flex flex-col gap-5" aria-label="Armure">
          {v.armures.map((a) => (
            <Piece key={a.slot} icone={a.icone} nom={a.nom} exotique={a.exotique} href={a.slug ? `/envie?armure=${a.slug}` : null} sous={[SLOTS[a.slot], ...a.esprits.map((e) => e.nom)].join(', ')}>
              <Plugs l={a.mods} />
            </Piece>
          ))}
          {v.sets.length > 0 && <li className="text-sm text-ink-2">{v.sets.map((s) => <p key={s.nom}><span className="font-semibold text-ink">{s.slug ? <Link to={`/sets/${s.slug}?classe=${v.classe}`} className="underline-offset-4 hover:text-gold hover:underline">{s.nom}</Link> : s.nom}</span>, bonus {s.n === 4 ? '2 et 4 pièces' : '2 pièces'}</p>)}</li>}
        </ul>
      </section>

      <Section id="a-la-main" titre="À régler dans le jeu" note="Le site équipe les armes, l'armure et la doctrine, et pose les mods d'armure. Il te reste ceci.">
        <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
          {reglages.length > 0 && (
            <div>
              <h3 className="mb-2 text-xl font-bold">Les ajustements d'armure</h3>
              <p className="mb-1 max-w-[60ch] text-sm text-ink-3">Seulement sur les armures de palier 5. Ils dépendent de ta pièce : garde le même but, pas forcément le même réglage.</p>
              <ul className="flex flex-col divide-y divide-line/70 text-sm">
                {reglages.map((a) => <li key={a.slot} className="flex gap-3 py-2"><span className="w-28 shrink-0 text-ink-3">{SLOTS[a.slot]}</span><span className="text-ink-2">{compter(a.reglages)}</span></li>)}
              </ul>
            </div>
          )}
          {v.attributs.length > 0 && (
            <div className="md:order-first">
              <h3 className="mb-2 text-xl font-bold">L'artefact{v.artefact ? ` : ${v.artefact.nom}` : ''}</h3>
              <Plugs l={v.attributs} />
              {v.artefact && <Link to={`/artefact?a=${v.artefact.slug}`} className="mt-3 inline-block text-sm text-ink-2 underline underline-offset-4 hover:text-gold">Voir ce que donne chaque attribut</Link>}
            </div>
          )}
        </div>
      </Section>

      {calculs.length > 0 && <Section id="calc" titre="Combien ça tape" note="Quand tous ces bonus sont actifs en même temps, face à un ennemi du jeu. C'est le mieux possible, pas une moyenne."><Degats calculs={calculs} /></Section>}
      <Section id="mieux" titre="Ce qu'on peut améliorer" note={remarques.length ? 'Remarques du Codex, qui a relu chaque pièce avec les autres.' : 'Rien à redire : chaque pièce relue trouve son utilité dans ce build.'}><Revue remarques={remarques} soin={soin} /></Section>
    </article>
  );
}

const compter = (l: Plug[]) => [...new Set(l.map((x) => x.nom))].map((n) => { const k = l.filter((x) => x.nom === n).length; return k > 1 ? `${n} ×${k}` : n; }).join(', ');

function Section({ id, titre, note, children }: { id: string; titre: string; note: string; children: ReactNode }) {
  return (
    <section id={id} tabIndex={-1} aria-labelledby={`p-${id}`} className="scroll-mt-20 outline-none">
      <h2 id={`p-${id}`} className="text-3xl font-bold">{titre}</h2>
      <p className="mb-4 max-w-[75ch] text-sm text-ink-3">{note}</p>
      {children}
    </section>
  );
}

function Piece({ icone, nom, exotique, sous, href, children }: { icone: string | null; nom: string; exotique: boolean; sous: ReactNode; href: string | null; children: ReactNode }) {
  return (
    <li className="flex gap-3.5">
      <span className={`h-16 w-16 shrink-0 overflow-hidden rounded border-2 ${exotique ? 'border-gold' : 'border-line'}`}>{icone && <img src={icone} alt="" width={64} height={64} />}</span>
      <div className="min-w-0 flex-1">
        <p className="font-display text-xl leading-tight font-bold">{href ? <Link to={href} className="hover:text-gold">{nom}</Link> : nom}</p>
        <div className="mb-2 text-sm text-ink-3">{sous}</div>
        {children}
      </div>
    </li>
  );
}

function Plugs({ l }: { l: Plug[] }) {
  return (
    <ul className="flex flex-col gap-1.5 text-sm">
      {[...new Map(l.map((p) => [p.nom, p])).values()].map((p) => (
        <li key={p.hash} className="flex items-center gap-2.5">{p.icone && <img src={p.icone} alt="" width={28} height={28} loading="lazy" className="h-7 w-7 shrink-0 rounded" />}<span className="text-ink-2">{compter(l.filter((x) => x.nom === p.nom))}</span></li>
      ))}
    </ul>
  );
}

function Pouvoirs({ titre, l }: { titre?: string; l: { hash: number; nom: string; icon: string | null }[] }) {
  return (
    <div className="mt-4">
      {titre && <h2 className="mb-1.5 text-lg font-bold">{titre}</h2>}
      <ul className="grid grid-cols-2 gap-x-3 gap-y-2 text-left text-sm">
        {l.map((p) => <li key={p.hash} className="flex items-center gap-2">{p.icon && <img src={p.icon} alt="" className="h-9 w-9 shrink-0" loading="lazy" />}<span className="min-w-0 leading-tight">{p.nom}</span></li>)}
      </ul>
    </div>
  );
}
