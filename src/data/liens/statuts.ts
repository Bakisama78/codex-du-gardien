/**
 * Les statuts des doctrines : la fiche chiffrée qui les décrit, et ce qu'il
 * faut savoir pour ne pas en porter deux fois. Relevé dans les tableurs de
 * joueurs cités sur la page « Bonus » et dans les textes du jeu.
 */
export interface Statut { /** Nom anglais de la fiche chiffrée. */ fiche?: string; /** Limites et cumuls, en une ou deux phrases. */ regle: string }
export const STATUTS: Readonly<Record<string, Statut>> = {
  ampli: { fiche: 'Amplified', regle: "Le relancer remet 15 s, rien de plus. Deux sources ne valent donc pas mieux qu'une, sauf si la première se fait attendre." },
  vitesse: { regle: "Vient tout seul en courant 2,5 s sous Amplificateur. Saut 25 % plus haut." },
  eclair: { fiche: 'Bolt Charge', regle: "10 cumuls, puis la décharge. Diélectrique et Attaque de la tempête en donnent sur le même frag, mais une seule des deux compte." },
  radiance: { fiche: 'Radiant', regle: "C'est un bonus renforçant : un seul à la fois. Une Source de radiance (+25 %) ou une faille renforçante le rend inutile." },
  restauration: { fiche: 'Restoration', regle: "15 s au maximum, et deux Restaurations ne s'additionnent pas : la plus forte reste. Ne se cumule pas avec Faille curative." },
  soin: { fiche: 'Cure', regle: 'Rendu une fois par seconde au plus. Utile en urgence ; Restauration fait mieux dans la durée.' },
  devoration: { fiche: 'Devour', regle: 'Chaque frag relance la durée : une seule source suffit tant que tu élimines.' },
  invisible: { fiche: 'Invisibility', regle: "S'arrête dès que tu attaques. Les bonus « en sortant de l'invisibilité » demandent donc de frapper tout de suite." },
  surbouclier: { fiche: 'Void Overshield', regle: "45 PV au maximum : une deuxième source ne fait que le remplir. Cherche plutôt des pièces qui en profitent." },
  munvol: { fiche: 'Volatile Rounds', regle: 'Seulement avec tes armes abyssales : il en faut au moins une.' },
  transcendance: { fiche: 'Transcendence', regle: "Son +5 % se multiplie avec tout, même avec Radiance. L'énergie vient des dégâts : lumière d'un côté, ténèbres de l'autre." },
  givre: { fiche: 'Frost Armor', regle: '5 cumuls au maximum, 7 avec Murmure du givre. Au-delà, chaque Éclat ne fait que relancer la durée.' },
  maille: { fiche: 'Woven Mail', regle: "S'arrête quand tu lances ton Super. Deux sources ne donnent pas 90 % : la durée repart, c'est tout." },
  muneff: { fiche: 'Unraveling Rounds', regle: 'Seulement avec tes armes filobscures : il en faut au moins une.' },
  secousse: { fiche: 'Jolt', regle: "L'éclair part tous les 115 dégâts : une arme qui touche souvent l'active plus." },
  cecite: { fiche: 'Blind', regle: 'Bloque aussi les Champions implacables. Inutile de doubler : une cible aveuglée ne peut déjà plus rien faire.' },
  brulure: { fiche: 'Scorch', regle: "Les cumuls s'additionnent d'où qu'ils viennent : ici, deux sources valent mieux qu'une. À 100, la cible s'embrase." },
  embrasement: { fiche: 'Ignition', regle: 'Une explosion toutes les 1,6 s au plus sur la même cible. Ne profite plus des bonus de mêlée.' },
  volatile: { fiche: 'Volatile', regle: 'Explose après 190 dégâts ou à la mort de la cible, puis il faut le remettre.' },
  affaibli: { fiche: 'Weaken', regle: "Seul le plus fort compte, pour toute l'équipe. Avec un Canon tracteur (30 %), un fragment qui affaiblit à 15 % ne rapporte rien." },
  suppression: { fiche: 'Suppress', regle: 'Arrête les Champions surchargés. Une seule source suffit.' },
  ralenti: { fiche: 'Slow', regle: "Les cumuls s'additionnent : à 100, la cible gèle. Deux petites sources font donc un Gel." },
  gel: { fiche: 'Freeze', regle: 'Tire avec une arme spéciale ou lourde (+10 %) : les principales font 5 % de moins sur une cible gelée.' },
  brisure: { fiche: 'Shatter', regle: 'Demande une cible gelée ou un cristal. Les bonus contre les cibles gelées se multiplient entre eux.' },
  effiloche: { fiche: 'Unravel', regle: "Trois fils toutes les 1,2 s au plus. Une arme à tir rapide n'en fait pas sortir davantage." },
  suspendu: { fiche: 'Suspend', regle: 'Arrête les Champions implacables. 1 s seulement sur un boss.' },
  section: { fiche: 'Sever', regle: "L'ennemi frappe 40 % moins fort : cela se multiplie avec tes propres résistances." },
  ionique: { fiche: 'Ionic Trace', regle: "À ramasser : +12,5 % de grenade et de mêlée, +15 % de classe. L'aspect Esprit électrostatique en crée, et en ramasser une donne alors Amplificateur." },
  follet: { fiche: 'Firesprite', regle: "+12,5 % de grenade par Feu follet, et de la charge d'armure avec le mod Charge élémentaire." },
  breche: { fiche: 'Void Breach', regle: "+12,5 % de classe par Brèche, et de la charge d'armure avec le mod Charge élémentaire." },
  eclat: { fiche: 'Stasis Shard', regle: "+10 % de mêlée, +50 % pour un grand éclat. Donne aussi de l'Armure de givre avec le bon aspect." },
  cristal: { fiche: 'Stasis Crystal', regle: 'Les briser compte comme une Brisure et laisse des Éclats.' },
  enchevetrement: { fiche: 'Tangle', regle: "Un seul toutes les 12 s : une deuxième source rapporte peu." },
  brindille: { fiche: 'Threadling', regle: "L'Arcaniste en garde 5 sur lui au plus ; les suivantes partent chasser." },
}
