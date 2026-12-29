import { objectOf, type CreatorBuild } from './builds';
import { DOCTRINE, doctrinePour, type Objet } from './coffre';
import { STAT_KEYS, type StatKey } from './stats';

/* Refaire le build d'un créateur avec ce que le joueur possède. */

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

export interface Composition { choix: Choix; manque: { nom: string; slot: string; remplace: string | null }[]; sets: { nom: string; voulu: number; eu: number }[] }
export function composer(b: CreatorBuild, objets: Objet[]): Composition {
  const miens = objets.filter((o) => !o.classe || o.classe === b.classe);
  const meilleur = (l: Objet[]) => [...l].sort((x, y) => y.puissance - x.puissance)[0] ?? null;
  let choix = VIDE;
  const manque: Composition['manque'] = [];
  const armes = b.armes.map((h) => ({ h, o: objectOf(h) })).sort((x, y) => Number(!!y.o.slug) - Number(!!x.o.slug));
  for (const { h, o } of armes) {
    // Une arme rééditée a un autre numéro mais le même nom.
    const eu = meilleur(miens.filter((x) => x.slot < 3 && (x.hash === h || x.nom === o.nom)));
    if (eu) { choix = poser(choix, eu.slot, eu); continue; }
    const slot = ['Cinétique', 'Énergétique', 'Puissante'].indexOf(o.emplacement ?? '');
    const proche = slot < 0 || o.slug ? null : meilleur(miens.filter((x) => x.slot === slot && !x.exotique && x.type === o.genre && x.element === (o.element ?? null)));
    if (proche) choix = poser(choix, slot, proche);
    manque.push({ nom: o.nom, slot: o.emplacement ?? 'Arme', remplace: proche?.nom ?? null });
  }
  const poids = (o: Objet) => b.stats.reduce((n, s, i) => n + (o.stats?.[s.stat] ?? 0) * (3 - i), 0);
  const nomExo = objectOf(b.armure).nom;
  const exo = miens.filter((x) => x.exotique && x.slot >= 3 && x.slot < DOCTRINE && (x.hash === b.armure || x.nom === nomExo)).sort((x, y) => poids(y) - poids(x))[0];
  if (exo) choix = poser(choix, exo.slot, exo); else manque.push({ nom: nomExo, slot: 'Armure exotique', remplace: null });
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
  const doctrine = doctrinePour(miens, pouvoirsDe(b));
  if (doctrine) choix = poser(choix, DOCTRINE, doctrine); else manque.push({ nom: b.doctrine.nom, slot: 'Doctrine', remplace: null });
  return { choix, manque, sets: b.sets.map((v) => ({ nom: v.nom, voulu: v.n, eu: top.filter((o) => o.set === v.nom).length })) };
}
