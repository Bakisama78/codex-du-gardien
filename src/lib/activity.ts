import raw from '../data/activites.json';
import { CHAMPIONS, type ChampionKey } from './champions';
import type { Doctrine } from './doctrines';
import { STATS, type Focus, type StatKey } from './stats';
import { STUN_EFFECTS, stunTools, survivalTools } from './tools';

/* Préparer un build selon l'activité et sa difficulté : ce qui attend, ce qu'il faut changer, quoi activer.
 * Données : `npm run activites` (manifest Bungie pour les activités et leurs règles, Destiny Data Compendium pour les effets chiffrés).
 * Module lourd : à charger à la demande (useActivity). */

export type TierKey = 'entrainement' | 'normal' | 'avance' | 'expert' | 'maitrise' | 'grand-maitre' | 'ultime';
export interface Tier { key: TierKey; nom: string; niveaux: [number, number]; puissance: number; etapes: number; imposes: string[]; selonEtape: string[]; choix: string[][] }
export interface Modifier { desc?: string; score: [number, number]; theme: string; bon?: string[]; mauvais?: string[]; contre?: string; fleaux?: string[]; element?: string; armes?: string[] }
export interface Mission { nom: string; type: string; joueurs: number; paliers: TierKey[]; champions: ChampionKey[]; championsDes: TierKey | null; menace: string | null; factions: string[]; propres: Partial<Record<TierKey, string[]>> }
export interface Conquest { palier: TierKey; nom: string; niveau: number; imposes: string[]; choix: string[][]; champions: ChampionKey[]; menace: string }
const data = raw as unknown as { verifie: string; paliers: Tier[]; conquetes: Conquest[]; modificateurs: Record<string, Modifier>; fleaux: Record<string, { desc: string; contre: string }>; activites: Mission[] };
export const TIERS = data.paliers;
export const MISSIONS = data.activites;
export const CONQUESTS = data.conquetes;
export const MODIFIERS = data.modificateurs;
export const BANES = data.fleaux;
export const ACTIVITY_VERIFIED = data.verifie;
const RANK: TierKey[] = ['entrainement', 'normal', 'avance', 'expert', 'maitrise', 'grand-maitre', 'ultime'];
export const tierRank = (k: TierKey) => RANK.indexOf(k);

/** Familles d'activités, telles qu'un joueur les choisit. */
export type KindKey = 'nuit-noire' | 'conquete' | 'solo' | 'mission' | 'exotique' | 'arene' | 'donjon' | 'raid';
export const KINDS: { key: KindKey; label: string; hint: string; types?: string[] }[] = [
  { key: 'nuit-noire', label: 'Assaut Nuit noire', hint: 'quatre assauts, à trois', types: ['Nuit noire'] },
  { key: 'conquete', label: 'Conquête', hint: 'missions à malus imposés' },
  { key: 'solo', label: 'Mission solo', hint: 'Opérations en solo du Portail', types: ['Opérations en solo'] },
  { key: 'mission', label: 'Assaut ou champ de bataille', hint: "Opérations d'escouade", types: ['Mission'] },
  { key: 'exotique', label: 'Mission exotique', hint: 'missions à catalyseur', types: ['Mission exotique'] },
  { key: 'arene', label: 'Arène', hint: 'vagues, agressions et traversées', types: ['Arène saisonnière', 'Agression', 'Traversée'] },
  { key: 'donjon', label: 'Donjon', hint: 'un à trois joueurs' },
  { key: 'raid', label: 'Raid', hint: 'six joueurs' },
];
export const missionsOf = (k: KindKey): Mission[] => {
  const types = KINDS.find((x) => x.key === k)?.types;
  return types ? MISSIONS.filter((m) => types.includes(m.type)).sort((a, b) => a.nom.localeCompare(b.nom, 'fr')) : [];
};
/** Difficultés qui existent pour cette famille ou cette mission. */
export const tiersOf = (k: KindKey, mission?: Mission | null): Tier[] => {
  const list = mission ? [mission] : missionsOf(k);
  return TIERS.filter((t) => list.some((m) => m.paliers.includes(t.key)));
};

/* ---------- Le build à préparer ---------- */
export interface Loadout {
  focus: Focus;
  doctrine: Doctrine | null;
  /** Élément du Super, de la mêlée et de la grenade équipés (en Prismatique, ils peuvent différer). */
  elements: { super: string | null; melee: string | null; grenade: string | null };
  armes: { nom: string; type: string; element: string | null; munition: string | null; exotique: boolean }[];
  /** Ce qui étourdit déjà chaque type de Champion (armes, pouvoirs). */
  champions: Record<ChampionKey, string[]>;
  buts: StatKey[];
  /** Pouvoirs de doctrine équipés (noms anglais), pour savoir ce que le build a déjà pour survivre. */
  equipes: string[];
}

const PRECISION = ['Fusil de précision', 'Revolver', "Fusil d'éclaireur", 'Arc de combat', 'Fusil à impulsion', 'Fusil à fusion linéaire'];
const EXPLOSION = ['Lance-roquettes', 'Lance-grenades'];
const AUTOMATIC = ['Fusil automatique', 'Pistolet-mitrailleur', 'Mitrailleuse', 'Fusil à rayon'];
const CONTACT = ['Épée', 'Glaive', 'Fusil à pompe'];
/** L'arme qui porte le build : l'exotique, sinon la plus lourde. */
const mainWeapon = (l: Loadout) => l.armes.find((a) => a.exotique) ?? l.armes.find((a) => a.munition === 'Lourde') ?? l.armes[0] ?? null;
export const isClose = (l: Loadout) => l.focus === 'melee' || (l.focus === 'arme' && CONTACT.includes(mainWeapon(l)?.type ?? ''));
/** Élément qui fait l'essentiel des dégâts du build. */
export const damageElement = (l: Loadout) => (l.focus === 'arme' ? mainWeapon(l)?.element : l.focus === 'classe' ? (l.doctrine?.element === 'Prismatique' ? null : l.doctrine?.element) : l.elements[l.focus]) ?? null;

function tagsOf(l: Loadout): Set<string> {
  const w = mainWeapon(l);
  const t = new Set<string>([l.focus]);
  if (l.focus === 'arme' && w) {
    if (PRECISION.includes(w.type)) t.add('precision');
    if (EXPLOSION.includes(w.type)) t.add('explosion');
    if (AUTOMATIC.includes(w.type)) t.add('automatique');
    if (w.munition === 'Lourde') t.add('lourde');
    if (w.munition === 'Spéciale') t.add('speciale');
    if (w.munition === 'Principale') t.add('principale');
  }
  if (l.focus === 'grenade') t.add('explosion');
  if (isClose(l)) t.add('contact');
  return t;
}
const TAG_WHY: Record<string, string> = {
  melee: 'build de mêlée', grenade: 'build de grenade', super: 'build de Super', classe: 'build de compétence de classe', arme: "build d'arme",
  precision: 'arme de précision', explosion: 'dégâts explosifs', automatique: 'arme à tir rapide', lourde: 'arme lourde', speciale: 'arme spéciale', principale: 'arme principale', contact: 'combat au contact',
};

/* ---------- Ce qui change d'une difficulté à l'autre ---------- */
type Band = 'facile' | 'expert' | 'maitrise' | 'grand-maitre' | 'ultime';
export const bandOf = (k: TierKey): Band => (tierRank(k) <= 2 ? 'facile' : (k as Band));
export const STANCE: Record<Band, { titre: string; texte: string }> = {
  facile: { titre: 'Tout pour les dégâts', texte: "Rien ne résiste longtemps : aucune menace élémentaire, quelques Fléaux, pas de Champion annoncé dans presque toutes les missions. L'endroit pour apprendre l'enchaînement du build et mesurer ses bonus." },
  expert: { titre: 'Dégâts, avec un premier filet', texte: "Premier vrai palier : une menace élémentaire (+25 % de dégâts subis dans cet élément), davantage d'élites et un Fléau par salle ou presque." },
  maitrise: { titre: 'Contrôler avant de tuer', texte: "Les Champions arrivent, un bouclier d'un autre élément encaisse 80 % des dégâts (« Jeu des paires ») et la menace monte à +50 %. Le build doit étourdir, briser les bons boucliers et tenir une salle entière." },
  'grand-maitre': { titre: 'Rester en vie, puis frapper fort', texte: "Presque chaque groupe contient un Fléau, les ennemis arrivent en nombre et une erreur de placement coûte une réanimation. Le build ne change pas de stats, il change de façon de jouer : de loin, à couvert, un groupe à la fois." },
  ultime: { titre: 'Zéro prise de risque', texte: "La menace dépasse +66 % dans son élément et seuls les tirs anti-implacable font encore chanceler les élites. Chaque salle se joue dans le même ordre : contrôler, affaiblir, tuer, avancer." },
};
/** Conseils de jeu par style et par difficulté. */
const PLAY: Record<Focus, Record<Band, string>> = {
  arme: {
    facile: "Garder la gâchette enfoncée : les bonus d'arme montent sur les petits ennemis et se dépensent sur le boss. Aucune raison de se cacher.",
    expert: "Monter les bonus sur les ennemis faibles, puis tourner l'arme vers l'élite marquée d'un Fléau avant qu'elle n'arrive au contact.",
    maitrise: "Un affaiblissement avant chaque gros tir, et l'arme anti-champion déjà en main quand le Champion charge. Les munitions spéciales servent aux élites, pas aux petits.",
    'grand-maitre': "Tirer depuis un angle de mur, à la portée maximale de l'arme, et se retirer pour recharger. Les munitions lourdes ne sortent que pour un Champion ou le boss.",
    ultime: "Un seul ennemi exposé à la fois. L'arme qui porte le build reste chargée en permanence, les lourdes attendent le boss, et l'affaiblissement vient toujours en premier.",
  },
  melee: {
    facile: "Foncer : les frags de mêlée rechargent la mêlée. C'est ici qu'on apprend à garder ses cumuls d'un groupe au suivant.",
    expert: "Commencer par l'ennemi isolé pour lancer les cumuls, entrer dans le groupe ensuite. Un coup de mêlée brise aussi le Fléau « Matraquage ».",
    maitrise: "Geler, aveugler ou suspendre avant le contact. Garder une mêlée pour ressortir, et laisser les Champions à une arme ou une compétence qui les arrête.",
    'grand-maitre': "Ne jamais entrer dans un groupe intact : une grenade ou une compétence de contrôle d'abord, la mêlée ensuite, puis retour à couvert. « Résistance aux dégâts de mêlée » devient utile sur le torse.",
    ultime: "La mêlée finit, elle n'ouvre plus. Contrôle, affaiblissement, puis un seul saut au contact quand la sortie est libre. Prévoir une arme capable de jouer seule quand la salle est trop pleine.",
  },
  grenade: {
    facile: "Lancer dès qu'une grenade est prête : chaque frag en rend une partie, et l'enchaînement s'apprend vite.",
    expert: "Viser le centre du groupe, élite comprise. Deux grenades sur un Fléau valent mieux qu'une sur chaque petit ennemi.",
    maitrise: "Garder toujours une grenade d'avance pour arrêter un Champion ou couvrir une réanimation.",
    'grand-maitre': "Lancer depuis l'abri, sans jamais voir l'ennemi en face : la grenade nettoie, l'arme achève. Affaiblir l'élite avant de jeter la plus grosse.",
    ultime: "La grenade ouvre chaque salle et l'arme finit de loin. Ne jamais tomber à zéro grenade : une réserve sert de sortie de secours.",
  },
  super: {
    facile: "Utiliser le Super dès qu'il est prêt : il revient avant la salle suivante.",
    expert: "Un Super par mini-boss ou par salle à élites ; les petits ennemis servent à le recharger.",
    maitrise: "Le garder pour un Champion ou une salle qui déborde. Affaiblissement et bonus de dégâts en place avant de l'activer.",
    'grand-maitre': "Un Super pour le boss, un pour sauver l'escouade : le lancer depuis un endroit d'où l'on peut encore se mettre à l'abri à la fin.",
    ultime: "Le Super se décide avant la salle. Sur le boss : affaiblissement, bonus d'arme ou de compétence, puis Super. Jamais pour quelques petits ennemis.",
  },
  classe: {
    facile: "La compétence de classe tourne en boucle : s'en servir à chaque groupe pour apprendre son rythme.",
    expert: "L'enchaîner avec l'arme : compétence, bonus, tir. Elle recharge mieux au milieu des frags qu'à l'attente.",
    maitrise: "La réserver pour l'arrivée d'un Champion ou d'une élite, et se placer avant de l'activer.",
    'grand-maitre': "Elle sert d'abri autant que de bonus : la poser là où l'on pourra tirer longtemps, pas là où l'on se trouve.",
    ultime: "Toujours en garder une en réserve. C'est elle qui rend le surbouclier et qui couvre une retraite.",
  },
};

export interface PrepLine { titre: string; texte: string }
export interface PrepMod { nom: string; pourquoi: string; score: number; contre: string }
export interface Prep {
  titre: string;
  stance: { titre: string; texte: string };
  jeu: string;
  puissance: string | null;
  /** Règles toujours actives, avec la réponse à leur donner. */
  regles: { nom: string; contre: string }[];
  champions: { key: ChampionKey; label: string; par: string[]; ajouter: string[] }[];
  championsNote: string | null;
  menace: { element: string; texte: string } | null;
  /** Ce qu'il faut changer au build. */
  changer: PrepLine[];
  prendre: PrepMod[];
  eviter: PrepMod[];
  fleaux: { nom: string; contre: string }[];
  /** Élément à passer au calcul des mods de torse. */
  threat: string | null;
}

const frList = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} et ${a[a.length - 1]}`);
const THREAT: Record<Band, number> = { facile: 0, expert: 25, maitrise: 50, 'grand-maitre': 50, ultime: 66.6 };

/** Ce que la doctrine peut ajouter contre un Champion que rien n'arrête encore. */
function fillChampion(l: Loadout, c: ChampionKey): string[] {
  if (!l.doctrine) return [];
  return stunTools(l.doctrine, c).filter((t) => t.kind !== 'supers' && !l.equipes.includes(t.item.nomEn)).slice(0, 3).map((t) => `${t.item.nom} (${t.effet}${t.si ? `, ${t.si}` : ''})`);
}

export function prepare(l: Loadout, kind: KindKey, tierKey: TierKey, mission?: Mission | null, conquest?: Conquest | null): Prep {
  const tier = TIERS.find((t) => t.key === (conquest?.palier ?? tierKey))!;
  const band = bandOf(tier.key);
  const tags = tagsOf(l);
  const el = damageElement(l);
  const imposed = conquest ? conquest.imposes : [...tier.imposes, ...tier.selonEtape];
  const own = mission ? (mission.propres[tier.key] ?? []).filter((n) => MODIFIERS[n]?.theme !== 'menace') : [];
  const rule = (nom: string) => ({ nom, contre: MODIFIERS[nom]?.contre ?? '' });
  const regles = [...imposed, ...own].filter((n) => MODIFIERS[n]?.contre && !['menace', 'fleau'].includes(MODIFIERS[n].theme) && n !== 'Bonus de temps').map(rule);

  /* Champions */
  const known = conquest ? conquest.champions : mission ? (mission.championsDes && tierRank(tier.key) >= tierRank(mission.championsDes) ? mission.champions : []) : null;
  const expected: ChampionKey[] = known ?? (tierRank(tier.key) >= tierRank('maitrise') ? ['barriere', 'surcharge', 'implacable'] : []);
  const champions = CHAMPIONS.filter((c) => expected.includes(c.key)).map((c) => ({ key: c.key, label: c.label, par: l.champions[c.key], ajouter: l.champions[c.key].length ? [] : fillChampion(l, c.key) }));
  const championsNote = known
    ? expected.length ? null : conquest || (mission && !mission.championsDes) ? "Le jeu n'annonce aucun Champion ici." : 'Aucun Champion annoncé à cette difficulté : ils arrivent à partir de « Maîtrise ».'
    : tierRank(tier.key) >= tierRank('maitrise') ? 'Deux types sur trois en général, selon la mission : choisis-la pour les connaître.' : 'Aucun Champion annoncé avant « Maîtrise » dans presque toutes les missions.';

  /* Menace élémentaire */
  const threat = band === 'facile' ? null : conquest?.menace ?? mission?.menace ?? null;
  const deadly = conquest ? (conquest.imposes.some((n) => /^Menace .* mortelle$/.test(n)) ? 66.6 : conquest.imposes.some((n) => /^Menace .* difficile$/.test(n)) ? 50 : 25) : THREAT[band];
  const menace = threat ? { element: threat, texte: `Les dégâts ${ADJ[threat] ?? threat} subis augmentent de ${String(deadly).replace('.', ',')} %${conquest ? '' : ' au plus'}.` } : null;

  /* Ce qu'il faut changer */
  const changer: PrepLine[] = [];
  const names = l.buts.map((k) => STATS[k].nom);
  if (band === 'facile') {
    changer.push({ titre: 'Stats', texte: `${frList(names)}, sans rien garder pour la Santé : à ce niveau, un ennemi mort plus vite protège mieux qu'une barre de vie plus longue.` });
    changer.push({ titre: 'Armes', texte: "Aucune arme anti-champion obligatoire : prendre celles qui servent le mieux les bonus du build." });
  } else {
    if (menace) changer.push({ titre: 'Mods de torse', texte: band === 'expert'
      ? `Un « Résistance ${RES[menace.element]} » (−15 %) et « Amortisseur de commotion » (−15 % sur les explosions). Un second exemplaire porte la résistance à −25 %.`
      : `Deux « Résistance ${RES[menace.element]} » (−25 %) et « Amortisseur de commotion » (−15 % sur les explosions) : les deux se multiplient.` });
    else changer.push({ titre: 'Mods de torse', texte: "La menace élémentaire est écrite sur l'écran de la mission : deux exemplaires de la résistance correspondante retirent 25 % de ces dégâts." });
    changer.push(band === 'grand-maitre' || band === 'ultime'
      ? { titre: 'Stats', texte: `Garder ${frList(names)} dans cet ordre : c'est ce que font presque tous les créateurs, même ici. Si les morts s'enchaînent, remplacer la troisième (${names[2]}) par 100 de Santé : 70 PV rendus par orbe ramassé.` }
      : { titre: 'Stats', texte: `Garder ${frList(names)} dans cet ordre, la première à 200 avant de monter les autres.` });
  }
  const surv = l.doctrine ? survivalTools(l.doctrine) : [];
  const have = surv.filter((t) => l.equipes.includes(t.item.nomEn));
  if (band !== 'facile') {
    if (have.length) changer.push({ titre: 'Survie', texte: `Le build tient déjà avec ${frList(have.slice(0, 3).map((t) => `${t.item.nom} (${t.effet})`))}. ${band === 'expert' ? "Cela suffit ici." : 'Garder cet effet actif avant d\'entrer dans une salle, pas après le premier dégât.'}` });
    else if (surv.length) changer.push({ titre: 'Survie', texte: `Rien dans ce build ne soigne ni ne protège : remplacer un fragment ou une compétence par ${frList(surv.filter((t) => t.kind !== 'supers' && t.kind !== 'aspects').slice(0, 2).concat(surv.filter((t) => t.kind === 'aspects').slice(0, 1)).map((t) => `${t.item.nom} (${t.effet}${t.si ? `, ${t.si}` : ''})`)).replace(/ et ([^,]*)$/, ' ou $1')}.` });
  }
  if (band === 'maitrise' || band === 'grand-maitre' || band === 'ultime') {
    const els = [...new Set(l.armes.map((a) => a.element).filter((e): e is string => !!e && e !== 'Cinétique'))];
    changer.push({ titre: 'Boucliers', texte: `« Jeu des paires » : vérifier les éléments de bouclier annoncés pour la mission. Ce build brise ${els.length ? `les boucliers ${frList(els.map((e) => PLUR[e] ?? e))}` : 'peu de boucliers élémentaires'} ; une grenade ou une mêlée d'un autre élément compte aussi.` });
  }
  if (kind === 'solo') changer.push({ titre: 'En solo', texte: "Personne pour ranimer ni pour attirer les tirs : une source de soin ou d'invisibilité passe avant un bonus de dégâts de plus, et l'arme lourde se garde pour le boss." });

  /* Modificateurs au choix */
  const options = [...new Set((conquest ?? tier).choix.flat())].filter((n) => MODIFIERS[n]);
  const why = (list: string[] | undefined) => (list ?? []).filter((t) => tags.has(t)).map((t) => TAG_WHY[t]);
  const prendre: (PrepMod & { r: number })[] = [];
  const eviter: (PrepMod & { r: number })[] = [];
  for (const n of options) {
    const m = MODIFIERS[n];
    if (m.theme === 'fleau' || m.theme === 'menace') continue;
    const good = why(m.bon);
    const bad = why(m.mauvais);
    const score = Math.max(...m.score.map(Math.abs)) * Math.sign(m.score[1] || m.score[0]);
    const line = (pourquoi: string) => ({ nom: n.replace(/ \(atout\)$/, ''), pourquoi, score, contre: m.contre ?? '' });
    if (m.element) {
      if (/^Surcharge/.test(n) && m.element === el) prendre.push({ ...line(`élément des dégâts du build`), r: 5 });
      if (/^Antisurcharge/.test(n) && m.element === el) eviter.push({ ...line(`élément des dégâts du build`), r: 6 });
      if (/^Faim/.test(n) && l.armes.some((a) => a.element === m.element && AUTOMATIC.includes(a.type))) prendre.push({ ...line(`${l.armes.find((a) => a.element === m.element && AUTOMATIC.includes(a.type))!.nom} remplit la jauge`), r: 3 });
      continue;
    }
    if (m.armes) continue;
    // Ces deux échanges ne profitent qu'à un Super cryo-électrique ou stasique.
    if (/Cristaux de foudre|Supraconducteur/.test(n) && !['Cryo-électrique', 'Stase'].includes(l.elements.super ?? '')) continue;
    // Un atout qui ne sert pas au build se laisse de côté, sauf s'il remplace ou réduit ce qui le fait tourner.
    if (m.theme === 'atout' && bad.length && !/^(As du grappin|Hypercritique)$/.test(n)) continue;
    if (bad.length) eviter.push({ ...line(bad[0]), r: 3 + bad.length + (m.score[1] >= 6 ? 1 : 0) });
    else if (good.length) prendre.push({ ...line(good[0]), r: 2 + good.length + (/^(Pugnace|Grenadier|Poids lourd)$/.test(n) ? 3 : 0) });
    else if (n === 'Guérison de classe' && !have.length) prendre.push({ ...line('aucun soin dans le build'), r: 4 });
    else if (n === 'Tout en muscles' && have.some((t) => /soin|Restauration|Dévoration/i.test(t.effet))) eviter.push({ ...line('le build compte sur ses soins'), r: 5 });
    else if (n === 'Anéantissement') eviter.push({ ...line('aucune réanimation'), r: 4 });
  }
  const top = <T extends { r: number }>(a: T[]) => a.sort((x, y) => y.r - x.r).slice(0, 5);

  const banes = [...new Set([...imposed, ...own].flatMap((n) => MODIFIERS[n]?.fleaux ?? []))];
  return {
    titre: conquest ? `Conquête « ${conquest.nom} » · ${tier.nom}` : `${mission?.nom ?? KINDS.find((k) => k.key === kind)!.label} · ${tier.nom}`,
    stance: tier.etapes > 1 ? { ...STANCE[band], texte: `${STANCE[band].texte} ${tier.etapes} étapes : les malus s'ajoutent au fur et à mesure.` } : STANCE[band],
    jeu: PLAY[l.focus][band],
    puissance: tier.puissance > 0 ? `Puissance ${tier.puissance} au moins pour entrer. Regarder l'écart affiché avant de lancer : plus il est grand, plus les ennemis encaissent et frappent.` : null,
    regles, champions, championsNote, menace, changer,
    prendre: top(prendre), eviter: top(eviter),
    fleaux: banes.map((n) => ({ nom: n, contre: BANES[n]?.contre ?? '' })),
    threat,
  };
}

const ADJ: Record<string, string> = { Solaire: 'solaires', 'Cryo-électrique': 'cryo-électriques', Abyssal: 'abyssaux', Stase: 'stasiques', Filobscur: 'filobscurs' };
const PLUR = ADJ;
const RES: Record<string, string> = { Solaire: 'solaire', 'Cryo-électrique': 'cryo-électrique', Abyssal: 'abyssale', Stase: 'stasique', Filobscur: 'filobscure' };

/* ---------- Donjons et raids ---------- */
/** Raids et donjons n'annoncent pas de difficulté par palier : conseils tirés de leur forme (salles, puis boss à phases). */
export function prepareEndgame(l: Loadout, kind: 'donjon' | 'raid'): { titre: string; lignes: PrepLine[]; champions: Prep['champions'] } {
  const names = l.buts.map((k) => STATS[k].nom);
  const w = mainWeapon(l);
  const heavy = l.armes.find((a) => a.munition === 'Lourde');
  const surv = l.doctrine ? survivalTools(l.doctrine).filter((t) => l.equipes.includes(t.item.nomEn)) : [];
  const lignes: PrepLine[] = [
    { titre: 'Deux builds dans un', texte: l.focus === 'arme' && w?.munition === 'Lourde'
      ? `${w.nom} fait la phase de dégâts : prévoir une arme principale et une compétence qui nettoient seules les salles d'avant.`
      : `Ce build nettoie les salles. Pour la phase de dégâts, compter sur ${heavy ? heavy.nom : "l'arme lourde"} et sur le Super, tous les bonus actifs avant le premier tir.` },
    { titre: 'Phase de dégâts', texte: "Ordre à garder : affaiblissement sur le boss, bonus renforçant (Radiance, Source de radiance, faille), surcharges d'arme avec la charge d'armure pleine, puis arme lourde et Super. Un seul bonus renforçant et un seul affaiblissement comptent à la fois : se les répartir dans l'équipe." },
    { titre: 'Stats', texte: `${frList(names)} dans cet ordre. Au-dessus de 100, Armes ajoute jusqu'à 15 % contre les boss (10 % avec une arme lourde) et Super jusqu'à 45 % : ce sont les deux qui comptent pendant la phase de dégâts.` },
    kind === 'donjon'
      ? { titre: 'Seul ou à trois', texte: `Seul, ${surv.length ? `garder ${surv[0].item.nom} (${surv[0].effet}) actif` : 'ajouter une source de soin'} et accepter plus de phases de dégâts : la régularité passe avant la vitesse.` }
      : { titre: 'À six', texte: "Se répartir les rôles avant d'entrer : qui affaiblit, qui donne le bonus renforçant, qui nettoie. Deux fois le même bonus, c'est une place perdue." },
    { titre: 'Changer entre les salles', texte: "Sauf si un verrouillage d'équipement est actif, armes et doctrine se changent entre deux affrontements : garder un raccourci d'équipement « salles » et un autre « boss »." },
  ];
  const champions = CHAMPIONS.map((c) => ({ key: c.key, label: c.label, par: l.champions[c.key], ajouter: l.champions[c.key].length ? [] : fillChampion(l, c.key) }));
  return { titre: kind === 'raid' ? 'Raid' : 'Donjon', lignes, champions };
}
export { STUN_EFFECTS };
