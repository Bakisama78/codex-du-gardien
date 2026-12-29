import raw from '../data/builds.json';
import type { Loadout } from './activity';
import { CHAMPIONS, type ChampionKey } from './champions';
import { asset, type ClassKey } from './base';
import { DOCTRINES } from './doctrines';
import { ammoOf } from './mods';
import { powerElement } from './synergy';
import type { Focus, StatKey } from './stats';
import { WEAPONS } from './exotics';
import type { Ecarte, PartCalcul } from './degats';
import { ficheDe, type Fiche } from './fiche';
import { ARTIFACTS } from './artifact';

/* Builds publiés par des créateurs, relevés le 28 décembre 2026 (généré par `npm run builds`).
 * Fichier lourd : réservé aux pages « Builds » et « fiche d'un build », chargées à la demande. */

export interface BuildObject { nom: string; nomEn: string; icon: string | null; type: 'pouvoir' | 'mod' | 'arme' | 'armure'; cout?: number; genre?: string; element?: string; emplacement?: string; /** Exotique du Codex. */ slug?: string }
export interface CreatorBuild {
  id: number; slug: string; titre: string; classe: ClassKey; element: string; createur: string;
  video: string; titreVideo: string; date: string; dim: string | null; buildBattle?: boolean;
  activites: string[]; niveau: string[]; preuve: string; focus: Focus;
  resume: string; etapes: string[]; limite: string;
  stats: { stat: StatKey; valeur: number; raison: string }[];
  calc: { label: string; arme?: string; parts: PartCalcul[]; ecartes?: Ecarte[]; min: number; max: number }[];
  armes: number[]; armure: number;
  esprits?: { source: 'conseil' | 'auteur'; noms: { nom: string; nomEn: string }[]; raison?: string };
  sets: { slug: string | null; nom: string; n: number; bonus: { nom: string; nomEn: string }[] }[];
  doctrine: { slug: string; element: string; nom: string; icon: string | null } & Record<'super' | 'classe' | 'saut' | 'melee' | 'grenade' | 'aspects' | 'fragments', number[]>;
  doctrineReprise?: boolean;
  mods: Record<'casque' | 'gants' | 'torse' | 'jambes' | 'classe', number[]>;
  generaux: { h: number; n: number }[]; reglages: { h: number; n: number }[];
  artefact: string | null; attributs: string[];
  champions: Partial<Record<ChampionKey, { par: string; comment: string }[]>>;
  statsAuteur?: boolean;
}
const data = raw as unknown as { verifie: string; releve: string; objets: Record<string, BuildObject>; builds: CreatorBuild[] };
export const BUILDS = data.builds;
export const BUILDS_DATE = data.releve;
const cache = new Map<number, BuildObject>();
export const objectOf = (h: number): BuildObject => {
  const hit = cache.get(h);
  if (hit) return hit;
  const o = data.objets[h];
  const x = { ...o, icon: asset(o.icon) };
  cache.set(h, x);
  return x;
};
export const buildBySlug = (slug: string) => BUILDS.find((b) => b.slug === slug);
export const exoticsOf = (b: CreatorBuild) => ({ armure: objectOf(b.armure), arme: b.armes.map(objectOf).find((o) => o.slug) ?? null });
export const videoUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const dimUrl = (id: string) => `https://dim.gg/${id}`;

/** Les armes du build avec leurs munitions. */
export const weaponsOf = (b: CreatorBuild) => b.armes.map((h) => {
  const o = objectOf(h);
  const exo = o.slug ? WEAPONS.find((w) => w.slug === o.slug) : undefined;
  return { hash: h, nom: o.nom, type: o.genre ?? '', element: o.element ?? null, munition: exo?.munition ?? ammoOf(o.genre ?? '', o.emplacement ?? null), emplacement: o.emplacement ?? null, exotique: !!o.slug, slug: o.slug ?? null, icon: o.icon };
});

const nomAttribut = new Map(ARTIFACTS.flatMap((a) => a.colonnes.flatMap((c) => c.mods.map((m) => [m.nomEn ?? m.nom, m.nom] as const))));
/** Le build tel que la relecture le lit. */
export const ficheDuBuild = (b: CreatorBuild): Fiche => ficheDe(b, {
  objet: objectOf, doctrines: DOCTRINES, attribut: (n) => nomAttribut.get(n) ?? n,
  munition: (o) => (o.slug ? WEAPONS.find((w) => w.slug === o.slug)?.munition : undefined) ?? ammoOf(o.genre ?? '', o.emplacement ?? null),
});

/** Le build tel que la préparation d'activité le lit. */
export function loadoutOfBuild(b: CreatorBuild): Loadout {
  const doctrine = DOCTRINES.find((d) => d.slug === b.doctrine.slug) ?? null;
  const en = (l: number[]) => l.map((h) => objectOf(h).nomEn);
  return {
    focus: b.focus,
    doctrine,
    elements: { super: powerElement(doctrine, 'supers', en(b.doctrine.super)[0]), melee: powerElement(doctrine, 'melees', en(b.doctrine.melee)[0]), grenade: powerElement(doctrine, 'grenades', en(b.doctrine.grenade)[0]) },
    armes: weaponsOf(b),
    champions: Object.fromEntries(CHAMPIONS.map((c) => [c.key, (b.champions[c.key] ?? []).map((x) => x.par)])) as Record<ChampionKey, string[]>,
    buts: b.stats.map((s) => s.stat),
    equipes: en([...b.doctrine.super, ...b.doctrine.classe, ...b.doctrine.melee, ...b.doctrine.grenade, ...b.doctrine.aspects, ...b.doctrine.fragments]),
  };
}

/** Anciennes « Build Battle » d'Aztecross : chaîne vérifiée, contenu et dates non lisibles automatiquement. */
export const OLD_BATTLES: { id: string; titre: string }[] = [
  { id: 'jk8B0ANN_t0', titre: 'Now THESE are Top 1% Builds' },
  { id: 'PbIMqGZy6Bk', titre: 'Can YOUR Builds Solo a GM? (Build Battle) | The Final Shape' },
  { id: 'Vu3ua1QgyVc', titre: 'This Should NOT Be This Strong...' },
  { id: 'rmIZErSaGaE', titre: 'The Build Battle that Broke Me...' },
  { id: 'Nz3_pxF45So', titre: 'The Greatest Hunter 1v1 Yet (Build Battles) | Heresy' },
  { id: '1kOd5FG9O4c', titre: 'One of These Builds Is Broken...' },
  { id: 'JEi9fvHruRA', titre: 'Destiny Community, You Did It.' },
];
