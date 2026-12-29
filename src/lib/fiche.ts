/**
 * Un build complet, sous la forme que lisent la relecture et le calcul des dégâts.
 * Ce fichier n'importe que les tables écrites à la main : les scripts s'en servent aussi.
 */
import { ESPRITS } from '../data/liens/esprits.ts'
import { LIENS_ARTEFACTS } from '../data/liens/artefacts.ts'
import { LIENS_SETS } from '../data/liens/sets.ts'
import { THEMES } from '../data/liens/themes.ts'
import type { Lien } from '../data/liens/types.ts'
import { liensActifs, liensArme, liensArmure, type FicheArme, type Piece } from './liens.ts'
import { liensPouvoir, type DoctrineBase, type Pouvoir } from './montage.ts'

export type PieceArmure = 'casque' | 'gants' | 'torse' | 'jambes' | 'classe'
export type Stat = 'armes' | 'melee' | 'grenade' | 'super' | 'classe' | 'sante'
export interface Fiche {
  armure: { slug: string; nom: string } | null
  /** Esprits de l'objet de classe exotique, en anglais. */
  esprits: string[]
  armes: (FicheArme & { nom: string })[]
  doctrine: DoctrineBase | null
  super: Pouvoir | null
  melee: Pouvoir | null
  grenade: Pouvoir | null
  classe: Pouvoir | null
  aspects: Pouvoir[]
  fragments: Pouvoir[]
  sets: { slug: string; nom: string; n: number }[]
  mods: Partial<Record<PieceArmure, { nom: string; cout: number }[]>>
  /** Totaux visés ou réels. Une stat absente n'est pas connue. */
  stats: Partial<Record<Stat, number>>
  /** Attributs d'artefact, en anglais puis en français. */
  attributs: { nom: string; nomEn: string }[]
}

export const pouvoirsDeFiche = (f: Fiche): Pouvoir[] => [f.super, f.melee, f.grenade, f.classe, ...f.aspects, ...f.fragments].filter((p): p is Pouvoir => !!p)
export const modsDeFiche = (f: Fiche) => Object.values(f.mods).flat()

/** Ce que donne un mod d'armure : seulement ce qui compte pour la relecture. */
export function liensMod(nom: string): Lien[] {
  if (/^Siphon|^Main lourde|^Puissance de feu|^Faucheur/.test(nom)) return [['d', 'orbe', 'crée des orbes de puissance', 1]]
  if (/^Charge élémentaire|^Surcharge de surbouclier|^Finition énergique/.test(nom)) return [['d', 'charge', "donne de la charge d'armure", 1]]
  if (/^Récupération$|^Déjà mieux$/.test(nom)) return [['d', 'sante', 'chaque orbe te soigne', 1]]
  return []
}

/** Le build vu comme une liste de pièces qui donnent et réclament. */
export function piecesDe(f: Fiche): Piece[] {
  const armes = f.armes
  return [
    ...(f.armure ? [{ nom: f.armure.nom, liens: liensActifs(liensArmure(f.armure.slug), armes) }] : []),
    ...f.esprits.flatMap((n) => { const e = ESPRITS.find((x) => x.nomEn === n); return e ? [{ nom: e.nom, liens: liensActifs(e.liens, armes) }] : [] }),
    ...armes.map((a) => ({ nom: a.nom, liens: liensArme(a.slug), arme: a, part: a.slug ? 0.7 : 0.4 })),
    ...pouvoirsDeFiche(f).map((p) => ({ nom: p.nom, liens: liensPouvoir(p.nomEn), part: 0.55 })),
    ...f.sets.map((s) => ({ nom: s.nom, liens: (LIENS_SETS[s.slug] ?? []).filter((l) => l[0] <= s.n).map(([, ...r]) => r as unknown as Lien), part: 0.5 })),
    ...f.attributs.map((a) => ({ nom: a.nom, liens: LIENS_ARTEFACTS[a.nomEn] ?? [], part: 0.4 })),
    ...[...new Set(modsDeFiche(f).map((m) => m.nom))].map((nom) => ({ nom, liens: liensMod(nom), part: 0.3 })).filter((p) => p.liens.length),
  ]
}

/** Qui donne quoi : chaque effet du build, avec les pièces qui le donnent. */
export function effetsDe(pieces: readonly Piece[]): Map<string, string[]> {
  const out = new Map<string, string[]>()
  const poser = (k: string, nom: string) => { const l = out.get(k) ?? []; if (!l.includes(nom)) l.push(nom); out.set(k, l) }
  for (const p of pieces) for (const [sens, cle] of p.liens) if (sens === 'd') for (const k of cle.split('|')) {
    poser(k, p.nom)
    for (const [i, v] of Object.entries(THEMES[k]?.implique ?? {})) if (v >= 0.8) poser(i, p.nom)
  }
  return out
}

/* ------------------------------------------------------- Depuis un build de créateur */

interface Objet { nom: string; nomEn: string; genre?: string; element?: string; emplacement?: string; slug?: string; cout?: number }
interface BuildBrut {
  armure: number; armes: number[]; esprits?: { noms: { nomEn: string }[] }
  doctrine: { slug: string } & Record<'super' | 'classe' | 'melee' | 'grenade' | 'aspects' | 'fragments', number[]>
  sets: { slug: string | null; nom: string; n: number }[]
  mods: Partial<Record<PieceArmure, number[]>>
  stats: { stat: Stat; valeur: number }[]
  attributs: string[]
}
/** Un build de créateur, relu avec les catalogues du site. `munition` : comment lire les munitions d'une arme. */
export function ficheDe(b: BuildBrut, o: { objet: (h: number) => Objet; doctrines: readonly (DoctrineBase & { slug: string })[]; munition: (o: Objet) => string | null; attribut: (nomEn: string) => string }): Fiche {
  const d = o.doctrines.find((x) => x.slug === b.doctrine.slug) ?? null
  const tous = d ? [...d.supers, ...d.melees, ...d.grenades, ...d.capaciteClasse, ...d.aspects, ...d.fragments] : []
  const lire = (l: number[] = []) => l.map((h) => tous.find((p) => p.nomEn === o.objet(h).nomEn)).filter((p): p is Pouvoir => !!p)
  const armure = o.objet(b.armure)
  return {
    armure: armure.slug ? { slug: armure.slug, nom: armure.nom } : null,
    esprits: b.esprits?.noms.map((n) => n.nomEn) ?? [],
    armes: b.armes.map(o.objet).map((x) => ({ nom: x.nom, slug: x.slug ?? '', type: x.genre ?? '', element: x.element ?? null, munition: o.munition(x) })),
    doctrine: d,
    super: lire(b.doctrine.super)[0] ?? null, melee: lire(b.doctrine.melee)[0] ?? null, grenade: lire(b.doctrine.grenade)[0] ?? null, classe: lire(b.doctrine.classe)[0] ?? null,
    aspects: lire(b.doctrine.aspects), fragments: lire(b.doctrine.fragments),
    sets: b.sets.flatMap((s) => (s.slug ? [{ slug: s.slug, nom: s.nom, n: s.n }] : [])),
    mods: Object.fromEntries(Object.entries(b.mods).map(([k, l]) => [k, l.map(o.objet).map((m) => ({ nom: m.nom, cout: m.cout ?? 0 }))])),
    stats: Object.fromEntries(b.stats.map((s) => [s.stat, s.valeur])),
    attributs: b.attributs.map((nomEn) => ({ nomEn, nom: o.attribut(nomEn) })),
  }
}
