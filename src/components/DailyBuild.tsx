import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useGuardian } from '../hooks/useStore';
import { classLabel, pieceLabel, type ClassKey } from '../lib/base';
import { CHAMPIONS } from '../lib/champions';
import { DOCTRINE_COLORS } from '../lib/doctrines';
import { recommendFor, WEAPONS } from '../lib/exotics';
import { buildSynergy } from '../lib/synergy';
import { ClassToggle } from './ClassToggle';

/** Armes exotiques qui ont une image : candidates au build du jour. */
const POOL = WEAPONS.filter((w) => w.screenshot);
const jour = () => Math.floor(Date.now() / 86_400_000);

/** Build du jour : une arme exotique différente chaque jour, avec tout ce qui va autour. */
export function DailyBuild() {
  const { defaultClass } = useGuardian();
  const [choisie, setClasse] = useState<ClassKey | null>(null);
  const cls = choisie ?? defaultClass;
  const [decalage, setDecalage] = useState(0);
  const { weapon, armor, plan, advice, champions } = useMemo(() => {
    const weapon = POOL[(jour() + decalage * 37) % POOL.length];
    const armor = recommendFor(weapon).armorsByClass[cls][0];
    const element = weapon.element && weapon.element !== 'Cinétique' ? weapon.element : armor?.element ?? null;
    const text = [...weapon.perks.map((p) => `${p.nom} ${p.description}`), armor ? `${armor.armor.perk.nom} ${armor.armor.perk.description}` : ''].join(' ');
    return { weapon, armor, ...buildSynergy({ classe: cls, element, text, weapon: { element: weapon.element, type: weapon.type }, exotic: weapon }) };
  }, [cls, decalage]);

  return (
    <section aria-labelledby="build-jour">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="build-jour" className="text-3xl font-bold sm:text-4xl">Build du jour</h2>
        <div className="flex flex-wrap items-center gap-2">
          <ClassToggle value={cls} onChange={setClasse} label="Classe du build du jour" />
          <button type="button" className="btn" onClick={() => setDecalage((o) => o + 1)}>Un autre build</button>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-line bg-surface lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="relative min-h-60">
          <img src={weapon.screenshot!} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-surface via-surface/20 to-transparent lg:from-bg/90" />
          <div className="absolute inset-x-0 bottom-0 p-5">
            <h3 className="text-4xl leading-none font-bold">{weapon.nom}</h3>
            <p className="mt-1.5 text-ink-2">{weapon.type}{weapon.element ? `, ${weapon.element.toLowerCase()}` : ''}</p>
          </div>
        </div>
        <div className="flex flex-col gap-5 p-5">
          <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
            <div>
              <dt className="label">Doctrine</dt>
              <dd className="mt-1 flex items-center gap-2">
                {plan?.doctrine.icon && <img src={plan.doctrine.icon} alt="" className="h-7 w-7" />}
                <span className="font-display text-xl font-bold" style={{ color: plan ? DOCTRINE_COLORS[plan.doctrine.element] : undefined }}>{plan?.doctrine.nom ?? 'Au choix'}</span>
              </dd>
              {plan && <dd className="mt-1 text-sm text-ink-2">Super : {plan.super.item.nom}<br />Aspects : {plan.aspects.map((a) => a.item.nom).join(' et ')}</dd>}
            </div>
            <div>
              <dt className="label">Armure exotique</dt>
              <dd className="mt-1 font-display text-xl font-bold">{armor?.armor.nom ?? 'Au choix'}</dd>
              {armor && <dd className="mt-1 text-sm text-ink-2">{pieceLabel(armor.armor.piece)} de {classLabel(cls)}</dd>}
            </div>
            <div>
              <dt className="label">Artefact</dt>
              <dd className="mt-1 font-display text-xl font-bold">{advice[0]?.score ? advice[0].artifact.nom : 'Au choix'}</dd>
            </div>
            <div>
              <dt className="label">Contre les champions</dt>
              <dd className="mt-1 flex flex-col gap-1 text-sm">
                {CHAMPIONS.map((c) => (
                  <span key={c.key} className="flex items-baseline gap-2">
                    <span className="inline-flex shrink-0 items-center gap-1 font-semibold" style={{ color: c.color }}>{c.type.icon && <img src={c.type.icon} alt="" className="h-4 w-4" />}{c.label}</span>
                    <span className="text-ink-2">{champions.cover[c.key].join(' et ') || 'rien'}</span>
                  </span>
                ))}
              </dd>
            </div>
          </dl>
          <Link to={`/envie?arme=${weapon.slug}`} className="btn btn-primary mt-auto self-start">Voir le build complet</Link>
        </div>
      </div>
    </section>
  );
}
