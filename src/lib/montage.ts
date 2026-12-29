/**
 * Compose une doctrine et un artefact autour des exotiques.
 *
 * L'exotique est au centre : on prend d'abord ce qu'il exige, puis ce qui nourrit
 * ce qu'il réclame, puis ce que ces pouvoirs-là réclament à leur tour. Les builds
 * des créateurs ne servent qu'à départager deux pouvoirs aussi utiles.
 *
 * Pas d'import de page ni d'image ici : les scripts de vérification s'en servent.
 */
import { LIENS_ARTEFACTS } from '../data/liens/artefacts.ts'
import { BESOINS, type Besoin } from '../data/liens/besoins.ts'
import { LIENS_DOCTRINES } from '../data/liens/doctrines.ts'
import type { Lien } from '../data/liens/types.ts'
import { noter, type Piece, type Raison } from './liens.ts'

export interface Pouvoir { nom: string; nomEn: string; fragments?: number; cout?: number }
export interface DoctrineBase<P extends Pouvoir = Pouvoir> {
  slug: string; classe: string; element: string
  supers: P[]; grenades: P[]; melees: P[]; capaciteClasse: P[]; sauts: P[]; aspects: P[]; fragments: P[]
}
/** Combien de builds de créateurs équipent chaque pouvoir dans cette doctrine (`n` : builds en tout). */
export type Habitudes = Readonly<Record<string, number>>

export interface Choix<P extends Pouvoir = Pouvoir> {
  item: P
  score: number
  raisons: Raison[]
  /** L'armure exotique ne marche pas sans ce pouvoir. */
  exige: boolean
}
export interface Montage<P extends Pouvoir = Pouvoir> {
  super: Choix<P>; melee: Choix<P> | null; grenade: Choix<P> | null; classe: Choix<P> | null; saut: Choix<P> | null
  aspects: Choix<P>[]; fragments: Choix<P>[]
  emplacements: number
  /** Ce que la doctrine apporte aux exotiques eux-mêmes : sert à comparer deux doctrines. */
  score: number
}

const GENRES = { super: 'supers', melee: 'melees', grenade: 'grenades', classe: 'capaciteClasse', saut: 'sauts', aspect: 'aspects' } as const
type Genre = keyof typeof GENRES
const genres = Object.keys(GENRES) as Genre[]
export const liensPouvoir = (nomEn: string): readonly Lien[] => LIENS_DOCTRINES[nomEn] ?? []

/* ------------------------------------------------------------ Ce que l'armure exige */

/** L'élément du Super : celui de la doctrine, ou, en Prismatique, celui de la doctrine d'où il vient. */
export const elementDuSuper = (toutes: readonly DoctrineBase[], d: DoctrineBase, nomEn: string) =>
  d.element !== 'Prismatique' ? d.element : toutes.find((x) => x.classe === d.classe && x.element !== 'Prismatique' && x.supers.some((s) => s.nomEn === nomEn))?.element ?? null

/** Le premier montage de l'armure possible dans cette doctrine. `null` : l'armure n'y sert à rien. */
export function besoinDans(armure: string | null, d: DoctrineBase, toutes: readonly DoctrineBase[]): Besoin | null {
  const l = armure ? BESOINS[armure] : undefined
  if (!l) return {}
  return l.find((b) => (!b.doctrine || b.doctrine.includes(d.element))
    && (!b.superDe || d.supers.some((s) => b.superDe!.includes(elementDuSuper(toutes, d, s.nomEn) ?? '')))
    && genres.every((g) => !b[g] || d[GENRES[g]].some((p) => b[g]!.includes(p.nomEn)))) ?? null
}

/** Ces fragments ne marchent qu'avec certaines grenades. */
export const GRENADES_LIEES: Readonly<Record<string, readonly string[]>> = {
  'Spark of Magnitude': ['Pulse Grenade', 'Storm Grenade', 'Lightning Grenade'],
  'Echo of Remnants': ['Vortex Grenade', 'Void Wall', 'Void Spike', 'Axion Bolt'],
  'Facet of Dominance': ['Vortex Grenade', 'Storm Grenade', 'Suppressor Grenade', 'Pulse Grenade', 'Magnetic Grenade', 'Arcbolt Grenade'],
}
/** Ces fragments font double emploi avec l'armure exotique, chiffres à l'appui. */
export const DOUBLONS: Readonly<Record<string, readonly string[]>> = {
  // La résistance du fragment tombe de 25 à 15 % quand celle de l'armure est active.
  'conviction-donnee': ['Spark of Resistance'],
}

/** Ce que la pièce réclame avant tout n'existe pas dans le build : elle ne servira presque jamais. */
export const orphelin = (l: readonly Lien[], raisons: readonly Raison[]) => l.some((x) => x[0] === 'v' && (x[3] ?? 2) === 3) && !raisons.some((r) => r.b.some((b) => l.some((x) => x[0] === 'v' && x[2] === b)))

/* ----------------------------------------------------------------------- Composer */

/** Tout build doit tenir debout : la survie compte un peu partout, sans jamais mener le choix. */
export const SURVIE: Piece = { nom: '', liens: [['v', 'sante|resist', 'survivre', 1]], part: 0.8 }
const piece = (p: Pouvoir, part = 0.55): Piece => ({ nom: p.nom, liens: liensPouvoir(p.nomEn), part })

export function composerDoctrine<P extends Pouvoir>(o: { doctrine: DoctrineBase<P>; toutes: readonly DoctrineBase[]; armure: string | null; contexte: readonly Piece[]; habitudes?: Habitudes }): Montage<P> {
  const { doctrine: d, contexte } = o
  const besoin = besoinDans(o.armure, d, o.toutes) ?? {}
  const total = o.habitudes?.n ?? 0
  const usage = (p: Pouvoir) => (total ? (o.habitudes![p.nomEn] ?? 0) / (total + 1) : 0)
  const juger = (p: P, pose: readonly Piece[], poids: number, genre?: Genre): Choix<P> => {
    const { score, raisons } = noter(liensPouvoir(p.nomEn), [...contexte, ...pose, SURVIE])
    const exige = !!genre && !!besoin[genre]?.includes(p.nomEn)
    return { item: p, score: (score + usage(p) * poids) * (orphelin(liensPouvoir(p.nomEn), raisons) ? 0.6 : 1), raisons, exige }
  }
  const permis = (g: Genre): P[] => {
    const l = d[GENRES[g]] as P[]
    if (g === 'super' && besoin.superDe) return l.filter((s) => besoin.superDe!.includes(elementDuSuper(o.toutes, d, s.nomEn) ?? ''))
    return besoin[g] ? l.filter((p) => besoin[g]!.includes(p.nomEn)) : l
  }
  const trier = (l: Choix<P>[]) => l.sort((x, y) => y.score - x.score)

  const sup = trier(permis('super').map((p) => juger(p, [], 7, 'super')))[0]
  if (besoin.superDe) sup.exige = true
  const pose: Piece[] = [piece(sup.item)]
  // Un pouvoir exigé compte dès le départ : les aspects se choisissent autour de lui.
  const reserves = new Map<Genre, Choix<P>>()
  for (const g of ['melee', 'grenade', 'classe'] as const) if (besoin[g]) {
    const c = trier(permis(g).map((p) => juger(p, pose, 4, g)))[0]
    if (c) { reserves.set(g, c); pose.push(piece(c.item)) }
  }

  // Deux aspects qui se nourrissent l'un l'autre, dont celui que l'armure exige.
  let duo: { l: Choix<P>[]; score: number } = { l: [], score: -1 }
  for (let i = 0; i < d.aspects.length; i++) for (let j = i + 1; j < d.aspects.length; j++) {
    const [a, b] = [d.aspects[i], d.aspects[j]]
    if (besoin.aspect && !besoin.aspect.some((n) => n === a.nomEn || n === b.nomEn)) continue
    const l = [juger(a, [...pose, piece(b)], 5, 'aspect'), juger(b, [...pose, piece(a)], 5, 'aspect')]
    const score = l[0].score + l[1].score + ((a.fragments ?? 0) + (b.fragments ?? 0)) * 0.8
    if (score > duo.score) duo = { l: trier(l), score }
  }
  // Un seul des deux est exigé quand la liste offre un choix.
  if (duo.l.every((c) => c.exige)) duo.l[1].exige = false
  pose.push(...duo.l.map((c) => piece(c.item)))

  const choisir = (g: 'melee' | 'grenade' | 'classe') => {
    const deja = reserves.get(g)
    if (deja) return { ...juger(deja.item, pose.filter((p) => p.nom !== deja.item.nom), 4, g), exige: true }
    const c = trier(permis(g).map((p) => juger(p, pose, 4, g)))[0] ?? null
    if (c) pose.push(piece(c.item))
    return c
  }
  const melee = choisir('melee')
  let grenade = choisir('grenade')
  const classe = choisir('classe')
  const saut = trier(permis('saut').map((p) => juger(p, pose, 3, 'saut')))[0] ?? null

  // Fragments un par un : chacun profite de ceux déjà pris.
  const emplacements = duo.l.reduce((n, a) => n + (a.item.fragments ?? 0), 0)
  const fragments: Choix<P>[] = []
  let libre = emplacements
  let grenadeFixe = !!grenade?.exige
  /** La grenade à prendre pour que ce fragment serve : celle déjà choisie, ou une autre si elle est libre. */
  const grenadePour = (f: P): P | null => {
    const l = GRENADES_LIEES[f.nomEn]
    if (!l || (grenade && l.includes(grenade.item.nomEn))) return grenade?.item ?? null
    return grenadeFixe ? null : trier(d.grenades.filter((g) => l.includes(g.nomEn)).map((g) => juger(g, pose, 4)))[0]?.item ?? null
  }
  while (libre > 0) {
    const c = trier(d.fragments.filter((f) => (f.cout ?? 1) <= libre && !fragments.some((x) => x.item.nomEn === f.nomEn) && !DOUBLONS[o.armure ?? '']?.includes(f.nomEn) && (!GRENADES_LIEES[f.nomEn] || grenadePour(f))).map((f) => juger(f, pose, 5)))[0]
    if (!c) break
    if (GRENADES_LIEES[c.item.nomEn]) {
      const g = grenadePour(c.item)
      if (g && g.nomEn !== grenade?.item.nomEn) {
        const i = pose.findIndex((p) => p.nom === grenade?.item.nom)
        if (i >= 0) pose.splice(i, 1, piece(g))
        grenade = juger(g, pose.filter((p) => p.nom !== g.nom), 4, 'grenade')
      }
      grenadeFixe = true
    }
    fragments.push(c)
    libre -= c.item.cout ?? 1
    pose.push(piece(c.item, 0.4))
  }

  // Les raisons définitives, avec tout le build posé.
  const finir = (c: Choix<P>): Choix<P> => ({ ...c, raisons: noter(liensPouvoir(c.item.nomEn), [...contexte, ...pose.filter((p) => p.nom !== c.item.nom), SURVIE]).raisons })
  const tous = [sup, melee, grenade, classe, ...duo.l, ...fragments].filter((c): c is Choix<P> => !!c)
  const direct = tous.map((c) => noter(liensPouvoir(c.item.nomEn), contexte).score).sort((a, b) => b - a)
  const score = direct.reduce((n, s, i) => n + s * [1, 0.8, 0.6, 0.5, 0.4, 0.3][Math.min(i, 5)], 0)
  return { super: finir(sup), melee: melee && finir(melee), grenade: grenade && finir(grenade), classe: classe && finir(classe), saut, aspects: duo.l.map(finir), fragments: fragments.map(finir), emplacements, score }
}

export const pouvoirsDe = <P extends Pouvoir>(m: Montage<P>): Choix<P>[] => [m.super, m.melee, m.grenade, m.classe, ...m.aspects, ...m.fragments].filter((c): c is Choix<P> => !!c)
export const pieceDe = piece

/** La doctrine qui sert le mieux ces exotiques, parmi celles où l'armure marche. */
export function classerDoctrines<P extends Pouvoir>(o: { classe: string; toutes: readonly DoctrineBase<P>[]; armure: string | null; contexte: readonly Piece[]; habitudes: Readonly<Record<string, Habitudes>>; /** Élément de l'arme exotique. */ element?: string | null; /** Builds de créateurs avec cette armure, par élément de doctrine. */ joues?: Readonly<Record<string, number>> }) {
  return o.toutes.filter((d) => d.classe === o.classe).flatMap((d) => {
    const besoin = besoinDans(o.armure, d, o.toutes)
    if (!besoin) return []
    const montage = composerDoctrine({ doctrine: d, toutes: o.toutes, armure: o.armure, contexte: o.contexte, habitudes: o.habitudes[d.slug] })
    const joues = o.joues?.[d.element] ?? 0
    const score = montage.score + (besoin.prefere?.includes(d.element) ? 7 : 0) + (o.element === d.element ? 5 : 0) + Math.min(joues, 3) * 3
      // Prismatique a un peu de tout : à égalité, la doctrine d'un seul élément fait mieux.
      - (d.element === 'Prismatique' ? 2 : 0)
    return [{ doctrine: d, montage, score, prefere: !!besoin.prefere?.includes(d.element), joues }]
  }).sort((a, b) => b.score - a.score)
}

/* ----------------------------------------------------------------------- Artefact */

export interface Attribut { nom: string; nomEn: string; armes: string[]; elements: string[] }
export interface ChoixAttribut<A extends Attribut = Attribut> { mod: A; colonne: number; score: number; raisons: Raison[] }

/** Les attributs qui servent à ce build, du plus utile au moins utile. */
export function attributsPour<A extends Attribut>(colonnes: readonly { mods: readonly A[] }[], contexte: readonly Piece[]): ChoixAttribut<A>[] {
  return colonnes.flatMap((c, colonne) => c.mods.map((mod) => {
    const liens = LIENS_ARTEFACTS[mod.nomEn] ?? []
    const { score, raisons } = noter(liens, [...contexte, { ...SURVIE, part: 1 }])
    // Un attribut tout entier suspendu à une condition que le build ne remplit pas passe après les autres.
    const conditions = liens.filter((l) => l[0] === 'v')
    const remplie = !conditions.length || raisons.some((r) => r.b.some((b) => conditions.some((x) => x[2] === b)))
    return { mod, colonne, score: remplie ? score : score * 0.35, raisons }
  })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score || a.colonne - b.colonne)
}
