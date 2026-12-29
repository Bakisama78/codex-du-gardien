/**
 * La relecture d'un build : ce qui manque, ce qui ne sert à rien ici, ce qui
 * fait double emploi. Elle ne change jamais le build ; elle dit quoi essayer
 * et pourquoi, avec des mots.
 */
import { ELEMENTS_EN_PLUS } from '../data/liens/paires.ts'
import { BONUS, MALUS, OBJETS, THEMES } from '../data/liens/themes.ts'
import { effetsDe, modsDeFiche, piecesDe, pouvoirsDeFiche, type Fiche } from './fiche.ts'
import { dire, noter, type Piece } from './liens.ts'
import { besoinDans, DOUBLONS, elementDuSuper, GRENADES_LIEES, liensPouvoir, orphelin, SURVIE, type DoctrineBase, type Pouvoir } from './montage.ts'

export type Genre = 'manque' | 'echange' | 'doublon' | 'attention'
export interface Remarque { genre: Genre; titre: string; texte: string; /** Du plus gênant (3) au simple détail (1). */ poids: 1 | 2 | 3 }

const FAMILLE_MOD: Record<string, string> = {
  abyssal: 'Abyssal', abyssale: 'Abyssal', abyssales: 'Abyssal', cinetique: 'Cinétique', cinetiques: 'Cinétique', 'cryo-electrique': 'Cryo-électrique', 'cryo-electriques': 'Cryo-électrique',
  filobscur: 'Filobscur', filobscure: 'Filobscur', filobscures: 'Filobscur', solaire: 'Solaire', solaires: 'Solaire', stasique: 'Stase', stasiques: 'Stase',
}
const plier = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
/** Mods qui ne servent qu'aux armes d'un élément. */
const MODS_D_ARME = /^(Siphon|Surcharge d'arme|Ravitailleur|Pillage|Dextérité aux armes|Dextérité|Génération de munitions|Étui|Ciblage) (\S+)$/
const HARMONIQUES = ['harmonieux', 'harmonique', 'harmoniques']

/** Ce qu'apporte un mod en double : premier, deuxième, troisième. Seuls les petits gains sont listés. */
const RENDEMENT: Record<string, { gains: [string, string]; quoi: string }> = {
  Innervation: { gains: ['10 %', '3 %'], quoi: "d'énergie de grenade par orbe" },
  Tonique: { gains: ['10 %', '3 %'], quoi: "d'énergie de mêlée par orbe" },
  Isolation: { gains: ['4 %', '1 %'], quoi: "d'énergie de classe par orbe" },
  'Orbes de remise en état': { gains: ['10 %', '3 %'], quoi: "d'énergie par orbe" },
  Manuel: { gains: ['1 %', '0,4 %'], quoi: 'de Super par frag de mêlée' },
  'Cendres utiles': { gains: ['1 %', '0,4 %'], quoi: 'de Super par frag à la grenade' },
  'Dilatation du temps': { gains: ['5 s', '3 s'], quoi: "de charge d'armure en plus" },
}
/** Mods qui ne font rien sans charge d'armure. */
const AVEC_CHARGE = /^(Source d|Surcharge d'arme|Réamorçage|Coup de grâce (?:spécial|rempart|sain|explosif|double|utilitaire|bienveillant|rechargeur|de restauration)|Consolidation|Dilatation du temps|Rechargé$)/
const FAIT_CHARGE = /^(Siphon|Main lourde|Puissance de feu|Faucheur|Charge élémentaire|Surcharge de surbouclier|Finition énergique|Amis puissants)/

/** Deux effets que le jeu ne cumule pas, relevés un par un. */
const SANS_CUMUL: readonly { a: string; b: string; texte: string }[] = [
  { a: 'Dielectric', b: 'Tempest Strike', texte: "Les Charges éclair données en tuant une cible sous Secousse ne s'additionnent pas : une seule des deux sources compte à la fois." },
]
/** Les stats qu'un pouvoir remplit déjà tout seul. */
const PLEIN: Record<string, { stat: 'melee' | 'grenade'; mod: string; nom: string }> = {
  "Gambler's Dodge": { stat: 'melee', mod: 'Rayonnement', nom: 'mêlée' },
}

/** Ces effets-là, un build les a ou ne les a pas. Le reste (frags, orbes, mêlée…) arrive toujours un peu. */
const STATUTS = new Set<string>([...BONUS, ...MALUS, ...OBJETS])
const ARME_DE: Record<string, string> = { Cinétique: 'cinétique', 'Cryo-électrique': 'cryo-électrique', Solaire: 'solaire', Abyssal: 'abyssale', Stase: 'stasique', Filobscur: 'filobscure' }

const liste = (l: readonly string[], mot = 'et') => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ${mot} ${l[l.length - 1]}`)

export function reviser(f: Fiche, toutes: readonly DoctrineBase[]): Remarque[] {
  const out: Remarque[] = []
  const pieces = piecesDe(f)
  const effets = effetsDe(pieces)
  const d = f.doctrine
  const mods = modsDeFiche(f)
  const noms = mods.map((m) => m.nom)
  /** Un des effets réclamés existe-t-il ailleurs dans le build ? Un effet qui en entraîne un autre compte. */
  const present = (cle: string, nom: string) => cle.split('|').some((k) => !STATUTS.has(k) || [...effets].some(([e, qui]) => (e === k || (THEMES[e]?.implique?.[k] ?? 0) >= 0.5) && qui.some((q) => q !== nom)))
  const sans = (nom: string): Piece[] => [...pieces.filter((p) => p.nom !== nom), SURVIE]

  /* L'armure exotique d'abord : sans ce qu'elle réclame, elle ne fait rien. */
  if (f.armure && d) {
    const b = besoinDans(f.armure.slug, d, toutes)
    if (!b) out.push({ genre: 'attention', poids: 3, titre: `${f.armure.nom} ne marche pas avec cette doctrine`, texte: 'Aucun pouvoir de cette doctrine ne déclenche son attribut.' })
    else {
      const a = { super: [f.super], melee: [f.melee], grenade: [f.grenade], classe: [f.classe], aspect: f.aspects } as const
      const tous = [...d.supers, ...d.melees, ...d.grenades, ...d.capaciteClasse, ...d.aspects]
      for (const [k, l] of Object.entries(a) as [keyof typeof a, readonly (Pouvoir | null)[]][]) {
        const veut = b[k]
        const pose = l.filter((p): p is Pouvoir => !!p)
        if (!veut || !pose.length || pose.some((p) => veut.includes(p.nomEn))) continue
        const dispo = veut.map((n) => tous.find((p) => p.nomEn === n)?.nom).filter((n): n is string => !!n)
        out.push({ genre: 'attention', poids: 3, titre: `${f.armure.nom} attend un autre pouvoir`, texte: `Son attribut se déclenche avec ${dispo.slice(0, 3).join(' ou ')}. Ici, c'est ${liste(pose.map((p) => p.nom))} qui est équipé.` })
      }
    }
  }

  /* Fragments : emplacements libres, puis ceux qui n'ont rien à se mettre sous la dent. */
  if (d && f.aspects.length === 2) {
    const place = f.aspects.reduce((n, a) => n + (a.fragments ?? 0), 0)
    const pris = f.fragments.reduce((n, a) => n + (a.cout ?? 1), 0)
    const doublons = DOUBLONS[f.armure?.slug ?? ''] ?? []
    /** Déjà conseillés plus haut : une autre idée vaut mieux qu'une répétition. */
    const dits = new Set<string>()
    const candidats = (contexte: readonly Piece[], max: number) => d.fragments
      .filter((x) => (x.cout ?? 1) <= max && !f.fragments.some((y) => y.nomEn === x.nomEn) && !doublons.includes(x.nomEn) && !dits.has(x.nomEn) && (!GRENADES_LIEES[x.nomEn] || GRENADES_LIEES[x.nomEn].includes(f.grenade?.nomEn ?? '')))
      .map((x) => { const n = noter(liensPouvoir(x.nomEn), contexte); return { x, ...n, seul: orphelin(liensPouvoir(x.nomEn), n.raisons) } })
      .filter((c) => !c.seul && c.raisons.length).sort((a, b) => b.score - a.score)
    const libre = place - pris
    if (libre > 0) {
      const [m] = candidats([...pieces, SURVIE], libre)
      if (m) dits.add(m.x.nomEn)
      out.push({ genre: 'manque', poids: 2, titre: libre > 1 ? `${libre} emplacements de fragment libres` : 'Un emplacement de fragment libre', texte: m ? `${m.x.nom} y serait à sa place : ${bas(dire(m.raisons[0]))}` : 'Un fragment de plus, même simple, vaut mieux que rien.' })
    }
    for (const x of f.fragments) {
      if (doublons.includes(x.nomEn)) { out.push({ genre: 'doublon', poids: 2, titre: `${x.nom} perd sa force avec ${f.armure!.nom}`, texte: "Les deux donnent de la résistance, et le fragment passe de 25 à 15 % quand l'armure est active. Un autre fragment rapporterait plus." }); continue }
      const lies = GRENADES_LIEES[x.nomEn]
      if (lies && f.grenade && !lies.includes(f.grenade.nomEn)) { out.push({ genre: 'attention', poids: 2, titre: `${x.nom} ne change rien à ta grenade`, texte: `Il agit sur ${liste(d.grenades.filter((g) => lies.includes(g.nomEn)).map((g) => g.nom))}, pas sur ${f.grenade.nom}.` }); continue }
      const l = liensPouvoir(x.nomEn)
      const n = noter(l, sans(x.nom))
      if (!l.length || !orphelin(l, n.raisons)) continue
      const veut = l.find((y) => y[0] === 'v' && (y[3] ?? 2) === 3)!
      if (present(veut[1], x.nom)) continue
      const [m] = candidats(sans(x.nom), libre + (x.cout ?? 1))
      if (!m || m.score < n.score + 3) continue
      dits.add(m.x.nomEn)
      out.push({ genre: 'echange', poids: 2, titre: `${x.nom} sert peu ici`, texte: `Il fait ceci : ${bas(veut[2])}. Rien d'autre dans ce build ne donne cet effet (${liste(veut[1].split('|').map((k) => THEMES[k]?.nom ?? k), 'ou')}). À essayer à la place, ${m.x.nom} : ${bas(dire(m.raisons[0]))}` })
    }
  }

  /* Mods d'un élément que personne ne porte. */
  const elements = new Set(f.armes.flatMap((a) => ELEMENTS_EN_PLUS[a.slug] ?? [a.element]))
  const elSuper = d && f.super ? elementDuSuper(toutes, d, f.super.nomEn) : null
  const vus = new Set<string>()
  for (const m of mods) {
    const r = m.nom.match(MODS_D_ARME)
    if (!r || vus.has(m.nom) || f.armes.length < 3) continue
    vus.add(m.nom)
    const el = HARMONIQUES.includes(r[2]) ? elSuper : FAMILLE_MOD[plier(r[2])]
    if (!el || elements.has(el)) continue
    out.push({ genre: 'echange', poids: 3, titre: `${m.nom} n'a pas d'arme à servir`, texte: `${HARMONIQUES.includes(r[2]) ? `Il suit l'élément du Super (${el})` : `Il ne marche qu'avec une arme ${ARME_DE[el]}`}, et aucune des trois armes n'est de cet élément.` })
  }

  /* Mods en double, et stat déjà remplie autrement. */
  for (const [nom, r] of Object.entries(RENDEMENT)) {
    const n = Math.max(...Object.values(f.mods).map((l) => l.filter((m) => m.nom === nom).length), 0)
    if (n >= 2 && !(nom === 'Dilatation du temps' && n < 3)) out.push({ genre: 'doublon', poids: 1, titre: `${nom} ×${n} : le second rapporte peu`, texte: `Le premier donne ${r.gains[0]} ${r.quoi}, le deuxième seulement ${r.gains[1]} de plus. L'énergie servirait mieux ailleurs.` })
  }
  const plein = f.classe && PLEIN[f.classe.nomEn]
  if (plein && (f.stats[plein.stat] ?? 0) >= 100 && noms.includes(plein.mod)) out.push({ genre: 'doublon', poids: 2, titre: `${plein.mod} fait double emploi avec ${f.classe!.nom}`, texte: `À 100 en Mêlée, l'esquive rend déjà une ${plein.nom} complète : les 12 % du mod se perdent.` })

  /* Charge d'armure : il faut de quoi en faire. */
  const usage = [...new Set(noms.filter((n) => AVEC_CHARGE.test(n)))]
  if (usage.length && !noms.some((n) => FAIT_CHARGE.test(n)) && !effets.has('orbe') && !effets.has('charge')) out.push({ genre: 'manque', poids: 3, titre: "Rien ne crée d'orbes", texte: `${liste(usage.slice(0, 3))} ne ${usage.length > 1 ? 'marchent' : 'marche'} qu'avec de la charge d'armure, qui vient des orbes. Ajoute un Siphon de l'élément d'une de tes armes, ou Main lourde.` })

  /* Effets qui ne se cumulent pas. */
  const equipes = new Set([...pouvoirsDeFiche(f).map((p) => p.nomEn), ...f.attributs.map((a) => a.nomEn)])
  const nomDe = (en: string) => pouvoirsDeFiche(f).find((p) => p.nomEn === en)?.nom ?? f.attributs.find((a) => a.nomEn === en)?.nom ?? en
  for (const s of SANS_CUMUL) if (equipes.has(s.a) && equipes.has(s.b)) out.push({ genre: 'doublon', poids: 2, titre: `${nomDe(s.a)} et ${nomDe(s.b)} ne se cumulent pas`, texte: s.texte })

  /* Survivre : d'où vient la vie ? */
  if (!survie(f).soin.length && (mods.length || f.fragments.length)) out.push({ genre: 'manque', poids: 3, titre: 'Peu de quoi se soigner', texte: `${survie(f).protection.length ? `${liste(survie(f).protection.slice(0, 2))} encaisse${survie(f).protection.length > 1 ? 'nt' : ''} une partie des coups, mais seuls les orbes rendent un peu de vie.` : 'Ni soin ni résistance dans ce build, à part le peu de vie que rendent les orbes.'} Le mod Récupération (1 énergie, jambes) ajoute 16 PV par orbe : c'est le moins cher.` })
  return out.sort((a, b) => b.poids - a.poids)
}

const bas = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

/** D'où vient la survie : ce qui soigne, puis ce qui protège. */
export function survie(f: Fiche): { soin: string[]; protection: string[] } {
  const e = effetsDe(piecesDe(f))
  const lire = (cles: readonly string[]) => [...new Set(cles.flatMap((k) => e.get(k) ?? []))]
  const soin = lire(['sante', 'restauration', 'soin', 'devoration'])
  return { soin, protection: lire(['resist', 'surbouclier', 'givre', 'maille', 'invisible']).filter((n) => !soin.includes(n)) }
}
