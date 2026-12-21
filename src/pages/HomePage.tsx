import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { classLabel, coverPiece, pieceLabel, SETS, type ClassKey } from '../lib/data';
import { SetCard } from '../components/SetCard';
import { ClassToggle } from '../components/ClassToggle';
import { Icon } from '../components/Icon';
import { useGuardian } from '../hooks/useStore';
import { ARMORS, recommendFor, WEAPONS } from '../lib/exotics';
import { DOCTRINE_COLORS, DOCTRINES } from '../lib/doctrines';
import { ARTIFACTS } from '../lib/artifact';
import { LOOT } from '../lib/loot';
import { CHAMPIONS } from '../lib/champions';
import { buildSynergy } from '../lib/synergy';
import { ElementBadge } from '../components/WeaponBuild';
import { ChampionBadge } from '../components/ChampionBadge';

const META = SETS.filter((s) => s.meta_s_plus);
const HERO = (() => {
  for (const s of [...META, ...SETS]) {
    for (const c of ['titan', 'arcaniste', 'chasseur'] as ClassKey[]) {
      const { img } = coverPiece(s.slug, c);
      if (img?.screenshot) return { set: s, src: img.screenshot };
    }
  }
  return null;
})();
const EXAMPLES = ['Infection parfaite', 'Gjallarhorn', 'grenades Solaire', 'survie épée'];
/** Armes exotiques qui ont une image et au moins une armure exotique liée : candidates au build du jour. */
const DAILY_POOL = WEAPONS.filter((w) => w.screenshot);
const dayIndex = () => Math.floor(Date.now() / 86_400_000);

const STEPS = [
  { n: 1, to: '/guide', titre: 'Réponds au guide', texte: 'Quelques questions sur ta classe, ton style et tes exotiques : tu obtiens un build complet, expliqué pas à pas.' },
  { n: 2, to: '/exotiques', titre: 'Pars d\'un exotique', texte: 'Choisis une arme ou une armure exotique : doctrine, artefact, armes anti-champion et sets viennent avec.' },
  { n: 3, to: '/builder', titre: 'Assemble et garde', texte: 'Ajuste les pièces dans le constructeur, puis enregistre ton build dans « Mes builds ».' },
];

const SECTIONS = [
  { to: '/exotiques', titre: 'Exotiques', texte: `${WEAPONS.length} armes et ${ARMORS.length} armures, filtres et builds`, color: '#E8C15A' },
  { to: '/doctrines', titre: 'Doctrine', texte: `${DOCTRINES.length} doctrines : super, aspects, fragments`, color: '#C58BFF' },
  { to: '/artefact', titre: 'Artefact', texte: `${ARTIFACTS.length} artefacts et leurs attributs`, color: '#5FD3A6' },
  { to: '/destinations', titre: 'Armures par destination', texte: 'Où farmer chaque set d\'armure', color: '#7FC4FF' },
  { to: '/butin', titre: 'Butin des activités', texte: `${LOOT.length} raids, donjons et Conquêtes, plus le monde et les vendeurs`, color: '#FF9B5E' },
  { to: '/sets', titre: 'Catalogue des sets', texte: `${SETS.length} sets, bonus 2 et 4 pièces`, color: '#E8C15A' },
  { to: '/builder', titre: 'Constructeur', texte: 'Compose ta combinaison de pièces', color: '#C3CAD6' },
  { to: '/mes-builds', titre: 'Mes builds', texte: 'Tes builds enregistrés sur cet appareil', color: '#C3CAD6' },
];

export function HomePage() {
  const { defaultClass } = useGuardian();
  const [picked, setCls] = useState<ClassKey | null>(null);
  const cls = picked ?? defaultClass;
  const [q, setQ] = useState('');
  const [offset, setOffset] = useState(0);
  const navigate = useNavigate();
  const go = (text: string) => navigate(`/envie?q=${encodeURIComponent(text)}`);

  // Build du jour : une arme exotique différente chaque jour (« Un autre » en tire une autre).
  const daily = useMemo(() => {
    const weapon = DAILY_POOL[(dayIndex() + offset * 37) % DAILY_POOL.length];
    const reco = recommendFor(weapon);
    const armor = reco.armorsByClass[cls][0];
    const element = weapon.element && weapon.element !== 'Cinétique' ? weapon.element : armor?.element ?? null;
    const text = [...weapon.perks.map((p) => `${p.nom} ${p.description}`), armor ? `${armor.armor.perk.nom} ${armor.armor.perk.description}` : ''].join(' ');
    const syn = buildSynergy({ classe: cls, element, text, weapon: { element: weapon.element, type: weapon.type }, exotic: weapon });
    return { weapon, armor, ...syn };
  }, [cls, offset]);
  const { weapon, armor, plan, advice, champions } = daily;
  const docColor = plan ? DOCTRINE_COLORS[plan.doctrine.element] : undefined;

  return (
    <>
      <section className="relative isolate flex min-h-[78dvh] items-end overflow-hidden">
        {HERO && <img src={HERO.src} alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-60" />}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#0D1017_0%,#0D1017e6_38%,#0D101766_72%,#0D101740_100%)]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,#0D1017_0%,transparent_45%)]" />

        <div className="mx-auto w-full max-w-[1400px] px-4 pb-12 sm:px-6 sm:pb-16">
          <div className="animate-fade-up max-w-2xl">
            <p className="label mb-4 text-gold">Destiny 2 · Le Codex du Gardien</p>
            <h1 className="text-5xl leading-[0.95] font-bold sm:text-7xl">
              Ton build,<br />de l'exotique à l'artefact.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-ink-2">
              Exotiques, doctrine, artefact, armes anti-champion et sets d'armure : le Codex assemble tout ce qui va ensemble, et t'explique pourquoi.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/guide" className="btn btn-primary h-12 px-5 text-base">Commencer le guide <Icon name="arrowRight" size={18} /></Link>
              <Link to="/exotiques" className="btn h-12 px-5 text-base">Parcourir les exotiques</Link>
            </div>
            <form className="mt-6 flex max-w-xl flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); if (q.trim()) go(q); }} role="search" aria-label="Chercher un build">
              <label htmlFor="envie-rapide" className="sr-only">Une arme exotique ou une envie</label>
              <div className="relative flex-1">
                <Icon name="search" className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
                <input id="envie-rapide" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Une arme exotique ou une envie : « Gjallarhorn », « survie épée »…" className="input h-12 bg-surface/90 pl-10 text-base backdrop-blur" />
              </div>
              <button type="submit" className="btn h-12 px-5">Chercher</button>
            </form>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-3">
              Essaie :
              {EXAMPLES.map((ex) => <button key={ex} type="button" className="chip bg-surface/70 backdrop-blur" onClick={() => go(ex)}>{ex}</button>)}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto flex max-w-[1400px] flex-col gap-14 px-4 py-12 sm:px-6">
        {/* Build du jour */}
        <section aria-labelledby="build-jour" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="label text-gold">Change chaque jour</p>
              <h2 id="build-jour" className="text-3xl font-bold">Build du jour</h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ClassToggle value={cls} onChange={setCls} label="Classe du build du jour" />
              <button type="button" className="btn h-9 text-sm" onClick={() => setOffset((o) => o + 1)}>Un autre build</button>
            </div>
          </div>
          <div className="panel overflow-hidden">
            <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
              <div className="relative min-h-56">
                {weapon.screenshot && <img src={weapon.screenshot} alt={`${weapon.nom} – arme exotique`} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />}
                <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="label text-gold">Arme exotique</p>
                  <p className="font-display text-4xl leading-none font-bold">{weapon.nom}</p>
                  <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-ink-2">{weapon.type} <ElementBadge element={weapon.element} /> <ChampionBadge slug={weapon.slug} /></p>
                </div>
              </div>
              <div className="flex flex-col gap-4 p-5">
                <dl className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <dt className="label">Doctrine · {classLabel(cls)}</dt>
                    <dd className="mt-1 flex items-center gap-2">
                      {plan?.doctrine.icon && <img src={plan.doctrine.icon} alt="" className="h-7 w-7" />}
                      <span className="font-display text-xl font-bold" style={{ color: docColor }}>{plan?.doctrine.nom ?? 'Au choix'}</span>
                    </dd>
                    {plan && <dd className="mt-1 text-sm text-ink-2">Super : {plan.super.item.nom}<br />Aspects : {plan.aspects.map((a) => a.item.nom).join(' + ')}</dd>}
                  </div>
                  <div>
                    <dt className="label">Armure exotique</dt>
                    <dd className="mt-1 font-display text-xl font-bold">{armor?.armor.nom ?? 'Au choix'}</dd>
                    {armor && <dd className="mt-1 text-sm text-ink-2">{pieceLabel(armor.armor.piece)} · {armor.armor.perk.nom}</dd>}
                  </div>
                  <div>
                    <dt className="label">Artefact</dt>
                    <dd className="mt-1 font-display text-xl font-bold">{advice[0]?.score ? advice[0].artifact.nom : 'Au choix'}</dd>
                  </div>
                  <div>
                    <dt className="label">Anti-champions</dt>
                    <dd className="mt-1 flex flex-col gap-1 text-sm">
                      {CHAMPIONS.map((c) => (
                        <span key={c.key} className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: c.color }}>{c.type.icon && <img src={c.type.icon} alt="" className="h-4 w-4" />}{c.label}</span>
                          <span className="text-ink-2">{champions.cover[c.key].join(' + ') || '—'}</span>
                        </span>
                      ))}
                    </dd>
                  </div>
                </dl>
                <Link to={`/envie?arme=${weapon.slug}`} className="btn btn-primary self-start">Voir le build complet <Icon name="arrowRight" size={16} /></Link>
              </div>
            </div>
          </div>
        </section>

        {/* Par où commencer */}
        <section aria-labelledby="commencer">
          <h2 id="commencer" className="mb-5 text-3xl font-bold">Par où commencer ?</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n}>
                <Link to={s.to} className="panel group flex h-full flex-col gap-2 p-5 transition-colors duration-150 hover:border-gold/60">
                  <span className="font-display text-4xl font-bold text-gold">{s.n}</span>
                  <span className="font-display text-xl font-bold">{s.titre}</span>
                  <span className="text-sm text-ink-2">{s.texte}</span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-gold">Y aller <Icon name="arrowRight" size={14} /></span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        {/* Tout le Codex */}
        <section aria-labelledby="codex">
          <h2 id="codex" className="mb-5 text-3xl font-bold">Tout le Codex</h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SECTIONS.map((s) => (
              <li key={s.to}>
                <Link to={s.to} className="panel relative flex h-full flex-col gap-1 overflow-hidden p-4 pl-5 transition-colors duration-150 hover:bg-surface-2">
                  <span className="absolute inset-y-0 left-0 w-1" style={{ background: s.color }} aria-hidden="true" />
                  <span className="font-display text-lg font-bold">{s.titre}</span>
                  <span className="text-sm text-ink-3">{s.texte}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Méta */}
        <section aria-labelledby="meta">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label text-gold">Sélection</p>
              <h2 id="meta" className="text-3xl font-bold">Sets d'armure méta S+</h2>
            </div>
            <Link to="/sets?meta=1" className="inline-flex items-center gap-1.5 text-sm text-ink-2 hover:text-ink">Tous les sets S+ <Icon name="arrowRight" size={16} /></Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {META.map((s) => <SetCard key={s.slug} set={s} cls={cls} />)}
          </div>
        </section>
      </div>
    </>
  );
}
