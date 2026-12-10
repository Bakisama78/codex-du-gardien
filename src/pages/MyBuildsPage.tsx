import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { altText, classLabel, getPiece, isClassKey, PIECES, SET_BY_SLUG, SETS, type PieceKey } from '../lib/data';
import { computeBonuses } from '../lib/bonuses';
import { ARMORS, WEAPON_BY_SLUG } from '../lib/exotics';
import { useBuilds, useDraft, useFavorites, type Build } from '../hooks/useStore';
import { PageHeader } from '../components/Layout';
import { ArmorImage } from '../components/ArmorImage';
import { SetCard } from '../components/SetCard';
import { Icon } from '../components/Icon';

interface ExportFile { app: 'arsenal-d2'; version: 1; favoris: string[]; builds: Build[] }

function isBuild(b: unknown): b is Build {
  if (!b || typeof b !== 'object') return false;
  const x = b as Build;
  return typeof x.name === 'string' && isClassKey(x.classe) && !!x.slots && PIECES.every((p) => x.slots[p.key] === null || typeof x.slots[p.key] === 'string');
}

export function MyBuildsPage() {
  const { builds, setBuilds, rename, remove } = useBuilds();
  const { favs, setFavs } = useFavorites();
  const [, setDraft] = useDraft();
  const navigate = useNavigate();
  const [message, setMessage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const favSets = SETS.filter((s) => favs.includes(s.slug));

  const exportJson = () => {
    const data: ExportFile = { app: 'arsenal-d2', version: 1, favoris: favs, builds };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `d2-builds-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = async (file: File) => {
    try {
      const data = JSON.parse(await file.text()) as Partial<ExportFile>;
      const incoming = (Array.isArray(data.builds) ? data.builds : []).filter(isBuild);
      const incomingFavs = (Array.isArray(data.favoris) ? data.favoris : []).filter((s): s is string => typeof s === 'string' && SET_BY_SLUG.has(s));
      if (!incoming.length && !incomingFavs.length) throw new Error('vide');
      const ids = new Set(builds.map((b) => b.id));
      const added = incoming.map((b) => ({ ...b, id: b.id && !ids.has(b.id) ? b.id : crypto.randomUUID(), createdAt: b.createdAt ?? new Date().toISOString() }));
      setBuilds([...added, ...builds]);
      setFavs([...new Set([...favs, ...incomingFavs])]);
      setMessage(`Import réussi : ${added.length} build${added.length > 1 ? 's' : ''}, ${incomingFavs.length} favori${incomingFavs.length > 1 ? 's' : ''}.`);
    } catch {
      setMessage("Fichier invalide : attendu un export JSON de Destiny 2 : Build pour les nuls.");
    }
  };

  const open = (b: Build) => { setDraft({ classe: b.classe, slots: b.slots, exotique: b.exotique ?? null, arme: b.arme ?? null }); navigate('/builder'); };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader eyebrow="Collection" title="Mes builds et favoris">
        Tout est enregistré dans ce navigateur. Exporte en JSON pour sauvegarder ou transférer.
      </PageHeader>

      <div className="mb-8 flex flex-wrap items-center gap-2">
        <button type="button" className="btn" onClick={exportJson} disabled={!builds.length && !favs.length}><Icon name="download" size={16} /> Exporter en JSON</button>
        <button type="button" className="btn" onClick={() => fileRef.current?.click()}><Icon name="upload" size={16} /> Importer un JSON</button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => { const f = e.target.files?.[0]; if (f) importJson(f); e.target.value = ''; }} />
        {message && <p role="status" className="text-sm text-ink-2">{message}</p>}
      </div>

      <section aria-labelledby="builds" className="mb-14">
        <h2 id="builds" className="mb-4 text-3xl font-bold">Builds <span className="text-ink-3">{builds.length}</span></h2>
        {builds.length === 0 ? (
          <div className="panel px-6 py-10 text-center text-ink-3">
            Aucun build enregistré. <Link to="/builder" className="font-semibold text-gold hover:underline">Ouvrir le constructeur</Link>
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {builds.map((b) => <BuildRow key={b.id} build={b} onRename={rename} onRemove={remove} onOpen={open} />)}
          </ul>
        )}
      </section>

      <section aria-labelledby="favoris">
        <h2 id="favoris" className="mb-4 text-3xl font-bold">Favoris <span className="text-ink-3">{favSets.length}</span></h2>
        {favSets.length === 0 ? (
          <div className="panel px-6 py-10 text-center text-ink-3">Aucun favori. Clique sur l'étoile d'un set pour l'ajouter.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {favSets.map((s) => <SetCard key={s.slug} set={s} cls="titan" />)}
          </div>
        )}
      </section>
    </div>
  );
}

function BuildRow({ build, onRename, onRemove, onOpen }: { build: Build; onRename: (id: string, n: string) => void; onRemove: (id: string) => void; onOpen: (b: Build) => void }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(build.name);
  const [confirm, setConfirm] = useState(false);
  const summary = computeBonuses(build.slots);
  const exotic = ARMORS.find((a) => a.slug === build.exotique);
  const weapon = build.arme ? WEAPON_BY_SLUG.get(build.arme) : undefined;

  return (
    <li className="panel flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-3">
        {editing ? (
          <form className="flex flex-1 gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { onRename(build.id, name.trim()); setEditing(false); } }}>
            <label htmlFor={`nom-${build.id}`} className="sr-only">Nouveau nom</label>
            <input id={`nom-${build.id}`} value={name} onChange={(e) => setName(e.target.value)} className="input" autoFocus maxLength={80} />
            <button type="submit" className="btn btn-primary">OK</button>
            <button type="button" className="btn btn-ghost" onClick={() => { setName(build.name); setEditing(false); }}>Annuler</button>
          </form>
        ) : (
          <div className="min-w-0">
            <h3 className="truncate text-xl font-bold">{build.name}</h3>
            <p className="text-sm text-ink-3">{classLabel(build.classe)} · {summary.kind ?? 'aucun bonus'} · {new Date(build.createdAt).toLocaleDateString('fr-FR')}</p>
          </div>
        )}
        {!editing && (
          <div className="flex shrink-0 gap-1">
            <button type="button" className="btn btn-ghost p-2" onClick={() => setEditing(true)} aria-label={`Renommer ${build.name}`}><Icon name="edit" size={16} /></button>
            <button type="button" className="btn btn-ghost p-2 hover:text-[#FF7A66]" onClick={() => setConfirm(true)} aria-label={`Supprimer ${build.name}`}><Icon name="trash" size={16} /></button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-5 gap-2">
        {PIECES.map((p) => {
          if (exotic?.piece === p.key) {
            return <ArmorImage key={p.key} src={exotic.icon} alt={`${exotic.nom} – ${p.label} – ${classLabel(build.classe)}`} ratio="aspect-square" className="rounded-md ring-1 ring-gold/60" />;
          }
          const slug = build.slots[p.key as PieceKey];
          const set = slug ? SET_BY_SLUG.get(slug) : undefined;
          return (
            <ArmorImage key={p.key} src={set ? getPiece(set.slug, build.classe, p.key)?.icon : null} alt={set ? altText(set.nom, p.key, build.classe) : `${p.label} vide`} ratio="aspect-square" className="rounded-md" />
          );
        })}
      </div>
      {(exotic || weapon) && (
        <p className="text-xs text-ink-2">
          {exotic && <>Exotique : <span className="font-semibold text-gold">{exotic.nom}</span></>}
          {exotic && weapon && ' · '}
          {weapon && <>Arme : <span className="font-semibold text-ink">{weapon.nom}</span></>}
        </p>
      )}
      <ul className="flex flex-wrap gap-1.5 text-xs">
        {summary.active.map((a) => (
          <li key={a.set.slug} className="rounded-md bg-surface-2 px-2 py-1 text-ink-2">
            <span className="font-semibold text-ink">{a.set.nom}</span> · {a.bonus4 ? `${a.set.bonus2Fr} + ${a.set.bonus4Fr}` : a.set.bonus2Fr}
          </li>
        ))}
      </ul>

      {confirm ? (
        <div role="alert" className="flex flex-wrap items-center gap-2 rounded-lg border border-[#FF7A66]/40 bg-[#FF7A66]/10 p-2.5 text-sm">
          Supprimer ce build ?
          <button type="button" className="btn ml-auto border-[#FF7A66]/60 py-1 text-[#FF7A66]" onClick={() => onRemove(build.id)}>Supprimer</button>
          <button type="button" className="btn btn-ghost py-1" onClick={() => setConfirm(false)}>Annuler</button>
        </div>
      ) : (
        <button type="button" className="btn self-start" onClick={() => onOpen(build)}>Ouvrir dans le constructeur <Icon name="arrowRight" size={16} /></button>
      )}
    </li>
  );
}
