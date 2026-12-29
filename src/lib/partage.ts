import raw from '../data/plugs.json';
import { ARTIFACTS } from './artifact';
import { BONUS } from './bonus';
import { CLASSES, DOCTRINE, image, modeleObjet, reglagesDe, type Compte, type Objet, type Personnage } from './coffre';
import { totaux, type Modele } from './composer';
import { SETS } from './data';
import { calculer } from './degats';
import { DOCTRINES, type DoctrineItem } from './doctrines';
import { ARMORS, WEAPONS } from './exotics';
import type { Fiche, PieceArmure } from './fiche';
import type { Partage } from './lien';
import { ammoOf } from './mods';
import { reviser, survie } from './revue';
import type { StatKey } from './stats';
import { ESPRITS } from '../data/liens/esprits';

/* Un build partagé par un lien : le composer, et le relire pour l'afficher. */

const data = raw as unknown as { plugs: Record<string, [nom: string, icone: string, famille: number, cout?: number, lieu?: number]>; artefacts: Record<string, string> };
const MOD = 0, REGLAGE = 1, ATTRIBUT = 2, ARTEFACT = 3, ESPRIT = 4;
export interface Plug { hash: number; nom: string; icone: string | null; cout: number }
const lire = (l: readonly number[], ...familles: number[]): Plug[] => l.flatMap((h) => { const p = data.plugs[h]; return p && familles.includes(p[2]) ? [{ hash: h, nom: p[0], icone: image(p[1]), cout: p[3] ?? 0 }] : []; });

const ORDRE: StatKey[] = ['armes', 'melee', 'grenade', 'super', 'classe', 'sante'];
const PIECES: PieceArmure[] = ['casque', 'gants', 'torse', 'jambes', 'classe'];

/** Réunit tout ce que l'ami doit voir. `plugs` : les réglages d'un équipement du jeu ; sans eux, ceux du moment. */
export async function partager(c: Compte, perso: Personnage, o: { nom: string; objets: Objet[]; pouvoirs?: number[]; plugs?: Record<string, number[]> }): Promise<Partage> {
  const connu = (id: string) => (o.plugs?.[id] ?? []).some((h) => data.plugs[h] || DOCTRINES.some((d) => d.supers.some((s) => s.hash === h)));
  const aLire = [...o.objets.map((x) => x.id), ...(perso.artefact ? [perso.artefact.id] : [])].filter((id) => !connu(id));
  const regles = { ...o.plugs, ...await reglagesDe(c, aLire) };
  const place = Array.from({ length: 9 }, (_, i) => o.objets.find((x) => x.slot === i) ?? null);
  const doctrine = place[DOCTRINE];
  const toutEquipe = o.objets.every((x) => x.equipe && x.perso === perso.id) && place.every(Boolean);
  const stats: Partial<Record<StatKey, number>> = toutEquipe && perso.stats ? perso.stats : totaux(place);
  const famille = (h: number, ...f: number[]) => !!data.plugs[h] && f.includes(data.plugs[h][2]);
  return {
    nom: o.nom, classe: CLASSES.indexOf(perso.classe), stats: ORDRE.map((k) => stats[k] ?? 0), objets: place.map((x) => x?.hash ?? 0),
    plugs: place.slice(0, DOCTRINE).map((x, i) => (x ? (regles[x.id] ?? []).filter((h) => (i < 3 ? famille(h, ATTRIBUT) : famille(h, MOD, REGLAGE, ESPRIT))) : [])),
    pouvoirs: o.pouvoirs?.length ? o.pouvoirs : doctrine ? (regles[doctrine.id] ?? []).filter((h) => POUVOIRS.has(h)) : [],
    artefact: perso.artefact?.hash ?? 0,
    attributs: perso.artefact ? (regles[perso.artefact.id] ?? []).filter((h) => famille(h, ARTEFACT)) : [],
  };
}
const GENRES = ['supers', 'grenades', 'melees', 'capaciteClasse', 'sauts', 'aspects', 'fragments'] as const;
const POUVOIRS = new Set(DOCTRINES.flatMap((d) => GENRES.flatMap((g) => d[g].map((i) => i.hash))));

type Piece = NonNullable<ReturnType<typeof modeleObjet>>;
export type ArmeVue = Piece & { slug: string; attributs: Plug[] };
export type ArmureVue = Piece & { slug: string; mods: Plug[]; reglages: Plug[]; esprits: Plug[] };

/** Le build du lien, avec les noms du jeu. Un numéro inconnu est laissé de côté. */
export function lirePartage(p: Partage) {
  const classe = CLASSES[p.classe];
  const armes: ArmeVue[] = p.objets.slice(0, 3).flatMap((h, i) => {
    const o = modeleObjet(h);
    return o && o.slot === i ? [{ ...o, slug: o.exotique ? WEAPONS.find((w) => w.nom === o.nom)?.slug ?? '' : '', attributs: lire(p.plugs[i], ATTRIBUT) }] : [];
  });
  const armures: ArmureVue[] = p.objets.slice(3, DOCTRINE).flatMap((h, k) => {
    const o = modeleObjet(h); const l = p.plugs[k + 3];
    return o && o.slot === k + 3 && o.classe === classe ? [{ ...o, slug: o.exotique ? ARMORS.find((a) => a.nom === o.nom && a.classe === classe)?.slug ?? '' : '', mods: lire(l, MOD), reglages: lire(l, REGLAGE), esprits: lire(l, ESPRIT) }] : [];
  });
  const doctrine = DOCTRINES.filter((d) => d.classe === classe).map((d) => ({ d, n: p.pouvoirs.filter((h) => GENRES.some((g) => d[g].some((i) => i.hash === h))).length })).sort((a, b) => b.n - a.n).find((x) => x.n > 0)?.d ?? null;
  const pris = (g: (typeof GENRES)[number]): DoctrineItem[] => (doctrine ? p.pouvoirs.flatMap((h) => doctrine[g].find((i) => i.hash === h) ?? []) : []);
  const pouvoirs = { super: pris('supers'), grenade: pris('grenades'), melee: pris('melees'), classe: pris('capaciteClasse'), saut: pris('sauts'), aspects: pris('aspects'), fragments: pris('fragments') };
  const nomArtefact = data.artefacts[p.artefact];
  const artefact = nomArtefact ? ARTIFACTS.find((a) => a.nom === nomArtefact) ?? null : null;
  const attributs = lire(p.attributs, ARTEFACT);
  const compte = new Map<string, number>();
  for (const a of armures) if (a.set) compte.set(a.set, (compte.get(a.set) ?? 0) + 1);
  const sets = [...compte].filter(([, n]) => n >= 2).map(([nom, n]) => ({ nom, n: n >= 4 ? 4 : 2, slug: SETS.find((s) => s.nom === nom)?.slug ?? null }));
  const stats = Object.fromEntries(ORDRE.map((k, i) => [k, Math.min(200, p.stats[i])])) as Record<StatKey, number>;
  const exo = armures.find((a) => a.exotique);
  const catalogue = new Map(ARTIFACTS.flatMap((a) => a.colonnes.flatMap((c) => c.mods.map((m) => [m.nom, m.nomEn] as const))));
  const fiche: Fiche = {
    armure: exo?.slug ? { slug: exo.slug, nom: exo.nom } : null,
    esprits: armures.flatMap((a) => a.esprits.flatMap((e) => ESPRITS.find((x) => x.nom === e.nom)?.nomEn ?? [])),
    armes: armes.map((a) => ({ nom: a.nom, slug: a.slug, type: a.type, element: a.element, munition: WEAPONS.find((w) => w.slug === a.slug)?.munition ?? ammoOf(a.type, ['Cinétique', 'Énergétique', 'Puissante'][a.slot]) })),
    doctrine, super: pouvoirs.super[0] ?? null, melee: pouvoirs.melee[0] ?? null, grenade: pouvoirs.grenade[0] ?? null, classe: pouvoirs.classe[0] ?? null,
    aspects: pouvoirs.aspects, fragments: pouvoirs.fragments,
    sets: sets.flatMap((s) => (s.slug ? [{ nom: s.nom, slug: s.slug, n: s.n }] : [])),
    mods: Object.fromEntries(armures.map((a) => [PIECES[a.slot - 3], a.mods.map((m) => ({ nom: m.nom, cout: m.cout }))])),
    stats, attributs: attributs.map((a) => ({ nom: a.nom, nomEn: catalogue.get(a.nom) ?? a.nom })),
  };
  const modele: Modele = {
    classe, armure: exo ? { hash: exo.hash, nom: exo.nom } : null, sets, pouvoirs: p.pouvoirs, doctrine: doctrine?.nom ?? 'Doctrine', mods: [...p.plugs, []],
    armes: armes.map((a) => ({ hash: a.hash, nom: a.nom, emplacement: a.slot, exotique: a.exotique, type: a.type, element: a.element })),
    stats: ORDRE.map((stat) => ({ stat, valeur: stats[stat] })).sort((a, b) => b.valeur - a.valeur).slice(0, 3),
  };
  return { nom: p.nom || 'Build partagé', classe, armes, armures, doctrine, pouvoirs, artefact, attributs, sets, stats, modele, fiche };
}
export type PartageVu = ReturnType<typeof lirePartage>;
/** Dégâts et relecture : les mêmes règles que pour les builds de créateurs. */
export const analyser = (v: PartageVu) => ({ calculs: calculer(v.fiche, BONUS), remarques: reviser(v.fiche, DOCTRINES), soin: survie(v.fiche).soin });
