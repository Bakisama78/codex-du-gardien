/**
 * Le moteur des associations.
 *
 * Une seule règle : deux pièces vont ensemble quand l'une donne ce dont l'autre
 * se sert. Chaque lien garde les deux phrases qui l'expliquent, pour que le site
 * dise pourquoi avec des mots, et se taise quand il n'y a rien à dire.
 *
 * Ce fichier n'importe que les tables écrites à la main : les scripts de
 * vérification peuvent donc s'en servir tel quel.
 */
import { LIENS_ARMES } from '../data/liens/armes.ts'
import { LIENS_ARMURES } from '../data/liens/armures.ts'
import { ESPRITS, type Esprit } from '../data/liens/esprits.ts'
import { ELEMENTS_EN_PLUS, EXCLUS, FONDERIES, PAIRES, RESERVES } from '../data/liens/paires.ts'
import { LIENS_SETS } from '../data/liens/sets.ts'
import { THEMES } from '../data/liens/themes.ts'
import type { Lien } from '../data/liens/types.ts'

/** Ce qu'il faut savoir d'une arme pour la comparer. */
export interface FicheArme { slug: string; type: string; element: string | null; munition: string | null }

/** Une raison, vue des deux côtés. `a` parle de la première pièce, `b` de la seconde. */
export interface Raison {
  /** Clé du thème (voir THEMES), ou « duo » pour une interaction propre à ces deux pièces. */
  theme: string
  poids: number
  a: string[]
  b: string[]
  /** Quand la première pièce est prise dans un build : laquelle. */
  de?: string
}
export interface Couple { score: number; raisons: Raison[]; reserve?: string }

/** En dessous, le lien est trop mince pour être montré. */
export const SEUIL = 3.4

/* ---------------------------------------------------------------- Comparer */

const estTrait = (k: string) => /^(?:[temf]:|\*$)/.test(k)
/** Un genre d'arme et un geste à la fois (« un fusil d'éclaireur qui vise la tête ») : le geste fait la note. */
const gesteDe = (k: string) => k.split('|')[0].split('+').find((p) => !estTrait(p))

/** Ce que vaut « donne x » face à « se sert de y » : 1 si c'est la même chose, moins si l'un entraîne l'autre. */
function rapport(donne: string, sert: string) {
  let best = 0
  let theme = ''
  const besoins = sert.split('|')
  for (const d of donne.split('|')) {
    for (const s of besoins) {
      // Frapper plus fort aide à tuer au corps à corps, mais moins que frapper plus souvent.
      const f = d === s ? (s === 'coup' && besoins.length > 1 ? 0.7 : 1) : THEMES[d]?.implique?.[s] ?? 0
      if (f > best) { best = f; theme = s }
    }
  }
  return { facteur: best, theme }
}

/** Les éléments d'une arme. « * » veut dire : celui que tu veux. */
export const elementsDe = (w: FicheArme) => ELEMENTS_EN_PLUS[w.slug] ?? (w.element ? [w.element] : [])

/** L'arme peut-elle tirer dans cet élément ? C'est ce qui la rattache à une doctrine. */
export const armeDeDoctrine = (w: FicheArme, element: string) => elementsDe(w).some((e) => e === element || e === '*')

/** Une armure réclame un genre d'arme : cette arme en est-elle ? Rend le poids du trait, ou 0. */
function traitDe(cle: string, w: FicheArme, donne: readonly Lien[]): number {
  let best = 0
  for (const choix of cle.split('|')) {
    let poids = 0
    let geste = 0
    let ok = true
    for (const p of choix.split('+')) {
      const v = p.slice(2)
      if (p === '*') poids = Math.max(poids, 1)
      else if (p.startsWith('t:')) { if (w.type === v) poids = Math.max(poids, 3); else ok = false }
      else if (p.startsWith('f:')) { if (FONDERIES[v]?.includes(w.slug)) poids = Math.max(poids, 3); else ok = false }
      else if (p.startsWith('m:')) { if (w.munition === v) poids = Math.max(poids, 1.5); else ok = false }
      else if (p === 'e:*') { if (elementsDe(w).some((e) => e !== 'Cinétique')) poids = Math.max(poids, 1.5); else ok = false }
      else if (p.startsWith('e:')) { if (elementsDe(w).includes(v)) poids = Math.max(poids, 2); else ok = false }
      else {
        geste = Math.max(0, ...donne.filter(([sens]) => sens === 'd').map(([, k, , f = 2]) => f * rapport(k, p).facteur))
        if (!geste) ok = false
      }
    }
    if (ok) best = Math.max(best, geste || poids)
  }
  return best
}

/** Le thème affiché quand une armure réclame un genre d'arme. */
export const themeTrait = (cle: string) => (cle === '*' ? 'toutes' : cle.startsWith('t:') || cle.startsWith('f:') ? 'type' : cle.startsWith('m:') ? 'munitions' : 'element')

interface Brut { theme: string; poids: number; a: string; b: string; sens: string; de?: string }

/** Tous les liens entre deux listes. `w` : la fiche de l'arme quand `A` en est une. */
function croiser(A: readonly Lien[], B: readonly Lien[], w?: FicheArme): Brut[] {
  const out: Brut[] = []
  for (const [sensB, kb, pb, fb = 2, si] of B) {
    if (si && !(w && traitDe(si, w, A))) continue
    if (estTrait(kb)) {
      const poids = w && sensB === 'v' ? traitDe(kb, w, A) : 0
      const geste = gesteDe(kb)
      if (poids) out.push({ theme: geste ?? themeTrait(kb), poids: poids * fb, a: '', b: pb, sens: 'trait' })
      continue
    }
    for (const [sensA, ka, pa, fa = 2] of A) {
      if (estTrait(ka)) continue
      if (sensA === 'd' && sensB === 'v') {
        const r = rapport(ka, kb)
        if (r.facteur) out.push({ theme: r.theme, poids: fa * fb * r.facteur, a: pa, b: pb, sens: '>' })
      } else if (sensA === 'v' && sensB === 'd') {
        const r = rapport(kb, ka)
        if (r.facteur) out.push({ theme: r.theme, poids: fa * fb * r.facteur, a: pa, b: pb, sens: '<' })
      } else if (sensA === 'v' && sensB === 'v') {
        // Les deux se nourrissent du même geste : ils avancent ensemble, sans se donner l'un à l'autre.
        const r = rapport(ka, kb)
        if (r.facteur === 1) out.push({ theme: r.theme, poids: fa * fb * 0.4, a: pa, b: pb, sens: '=' })
      }
    }
  }
  return out
}

/** Un thème ne compte qu'une fois : sa meilleure raison, plus un peu de l'autre sens quand la boucle est bouclée. */
function resumer(bruts: Brut[]): { score: number; raisons: Raison[] } {
  const parTheme = new Map<string, Brut[]>()
  for (const x of bruts) {
    const l = parTheme.get(x.theme) ?? []
    l.push(x)
    parTheme.set(x.theme, l)
  }
  const raisons: Raison[] = []
  const dit = new Set<string>()
  const groupes = [...parTheme.entries()].map(([theme, l]) => ({ theme, l: l.sort((x, y) => y.poids - x.poids) })).sort((x, y) => y.l[0].poids - x.l[0].poids)
  for (const { theme, l } of groupes) {
    // La même phrase ne justifie pas deux thèmes (« grenade, mêlée et classe »).
    const libres = l.filter((x) => !dit.has(x.b) && (!x.a || !dit.has(x.a)))
    const [un] = libres
    if (!un) continue
    const deux = un.sens === 'trait' ? undefined : libres.find((x) => x.de === un.de && x.sens !== un.sens && x.sens !== '=' && un.sens !== '=')
    const a = [...new Set([un.a, deux?.a ?? ''].filter(Boolean))]
    const b = [...new Set([un.b, deux?.b ?? ''].filter(Boolean))]
    for (const p of [...a, ...b]) dit.add(p)
    raisons.push({ theme, poids: un.poids + (deux ? deux.poids * 0.4 : 0), a, b, ...(un.de === undefined ? {} : { de: un.de }) })
  }
  raisons.sort((x, y) => y.poids - x.poids)
  const part = [1, 0.6, 0.4, 0.2]
  return { score: raisons.slice(0, 4).reduce((n, r, i) => n + r.poids * part[i], 0), raisons: raisons.filter((r) => r.poids >= 1.5).slice(0, 3) }
}

/* -------------------------------------------------------- Une pièce et un build */

/** Une pièce déjà posée dans le build. `part` : ce qu'elle pèse dans le choix des suivantes. */
export interface Piece { nom: string; liens: readonly Lien[]; arme?: FicheArme; part?: number }

/** Ce qu'un pouvoir, un attribut ou un bonus de set apporte à un build déjà commencé. */
export function noter(liens: readonly Lien[], contexte: readonly Piece[]): Couple {
  const bruts = contexte.flatMap((p) => croiser(p.liens, liens, p.arme).map((x) => ({ ...x, poids: x.poids * (p.part ?? 1), de: p.nom })))
  return resumer(bruts)
}

const FAMILLES: Record<string, string> = { Solaire: 'solaires', Abyssal: 'abyssales', 'Cryo-électrique': 'cryo-électriques', Stase: 'stasiques', Filobscur: 'filobscures', Cinétique: 'cinétiques', '*': "de l'élément de ton Super", Principale: 'à munitions principales', Spéciale: 'à munitions spéciales', Lourde: 'à munitions lourdes' }
/** « solaires », « filobscures »… : l'élément d'une doctrine, accordé avec « armes ». */
export const famillePlurielle = (element: string) => FAMILLES[element] ?? element
/** Une clé en français : « Radiance », « armes solaires », « Glaive ». */
export const nomCle = (k: string): string => {
  if (k === '*') return 'toutes les armes'
  if (k.includes('+')) return k.split('+').map(nomCle).join(', ')
  if (k.startsWith('t:')) return k.slice(2)
  if (k.startsWith('f:')) return `armes ${k.slice(2)}`
  if (estTrait(k)) return `armes ${FAMILLES[k.slice(2)] ?? k.slice(2)}`
  return THEMES[k]?.nom ?? k
}

const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
/** Une raison en toutes lettres : ce que fait la pièce proposée, puis la pièce du build qui la fait marcher. */
export const dire = (r: Raison) => `${majuscule(r.b[0])}.${r.de && r.a.length ? ` Avec ${r.de} : ${r.a[0]}.` : ''}`

/** Les liens d'une armure qui existent vraiment avec ces armes (« Restauration », mais avec une arme solaire). */
export const liensActifs = (liens: readonly Lien[], armes: readonly FicheArme[]) => liens.filter(([, , , , si]) => !si || armes.some((w) => traitDe(si, w, LIENS_ARMES[w.slug] ?? [])))

/* ------------------------------------------------------- Arme et armure */

const cleDuo = (arme: string, armure: string) => `${arme}+${armure}`
const DUOS = new Map(PAIRES.map((p) => [cleDuo(p.arme, p.armure), p.phrase]))
const LIMITES = new Map(RESERVES.map((p) => [cleDuo(p.arme, p.armure), p.phrase]))
const INTERDITS = new Set(EXCLUS.map(([a, b]) => cleDuo(a, b)))

/** Les bonus qui valent pour n'importe quelle arme ne disent rien de ce duo-ci : ils ne comptent pas dans la note. */
const sansPartout = (l: readonly Lien[]) => l.filter(([, k]) => k !== '*')

export function coupleArmeArmure(w: FicheArme, armure: string): Couple {
  if (INTERDITS.has(cleDuo(w.slug, armure))) return { score: 0, raisons: [] }
  const r = resumer(croiser(LIENS_ARMES[w.slug] ?? [], sansPartout(LIENS_ARMURES[armure] ?? []), w))
  const duo = DUOS.get(cleDuo(w.slug, armure))
  const raisons = duo ? [{ theme: 'duo', poids: 14, a: [duo], b: [] }, ...r.raisons.slice(0, 2)] : r.raisons
  return { score: r.score * (duo ? 0.4 : 1) + (duo ? 14 : 0), raisons, reserve: LIMITES.get(cleDuo(w.slug, armure)) }
}

/** Les armures dont le bonus vaut pour toutes les armes, et la phrase qui le dit. */
export function bonusPartout(armure: string): { phrase: string; force: number } | null {
  const l = (LIENS_ARMURES[armure] ?? []).filter(([sens, k]) => sens === 'v' && k === '*').sort((x, y) => (y[3] ?? 2) - (x[3] ?? 2))[0]
  return l ? { phrase: l[2], force: l[3] ?? 2 } : null
}

export type Classe = 'chasseur' | 'titan' | 'arcaniste'
export interface CoupleEsprit extends Couple { esprit: Esprit }

/** Les deux esprits qui servent le mieux une arme, un par colonne. */
export function espritsPour(w: FicheArme, classe: Classe): CoupleEsprit[] {
  return ([1, 2] as const).flatMap((colonne) => ESPRITS
    .filter((e) => e.colonne === colonne && e.classes.includes(classe))
    .map((esprit) => ({ esprit, ...resumer(croiser(LIENS_ARMES[w.slug] ?? [], sansPartout(esprit.liens), w)) }))
    .sort((x, y) => y.score - x.score)
    .slice(0, 1)
    .filter((x) => x.score >= SEUIL))
}

/* ------------------------------------------------------------------ Sets */

export interface CoupleSet extends Couple { pieces: 2 | 4 }

/** Ce qu'un bonus de set apporte à une pièce. Chaque palier est noté à part : 2 pièces se combinent. */
export function coupleSet(liens: readonly Lien[], set: string, w?: FicheArme): CoupleSet[] {
  return ([2, 4] as const).map((pieces) => {
    const l = (LIENS_SETS[set] ?? []).filter((x) => x[0] === pieces).map(([, ...reste]) => reste as unknown as Lien)
    return { pieces, ...resumer(croiser(liens, sansPartout(l), w)) }
  })
}
export const liensArme = (slug: string) => LIENS_ARMES[slug] ?? []
export const liensArmure = (slug: string) => LIENS_ARMURES[slug] ?? []

/** Les bonus de set utiles à tout le monde, du plus fort au plus discret. */
export const setsPartout = Object.entries(LIENS_SETS).flatMap(([slug, l]) => l.filter((x) => x[1] === 'v' && x[2] === '*').map((x) => ({ slug, pieces: x[0], phrase: x[3], force: x[4] ?? 2 }))).sort((x, y) => y.force - x.force)
