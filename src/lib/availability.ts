import type { ArmorSet } from './data';
import { conquestsForSet } from './loot';

/**
 * Où et quand obtenir chaque set aujourd'hui.
 * Situation du jeu vérifiée le 10 décembre 2026 : Destiny 2 est dans sa dernière mise à jour
 * (« Monument des Triomphes », 9 juin 2026). Les événements saisonniers (Solstice, Lueurs, Fête des âmes
 * perdues, Jeux des Gardiens) ne reviennent plus ; le Portail a été intégré au Directeur.
 * Rotations : Bannière de Fer une semaine toutes les quatre ; Jugement d'Osiris chaque week-end
 * (vendredi → mardi, 18 h, heure de Paris), sauf pendant la Bannière de Fer.
 * Sources : bungie.net (Monument of Triumph is Live, TWID du 29 mai 2026), senseos.gg, kyberscorner.com, grindout.com, lfcarry.com ;
 * revérifié le 21 décembre 2026 avec blueberries.gg (8 juil. 2026), GameRant (14 et 20 juin 2026) et timesaver.gg (25 oct. 2026).
 * À mettre à jour ici quand la situation du jeu change.
 */
export const VERIFIED_ON = '21 décembre 2026';

export type AvailabilityStatus = 'disponible' | 'rotation' | 'autre' | 'indisponible' | 'incertain';

export interface Availability {
  status: AvailabilityStatus;
  /** Libellé court pour les badges (« Disponible », « Bannière de Fer : 15–22 déc. »…). */
  short: string;
  /** Où et comment l'obtenir aujourd'hui. */
  where: string;
  /** Précision (dates, condition, doute). */
  note?: string;
  /** Vrai si on peut le farmer en ce moment même. */
  now: boolean;
}

export const STATUS_LABEL: Record<AvailabilityStatus, string> = {
  disponible: 'Disponible',
  rotation: 'Selon le calendrier',
  autre: 'Autrement',
  indisponible: 'Plus disponible',
  incertain: 'À vérifier en jeu',
};

export const STATUS_COLOR: Record<AvailabilityStatus, string> = {
  disponible: '#5FD3A6',
  rotation: '#7FA8FF',
  autre: '#E0B44C',
  indisponible: '#FF7A66',
  incertain: '#9AA3B2',
};

// Bannière de Fer : semaines connues (reset du mardi 18 h, heure de Paris = 17 h UTC).
// Cadence d'une semaine toutes les quatre ; les dates après décembre 2026 sont projetées.
const IRON_BANNER: [string, string][] = [
  ['2026-11-17T17:00:00Z', '2026-11-24T17:00:00Z'],
  ['2026-12-15T17:00:00Z', '2026-12-22T17:00:00Z'],
  ['2027-01-12T17:00:00Z', '2027-01-19T17:00:00Z'],
  ['2027-02-09T17:00:00Z', '2027-02-16T17:00:00Z'],
];

const fmt = (d: Date) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', timeZone: 'Europe/Paris' });

function ironBanner(now: Date) {
  for (const [a, b] of IRON_BANNER) {
    const start = new Date(a);
    const end = new Date(b);
    if (now < end) return { active: now >= start, start, end };
  }
  return null;
}

/** Jugement d'Osiris : du vendredi 17 h UTC au mardi 17 h UTC, sauf semaine de Bannière de Fer. */
function trials(now: Date) {
  const inWeekend = (d: Date) => {
    const day = d.getUTCDay();
    const h = d.getUTCHours();
    return day === 6 || day === 0 || day === 1 || (day === 5 && h >= 17) || (day === 2 && h < 17);
  };
  const blocked = (d: Date) => IRON_BANNER.some(([a, b]) => d >= new Date(a) && d < new Date(b));
  if (inWeekend(now) && !blocked(now)) return { active: true, next: now };
  // Prochain vendredi 17 h UTC qui ne tombe pas pendant la Bannière de Fer.
  const next = new Date(now);
  next.setUTCHours(17, 0, 0, 0);
  for (let i = 0; i < 60; i++) {
    if (next.getUTCDay() === 5 && next > now && !blocked(next)) break;
    next.setUTCDate(next.getUTCDate() + 1);
  }
  return { active: false, next };
}

/**
 * Anciens sets du Portail et des activités Pinnacle : où ils tombent encore, d'après les tables de récompenses
 * des activités et des vendeurs dans les données du jeu (manifest du 10 décembre 2026) et le stock public de Xûr.
 */
const GAME_DATA_NOTE = "D'après les récompenses indiquées par le jeu au 10 décembre 2026 ; pièces au hasard, sans garantie de taux.";
const FORMER_PORTAL: Record<string, { where: string; note?: string }> = {
  techsec: { where: "Opérations de l'Avant-garde et opérations en solo (Directeur), assauts ; aussi dans les récompenses d'armes hebdomadaires de Zavala." },
  'smoke-jumper': { where: 'Opérations en solo et missions du Directeur.' },
  ferropotent: { where: 'Missions et opérations en solo du Directeur.' },
  luminopotent: { where: "Missions, opérations en solo et opérations de l'Avant-garde ; aussi dans les récompenses d'armes hebdomadaires de Zavala." },
  'disaster-corps': { where: "L'Épreuve (JcJ) : Rixe rouge, Contrôle de zone…" },
  'last-discipline': { where: "L'Épreuve (JcJ) et Jugement d'Osiris ; aussi dans les récompenses d'armes hebdomadaires de Zavala." },
  'triumphal-anthem': { where: "L'Épreuve (JcJ), dont Compétitif ; aussi Jugement d'Osiris, Bannière de Fer et récompenses hebdomadaires de Zavala." },
  'wild-anthem': { where: "L'Épreuve (JcJ) : Domination…" },
  bushido: { where: "Xûr (Tour) : « Offres d'équipement étrange » ; aussi missions exotiques (Présage, Héliostat).", note: 'Le stock de Xûr change chaque semaine ; en vente le 10 décembre 2026.' },
  swordmaster: { where: "Xûr (Tour) : « Offres d'équipement étrange ».", note: 'Le stock de Xûr (Bazar de la Tour, du vendredi au mardi) change chaque semaine.' },
  eutechnology: { where: 'Missions exotiques, Nuit noire, assauts et arène saisonnière.' },
};

/** Textes communs, d'après les sources citées en tête de fichier. */
const RAID_TIERS = "Chaque rencontre peut donner une pièce du set, en plus du coffre de fin. Quand l'activité est « à l'honneur » dans la rotation hebdomadaire du Directeur (2 raids et 2 donjons par semaine), les pièces tombent en palier 5 même en Standard ; sinon, palier 3 en Standard et palier 5 en difficulté Maître.";
const ROTATION_NOTE = "La liste des activités à l'honneur change chaque mardi : regarde le Directeur en jeu.";
const KEY_NOTE = "Accès : clé de donjon ou extension correspondante (toutes incluses dans Destiny 2 : The Collection).";
const LOST_SECTOR = "Le plus efficace : le secteur oublié du jour sur cette destination en difficulté Maître, qui garantit une pièce du set en palier 5 (Expert : palier 4). Il faut d'abord finir le secteur une fois en normal pour débloquer Maître. Les événements publics et les engrammes légendaires ramassés sur place peuvent aussi en donner.";
const DISTORTION = "Astuce : quand la destination est « Distordue » (1 h, en rotation entre Europe, Nessos, le Cosmodrome, la ZME, la Cité des rêves, le Monde du trône et la Lune), une activité finie en Héroïque donne du palier 5.";
const PLANET_SETS: Record<string, string> = {
  wildwood: 'la Zone morte européenne (ZME)',
  'exodus-down': 'Nessos',
  dreambane: 'la Lune',
  crystocrene: 'Europe',
  'reverie-dawn': 'la Cité des rêves',
  veritas: 'le Monde du trône de Savathûn',
  thunderhead: 'Néomuna',
  'first-ascent': 'le Cœur pâle',
};
const DISTORTED = new Set(['wildwood', 'exodus-down', 'dreambane', 'crystocrene', 'reverie-dawn', 'veritas']);
const PINNACLE_RANKS = "Aussi dans les opérations Pinnacle et Arène (blueberries.gg). Le palier dépend du rang de fin : B = palier 2, A = 3, A+ = 4, S et S+ = 5 (le Grand-maître part de S).";

const PINNACLE = new Set(['bushido', 'swordmaster', 'eutechnology']);

export interface ExtraSource {
  kind: 'pass' | 'conquete';
  label: string;
  detail: string;
  /** Encore obtenable aujourd'hui. */
  active: boolean;
}

/**
 * Autres sources trouvées dans les données du jeu (10 décembre 2026).
 * Pass : récompenses des pass saisonniers (progression du pass), avec leurs dates.
 * Conquêtes : la Conquête reprend une activité dont la table de récompenses contient le set.
 */
const PASS = {
  restitution: { label: 'Pass « Restitution »', detail: 'Saison : Restitution, du 15 juillet au 9 septembre 2025. Pass terminé (archivé).' },
  ferCendres: { label: 'Pass « Fer et Cendres »', detail: 'Du 9 septembre au 2 décembre 2025. Pass terminé (archivé).' },
  horsLaLoi: { label: 'Pass « Hors-la-loi »', detail: 'Du 2 décembre 2025 au 9 juin 2026. Pass terminé (archivé).' },
};
const pass = (p: keyof typeof PASS): ExtraSource => ({ kind: 'pass', ...PASS[p], active: false });

export const EXTRA_SOURCES: Record<string, ExtraSource[]> = {
  techsec: [pass('restitution')],
  'last-discipline': [pass('restitution')],
  'disaster-corps': [pass('ferCendres')],
  'smoke-jumper': [pass('ferCendres')],
  ferropotent: [pass('horsLaLoi')],
  'wild-anthem': [pass('horsLaLoi')],
};

/** Sources d'un set : pass (liste ci-dessus) puis Conquêtes (données générées). */
export function extraSourcesOf(slug: string): ExtraSource[] {
  const list = [...(EXTRA_SOURCES[slug] ?? [])];
  const { all, list: cs } = conquestsForSet(slug);
  if (cs.length) {
    const viaEngram = all;
    list.push({
      kind: 'conquete',
      label: all ? 'Toutes les Conquêtes' : `Conquêtes : ${cs.map((c) => `${c.nom} (${c.niveau})`).join(', ')}`,
      detail: viaEngram
        ? "Dans l'engramme « Équipement des Opérations d'escouade » donné en fin de Conquête."
        : 'Dans les récompenses de la mission reprise par la Conquête.',
      active: true,
    });
  }
  return list;
}

/** Disponibilité d'un set à la date donnée (par défaut : maintenant). */
export function availabilityOf(set: ArmorSet, now = new Date()): Availability {
  const ok = (where: string, note?: string): Availability => ({ status: 'disponible', short: 'Disponible', where, note, now: true });

  const portal = FORMER_PORTAL[set.slug];
  if (portal) return ok(portal.where, [portal.note, PINNACLE.has(set.slug) && PINNACLE_RANKS, GAME_DATA_NOTE].filter(Boolean).join(' '));

  switch (set.slug) {
    case 'lustrous':
      return {
        status: 'autre', short: 'Contre des Marques légendaires', now: true,
        where: "Le Solstice ne revient plus. Les pièces s'achètent contre des Marques légendaires à la statue « Principe de la Bravoure » (Tenet of Bravery) du Monument des Triomphes, à la Tour.",
        note: "Pièce au hasard : à confirmer dans le stock de la statue. Source : timesaver.gg, 25 oct. 2026.",
      };
    case 'seventh-seraph':
      // Source : GameRant, « How to get Seventh Seraph armor », 20 juin 2026 (mise à jour Monument des Triomphes).
      return ok(
        `Activités sur le Cosmodrome : tout ce qui y donne des engrammes légendaires peut donner une pièce. ${LOST_SECTOR}`,
        `${DISTORTION} Sources : GameRant (14 et 20 juin 2026), timesaver.gg (25 oct. 2026).`,
      );
    case 'pantheos-resplendent':
      return {
        status: 'indisponible', short: 'Activité terminée', now: false,
        where: "Le Panthéon (enchaînement de boss de raid) était une activité limitée dans le temps ; il n'est plus jouable.",
        note: "Bungie a annoncé le 17 septembre 2026 le retour de contenus retirés, mais rien n'était encore arrivé fin octobre ; aucune date pour le Panthéon.",
      };
    case 'circuit':
      return ok('Ligue de course de Passereaux, désormais permanente.', "Cosmétiques associés chez le vendeur « Dévotion » du Monument des Triomphes.");
    case 'cyberserpent-null':
      return ok('Gambit : parties de Gambit (opérations Gambit) et colis de réputation du Vagabond (Tour).');
    case 'per-audacia':
      return ok("Opérations de l'Épreuve (JcJ), surtout les parties de Gloire (classées).", 'Source : blueberries.gg (8 juil. 2026) et données du jeu.');
    case 'shrewd-survivor':
    case 'thriving-survivor':
      return ok(
        "Activités de la Frontière hors la loi (extension Rebelles) : missions, événements et secteurs oubliés. Au rang maximal de réputation d'un syndicat, une amélioration ajoute +1 palier aux pièces de Rebelles.",
        "Nécessite l'extension Rebelles. Source : timesaver.gg, 25 oct. 2026.",
      );
    case 'aion-renewal':
    case 'aion-adapter':
      return ok(
        "Activités de Kepler (exploration, événements, secteurs oubliés), lancées depuis le Directeur. Les pièces tombent d'abord en palier 3 ; les améliorations de palier de l'autel de Kepler (+1 vers 350 de puissance, +2 vers 450) les font monter jusqu'au palier 5.",
        "Nécessite l'extension Les Confins du Destin. Source : timesaver.gg, 25 oct. 2026.",
      );
    case 'iron-panoply':
    case 'iron-battalion': {
      const ib = ironBanner(now);
      if (!ib) return { status: 'rotation', short: 'Bannière de Fer', now: false, where: 'Bannière de Fer, une semaine toutes les quatre.', note: 'Prochaines dates non connues.' };
      return ib.active
        ? { status: 'disponible', short: `Bannière de Fer jusqu'au ${fmt(ib.end)}`, now: true, where: `Bannière de Fer, en cours jusqu'au ${fmt(ib.end)}.`, note: 'Revient une semaine toutes les quatre.' }
        : { status: 'rotation', short: `Bannière de Fer : ${fmt(ib.start)}`, now: false, where: `Bannière de Fer, du ${fmt(ib.start)} au ${fmt(ib.end)}.`, note: 'Une semaine toutes les quatre ; dates après décembre projetées.' };
    }
    case 'twofold-crown':
    case 'new-demotic':
    case 'cruel-electrum': {
      const t = trials(now);
      return t.active
        ? { status: 'disponible', short: 'Osiris ce week-end', now: true, where: "Défis du Jugement d'Osiris, ouvert ce week-end (jusqu'au mardi 18 h).", note: 'Chaque week-end sauf pendant la Bannière de Fer.' }
        : { status: 'rotation', short: `Osiris : ${fmt(t.next)}`, now: false, where: `Défis du Jugement d'Osiris, à partir du vendredi ${fmt(t.next)} (18 h).`, note: 'Chaque week-end du vendredi au mardi, sauf pendant la Bannière de Fer.' };
    }
  }

  switch (set.family) {
    case 'raid':
      return ok(
        `Raid « ${set.activite} »${set.slug === 'wayward-psyche' ? ', en version Épique uniquement' : ''}. ${RAID_TIERS}`,
        `${ROTATION_NOTE} Certains raids demandent l'extension correspondante (toutes incluses dans Destiny 2 : The Collection).`,
      );
    case 'donjon':
      return ok(
        `Donjon « ${set.activite} ». ${RAID_TIERS}`,
        `${ROTATION_NOTE} ${set.slug === 'coda' ? 'Prophétie est le seul donjon gratuit.' : KEY_NOTE}`,
      );
    case 'planete': {
      const where = PLANET_SETS[set.slug];
      if (where) return ok(
        `Activités sur ${where}. ${LOST_SECTOR}`,
        [DISTORTED.has(set.slug) && DISTORTION, set.slug === 'first-ascent' && "Selon des joueurs, certaines pièces se débloquent d'abord via les étapes de l'Entraînement de Micah-10.", 'Sources : GameRant (14 juin 2026), timesaver.gg (25 oct. 2026).'].filter(Boolean).join(' '),
      );
      return ok(set.destination ? `Activités de la destination (${set.destination}).` : `${set.activite}.`);
    }
    case 'portail':
      return { status: 'incertain', short: 'À vérifier en jeu', now: false, where: `Opérations du Directeur (ancien ${set.activite}).` };
    default:
      return { status: 'incertain', short: 'À vérifier en jeu', now: false, where: set.activite };
  }
}
