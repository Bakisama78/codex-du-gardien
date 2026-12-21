import { Link } from 'react-router';
import type { ClassKey } from '../lib/data';
import { DOCTRINE_COLORS, DOCTRINES, planDoctrine, type DoctrinePlan as Plan } from '../lib/doctrines';
import { PowerCard } from '../pages/DoctrinesPage';

/** Doctrine conseillée pour un build : Super, capacités, deux aspects et fragments liés au perk de l'exotique. */
export function DoctrinePlan({ classe, element, text, why, id, source = "ce que dit l'exotique", plan: given, artifactName, recommended, chosen, onChoose }: { classe: ClassKey; element: string | null; text: string; why?: string; id: string; /** D'où viennent les mots du choix (« ce que dit l'exotique »…). */ source?: string; /** Plan déjà calculé avec l'artefact (buildSynergy). */ plan?: Plan | null; artifactName?: string; /** Doctrine conseillée, et choix d'une autre doctrine par le joueur. */ recommended?: string | null; chosen?: string | null; onChoose?: (element: string | null) => void }) {
  const plan = given !== undefined ? given : planDoctrine(classe, element, text, why);
  if (!plan) return null;
  const { doctrine } = plan;
  const color = DOCTRINE_COLORS[doctrine.element];
  const note = (hits: string[]) => (hits.length ? `Lié à : ${hits.join(', ')}` : undefined);
  const abilities = [
    { label: 'Super', pick: plan.super },
    { label: 'Grenade', pick: plan.grenade },
    { label: 'Corps à corps', pick: plan.melee },
    { label: 'Capacité de classe', pick: plan.classe },
  ].filter((a) => a.pick);
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 id={id} className="flex items-center gap-2 text-2xl font-bold">
            {doctrine.icon && <img src={doctrine.icon} alt="" className="h-8 w-8" />}
            {chosen ? 'Doctrine choisie' : 'Doctrine conseillée'} · <span style={{ color }}>{doctrine.nom}</span>
          </h3>
          <p className="text-sm text-ink-3">
            {doctrine.element} : {plan.why}.{plan.words.length ? ` Choix guidés par ${source} : ${plan.words.join(', ')}.` : ` Rien de précis dans ${source} : choix de base de la doctrine.`}{artifactName ? ` Aspects et fragments départagés pour aller avec l'artefact ${artifactName}.` : ''}
          </p>
        </div>
        <Link to={`/doctrines?classe=${classe}&doctrine=${encodeURIComponent(doctrine.element)}`} className="btn btn-ghost h-9 text-sm">Voir toute la doctrine</Link>
      </div>
      {onChoose && (
        <div role="group" aria-label="Changer de doctrine" className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-ink-3">Ta doctrine préférée :</span>
          {DOCTRINES.filter((d) => d.classe === classe).map((d) => {
            const active = d.element === doctrine.element;
            const c = DOCTRINE_COLORS[d.element];
            return (
              <button key={d.slug} type="button" aria-pressed={active}
                onClick={() => onChoose(d.element === recommended ? null : d.element)}
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors"
                style={active ? { borderColor: c, background: `${c}26`, color: c } : { borderColor: 'var(--color-line, #2a3140)', color: '#C3CAD6' }}>
                {d.icon && <img src={d.icon} alt="" className="h-4 w-4" />}
                {d.element}{d.element === recommended ? ' · conseillée' : ''}
              </button>
            );
          })}
        </div>
      )}
      <ul className="grid gap-3 md:grid-cols-2">
        {abilities.map((a) => (
          <li key={a.label} className="flex flex-col gap-1">
            <p className="label">{a.label}</p>
            <PowerCard item={a.pick!.item} color={color} note={note(a.pick!.hits)} />
          </li>
        ))}
      </ul>
      <div>
        <p className="label mb-1">Aspects (2)</p>
        <ul className="grid gap-3 md:grid-cols-2">
          {plan.aspects.map((a) => <li key={a.item.hash}><PowerCard item={a.item} color={color} note={note(a.hits)} /></li>)}
        </ul>
      </div>
      <div>
        <p className="label mb-1">Fragments ({plan.fragments.length} sur {plan.slots} emplacements)</p>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {plan.fragments.map((f) => <li key={f.item.hash}><PowerCard item={f.item} color={color} note={note(f.hits)} /></li>)}
        </ul>
      </div>
    </section>
  );
}
