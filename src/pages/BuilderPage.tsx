import { useState } from 'react';
import { Link } from 'react-router';
import { altText, byNom, classLabel, FAMILIES, FAMILY_COLORS, getPiece, PIECES, SET_BY_SLUG, SETS, type ClassKey, type PieceKey } from '../lib/data';
import { computeBonuses } from '../lib/bonuses';
import { ARMORS, WEAPON_BY_SLUG } from '../lib/exotics';
import { EMPTY_SLOTS, useBuilds, useDraft } from '../hooks/useStore';
import { PageHeader } from '../components/Layout';
import { ClassToggle } from '../components/ClassToggle';
import { ArmorImage } from '../components/ArmorImage';
import { BonusBlock } from '../components/BonusBlock';
import { Icon } from '../components/Icon';

export function BuilderPage() {
  const [draft, setDraft] = useDraft();
  const { add } = useBuilds();
  const [name, setName] = useState('');
  const [saved, setSaved] = useState<string | null>(null);
  const { classe, slots } = draft;
  // L'armure exotique n'est valable que pour sa classe ; elle occupe son emplacement.
  const exotic = ARMORS.find((a) => a.slug === draft.exotique && a.classe === classe);
  const weapon = draft.arme ? WEAPON_BY_SLUG.get(draft.arme) : undefined;
  const summary = computeBonuses(exotic ? { ...slots, [exotic.piece]: null } : slots);

  const setSlot = (piece: PieceKey, slug: string | null) => {
    setSaved(null);
    setDraft({ ...draft, slots: { ...slots, [piece]: slug } });
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim() || `Build ${classLabel(classe)} – ${summary.active.map((a) => a.set.nom).join(' + ') || 'sans bonus'}`;
    add({ name: n, classe, slots: exotic ? { ...slots, [exotic.piece]: null } : slots, exotique: exotic?.slug ?? null, arme: weapon?.slug ?? null });
    setSaved(n);
    setName('');
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader eyebrow="Constructeur" title="Compose ton armure">
        Choisis un set pour chacun des 5 emplacements. Deux pièces d'un même set activent son premier bonus, quatre pièces activent le second.
      </PageHeader>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section aria-labelledby="emplacements" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="emplacements" className="text-2xl font-bold">Emplacements <span className="text-ink-3">{summary.filled + (exotic ? 1 : 0)}/5</span></h2>
            <div className="flex items-center gap-2">
              <ClassToggle value={classe} onChange={(c: ClassKey) => setDraft({ ...draft, classe: c })} />
              <button type="button" className="btn btn-ghost" onClick={() => setDraft({ classe, slots: EMPTY_SLOTS })} disabled={!summary.filled && !exotic}>Vider</button>
            </div>
          </div>
          {weapon && (
            <p className="text-sm text-ink-3">
              Build proposé autour de <Link to={`/envie?q=${encodeURIComponent(weapon.nom)}`} className="font-semibold text-gold hover:underline">{weapon.nom}</Link>.
            </p>
          )}
          <ul className="flex flex-col gap-2.5">
            {PIECES.map((p) => {
              if (exotic && exotic.piece === p.key) {
                return (
                  <li key={p.key} className="panel flex items-center gap-3 border-gold/50 p-2.5 sm:gap-4 sm:p-3">
                    <ArmorImage src={exotic.icon} alt={`${exotic.nom} – ${p.label} – ${classLabel(classe)}`} ratio="aspect-square" className="w-16 shrink-0 rounded-lg sm:w-20" />
                    <div className="min-w-0 flex-1">
                      <p className="label text-gold">{p.label} · exotique</p>
                      <p className="font-display text-lg leading-tight font-bold">{exotic.nom}</p>
                      <p className="line-clamp-2 text-xs text-ink-3"><span className="font-semibold text-ink-2">{exotic.perk.nom}</span> — {exotic.perk.description}</p>
                    </div>
                    <button type="button" className="btn btn-ghost shrink-0 p-2" onClick={() => setDraft({ ...draft, exotique: null })} aria-label={`Retirer l'exotique ${exotic.nom}`}>
                      <Icon name="close" size={16} />
                    </button>
                  </li>
                );
              }
              const slug = slots[p.key];
              const set = slug ? SET_BY_SLUG.get(slug) : undefined;
              const img = set ? getPiece(set.slug, classe, p.key) : undefined;
              const id = `slot-${p.key}`;
              return (
                <li key={p.key} className="panel flex items-center gap-3 p-2.5 sm:gap-4 sm:p-3" style={set ? { borderColor: `${FAMILY_COLORS[set.family]}44` } : undefined}>
                  <ArmorImage
                    src={img?.icon}
                    alt={set ? altText(set.nom, p.key, classe) : `${p.label} vide`}
                    ratio="aspect-square"
                    className="w-16 shrink-0 rounded-lg sm:w-20"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <label htmlFor={id} className="label">{p.label}</label>
                    <select id={id} value={slug ?? ''} onChange={(e) => setSlot(p.key, e.target.value || null)} className="input py-1.5">
                      <option value="">— Aucun —</option>
                      {FAMILIES.map((f) => (
                        <optgroup key={f.key} label={f.label}>
                          {SETS.filter((s) => s.family === f.key).sort(byNom).map((s) => (
                            <option key={s.slug} value={s.slug}>{s.nom}{s.meta_s_plus ? ' (S+)' : ''}</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    {img && <p className="truncate text-xs text-ink-3">{img.name}</p>}
                  </div>
                  {slug && (
                    <button type="button" className="btn btn-ghost shrink-0 p-2" onClick={() => setSlot(p.key, null)} aria-label={`Vider l'emplacement ${p.label}`}>
                      <Icon name="close" size={16} />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="bonus" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="bonus" className="text-2xl font-bold">Bonus actifs</h2>
            <p aria-live="polite" className="font-display text-lg font-semibold text-gold">{summary.kind ?? 'Aucun bonus'}</p>
          </div>

          {summary.sets.length === 0 ? (
            <div className="panel px-5 py-10 text-center text-ink-3">
              Ajoute des pièces pour voir les bonus. Astuce : depuis une fiche set, « Ajouter au constructeur » remplit les emplacements libres.
              <div className="mt-4"><Link to="/sets" className="btn">Parcourir le catalogue</Link></div>
            </div>
          ) : (
            summary.sets.map((a) => {
              const cover = getPiece(a.set.slug, classe, a.pieces.includes('torse') ? 'torse' : a.pieces[0]);
              return (
                <article key={a.set.slug} className="panel overflow-hidden">
                  <div className="flex items-center gap-3 border-b border-line p-3">
                    <ArmorImage src={cover?.screenshot} alt={altText(a.set.nom, a.pieces.includes('torse') ? 'torse' : a.pieces[0], classe)} ratio="aspect-[4/3]" className="w-24 shrink-0 rounded-md" />
                    <div className="min-w-0">
                      <Link to={`/sets/${a.set.slug}?classe=${classe}`} className="font-display text-xl font-bold hover:text-gold">{a.set.nom}</Link>
                      <div className="mt-1 flex items-center gap-1" aria-label={`${a.count} pièce${a.count > 1 ? 's' : ''} sur 5`}>
                        {[0, 1, 2, 3, 4].map((i) => (
                          <span key={i} className="h-1.5 w-6 rounded-full" style={{ background: i < a.count ? FAMILY_COLORS[a.set.family] : '#262D3A' }} />
                        ))}
                        <span className="ml-2 text-xs text-ink-3">{a.count} pièce{a.count > 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 p-3">
                    <BonusBlock set={a.set} pieces={2} active={a.bonus2} compact />
                    <BonusBlock set={a.set} pieces={4} active={a.bonus4} compact />
                  </div>
                </article>
              );
            })
          )}

          <form onSubmit={save} className="panel flex flex-col gap-3 p-4">
            <label htmlFor="nom-build" className="label">Enregistrer ce build</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input id="nom-build" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom du build (facultatif)" className="input" maxLength={80} />
              <button type="submit" className="btn btn-primary shrink-0" disabled={!summary.filled}>Enregistrer</button>
            </div>
            {saved && (
              <p role="status" className="text-sm text-ink-2">
                « {saved} » enregistré. <Link to="/mes-builds" className="font-semibold text-gold hover:underline">Voir mes builds</Link>
              </p>
            )}
          </form>
        </section>
      </div>
    </div>
  );
}
