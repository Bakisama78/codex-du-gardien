/**
 * Combien ça tape : les bonus d'un build, rangés par famille.
 *
 * Dans le jeu, deux bonus de la même famille ne s'additionnent pas toujours :
 *  - bonus renforçants (Radiance, faille, Source de radiance…), surcharges d'arme
 *    et affaiblissements : seul le plus fort de chaque famille compte ;
 *  - stat, bonus de l'arme elle-même et bonus « à part » : ils se multiplient ;
 *  - bonus de mêlée : ils s'ajoutent entre eux, puis la stat Mêlée multiplie le tout
 *    (annonce de Bungie du 19 juin 2025, vérifiée sur un build réel) ;
 *  - bonus de grenade ou de Super : la règle n'est pas publiée. On donne les deux
 *    bornes au lieu d'en choisir une.
 */
import { DEGATS, EXCLUSIFS, type Coup } from '../data/liens/degats.ts'
import { liensActifs, type FicheArme } from './liens.ts'
import { effetsDe, modsDeFiche, piecesDe, pouvoirsDeFiche, type Fiche } from './fiche.ts'

export type Famille = 'stat' | 'renforcant' | 'surcharge' | 'affaiblissement' | 'apart' | 'competence'
export interface PartCalcul { nom: string; v: number; e?: string; c?: string; f: Famille }
export interface Ecarte extends PartCalcul { a: string }
export interface Calcul { coup: Coup; label: string; arme?: string; parts: PartCalcul[]; ecartes: Ecarte[]; min: number; max: number }
interface Buff { t: string; s?: string; e: string; v?: string; c?: string }
export interface Bonus { cat: string; nom: string; nomEn: string; effets: Buff[] }

/** Ces fragilités-là s'ajoutent à l'affaiblissement : les relevés le disent. */
/** Plus de coups et pas des coups plus forts, ou un bonus lié à la cible : ceux-là se multiplient avec les autres. */
const A_PART = ['Stabilisateurs de géomagnétisme', 'Hurlement de la tempête', 'Tremblement glaciaire']
const HORS_AFFAIBLISSEMENT = ['Culte de la force', 'Ténèbres cautérisées', 'Arbalète']
/** Une seule de ces familles à la fois : la plus forte. */
const UNIQUES: readonly Famille[] = ['renforcant', 'surcharge', 'affaiblissement']
export const FAMILLES: Record<Famille, string> = {
  stat: 'Stat', renforcant: 'Bonus renforçant', surcharge: "Surcharge d'arme", affaiblissement: 'Affaiblissement', apart: 'Se multiplie', competence: 'Bonus de compétence',
}
export const LABELS: Record<Coup, string> = { arme: "Dégâts d'arme", melee: 'Dégâts de mêlée', grenade: 'Dégâts de grenade', super: 'Dégâts de Super' }

export function familleDe(nom: string, b: Buff, coup: Coup): Famille {
  if (b.s === 'emp') return 'renforcant'
  if (b.s === 'surge') return 'surcharge'
  if (b.t === 'deb' || b.t === 'effet') return HORS_AFFAIBLISSEMENT.includes(nom) ? 'apart' : 'affaiblissement'
  return coup === 'arme' || A_PART.includes(nom) ? 'apart' : 'competence'
}

/** Ce qu'une stat ajoute aux dégâts, contre l'environnement. */
export function bonusStat(coup: Coup, points: number, munition: string | null): { v: number; c: string } | null {
  if (coup === 'arme') {
    if (munition === 'Lourde') return points > 100 ? { v: (points - 100) * 0.1, c: 'contre les mini-boss et les boss' } : { v: points * 0.15, c: 'contre les ennemis mineurs et majeurs' }
    return points >= 200 ? { v: 15, c: 'contre tous les ennemis' } : { v: Math.min(points, 100) * 0.15, c: 'contre les ennemis mineurs et majeurs' }
  }
  if (points <= 100) return null
  return { v: (points - 100) * { melee: 0.3, grenade: 0.65, super: 0.45 }[coup], c: 'pour les points au-dessus de 100' }
}

const produit = (l: readonly PartCalcul[]) => l.reduce((x, p) => x * (1 + p.v / 100), 1)
const rond = (n: number) => Math.round(n * 100) / 100

/** Applique les règles de cumul à une liste de bonus. */
export function cumuler(coup: Coup, toutes: readonly PartCalcul[]): Pick<Calcul, 'parts' | 'ecartes' | 'min' | 'max'> {
  let parts = [...toutes].sort((a, b) => b.v - a.v)
  const ecartes: Ecarte[] = []
  for (const f of UNIQUES) {
    const [fort, ...reste] = parts.filter((p) => p.f === f)
    for (const p of reste) ecartes.push({ ...p, a: fort.nom })
    if (reste.length) parts = parts.filter((p) => p.f !== f || p === fort)
  }
  for (const [a, b] of EXCLUSIFS) {
    const pa = parts.find((p) => p.nom === a), pb = parts.find((p) => p.nom === b)
    if (pa && pb) { const [fort, faible] = pa.v >= pb.v ? [pa, pb] : [pb, pa]; ecartes.push({ ...faible, a: fort.nom }); parts = parts.filter((p) => p !== faible) }
  }
  const comp = parts.filter((p) => p.f === 'competence')
  const autres = produit(parts.filter((p) => p.f !== 'competence'))
  const ajoutes = autres * (1 + comp.reduce((n, p) => n + p.v, 0) / 100)
  const max = coup === 'melee' ? ajoutes : autres * produit(comp)
  const min = coup === 'arme' ? max : ajoutes
  const ordre: Famille[] = ['competence', 'apart', 'affaiblissement', 'renforcant', 'surcharge', 'stat']
  return { parts: parts.sort((a, b) => ordre.indexOf(a.f) - ordre.indexOf(b.f) || b.v - a.v), ecartes, min: rond(min), max: rond(max) }
}

const NIVEAUX = [0, 10, 17, 22, 25]
const ELEMENT_MOD: Record<string, string> = { abyssale: 'Abyssal', cinétique: 'Cinétique', 'cryo-électrique': 'Cryo-électrique', filobscure: 'Filobscur', solaire: 'Solaire', stasique: 'Stase' }

/** Un bonus écrit à la main dans la fiche d'un build : même tri que les autres. */
export const familleEcrite = (p: { nom: string; emp?: boolean; deb?: boolean; surge?: boolean; stat?: boolean }, coup: Coup | null): Famille =>
  p.stat ? 'stat' : p.surge ? 'surcharge' : familleDe(p.nom, { t: p.deb ? 'deb' : '', s: p.emp ? 'emp' : undefined, e: '' }, coup ?? 'melee')

/** Tous les calculs d'un build : un par arme exotique ou principale, puis mêlée, grenade et Super. */
export function calculer(f: Fiche, bonus: readonly Bonus[]): Calcul[] {
  const noms = new Map<string, Set<string>>([
    ['arme', new Set(f.armes.map((a) => a.nom))],
    ['armure', new Set(f.armure ? [f.armure.nom] : [])],
    ['esprit', new Set(f.esprits)],
    ['artefact', new Set(f.attributs.map((a) => a.nom))],
    ['doctrine', new Set(pouvoirsDeFiche(f).map((p) => p.nom))],
    ['classe', new Set(pouvoirsDeFiche(f).map((p) => p.nom))],
  ])
  const effets = effetsDe(piecesDe(f))
  // Radiance n'est pas un pouvoir : elle compte dès qu'une pièce la donne.
  if (effets.has('radiance')) noms.get('doctrine')!.add('Radiance')
  if (f.doctrine?.element === 'Prismatique') noms.get('doctrine')!.add('Transcendance')
  const fiche = (cat: string, nom: string) => bonus.find((b) => b.cat === cat && b.nom === nom)
  const portes = pouvoirsDeFiche(f).map((p) => p.nomEn)
  const vise = (si: string | undefined, arme?: FicheArme) => !si || (!!arme && liensActifs([['v', '*', '', 1, si]], [arme]).length > 0)

  const pour = (coup: Coup, arme?: FicheArme & { nom: string }): Calcul | null => {
    const l: PartCalcul[] = []
    for (const [cat, nom, effet, v, coups, r] of DEGATS) {
      if (!(Array.isArray(coups) ? coups.includes(coup) : coups === coup)) continue
      const b = fiche(cat, nom)
      if (!b || !(cat === 'esprit' ? f.esprits.includes(b.nomEn) : noms.get(cat)?.has(nom))) continue
      // Le bonus d'une arme ne vaut que pour elle, sauf l'affaiblissement qu'elle pose.
      const e = b.effets.find((x) => x.e.startsWith(effet))
      if (!e) continue
      if (cat === 'arme' && coup === 'arme' && nom !== arme?.nom && e.t !== 'deb') continue
      if (coup === 'arme' ? !vise(r?.si, arme) : !!r?.si && !f.armes.some((a) => vise(r.si, a))) continue
      if (r?.avec && !r.avec.split('|').some((k) => effets.has(k))) continue
      if (r?.pour && !r.pour.some((n) => portes.includes(n))) continue
      const par = nom === 'Radiance' ? effets.get('radiance')?.[0] : undefined
      l.push({ nom, v, e: e.e, c: par ? `donnée par ${par} ; ${e.c}` : e.c, f: familleDe(nom, e, coup) })
    }
    if (coup === 'arme' && arme) {
      const n = modsDeFiche(f).filter((m) => ELEMENT_MOD[m.nom.replace("Surcharge d'arme ", '')] === arme.element && m.nom.startsWith("Surcharge d'arme ")).length
      if (n) l.push({ nom: `Surcharge d'arme ×${Math.min(n, 3)}`, v: NIVEAUX[Math.min(n, 3)], c: "avec de la charge d'armure", f: 'surcharge' })
    }
    const cle = coup === 'arme' ? 'armes' : coup
    const points = f.stats[cle] ?? 0
    const s = bonusStat(coup, points, arme?.munition ?? null)
    if (s && s.v > 0) l.push({ nom: `${{ armes: 'Armes', melee: 'Mêlée', grenade: 'Grenade', super: 'Super' }[cle]} à ${points}`, v: Math.round(s.v * 10) / 10, c: s.c, f: 'stat' })
    if (!l.some((p) => p.f !== 'stat')) return null
    return { coup, label: LABELS[coup], ...(arme ? { arme: arme.nom } : {}), ...cumuler(coup, l) }
  }
  return [...f.armes.map((a) => pour('arme', a)), pour('melee'), pour('grenade'), pour('super')].filter((c): c is Calcul => !!c)
}
