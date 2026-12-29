import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useBonus } from '../hooks/useBonus';
import type { Bonus, Buff } from '../lib/bonus';

/** Valeur d'un bonus : une case par palier (« +80 / 160 / 240 % »), sinon le texte tel quel. */
export function BuffValue({ v, color }: { v: string | undefined; color: string }) {
  const m = useBonus();
  if (!v || !m) return null;
  const s = m.steps(v);
  if (!s) return <span className="font-display text-base leading-tight font-bold text-ink tabular-nums">{v}</span>;
  return (
    <span className="inline-flex flex-wrap items-center gap-1 font-display text-base font-bold tabular-nums">
      {s.list.map((x, i) => (
        <span key={i} className="rounded border px-1.5 leading-6" style={i === s.list.length - 1 ? { color, borderColor: `${color}80`, background: `${color}1a` } : { borderColor: '#262D3A', color: '#C3CAD6' }}>
          {s.pre}{x}
        </span>
      ))}
      {s.post && <span className="text-ink">{s.post}</span>}
    </span>
  );
}

function BuffRow({ buff }: { buff: Buff }) {
  const m = useBonus();
  if (!m) return null;
  const g = m.groupOfBuff(buff.t);
  const label = m.BUFF_LABELS[buff.t];
  const tag = buff.s ? m.BUFF_TAGS[buff.s] : null;
  // « Dégâts de mêlée » sous l'étiquette « Dégâts de mêlée » : une fois suffit.
  const same = buff.e === label;
  return (
    <li className="flex flex-col gap-1 border-t border-line/70 py-2.5">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold" style={{ color: g.color }}>
        <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rotate-45" style={{ background: g.color }} aria-hidden="true" />{same ? g.label : label}</span>
        {tag && <span className="rounded border border-line px-1.5 font-medium text-ink-3" title={tag.hint}>{tag.label}</span>}
      </p>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="min-w-0 text-sm text-ink">{buff.e}</p>
        {buff.v && <BuffValue v={buff.v} color={g.color} />}
      </div>
      {buff.c && <p className="text-xs text-ink-3">{buff.c}</p>}
    </li>
  );
}

/** Tous les effets d'une fiche ; sur deux colonnes quand la place le permet (`wide`). */
export function BuffList({ bonus, wide = false }: { bonus: Bonus; wide?: boolean }) {
  return <ul className={wide && bonus.effets.length > 1 ? 'grid gap-x-8 lg:grid-cols-2' : 'flex flex-col'}>{bonus.effets.map((x, i) => <BuffRow key={i} buff={x} />)}</ul>;
}

/** Les chiffres d'un pouvoir, d'un mod ou d'un attribut, en petites lignes sous sa description. */
export function BuffMini({ bonus, max = 6 }: { bonus: Bonus | undefined; max?: number }) {
  const m = useBonus();
  if (!m || !bonus) return null;
  const rows = bonus.effets.filter((x) => x.v && x.t !== 'rech').slice(0, max);
  if (!rows.length) return null;
  return (
    <ul className="mt-1.5 flex flex-col gap-0.5 border-t border-line/70 pt-1.5 text-xs">
      {rows.map((x, i) => (
        <li key={i} className="flex flex-wrap gap-x-1.5" title={x.c}>
          <span className="text-ink-3">{x.e} :</span>
          <span className="font-semibold tabular-nums" style={{ color: m.groupOfBuff(x.t).color }}>{x.v}</span>
        </li>
      ))}
    </ul>
  );
}

export function PowerBuffs({ nomEn }: { nomEn: string | null }) {
  const m = useBonus();
  return <BuffMini bonus={m?.powerBonus(nomEn)} />;
}
export function ModBuffs({ nom }: { nom: string }) {
  const m = useBonus();
  return <BuffMini bonus={m?.modBonus(nom)} max={3} />;
}
export function ArtifactBuffs({ nomEn }: { nomEn: string }) {
  const m = useBonus();
  return <BuffMini bonus={m?.bonusEn('artefact', nomEn)} />;
}
export function SetBuffs({ nomEn }: { nomEn: string }) {
  const m = useBonus();
  return <BuffMini bonus={m?.bonusEn('set', nomEn)} />;
}

const NOTE = 'Valeurs contre les ennemis du jeu (JcE), mesurées par la communauté : ce ne sont pas des chiffres officiels de Bungie.';

/** Panneau « Les bonus en chiffres » d'une arme ou d'une armure exotique. */
export function ExoticBuffs({ kind, item, id }: { kind: 'arme' | 'armure'; item: { slug: string; nom: string; nomEn: string | null; classe?: string }; id: string }) {
  const m = useBonus();
  if (!m) return <div className="panel skeleton h-40" aria-hidden="true" />;
  const list = m.exoticBonus(kind, item);
  const classItem = kind === 'armure' && m.isClassItem(item.nomEn);
  if (!list.length && !classItem) return null;
  const fiab = Math.min(...list.map((b) => b.fiab), 2);
  return (
    <section aria-labelledby={id} className="panel flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 id={id} className="text-2xl font-bold">Les bonus en chiffres</h3>
          <p className="text-sm text-ink-3">
            {classItem ? "Deux effets tirés au sort par exemplaire, parmi ceux-ci."
              : list.length > 1 ? "L'effet se choisit sur l'armure : un seul à la fois."
              : `Ce que donne vraiment l'exotique ${item.nom}, palier par palier.`}
          </p>
        </div>
        <Link to="/bonus" className="btn btn-ghost h-9 text-sm">Tous les bonus du jeu</Link>
      </div>
      {classItem ? <SpiritTable list={m.spirits()} /> : list.length > 1 ? (
        <ul className="grid gap-3 lg:grid-cols-3">
          {list.map((b) => <li key={b.nomEn} className="rounded-lg border border-line p-4"><h4 className="mb-2 text-lg font-bold">{b.nom}</h4><BuffList bonus={b} /></li>)}
        </ul>
      ) : <BuffList bonus={list[0]} wide />}
      <p className="text-xs text-ink-3">
        {NOTE} {classItem ? '' : fiab === 2 ? 'Ces valeurs se retrouvent dans deux sources différentes.' : fiab === 1 ? 'Certaines valeurs ne viennent que d’une seule source.' : 'Certaines valeurs sont calculées ou approchées.'} <Link to="/bonus#sources" className="underline underline-offset-2 hover:text-gold">Sources</Link>
      </p>
    </section>
  );
}

function SpiritTable({ list }: { list: Bonus[] }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {list.map((b) => (
        <li key={b.nomEn} className="rounded-lg border border-line p-3">
          <div className="mb-2 flex items-center gap-2">
            {b.icon && <img src={b.icon} alt="" className="h-8 w-8 rounded" loading="lazy" />}
            <h4 className="font-bold">{b.nom}</h4>
          </div>
          <BuffList bonus={b} />
        </li>
      ))}
    </ul>
  );
}

/** Deux ou trois chiffres marquants d'un exotique, pour les cartes des listes. */
export function ExoticHighlights({ kind, item, n = 3 }: { kind: 'arme' | 'armure'; item: { slug: string; nomEn: string | null }; n?: number }) {
  const m = useBonus();
  if (!m) return null;
  const rows: ReactNode[] = m.highlights(m.exoticBonus(kind, item), n).map((x, i) => (
    // Une valeur trop longue passe à la ligne plutôt que d'écraser son libellé.
    <li key={i} className="flex flex-wrap justify-between gap-x-3">
      <span className="min-w-[55%] flex-1 text-ink-3">{x.e}</span>
      <span className="ml-auto text-right font-semibold tabular-nums" style={{ color: m.groupOfBuff(x.t).color }}>{m.shortValue(x.v)}</span>
    </li>
  ));
  if (!rows.length) return null;
  return <ul className="mt-1 flex flex-col gap-1 border-t border-line pt-2 text-xs">{rows}</ul>;
}
