import { objectOf, type CreatorBuild } from './builds';
import { DOCTRINE, doctrinePour, SLOTS, type Objet } from './coffre';
import type { ClassKey } from './base';
import { STAT_KEYS, type StatKey } from './stats';

/* Refaire un build avec ce que le joueur possède : celui d'un créateur, ou celui reçu d'un ami. */

export interface Modele {
  classe: ClassKey;
  /** emplacement : -1 quand il n'est pas connu. */
  armes: { hash: number; nom: string; emplacement: number; exotique: boolean; type: string; element: string | null }[];
  armure: { hash: number; nom: string } | null;
  sets: { nom: string; n: number }[];
  /** De la plus importante à la moins importante. */
  stats: { stat: StatKey; valeur: number }[];
  pouvoirs: number[];
  doctrine: string;
  /** Mods d'armure voulus, pour chacun des neuf emplacements. */
  mods: number[][];
}

export type Choix = (Objet | null)[];
export const VIDE: Choix = Array.from({ length: 9 }, () => null);

/** Pose un objet ; s'il est exotique, retire l'autre exotique du même genre (un seul par genre dans le jeu). */
export function poser(c: Choix, slot: number, o: Objet | null): Choix {
  const arme = slot < 3;
  return c.map((x, i) => (i === slot ? o : o?.exotique && x?.exotique && i !== DOCTRINE && (i < 3) === arme ? null : x));
}
export const totaux = (c: Choix) => Object.fromEntries(STAT_KEYS.map((k) => [k, Math.min(200, c.reduce((n, o) => n + (o?.stats?.[k] ?? 0), 0))])) as Record<StatKey, number>;
export const setsPortes = (c: Choix) => {
  const n = new Map<string, number>();
  for (const o of c) if (o?.set) n.set(o.set, (n.get(o.set) ?? 0) + 1);
  return [...n].filter(([, x]) => x >= 2).sort((a, b) => b[1] - a[1]);
};

export const pouvoirsDe = (b: CreatorBuild) => { const d = b.doctrine; return [...d.super, ...d.classe, ...d.saut, ...d.melee, ...d.grenade, ...d.aspects, ...d.fragments]; };

/** Les mods de l'auteur ; ses mods généraux, donnés sans leur pièce, sont répartis du casque à l'objet de classe. */
function modsDuBuild(b: CreatorBuild): number[][] {
  const generaux = b.generaux.flatMap((g) => Array.from({ length: g.n }, () => g.h));
  return [[], [], [], ...(['casque', 'gants', 'torse', 'jambes', 'classe'] as const).map((k, i) => [...(generaux[i] ? [generaux[i]] : []), ...(b.mods[k] ?? [])]), []];
}

export function modeleDuBuild(b: CreatorBuild): Modele {
  return {
    classe: b.classe, sets: b.sets, stats: b.stats, pouvoirs: pouvoirsDe(b), doctrine: b.doctrine.nom, mods: modsDuBuild(b), armure: { hash: b.armure, nom: objectOf(b.armure).nom },
    armes: b.armes.map((h) => { const o = objectOf(h); return { hash: h, nom: o.nom, emplacement: ['Cinétique', 'Énergétique', 'Puissante'].indexOf(o.emplacement ?? ''), exotique: !!o.slug, type: o.genre ?? '', element: o.element ?? null }; }),
  };
}

export interface Composition { choix: Choix; manque: { nom: string; slot: string; remplace: string | null }[]; sets: { nom: string; voulu: number; eu: number }[] }
export function composer(b: Modele, objets: Objet[]): Composition {
  const miens = objets.filter((o) => !o.classe || o.classe === b.classe);
  const meilleur = (l: Objet[]) => [...l].sort((x, y) => y.puissance - x.puissance)[0] ?? null;
  let choix = VIDE;
  const manque: Composition['manque'] = [];
  for (const o of [...b.armes].sort((x, y) => Number(y.exotique) - Number(x.exotique))) {
    // Une arme rééditée a un autre numéro mais le même nom.
    const eu = meilleur(miens.filter((x) => x.slot < 3 && (x.hash === o.hash || x.nom === o.nom)));
    if (eu) { choix = poser(choix, eu.slot, eu); continue; }
    const slot = o.emplacement;
    const proche = slot < 0 || o.exotique ? null : meilleur(miens.filter((x) => x.slot === slot && !x.exotique && x.type === o.type && x.element === o.element));
    if (proche) choix = poser(choix, slot, proche);
    manque.push({ nom: o.nom, slot: SLOTS[slot] ?? 'Arme', remplace: proche?.nom ?? null });
  }
  const poids = (o: Objet) => b.stats.reduce((n, s, i) => n + (o.stats?.[s.stat] ?? 0) * (3 - i), 0);
  const exo = !b.armure ? undefined : miens.filter((x) => x.exotique && x.slot >= 3 && x.slot < DOCTRINE && (x.hash === b.armure!.hash || x.nom === b.armure!.nom)).sort((x, y) => poids(y) - poids(x))[0];
  if (exo) choix = poser(choix, exo.slot, exo); else if (b.armure) manque.push({ nom: b.armure.nom, slot: 'Armure exotique', remplace: null });
  // Les autres pièces : d'abord les bonus de set du build, puis les stats dans l'ordre voulu.
  const libres = [3, 4, 5, 6, 7].filter((s) => s !== exo?.slot);
  const candidats = libres.map((s) => {
    const l = miens.filter((o) => o.slot === s && !o.exotique && o.classe === b.classe).sort((x, y) => poids(y) - poids(x));
    return [...new Set([...l.slice(0, 4), ...b.sets.flatMap((v) => l.filter((o) => o.set === v.nom).slice(0, 2))])];
  });
  let top: Objet[] = []; let score = -1;
  const essayer = (i: number, pris: Objet[]) => {
    if (i === libres.length) {
      const n = b.sets.reduce((t, v) => { const eu = pris.filter((o) => o.set === v.nom).length; return t + (eu >= v.n ? 5000 : eu >= 2 ? 2000 : 0); }, 0)
        + b.stats.reduce((t, s, k) => t + Math.min(200, pris.reduce((x, o) => x + (o.stats?.[s.stat] ?? 0), exo?.stats?.[s.stat] ?? 0)) * (3 - k), 0);
      if (n > score) { score = n; top = pris; }
      return;
    }
    if (!candidats[i].length) return essayer(i + 1, pris);
    for (const o of candidats[i]) essayer(i + 1, [...pris, o]);
  };
  essayer(0, []);
  for (const o of top) choix = poser(choix, o.slot, o);
  const doctrine = doctrinePour(miens, b.pouvoirs);
  if (doctrine) choix = poser(choix, DOCTRINE, doctrine); else manque.push({ nom: b.doctrine, slot: 'Doctrine', remplace: null });
  return { choix, manque, sets: b.sets.map((v) => ({ nom: v.nom, voulu: v.n, eu: top.filter((o) => o.set === v.nom).length })) };
}
