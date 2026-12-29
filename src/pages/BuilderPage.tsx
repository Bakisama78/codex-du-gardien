import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { BarreCompte, Connexion } from '../components/Connexion';
import { Equiper, Vignette } from '../components/Equiper';
import { Icon } from '../components/Icon';
import { BarresStats } from '../components/BarresStats';
import { Partager } from '../components/Partager';
import { PageHeader } from '../components/PageHeader';
import { useCompte } from '../hooks/useCompte';
import { useEquipements, type Equipement } from '../hooks/useEquipements';
import { useGuardian } from '../hooks/useStore';
import { classLabel, fold } from '../lib/base';
import { buildBySlug, BUILDS } from '../lib/builds';
import { DOCTRINE, doctrinePour, SLOTS, type Compte, type Objet, type Personnage } from '../lib/coffre';
import { composer, modeleDuBuild, poser, pouvoirsDe, setsPortes, totaux, VIDE, type Choix, type Modele } from '../lib/composer';
import { STAT_KEYS, STATS } from '../lib/stats';

/** Le build à refaire : celui d'un créateur, ou celui qu'un ami a envoyé. */
interface Source { cle: string; titre: string; modele: Modele; /** Où lire les mods et l'artefact. */ page: string; slug: string | null }
const sourceDuBuild = (slug: string): Source | null => { const b = buildBySlug(slug); return b ? { cle: b.slug, titre: b.titre, modele: modeleDuBuild(b), page: `/builds/${b.slug}#mods`, slug: b.slug } : null; };

/** Lit le build du lien. undefined : en cours. */
function useRecu(code: string | null, nom: string): Source | null | undefined {
  const [recu, setRecu] = useState<{ code: string; source: Source | null } | null>(null);
  useEffect(() => {
    if (!code) return;
    let la = true;
    void Promise.all([import('../lib/lien'), import('../lib/partage')]).then(([{ adresse, decoder }, { lirePartage }]) => {
      const p = decoder(code, nom); const v = p && lirePartage(p);
      if (la) setRecu({ code, source: v && { cle: code, titre: v.nom, modele: v.modele, page: `/partage?${adresse(p)}#a-la-main`, slug: null } });
    });
    return () => { la = false; };
  }, [code, nom]);
  return !code ? null : recu?.code === code ? recu.source : undefined;
}

/** Composer un build avec les objets du joueur, puis l'équiper dans le jeu. */
export function BuilderPage() {
  const { compte } = useCompte();
  const [params, setParams] = useSearchParams();
  const { liste } = useEquipements();
  const { guardian } = useGuardian();
  const [voulu, setVoulu] = useState<string | null>(null);
  const recu = useRecu(params.get('partage'), params.get('n') ?? '');
  if (!compte) return <Connexion titre={recu ? `Refaire « ${recu.titre} »` : 'Constructeur'} points={['Voir les armes et les armures de ton coffre et de tes personnages.', 'Refaire un build de créateur avec ce que tu possèdes vraiment.', "L'équiper dans le jeu en un clic."]} />;
  if (recu === undefined) return <div className="skeleton mx-auto mt-10 h-96 max-w-[1400px]" aria-label="Lecture du lien" />;
  const build = recu ?? sourceDuBuild(params.get('build') ?? '');
  const garde = liste.find((x) => x.id === params.get('equipement')) ?? null;
  const classe = garde?.classe ?? build?.modele.classe;
  const perso = compte.persos.find((p) => p.id === voulu && (!classe || p.classe === classe)) ?? compte.persos.find((p) => p.classe === (classe ?? guardian)) ?? (classe ? undefined : compte.persos[0]);
  // Changer pour une autre classe abandonne le build demandé, qui n'est pas pour elle.
  const choisir = (id: string) => {
    setVoulu(id);
    if (classe && compte.persos.find((p) => p.id === id)?.classe !== classe) setParams({}, { replace: true, preventScrollReset: true });
  };
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader title="Constructeur">Choisis un build de créateur ou change chaque emplacement toi-même, puis équipe le tout dans le jeu.</PageHeader>
      <BarreCompte perso={perso?.id ?? ''} onPerso={choisir} />
      {perso
        ? <Atelier key={`${perso.id}|${build?.cle}|${garde?.id}`} compte={compte} perso={perso} build={build ?? sourceDuBuild(garde?.build ?? '')} garde={garde}
            onBuild={(s) => setParams(s ? { build: s } : {}, { replace: true, preventScrollReset: true })} />
        : <p className="panel p-6">Ce build est pour un {classLabel(classe!)}, et tu n'as pas ce personnage. <Link to="/builder" className="text-gold underline underline-offset-4">Partir de ton équipement actuel</Link></p>}
    </div>
  );
}

/** Les doctrines ne changent pas de personnage : seules les siennes comptent. */
const aMoi = (compte: Compte, perso: Personnage) => compte.objets.filter((o) => o.slot !== DOCTRINE || o.perso === perso.id);

function depart(compte: Compte, perso: Personnage, build: Source | null, garde: Equipement | null): Choix {
  let c = VIDE;
  for (const o of compte.objets) if (o.perso === perso.id && o.equipe) c = c.map((x, i) => (i === o.slot ? o : x));
  const pose = garde ? garde.objets.flatMap((g) => compte.objets.find((o) => o.id === g.id) ?? []) : build ? composer(build.modele, aMoi(compte, perso)).choix.filter((o) => !!o) : [];
  for (const o of pose) c = poser(c, o.slot, o);
  return completer(c, compte, perso);
}
/** Un exotique remplacé laisse son emplacement vide : la légendaire la plus puissante y vient. */
function completer(c: Choix, compte: Compte, perso: Personnage): Choix {
  return c.map((x, i) => x ?? (i === DOCTRINE ? null : compte.objets.filter((o) => o.slot === i && !o.exotique && (!o.classe || o.classe === perso.classe)).sort((a, b) => Number(b.perso === perso.id) - Number(a.perso === perso.id) || b.puissance - a.puissance)[0] ?? null));
}

function Atelier({ compte, perso, build, garde, onBuild }: { compte: Compte; perso: Personnage; build: Source | null; garde: Equipement | null; onBuild: (slug: string) => void }) {
  const [ids, setIds] = useState(() => depart(compte, perso, build, garde).map((o) => o?.id ?? null));
  // Après « Actualiser », les mêmes objets sont relus à leur nouvelle place.
  const choix: Choix = useMemo(() => { const m = new Map(compte.objets.map((o) => [o.id, o])); return ids.map((id) => (id ? m.get(id) ?? null : null)); }, [ids, compte]);
  const bilan = useMemo(() => (build && !garde ? composer(build.modele, aMoi(compte, perso)) : null), [build, garde, compte, perso]);
  // Les builds dont le personnage n'a pas la doctrine sortent de la liste, sauf celui qu'on vient d'ouvrir.
  const { possibles, caches } = useMemo(() => {
    const miens = aMoi(compte, perso); const l = BUILDS.filter((b) => b.classe === perso.classe);
    const ok = new Set(l.filter((b) => doctrinePour(miens, pouvoirsDe(b))));
    return { possibles: l.filter((b) => ok.has(b) || b.slug === build?.slug), caches: l.filter((b) => !ok.has(b) && b.slug !== build?.slug) };
  }, [compte, perso, build]);
  const verrous = [...new Set(caches.map((b) => b.element))];
  const [slot, setSlot] = useState<number | null>(null);
  const [nom, setNom] = useState(garde?.nom ?? build?.titre ?? '');
  const [note, setNote] = useState('');
  const idGarde = useRef(garde?.id ?? null);
  const { garder } = useEquipements();
  const total = totaux(choix);
  const sets = setsPortes(choix);
  const vides = choix.flatMap((o, i) => (o ? [] : [SLOTS[i]]));
  const pouvoirs = build ? build.modele.pouvoirs : garde?.pouvoirs ?? [];
  const mods = build ? build.modele.mods : garde?.mods;
  const portes = choix.filter((o) => !!o);
  const buts = new Map(build?.modele.stats.map((s) => [s.stat, s.valeur]));
  const enregistrer = () => {
    idGarde.current ??= crypto.randomUUID();
    garder({ id: idGarde.current, nom: nom.trim() || `Build ${classLabel(perso.classe)}`, classe: perso.classe, build: build?.slug ?? null, objets: portes.map(({ id, nom: n, icone, slot: s, exotique }) => ({ id, nom: n, icone, slot: s, exotique })), pouvoirs, mods });
    setNote('Enregistré dans « Mes builds ».');
  };
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex min-w-0 flex-col gap-5">
        <label className="flex flex-col gap-1.5">
          <span className="label">Partir d'un build de créateur</span>
          <select className="input h-11" value={build ? build.slug ?? 'recu' : ''} onChange={(e) => onBuild(e.target.value)}>
            {build && !build.slug && <option value="recu">Reçu d'un ami : {build.titre}</option>}
            <option value="">Mon équipement actuel</option>
            {possibles.map((b) => <option key={b.slug} value={b.slug}>{b.titre} ({b.element}, {b.createur})</option>)}
          </select>
          {verrous.length > 0 && <span className="text-sm text-ink-3">{caches.length} build{caches.length > 1 ? 's' : ''} en {verrous.join(' et ')} {caches.length > 1 ? 'reviendront' : 'reviendra'} ici quand ton {classLabel(perso.classe)} aura débloqué {verrous.length > 1 ? 'ces doctrines' : 'cette doctrine'}.</span>}
        </label>
        {bilan && (bilan.manque.length > 0 || bilan.sets.some((s) => s.eu < s.voulu)) && (
          <section className="rounded-lg border border-gold/40 p-4 text-sm" aria-label="Ce qui te manque">
            <h2 className="text-xl font-bold">Ce qui te manque pour ce build</h2>
            <ul className="mt-2 flex flex-col gap-1 text-ink-2">
              {bilan.manque.map((m) => <li key={m.nom}><span className="font-semibold text-ink">{m.nom}</span> ({m.slot.toLowerCase()}){m.slot === 'Doctrine' ? ` : ton ${classLabel(perso.classe)} ne l'a pas. Débloque-la dans le jeu ; en attendant, le site garde ta doctrine actuelle sans toucher à ses réglages.` : m.remplace ? ` : remplacé par ${m.remplace}, même type et même élément.` : ' : rien de proche dans ton coffre, l\'emplacement garde une autre pièce.'}</li>)}
              {bilan.sets.filter((s) => s.eu < s.voulu).map((s) => <li key={s.nom}><span className="font-semibold text-ink">{s.nom}</span> : {s.eu} pièce{s.eu > 1 ? 's' : ''} sur {s.voulu}.</li>)}
            </ul>
          </section>
        )}
        {[[0, 1, 2], [3, 4, 5, 6, 7], [DOCTRINE]].map((g, n) => (
          <section key={n} aria-label={['Armes', 'Armures', 'Doctrine'][n]}>
            <h2 className="mb-2 text-2xl font-bold">{['Armes', 'Armures', 'Doctrine'][n]}</h2>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {g.map((i) => {
                const o = choix[i];
                return (
                  <li key={i}>
                    <button type="button" onClick={() => setSlot(i)} className={`panel flex w-full items-center gap-3 p-2.5 text-left transition-colors hover:border-ink-3/60 ${o?.exotique ? 'border-gold/50' : ''}`}>
                      {o ? <Vignette o={o} /> : <span className="h-12 w-12 rounded border border-dashed border-ink-3/50" />}
                      <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{o?.nom ?? 'Vide'}</span><span className="block truncate text-sm text-ink-3">{SLOTS[i]}{o ? `, ${ou(o, compte, perso)}` : ''}</span></span>
                      <span className="text-sm text-gold">Changer</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {build && !bilan?.manque.some((m) => m.slot === 'Doctrine') && <p className="text-sm text-ink-3">Les pouvoirs, aspects, fragments et mods d'armure du build sont placés en même temps. L'artefact reste à régler dans le jeu : <Link to={build.page} className="text-ink-2 underline underline-offset-4 hover:text-gold">voir la liste</Link>.</p>}
      </div>

      <aside className="panel flex flex-col gap-5 p-4 lg:sticky lg:top-20 lg:self-start">
        <section aria-label="Stats">
          <h2 className="text-2xl font-bold">Stats de tes armures</h2>
          <div className="mt-2"><BarresStats total={total} buts={buts} /></div>
          <p className="mt-2 text-xs text-ink-3">Avec les mods déjà posés sur chaque pièce{build ? ' ; le trait blanc marque l\'objectif du build' : ''}. Les fragments peuvent encore les changer.</p>
        </section>
        {sets.length > 0 && <section aria-label="Sets"><h2 className="text-lg font-bold">Bonus de set</h2><ul className="text-sm text-ink-2">{sets.map(([s, n]) => <li key={s}>{s}, {n >= 4 ? 'bonus 2 et 4 pièces' : 'bonus 2 pièces'}</li>)}</ul></section>}
        <Equiper compte={compte} perso={perso} choix={portes} pouvoirs={pouvoirs} mods={mods} bloque={vides.length ? `Choisis un objet pour : ${vides.join(', ')}.` : undefined} />
        <form className="flex flex-col gap-2 border-t border-line pt-4" onSubmit={(e) => { e.preventDefault(); enregistrer(); }}>
          <label className="label" htmlFor="nom-build">Garder ce build pour plus tard</label>
          <input id="nom-build" className="input" value={nom} maxLength={60} placeholder="Nom du build" onChange={(e) => setNom(e.target.value)} />
          <button type="submit" className="btn">Enregistrer</button>
          <p role="status" className="text-sm text-planete">{note}</p>
        </form>
        {vides.length === 0 && <div className="border-t border-line pt-4"><Partager key={ids.join()} compte={compte} perso={perso} nom={nom.trim() || `Build ${classLabel(perso.classe)}`} objets={portes} pouvoirs={pouvoirs} /></div>}
      </aside>
      {slot !== null && <Choisir slot={slot} compte={compte} perso={perso} actuel={ids[slot]} onFermer={() => setSlot(null)}
        onChoisir={(o) => { setIds(completer(poser(choix, slot, o), compte, perso).map((x) => x?.id ?? null)); setSlot(null); setNote(''); }} />}
    </div>
  );
}

const ou = (o: Objet, compte: Compte, perso: Personnage) => (o.perso === perso.id ? (o.equipe ? 'équipé' : 'sur toi') : o.perso ? `sur ton ${classLabel(compte.persos.find((p) => p.id === o.perso)?.classe ?? 'titan')}` : 'au coffre');

function Choisir({ slot, compte, perso, actuel, onChoisir, onFermer }: { slot: number; compte: Compte; perso: Personnage; actuel: string | null; onChoisir: (o: Objet) => void; onFermer: () => void }) {
  const [q, setQ] = useState('');
  const tous = useMemo(() => compte.objets.filter((o) => o.slot === slot && (slot < 3 || o.classe === perso.classe) && (slot !== DOCTRINE || o.perso === perso.id))
    .sort((a, b) => Number(b.exotique) - Number(a.exotique) || b.puissance - a.puissance || a.nom.localeCompare(b.nom, 'fr')), [compte, slot, perso]);
  const mots = fold(q).split(/\s+/).filter(Boolean);
  const vus = tous.filter((o) => { const t = fold(`${o.nom} ${o.type} ${o.element ?? ''} ${o.set ?? ''} ${o.exotique ? 'exotique' : ''}`); return mots.every((m) => t.includes(m)); });
  return (
    <dialog ref={(d) => { if (d && !d.open) d.showModal(); }} onClose={onFermer} onClick={(e) => { if (e.target === e.currentTarget) onFermer(); }} aria-labelledby="choisir-titre"
      className="m-auto h-[min(80dvh,46rem)] w-[min(94vw,46rem)] rounded-xl border border-line bg-bg p-0 text-ink backdrop:bg-black/70">
      <div className="flex h-full flex-col">
        <div className="flex flex-col gap-3 border-b border-line p-4">
          <div className="flex items-center justify-between"><h2 id="choisir-titre" className="text-2xl font-bold">{SLOTS[slot]}, {tous.length} objet{tous.length > 1 ? 's' : ''}</h2><button type="button" aria-label="Fermer" className="btn btn-ghost h-10 w-10 p-0" onClick={onFermer}><Icon name="close" /></button></div>
          <input autoFocus type="search" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom, type, élément, set…" aria-label="Chercher dans ces objets" />
        </div>
        <ul className="grid flex-1 grid-cols-1 content-start gap-1.5 overflow-y-auto p-3 sm:grid-cols-2">
          {vus.map((o) => (
            <li key={o.id}>
              <button type="button" aria-pressed={o.id === actuel} onClick={() => onChoisir(o)} className={`flex w-full items-center gap-3 rounded-lg border p-2 text-left hover:bg-surface-2 ${o.id === actuel ? 'border-gold' : 'border-transparent bg-surface'}`}>
                <Vignette o={o} taille={44} />
                <span className="min-w-0 flex-1 text-sm">
                  <span className="block truncate font-semibold">{o.nom}</span>
                  <span className="block truncate text-ink-3">{[o.element, slot < 3 ? o.type : o.set, ou(o, compte, perso)].filter(Boolean).join(', ')}</span>
                  {o.stats && <span className="block truncate text-xs text-ink-2">{STAT_KEYS.filter((k) => o.stats![k]).sort((a, b) => o.stats![b]! - o.stats![a]!).slice(0, 3).map((k) => `${STATS[k].nom} ${o.stats![k]}`).join(', ')}</span>}
                </span>
                {o.puissance > 0 && <span className="font-display font-bold text-gold tabular-nums">{o.puissance}</span>}
              </button>
            </li>
          ))}
          {!vus.length && <li className="p-4 text-ink-2">Rien ne correspond. Efface un mot de ta recherche.</li>}
        </ul>
      </div>
    </dialog>
  );
}
