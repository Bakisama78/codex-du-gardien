import type { IconName } from '../components/Icon';

/* Plan du site : cinq onglets et leurs pages.
 * Une seule liste pour l'en-tête, la barre du bas, l'accueil et la recherche. */

export interface PageNav {
  to: string;
  label: string;
  /** Nom court pour les écrans étroits. */
  court?: string;
  /** Nom complet, quand le nom de l'onglet n'est pas à côté (recherche). */
  titre?: string;
  /** Ce qu'on y trouve, en une phrase (recherche). */
  texte: string;
  /** Autres mots qui mènent à cette page (recherche). */
  mots?: string;
  /** Page en travaux : elle annonce ce qui arrive. */
  bientot?: boolean;
}
export interface Onglet {
  key: 'guide' | 'builds' | 'raids' | 'trouver' | 'encyclopedie';
  to: string;
  label: string;
  court?: string;
  icon: IconName;
  texte: string;
  pages: PageNav[];
  /** Accès directs affichés sur l'accueil (à défaut, les pages de l'onglet). */
  raccourcis?: { to: string; label: string }[];
}

export const ONGLETS: Onglet[] = [
  {
    key: 'guide', to: '/guide', label: 'Guide pour les nuls', court: 'Pour les nuls', icon: 'bulb',
    texte: 'Tu débutes ou tu hésites ? Réponds à six questions, tu repars avec un build complet.',
    pages: [],
  },
  {
    key: 'builds', to: '/builds', label: 'Builds', icon: 'layers',
    texte: 'Des builds complets joués en vidéo, triés par activité et par difficulté.',
    raccourcis: [
      { to: '/builds?activite=nuit-noire', label: 'Nuit noire' }, { to: '/builds?activite=raid', label: 'Raid' }, { to: '/builds?activite=donjon', label: 'Donjon' },
      { to: '/builds?activite=solo', label: 'Solo' }, { to: '/builds?activite=conquetes', label: 'Conquêtes' },
    ],
    pages: [
      { to: '/builds', label: 'Builds de créateurs', texte: 'Des builds joués en vidéo, triés par activité et par difficulté.', mots: 'youtube aztecross build battle meta nuit noire grand-maitre ultime solo' },
      { to: '/builder', label: 'Constructeur', texte: 'Composer un build avec les objets de ton coffre, et l\'équiper dans le jeu.', mots: 'creer composer armure combinaison coffre vault compte bungie connexion' },
      { to: '/mes-builds', label: 'Mes builds', texte: 'Tes équipements enregistrés, dans le jeu et ici, à équiper en un clic.', mots: 'enregistres sauvegarde equipements loadout compte bungie connexion' },
    ],
  },
  {
    key: 'raids', to: '/raids-et-donjons', label: 'Raids et donjons', court: 'Raids, donjons', icon: 'gate',
    texte: 'Le chemin, les affrontements et les coffres cachés, étape par étape.',
    pages: [
      { to: '/raids-et-donjons', label: 'Guides pas à pas', titre: 'Raids et donjons', texte: 'Un guide illustré pour chaque raid et chaque donjon.', mots: 'raid donjon soluce mecaniques affrontements boss' },
      { to: '/coffres-caches', label: 'Coffres cachés', texte: 'Tous les coffres cachés, raid par raid et donjon par donjon, à cocher.', mots: 'secret coffre tresors triomphe' },
    ],
  },
  {
    key: 'trouver', to: '/destinations', label: 'Où trouver', icon: 'pin',
    texte: 'Où aller pour décrocher une armure, une arme ou un exotique précis.',
    pages: [
      { to: '/destinations', label: 'Armures', titre: 'Où trouver les armures', texte: 'Où récupérer chaque set d\'armure, planète par planète.', mots: 'planete destination farmer set' },
      { to: '/butin', label: 'Armes et butin', titre: 'Où trouver armes et butin', texte: 'Ce que donne chaque raid, donjon, Conquête et vendeur.', mots: 'loot drop recompense conquete vendeur xur armes legendaires' },
      { to: '/exotiques?vue=obtenir', label: 'Exotiques', titre: 'Où trouver les exotiques', texte: 'Comment obtenir chaque arme et chaque armure exotique.', mots: 'obtenir quete archives' },
    ],
  },
  {
    key: 'encyclopedie', to: '/exotiques', label: 'Encyclopédie', icon: 'book',
    texte: 'Tout ce qui existe dans le jeu, expliqué, avec les vrais chiffres.',
    pages: [
      { to: '/exotiques', label: 'Exotiques', texte: 'Toutes les armes et armures exotiques, avec un build pour chacune.', mots: 'armes armures filtres' },
      { to: '/sets', label: 'Sets d\'armure', court: 'Sets', texte: 'Tous les sets et leurs bonus à 2 et 4 pièces.', mots: 'catalogue bonus armure meta' },
      { to: '/doctrines', label: 'Doctrines', texte: 'Supers, aspects, fragments, grenades et mêlées de chaque classe.', mots: 'sous-classe solaire abyssal cryo stase filobscur prismatique aspects fragments super' },
      { to: '/artefact', label: 'Artefact', texte: 'Les 7 artefacts et leurs attributs.', mots: 'attributs artefacts champions' },
      { to: '/bonus', label: 'Bonus', titre: 'Bonus et pourcentages', texte: 'Le pourcentage de chaque bonus, et ce qui se cumule.', mots: 'pourcentages buff debuff stats statistiques degats cumul stack' },
    ],
  },
];

/** Page du plan à laquelle appartient une adresse : c'est elle que le menu met en avant. */
function pageDe(pathname: string, search: string): string {
  const p = new URLSearchParams(search);
  const racine = `/${pathname.split('/')[1] ?? ''}`;
  // « Comment obtenir » répond à la question « Où trouver ».
  if (racine === '/exotiques' && p.get('vue') === 'obtenir') return '/exotiques?vue=obtenir';
  // Fiche d'un exotique (?arme=, ?armure=) ou recherche d'un set selon son envie.
  if (racine === '/envie') return p.has('arme') || p.has('armure') ? '/exotiques' : '/sets';
  return racine;
}

/** Onglet et page affichés pour une adresse (aucun sur l'accueil). */
export function ouSuisJe(pathname: string, search: string): { onglet?: Onglet; page?: PageNav } {
  const cible = pageDe(pathname, search);
  for (const onglet of ONGLETS) {
    const page = onglet.pages.find((x) => x.to === cible);
    if (page || onglet.to === cible) return { onglet, page };
  }
  return {};
}
