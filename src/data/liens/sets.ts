import type { Force } from './types.ts'

/** Un lien de set : le bonus concerné (2 ou 4 pièces), puis la même écriture que pour les exotiques. */
export type LienSet = readonly [pieces: 2 | 4, sens: 'd' | 'v', cle: string, phrase: string, force?: Force]

/** N'importe quel bonus élémentaire que tu peux porter. */
const BONUS = 'ampli|vitesse|radiance|restauration|devoration|invisible|surbouclier|givre|maille'
/** N'importe quel effet élémentaire posé sur un ennemi. */
const MALUS = 'affaibli|volatile|suppression|brulure|secousse|cecite|ralenti|gel|effiloche|suspendu|section'
const RAMASSABLES = 'ionique|follet|breche|eclat|enchevetrement'

export const LIENS_SETS: Readonly<Record<string, readonly LienSet[]>> = {
  'great-hunt': [
    [4, 'v', 'grenade', "chaque frag à la grenade avance tes munitions lourdes de 10 %", 3],
    [2, 'v', 'grenade', "10 % de résistance après un frag à la grenade"],
    [4, 'd', 'munition', "des munitions lourdes avec tes grenades", 1],
  ],
  'kentarch-3': [
    [4, 'd', 'melee', "10 % de mêlée par frag à l'arme, pour toi et tes alliés proches", 3],
    [2, 'v', '*', "+40 de rechargement et +30 de maniement près d'un allié", 1],
  ],
  'legacys-oath': [
    [2, 'v', 'coup|melee', "chaque frag de mêlée chargée désoriente à 9 m"],
    [2, 'd', 'desoriente', "désoriente à 9 m sur un frag de mêlée chargée"],
    [4, 'v', 'super', "4 micro-missiles au lancement du Super", 1],
  ],
  'atheons-memory': [
    [4, 'v', BONUS, "tant qu'un bonus élémentaire est actif, tes tirs créent des orbes de puissance", 3],
    [4, 'd', 'orbe', "un orbe de puissance toutes les 5 s sous un bonus élémentaire", 3],
    [2, 'v', 'orbe', "une explosion et +50 de Santé en santé critique, après un orbe", 1],
  ],
  'resonant-fury': [
    [4, 'd', 'sante', "jusqu'à 120 PV en rangeant l'arme"],
    [2, 'd', 'sante', "la régénération repart quand un gros ennemi te frappe", 1],
  ],
  'oryxs-memory': [
    [4, 'd', 'invisible', "invisible 5,5 s en santé critique, après un gros frag"],
    [2, 'd', 'munition', "les gros ennemis avancent tes munitions spéciales de 12 %"],
  ],
  'nezarecs-nightmare': [
    [4, 'v', 'grace', "un coup de grâce sur un ennemi majeur donne Dévoration", 3],
    [4, 'd', 'devoration', "Dévoration et 20 % de résistance sur un coup de grâce", 3],
    [2, 'v', MALUS, "un orbe tous les 3 frags d'ennemis sous un effet élémentaire"],
    [2, 'd', 'orbe', "un orbe tous les 3 frags d'ennemis sous un effet élémentaire"],
  ],
  'crotas-memory': [
    [2, 'v', 'coup|melee', "chaque frag de mêlée fait exploser la cible", 3],
    [2, 'v', 't:Glaive', "les frags de mêlée au glaive font aussi exploser la cible"],
    [4, 'd', 'resist', "jusqu'à 25 % de résistance quand le combat dure"],
  ],
  promised: [
    [2, 'd', 'resist', "25 % de résistance pendant 12,5 s après un gros frag", 3],
    [2, 'v', '*', "25 % de résistance et +7 % aux armes après un gros frag", 2],
    [4, 'd', 'epuise', "tes tirs épuisent la cible : −25 % de dégâts"],
  ],
  'collective-psyche': [
    [4, 'v', 'radiance|restauration|suspendu|effiloche|section', "Radiance, Restauration et tes effets filobscurs durent 50 % de plus", 3],
    [2, 'v', '*', "armes sorties jusqu'à 25 % plus vite", 1],
  ],
  'wayward-psyche': [
    [2, 'v', 'm:Spéciale', "ramasser une brique recharge tes armes spéciales rangées", 2],
    [2, 'v', 'munition', "ramasser une brique recharge tes armes spéciales rangées"],
    [4, 'v', 'super', "tes dégâts de Super te soignent pendant 11 s", 1],
  ],
  'pantheos-resplendent': [
    [4, 'v', '*', "jusqu'à +15 % aux armes contre les ennemis mineurs et majeurs", 2],
    [2, 'v', 'munition', "ramasser une brique donne une charge d'armure"],
    [2, 'd', 'charge', "une charge d'armure par brique, et chaque charge donne de la Santé"],
  ],
  'yearning-echo': [
    [4, 'v', RAMASSABLES, "chaque ramassable rend 15 % d'énergie de plus, les Enchevêtrements font +350 %", 3],
    [2, 'v', `orbe|munition|${RAMASSABLES}`, "chaque objet ramassé donne de la résistance (15 % max) et du rechargement"],
    [4, 'd', 'orbe', "4 orbes de puissance en santé critique", 1],
  ],
  'deep-explorer': [
    [4, 'v', 'givre|maille', "te rend tous les dégâts subis sous Armure de givre ou Maille tissée", 3],
    [4, 'd', 'sante', "la moitié des dégâts subis rendus en rangeant l'arme"],
    [2, 'v', '*', "jusqu'à +60 de rechargement quand on te tire dessus", 1],
  ],
  'tm-custom': [
    [4, 'v', 'f:Tex Mechanica', "+15 % en précision avec une arme Tex Mechanica tout juste sortie", 3],
    [4, 'v', 'precision', "+7 % en précision juste après avoir sorti l'arme"],
    [2, 'd', 'desoriente', "désoriente à 12 m en rangeant l'arme après un gros frag", 1],
  ],
  'taken-king': [
    [2, 'v', 'grace', "+30 de Super pendant 30 s après un coup de grâce"],
    [2, 'd', 'super', "+30 de Super pendant 30 s après un coup de grâce", 1],
    [4, 'v', 'orbe', "les orbes prolongent le rituel", 1],
    [4, 'd', 'cecite', "des papillons cryo-électriques qui aveuglent", 1],
  ],
  'dark-age': [
    [2, 'v', 'melee', "jusqu'à +30 de rechargement et de maniement en frappant au corps à corps"],
    [2, 'v', 't:Glaive|t:Épée', "chaque coup de glaive ou d'épée monte le rechargement et le maniement"],
    [4, 'v', 'classe', "ta compétence de classe crée un drone qui soigne"],
    [4, 'd', 'sante', "un drone de soin avec ta compétence de classe"],
  ],
  coda: [
    [4, 'd', 'grenade|melee', "20 % de grenade (arme de Lumière) ou de mêlée (cinétique, Ténèbres) par frag", 3],
    [2, 'd', 'grenade|melee', "jusqu'à +40 de Grenade ou de Mêlée avec tes frags à l'arme"],
  ],
  'techeuns-regalia': [
    [2, 'v', 'grace', "200 PV de surbouclier pendant un coup de grâce"],
    [4, 'd', 'grenade|melee|classe', "+50 % de régénération quand le set est au maximum", 1],
    [4, 'd', 'resist', "jusqu'à 15 % de résistance", 1],
  ],
  'apostates-blade': [
    [4, 'v', 'soin|restauration|radiance', "sous Soin, Radiance ou Restauration, tes coups de mêlée brûlent", 3],
    [4, 'd', 'brulure', "20 Blessures solaires par coup de mêlée"],
    [2, 'v', 'grace', "la régénération repart en santé critique après un coup de grâce", 1],
  ],
  spacewalk: [
    [2, 'v', 'desoriente', "+15 % aux armes principales contre une cible désorientée", 3],
    [4, 'v', 'grenade', "ta grenade désoriente à 9 m"],
    [4, 'd', 'desoriente', "ta grenade désoriente à 9 m", 3],
  ],
  flain: [
    [4, 'v', 'brindille', "tes Brindilles te rendent 50 PV en santé critique", 3],
    [2, 'd', 'brindille', "une Brindille de temps en temps quand on te touche"],
  ],
  'sage-protector': [
    [4, 'v', 't:Épée', "+10 % aux épées après une garde de 1,25 s", 3],
    [2, 'v', 't:Épée', "chaque coup d'épée rend 3 % de grenade et 7 % de classe", 3],
    [2, 'd', 'classe', "7 % de compétence de classe par coup d'épée", 1],
  ],
  'seventh-seraph': [
    [2, 'v', 'e:Solaire', "jusqu'à +30 en Grenade et en Armes avec tes frags solaires"],
    [2, 'v', 'missile', "jusqu'à +30 en Grenade et en Armes avec tes frags explosifs"],
    [4, 'd', 'sante', "50 PV pour l'équipe à chaque explosion", 1],
  ],
  wildwood: [
    [4, 'v', 'precision', "jusqu'à +10 % hors boss en enchaînant les frags de précision", 3],
    [2, 'v', 'precision', "25 % de résistance tant que tu vises, après un frag"],
  ],
  'exodus-down': [
    [4, 'v', 'charge', "13 à 35 % de résistance en gagnant ou en dépensant des charges d'armure", 3],
    [4, 'd', 'resist', "jusqu'à 35 % de résistance"],
    [2, 'v', 'munition|orbe', "ramasse tout à 15 m en santé critique", 1],
  ],
  dreambane: [
    [2, 'd', 'grenade|melee', "+30 en Grenade et en Mêlée après un gros frag", 1],
    [4, 'd', 'sante', "20 PV toutes les 8 balles qui touchent", 1],
  ],
  crystocrene: [
    [2, 'v', 'm:Spéciale|m:Lourde', "20 % d'une brique spéciale et lourde toutes les 12 s"],
    [2, 'd', 'orbe|munition', "un orbe et des munitions toutes les 12 s"],
    [4, 'd', 'givre', "de l'Armure de givre entre deux combats"],
  ],
  'reverie-dawn': [
    [4, 'd', 'soin', "un Soin quelques secondes après un gros coup reçu"],
    [2, 'v', '*', "+30 de rechargement après un gros coup reçu", 1],
  ],
  veritas: [
    [2, 'v', 'coup|melee', "2 frags de mêlée chargée créent un ramassable de ton élément (Lumière seulement)"],
    [2, 'v', 'grace', "un coup de grâce crée un ramassable de ton élément (Lumière seulement)"],
    [2, 'd', 'ionique|follet|breche', "un ramassable de ton élément avec tes frags de mêlée"],
    [4, 'v', 'grace', "70 PV et trois papillons à surbouclier sur un coup de grâce"],
    [4, 'd', 'surbouclier', "trois papillons à 22,5 PV de surbouclier sur un coup de grâce", 1],
  ],
  thunderhead: [
    [4, 'v', 'effiloche', "10 % de grenade par cible effilochée éliminée", 3],
    [4, 'd', 'grenade', "10 % de grenade par cible effilochée éliminée"],
    [2, 'v', 'grenade|missile', "jusqu'à 30 % de résistance contre les ennemis à moins de 5 m"],
  ],
  'first-ascent': [
    [2, 'd', 'transcendance', "la Transcendance arrive plus vite en variant les éléments"],
    [4, 'v', 'transcendance', "jusqu'à 30 % de grenade prismatique rendue"],
    [4, 'd', 'grenade', "jusqu'à 30 % de grenade prismatique rendue", 1],
  ],
  'aion-renewal': [
    [2, 'v', 'missile', "Boost de vitesse en sprintant après un frag explosif"],
    [2, 'v', 't:Lance-grenades', "Boost de vitesse en sprintant après un frag explosif"],
    [2, 'd', 'vitesse', "Boost de vitesse après un frag explosif", 3],
    [4, 'd', 'vitesse', "Boost de vitesse en santé critique, ralenti ou suspendu", 1],
  ],
  'aion-adapter': [
    [2, 'v', 'missile', "60 % de résistance à tes propres explosions", 3],
    [2, 'v', 't:Lance-grenades', "60 % de résistance à tes propres explosions", 3],
    [4, 'd', 'desoriente', "désoriente quand on te frappe", 1],
  ],
  'shrewd-survivor': [
    [2, 'v', 't:Pistolet-mitrailleur|t:Revolver', "sorti et rangé 40 % plus vite", 3],
    [4, 'v', 'serie', "+30 en Armes et +20 de stabilité après un frag rapide", 1],
  ],
  'thriving-survivor': [
    [4, 'v', 'm:Principale', "+40 en Grenade et en Armes après 3 frags rapides"],
    [2, 'v', 'grenade', "+20 de stabilité et de rechargement après un frag à la grenade", 1],
    [4, 'd', 'grenade', "+40 en Grenade après 3 frags rapides", 1],
  ],
  lustrous: [
    [4, 'v', 'e:Solaire', "30 PV tous les 3 frags solaires rapides", 3],
    [2, 'v', 'soin|restauration', "tes armes solaires se rechargent plus vite quand tu es soigné", 1],
    [4, 'd', 'sante', "30 PV tous les 3 frags solaires rapides", 1],
  ],
  techsec: [
    [2, 'v', 'e:Cinétique', "+200 % contre les boucliers des ennemis", 3],
    [4, 'v', 'e:Cinétique', "une onde qui désoriente en brisant un bouclier"],
    [4, 'd', 'desoriente', "une onde qui désoriente en brisant un bouclier"],
  ],
  'smoke-jumper': [
    [2, 'v', 'orbe', "40 % de résistance en ramassant un orbe", 3],
    [2, 'd', 'resist', "40 % de résistance en ramassant un orbe"],
    [4, 'v', 'grace', "des munitions spéciales et 30 PV sur un coup de grâce", 1],
  ],
  ferropotent: [
    [2, 'v', '*', "10 % de résistance quand ton bouclier se recharge", 1],
    [4, 'd', 'munition', "des munitions quand ta réserve est presque vide", 1],
  ],
  luminopotent: [
    [4, 'v', 'secousse', "chaque cible sous Secousse éliminée laisse une Piste ionique", 3],
    [4, 'd', 'ionique', "une Piste ionique par cible sous Secousse éliminée", 3],
    [2, 'v', 't:Fusil à fusion|t:Fusil à fusion linéaire', "rechargement et maniement plus rapides sous Amplificateur", 1],
  ],
  'disaster-corps': [
    [2, 'v', "t:Fusil automatique|t:Fusil d'éclaireur|t:Pistolet", "te soigne en rechargeant après un frag"],
    [4, 'v', "t:Fusil automatique|t:Fusil d'éclaireur|t:Pistolet", "+20 de portée et +30 de rechargement en santé critique", 1],
  ],
  'last-discipline': [
    [2, 'v', 'm:Principale', "+20 de rechargement après un frag", 1],
    [4, 'v', 'orbe', "chaque orbe avance tes munitions spéciales de 6 %", 1],
  ],
  'triumphal-anthem': [
    [4, 'v', 'sprint', "50 % de résistance en glissant"],
    [2, 'd', 'munition', "ramasse les briques à 12 m en glissant", 1],
  ],
  'wild-anthem': [
    [4, 'v', 'f:SUROS', "+30 de maniement et de la portée avec une arme SUROS"],
    [2, 'v', '*', "la fin du chargeur se recharge plus vite", 1],
  ],
  bushido: [
    [4, 'v', 't:Arc de combat|t:Fusil à pompe|t:Épée', "10 % de résistance après chaque frag", 3],
    [2, 'v', 'recharge', "40 PV par frag juste après avoir rechargé ou sorti l'arme"],
    [2, 'd', 'sante', "40 PV par frag juste après avoir rechargé ou sorti l'arme", 1],
  ],
  swordmaster: [
    [2, 'v', 't:Épée|t:Glaive', "les ennemis que tu frappes font 25 % de dégâts en moins", 3],
    [2, 'v', 'melee', "les ennemis que tu frappes font 25 % de dégâts en moins", 3],
    [4, 'v', 't:Épée|t:Glaive', "50 % de résistance après avoir bloqué", 3],
    [2, 'd', 'epuise', "tes coups de mêlée épuisent la cible", 3],
  ],
  eutechnology: [
    [2, 'v', 'e:Abyssal', "une Brèche abyssale tous les 3 frags abyssaux rapides", 3],
    [2, 'd', 'breche', "une Brèche abyssale tous les 3 frags abyssaux rapides", 3],
    [4, 'v', 'breche', "le frag abyssal qui suit une Brèche explose"],
  ],
  'per-audacia': [
    [2, 'v', 'm:Principale', "jusqu'à +45 de maniement avec tes frags", 1],
    [4, 'v', 'sprint', "des glissades plus longues", 1],
  ],
  'iron-panoply': [
    [2, 'd', 'sante', "30 PV par frag quand ton bouclier est à zéro", 1],
    [4, 'd', 'resist', "15 % de résistance en santé critique", 1],
  ],
  'iron-battalion': [
    [2, 'v', 'm:Principale', "jusqu'à +12 % hors boss, à 200 en Armes", 3],
    [4, 'v', 'super', "jusqu'à 33 % du Super rendu par ses propres frags", 3],
    [4, 'd', 'super', "jusqu'à 33 % du Super rendu par ses propres frags"],
  ],
  'twofold-crown': [
    [2, 'v', 'munition', "70 PV par brique ramassée"],
    [2, 'd', 'sante', "70 PV par brique ramassée"],
  ],
  'new-demotic': [[2, 'v', 'sprint', "tes tirs restent stables après une glissade", 1]],
  'cruel-electrum': [[2, 'v', 'm:Principale', "seul, +100 de maniement et +40 de rechargement"]],
  'cyberserpent-null': [
    [2, 'v', 'sprint', "+40 de maniement et +30 de rechargement en sprintant"],
    [4, 'd', 'munition', "6 % d'une brique spéciale par frag après un sprint"],
  ],
  circuit: [
    [4, 'v', 'vitesse', "glisser sous Boost de vitesse inflige Secousse à 10 m", 3],
    [4, 'd', 'secousse', "Secousse en glissant sous Boost de vitesse", 3],
    [2, 'v', 'sprint', "la régénération arrive jusqu'à 35 % plus tôt en mouvement"],
    [2, 'd', 'vitesse', "Boost de vitesse après un long sprint"],
  ],
}
