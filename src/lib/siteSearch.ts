import type { IconName } from '../components/Icon';
import { classLabel, fold, pieceLabel, type ClassKey } from './base';
import { guideHref } from './guideHref';
import { ONGLETS, type Onglet, type PageNav } from './nav';

/* Recherche dans tout le site : pages, exotiques, sets, pouvoirs, artefacts, raids et leurs étapes, armes, builds.
 * Les données se chargent à la première ouverture ; tout se cherche ensuite sur l'appareil, sans réseau. */

export interface Resultat {
  id: string;
  /** Nature du résultat (« Raid », « Arme exotique »…). */
  genre: string;
  nom: string;
  detail: string;
  to: string;
  image?: string | null;
  icone: IconName;
}
export interface Fiche extends Resultat {
  /** Noms par lesquels on peut la chercher (français, anglais, abréviations), sans accents. */
  noms: string[];
  /** Mots secondaires : ils aident à trouver, mais comptent moins qu'un nom. */
  texte: string;
  poids: number;
}

type Noms = (string | null | undefined)[];
function fiche(r: Omit<Resultat, 'id'>, poids: number, noms: Noms = [], texte = ''): Fiche {
  return {
    ...r, poids, id: `${r.genre}|${r.to}|${r.nom}`,
    noms: [...new Set([r.nom, ...noms].filter((n): n is string => !!n).map((n) => fold(n).trim()))],
    texte: fold(`${r.genre} ${r.detail} ${texte}`),
  };
}
const adresse = (base: string, params: Record<string, string>) => `${base}?${new URLSearchParams(params)}`;

/** Les pages du site : connues tout de suite, elles servent aussi de suggestions quand rien n'est écrit. */
const fichePage = (o: Onglet, p: PageNav, poids: number) => fiche({ genre: 'Page', nom: p.titre ?? p.label, detail: p.texte, to: p.to, icone: o.icon }, poids, [p.label], p.mots);
export const PAGES_DU_SITE: Fiche[] = ONGLETS.flatMap((o) => (o.pages.length
  ? o.pages.filter((p) => !p.bientot).map((p) => fichePage(o, p, 13))
  : [fiche({ genre: 'Page', nom: o.label, detail: o.texte, to: o.to, icone: o.icon }, 14, [], 'debutant commencer questionnaire aide')]));
const PAGES_PRECISES: Fiche[] = [
  ...ONGLETS.flatMap((o) => o.pages.filter((p) => p.bientot).map((p) => fichePage(o, p, 8))),
  fiche({ genre: 'Page', nom: 'Effigies de pillard', detail: 'Toutes les effigies cachées dans les raids et les donjons, à cocher.', to: '/coffres-caches?vue=effigies', icone: 'idol' }, 11, ['effigies de raideur', 'raiders effigy'], 'sous le tapis dans le moindre recoin triomphe'),
  fiche({ genre: 'Page', nom: 'Butin des Conquêtes', detail: 'Ce que donne chaque Conquête, par difficulté.', to: '/butin?vue=conquetes', icone: 'pin' }, 11, ['conquetes', 'conquests']),
  fiche({ genre: 'Page', nom: 'Armes du monde et des vendeurs', detail: 'Les armes légendaires les plus faciles à obtenir.', to: '/butin?vue=monde', icone: 'pin' }, 11, ['xur', 'vendeurs', 'banshee']),
  fiche({ genre: 'Page', nom: 'Ce que rapporte chaque stat', detail: 'Armes, santé, classe, grenade, Super et mêlée, de 0 à 200.', to: '/bonus#stats', icone: 'book' }, 12, ['stats', 'statistiques', 'sante', 'tier']),
  fiche({ genre: 'Page', nom: 'Ce qui se cumule, ce qui ne se cumule pas', detail: 'Les bonus qui se multiplient et ceux qui se remplacent.', to: '/bonus#cumul', icone: 'book' }, 10, ['cumul', 'stack', 'buff et debuff']),
  fiche({ genre: 'Page', nom: 'Sets d\'armure méta S+', detail: 'Les sets les plus forts du moment.', to: '/sets?meta=1', icone: 'star' }, 2, ['meta']),
  fiche({ genre: 'Page', nom: 'Décris ton envie', detail: 'Quelques mots sur ton style, et tu obtiens les sets qui vont avec.', to: '/envie', icone: 'spark' }, 1, ['trouve ton set']),
];

/** Noms anglais et abréviations des raids et donjons : on les croise partout en vidéo. */
const EN: Record<string, string[]> = {
  'raid-dernier-voeu': ['Last Wish'], 'raid-jardin-du-salut': ['Garden of Salvation', 'GoS'], 'raid-crypte-de-la-pierre': ['Deep Stone Crypt', 'DSC'],
  'raid-le-caveau-de-verre': ['Vault of Glass', 'VoG'], 'raid-serment-du-disciple': ['Vow of the Disciple', 'VoD'], 'raid-la-chute-du-roi': ["King's Fall", 'KF'],
  'raid-origine-des-cauchemars': ['Root of Nightmares', 'RoN'], 'raid-la-chute-de-cropta': ["Crota's End", 'CE'], 'raid-oree-du-salut': ["Salvation's Edge", 'SE'],
  'raid-le-desert-perpetuel': ['The Desert Perpetual'], 'donjon-le-trone-brise': ['Shattered Throne'], 'donjon-fosse-de-l-heresie': ['Pit of Heresy'],
  'donjon-prophetie': ['Prophecy'], 'donjon-etreinte-de-l-avarice': ['Grasp of Avarice'], 'donjon-dualite': ['Duality'], 'donjon-fleche-de-la-vigie': ['Spire of the Watcher'],
  'donjon-fantomes-des-profondeurs': ['Ghosts of the Deep'], 'donjon-ruine-de-la-guerriere': ["Warlord's Ruin"], 'donjon-hote-vesper': ["Vesper's Host"],
  'donjon-dogme-fragmente': ['Sundered Doctrine'], 'donjon-equilibre': ['Equilibrium'],
};
const POUVOIRS = { supers: 'Super', aspects: 'Aspect', fragments: 'Fragment', grenades: 'Grenade', melees: 'Mêlée', capaciteClasse: 'Compétence de classe', sauts: 'Saut', transcendance: 'Transcendance' } as const;

async function construire(cls: ClassKey): Promise<Fiche[]> {
  const [exo, doc, art, data, par, loot, stats, refs, champ, bonus] = await Promise.all([
    import('./exotics'), import('./doctrines'), import('./artifact'), import('./data'), import('./parcours'), import('./loot'), import('./stats'), import('./buildRefs'), import('./champions'), import('../data/bonus-noms.json'),
  ]);
  const fiches: Fiche[] = [...PAGES_DU_SITE, ...PAGES_PRECISES];

  for (const w of exo.WEAPONS) fiches.push(fiche({
    genre: 'Arme exotique', nom: w.nom, detail: [w.type, w.element?.toLowerCase()].filter(Boolean).join(', '), to: `/envie?arme=${w.slug}`, image: w.icon, icone: 'target',
  }, 9, [w.nomEn], w.perks.map((p) => p.nom).join(' ')));
  for (const a of exo.ARMORS) fiches.push(fiche({
    genre: 'Armure exotique', nom: a.nom, detail: `${pieceLabel(a.piece)}, ${classLabel(a.classe)}`, to: `/envie?armure=${a.slug}`, image: a.icon, icone: 'shield',
  }, a.classe === cls ? 9 : 8, [a.nomEn], a.perk.nom));

  for (const t of exo.WEAPON_TYPES) fiches.push(fiche({ genre: 'Type d\'arme', nom: t, detail: 'Toutes les armes exotiques de ce type', to: adresse('/exotiques', { type: t }), icone: 'target' }, 10));

  for (const g of par.GUIDES) {
    fiches.push(fiche({
      genre: g.categorie === 'raid' ? 'Raid' : 'Donjon', nom: g.nom, to: guideHref(g.slug), image: g.image, icone: 'gate',
      detail: `Guide : ${par.pluriel(par.compter(g.etapes, 'affrontement'), 'affrontement')}, ${par.pluriel(par.compter(g.etapes, 'coffre'), 'coffre caché', 'coffres cachés')}`,
    }, 10, EN[g.slug], 'soluce mecaniques'));
    for (const e of g.etapes) fiches.push(fiche({
      genre: e.type === 'bonus' ? 'Secret' : par.TYPES[e.type].nom, nom: e.titre, detail: g.nom, to: guideHref(g.slug, e.id), icone: par.TYPES[e.type].icon,
    }, e.type === 'affrontement' ? 0 : -8, [e.en], (EN[g.slug] ?? []).join(' ')));
  }

  for (const s of data.SETS) {
    const { img } = data.coverPiece(s.slug, cls);
    fiches.push(fiche({ genre: 'Set d\'armure', nom: s.nom, detail: s.activite, to: `/sets/${s.slug}`, image: img?.icon ?? img?.screenshot, icone: 'shield' }, 5, [s.set], `${s.bonus2Fr} ${s.bonus4Fr} ${s.bonus2_nom} ${s.bonus4_nom}`));
  }
  for (const p of data.DESTINATIONS.planets) fiches.push(fiche({ genre: 'Planète', nom: p.name, detail: par.pluriel(p.count, 'set d\'armure', 'sets d\'armure'), to: `/destinations#${p.slug}`, icone: 'pin' }, 8, [p.name.replace(/^(la|le|les) /i, '')], p.lieu ?? ''));

  for (const d of doc.DOCTRINES) fiches.push(fiche({
    genre: 'Doctrine', nom: d.nom, detail: `${d.element}, ${classLabel(d.classe)}`, to: adresse('/doctrines', { classe: d.classe, doctrine: d.element }), image: d.icon, icone: 'book',
  }, d.classe === cls ? 9 : 5, [d.nomEn, `${d.element} ${d.classe}`, `${d.classe} ${d.element}`, `doctrine ${d.element}`]));
  // Un même pouvoir existe souvent dans plusieurs classes, et en Prismatique : une seule ligne, vers ta classe si elle l'a.
  const pouvoirs = new Map<string, { genre: string; nom: string; nomEn: string; image: string | null; ou: { classe: ClassKey; element: string }[] }>();
  for (const d of doc.DOCTRINES) for (const [k, genre] of Object.entries(POUVOIRS)) for (const i of d[k as keyof typeof POUVOIRS]) {
    const cle = `${genre}|${i.nom}`;
    const p = pouvoirs.get(cle) ?? { genre, nom: i.nom, nomEn: i.nomEn, image: i.icon, ou: [] };
    p.ou.push({ classe: d.classe, element: d.element });
    pouvoirs.set(cle, p);
  }
  for (const p of pouvoirs.values()) {
    const propre = p.ou.filter((o) => o.element !== 'Prismatique');
    const lieux = propre.length ? propre : p.ou;
    const la = lieux.find((o) => o.classe === cls) ?? lieux[0];
    const classes = [...new Set(p.ou.map((o) => o.classe))];
    const elements = [...new Set(lieux.map((o) => o.element))];
    fiches.push(fiche({
      genre: p.genre, nom: p.nom, detail: `${elements.length > 2 ? 'Toutes les doctrines' : elements.join(' et ')}, ${classes.length < 3 ? classes.map(classLabel).join(' et ') : 'toutes les classes'}`,
      to: adresse('/doctrines', { classe: la.classe, doctrine: la.element, q: p.nom }), image: p.image, icone: 'spark',
    }, classes.includes(cls) ? 2 : 0, [p.nomEn]));
  }

  // Mots-clés, mods et attributs d'arme : leur chiffre se lit directement dans la liste.
  const GENRES = { effet: 'Effet', mod: 'Mod d\'armure', attribut: 'Attribut d\'arme', origine: 'Attribut d\'origine' } as const;
  for (const [nom, nomEn, g, element, resume] of bonus.default as unknown as [string, string, keyof typeof GENRES, string | null, string][]) fiches.push(fiche({
    genre: GENRES[g], nom, detail: resume, to: adresse('/bonus', { q: nom }), icone: 'spark',
  }, g === 'effet' ? 7 : g === 'mod' ? 1 : -1, [nomEn], element ?? ''));

  const attributs = new Map<string, { nom: string; nomEn: string; image: string | null; ou: { slug: string; nom: string }[] }>();
  for (const a of art.ARTIFACTS) {
    fiches.push(fiche({ genre: 'Artefact', nom: a.nom, detail: [...a.elements, ...a.armes].slice(0, 4).join(', '), to: `/artefact?a=${a.slug}`, image: a.icon, icone: 'book' }, 5, [a.nomEn]));
    for (const m of a.colonnes.flatMap((c) => c.mods)) {
      const x = attributs.get(m.nomEn) ?? { nom: m.nom, nomEn: m.nomEn, image: m.icon, ou: [] };
      x.ou.push({ slug: a.slug, nom: a.nom });
      attributs.set(m.nomEn, x);
    }
  }
  for (const m of attributs.values()) fiches.push(fiche({
    genre: 'Attribut d\'artefact', nom: m.nom, detail: m.ou.map((o) => o.nom).join(', '), to: adresse('/artefact', { a: m.ou[0].slug, attribut: m.nomEn }), image: m.image, icone: 'spark',
  }, -2, [m.nomEn]));

  // Armes légendaires : la ligne dit déjà où les trouver.
  const sources = [...loot.LOOT, ...loot.WORLD_SOURCES];
  for (const [nom, w] of Object.entries(loot.LOOT_WEAPONS)) {
    if (w.exotique) continue;
    const ou = sources.filter((a) => a.armes.includes(nom));
    const commune = loot.CONQUEST_COMMON.armes.includes(nom);
    if (!ou.length && !commune) continue;
    const lieux = [...new Set([...ou.map((a) => a.nom), ...(commune ? ['toutes les Conquêtes'] : [])])];
    fiches.push(fiche({
      genre: 'Arme légendaire', nom, detail: `${[w.type, w.element?.toLowerCase()].filter(Boolean).join(', ')}. À trouver : ${lieux.slice(0, 2).join(', ')}${lieux.length > 2 ? '…' : ''}`,
      to: ou[0] ? loot.lootHref(ou[0]) : '/butin?vue=conquetes#commun', image: w.icon, icone: 'target',
    }, 1));
  }
  for (const c of loot.CONQUESTS) fiches.push(fiche({ genre: 'Conquête', nom: c.nom, detail: [c.niveau, c.type].filter(Boolean).join(', '), to: loot.lootHref(c), icone: 'pin' }, -3));

  const nomDe = new Map<string, string>([...exo.WEAPONS.map((w) => [`arme:${w.slug}`, w.nom] as const), ...exo.ARMORS.map((a) => [`armure:${a.slug}`, a.nom] as const)]);
  for (const b of stats.BUILD_REFS) fiches.push(fiche({
    genre: 'Build', nom: b.titre, detail: `${classLabel(b.classe)}, ${b.element.toLowerCase()}, par ${b.createur}`, to: `/builds/${b.slug}`, icone: 'layers',
  }, b.classe === cls ? -3 : -5, [], `${b.exos.map((x) => nomDe.get(x) ?? '').join(' ')} ${b.activites.map((k) => refs.buildActivity(k)?.label ?? '').join(' ')} ${b.buildBattle ? 'build battle' : ''}`));

  for (const c of champ.CHAMPIONS) fiches.push(fiche({ genre: 'Champion', nom: `Champions ${c.label}`, detail: 'Les armes exotiques qui les étourdissent', to: `/exotiques?champion=${c.key}`, image: c.type.icon, icone: 'skull' }, 3, [c.label, c.type.nom]));
  return fiches;
}

const pretes = new Map<ClassKey, Promise<Fiche[]>>();
/** Toutes les fiches, avec la classe du joueur en premier. */
export function chargerFiches(cls: ClassKey): Promise<Fiche[]> {
  const deja = pretes.get(cls);
  if (deja) return deja;
  const p = construire(cls);
  pretes.set(cls, p);
  p.catch(() => pretes.delete(cls));
  return p;
}

const debutDeMot = (texte: string, m: string) => ` ${texte}`.includes(` ${m}`);
const paires = (s: string) => { const m = new Map<string, number>(); for (let i = 0; i < s.length - 1; i++) { const k = s.slice(i, i + 2); m.set(k, (m.get(k) ?? 0) + 1); } return m; };
/** Ressemblance de deux mots, de 0 à 1 : rattrape les fautes de frappe (« gjalarorn »). */
function ressemblance(a: Map<string, number>, na: number, b: string) {
  let commun = 0;
  for (const [k, n] of paires(b)) commun += Math.min(n, a.get(k) ?? 0);
  return (2 * commun) / (na + b.length - 1);
}

function note(f: Fiche, q: string, mots: string[]): number {
  let n = 0;
  for (const nom of f.noms) {
    n = Math.max(n, nom === q ? 100 : nom.startsWith(q) ? 80 : debutDeMot(nom, q) ? 66 : mots.every((m) => debutDeMot(nom, m)) ? 56 : q.length > 2 && nom.includes(q) ? 40 : 0);
  }
  if (!n) {
    // Mots partagés entre le nom et le détail : « coffre dernier voeu », « titan solaire aztecross ».
    const noms = f.noms.join(' ');
    if (mots.every((m) => debutDeMot(noms, m) || debutDeMot(f.texte, m))) n = mots.some((m) => debutDeMot(noms, m)) ? 34 : 20;
  }
  return n && n + f.poids;
}

/** Résultats du plus proche au plus lointain ; « approchants » quand aucun nom ne correspond vraiment. */
export function chercherDans(fiches: Fiche[], saisie: string, max = 40): { liste: Fiche[]; approchants: boolean } {
  const q = fold(saisie).replace(/[^a-z0-9]+/g, ' ').trim();
  if (!q) return { liste: [], approchants: false };
  const mots = q.split(' ');
  const trie = (l: { f: Fiche; n: number }[]) => l.sort((a, b) => b.n - a.n || a.f.nom.length - b.f.nom.length || a.f.nom.localeCompare(b.f.nom, 'fr')).map((x) => x.f);
  const trouves = trie(fiches.map((f) => ({ f, n: note(f, q, mots) })).filter((x) => x.n > 0));
  if (trouves.length || q.length < 4) return { liste: trouves.slice(0, max), approchants: false };
  // Aucun nom ne correspond : on propose les plus ressemblants.
  const pq = paires(q);
  const proches = trie(fiches.map((f) => ({
    f, n: Math.max(...f.noms.flatMap((nom) => [nom, ...(mots.length === 1 ? nom.split(' ').filter((m) => m.length > 3) : [])]).map((nom) => ressemblance(pq, q.length - 1, nom))),
  })).filter((x) => x.n >= 0.5)).slice(0, 8);
  return { liste: proches, approchants: true };
}
