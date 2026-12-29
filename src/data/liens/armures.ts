import type { Liens } from './types.ts'

/** Les Supers qui frappent en une fois : un malus posé juste avant compte en entier. */
const COUP_UNIQUE = "frappe en une seule fois : un malus posé juste avant compte en entier"
const TROIS_COMPETENCES = 'grenade|melee|classe'

export const LIENS_ARMURES: Liens = {
  // ——— Chasseur ———
  'allegeance-au-serment': [
    ['v', 't:Arc de combat+m:Principale', "jusqu'à +200 % aux arcs, corde tendue pendant 2 s", 3],
  ],
  'bouffon-gemeau': [
    ['v', 'classe', "tout part de l'esquive", 1],
    ['d', 'resist', "les ennemis désorientés ne tirent plus droit", 1],
    ['d', 'desoriente', "chaque esquive désoriente les ennemis à 23 m", 3],
  ],
  'capuche-dassassin': [
    ['v', 'coup|melee', "un frag de mêlée chargée rend invisible 7 à 13 s", 3],
    ['v', 'grace', "un coup de grâce rend invisible encore plus longtemps"],
    ['d', 'invisible', "invisible après un frag de mêlée chargée", 3],
    ['d', 'sante', "67 PV rendus à chaque déclenchement"],
  ],
  'chance-souriante': [
    ['v', 'surbouclier', "+15 % à toutes les armes tant qu'un surbouclier tient, en plus de tout le reste", 3],
    ['d', 'surbouclier', "un surbouclier abyssal qui se recharge à pleine santé", 3],
    ['v', '*', "+15 % à toutes les armes tant que son surbouclier tient", 3],
  ],
  'combinaison-orpheus': [
    ['v', 'super', "Traquenard rend jusqu'à 50 % de Super, Moebius tire une troisième salve"],
    ['d', 'super', "jusqu'à 50 % du Super rendu avec 8 ennemis attachés"],
    ['d', TROIS_COMPETENCES, "+10 % de chaque compétence par ennemi attaché", 1],
  ],
  'conviction-donnee': [
    ['v', 'secousse', "chaque Secousse infligée à moins de 18 m donne 25, 40 puis 50 % de résistance", 3],
    ['d', 'secousse', "trois projectiles qui infligent Secousse", 3],
    ['d', 'resist', "jusqu'à 50 % de résistance", 3],
    ['v', 'melee|classe', "part avec Attaque de la tempête ou Ascension"],
    ['v', 'coup', "l'onde d'Attaque de la tempête profite des bonus de mêlée"],
  ],
  'couronne-de-lecaille-de-ver': [
    ['d', 'soin', "120 PV à chaque esquive, davantage après des frags solaires", 3],
    ['v', 'e:Solaire', "3 frags solaires rapides : meilleurs soins et +15 % aux compétences solaires"],
    ['v', 'classe', "chaque esquive soigne", 2],
    ['v', 'serie', "ses cumuls viennent des frags rapides", 1],
  ],
  'dard-de-khepri': [
    ['v', 'affaibli', "+30 % de mêlée abyssale par frag sur une cible affaiblie", 3],
    ['d', 'affaibli', "chaque cible affaiblie éliminée laisse un nuage affaiblissant"],
    ['d', 'melee', "rend 30 % de mêlée par frag sur une cible affaiblie"],
  ],
  'ecailles-du-mangeur-detoiles': [
    ['v', 'orbe', "6 orbes ramassés Super chargé, et le Super fait +70 %", 3],
    ['d', 'sante', "200 PV et 100 de surbouclier au lancement du Super", 1],
    ['v', 'affaibli', "le Super à +70 % profite d'un malus posé juste avant"],
  ],
  'echine-du-jeune-ahamkara': [
    ['d', 'grenade|grenades', "chaque compétence solaire qui touche rend 30 % de Grenade laser", 3],
    ['v', 'grenade', "tout part de la Grenade laser"],
  ],
  'eclats-de-galanor': [
    ['v', 'super', "deux explosions solaires de plus par Déluge de lames"],
    ['d', 'super', "jusqu'à 50 % du Super rendu, et 5 % par frag au couteau", 3],
    ['v', 'affaibli', `le Déluge de lames ${COUP_UNIQUE}`],
    ['v', 'melee', "5 % de Super par frag au couteau", 1],
    ['d', 'brulure', "la mitraille applique 20 Blessures solaires par éclat", 1],
  ],
  'equilibre-des-forces': [
    ['v', 'classe', "l'Esprit entrelacé tient plus longtemps et encaisse 50 % de moins", 1],
    ['d', 'brindille', "2 Brindilles quand l'Esprit entrelacé est touché", 1],
  ],
  'etau-de-triton': [
    ['v', 't:Glaive', "+200 % de mêlée au glaive, avec 3 ennemis proches", 3],
    ['v', 'proche', "il faut 3 ennemis à moins de 15 m", 1],
  ],
  'etreinte-dathrys': [
    ['v', "t:Revolver+precision|t:Fusil d'éclaireur+precision|t:Fusil à impulsion+precision|t:Fusil automatique+precision|t:Pistolet+precision|t:Pistolet-mitrailleur+precision", "3 têtes en 2,5 s et le Couteau lesté fait +300 %", 3],
    ['d', 'melee', "+50 de Mêlée et un couteau à +300 %"],
  ],
  'facade-de-cyrtarachne': [
    ['d', 'maille', "10 s de Maille tissée à chaque grappin", 3],
    ['v', 'grenade', "chaque grappin donne Maille tissée"],
    ['d', 'sante', "17 PV par frag sous Maille tissée"],
  ],
  'flux-raiden': [
    ['v', 'super', "la Lance cryo-électrique monte à +105 % et coûte 60 % de moins"],
    ['d', 'secousse', "les coups de la Lance infligent Secousse", 1],
    ['v', 'affaibli', "la Lance cryo-électrique profite d'un malus posé juste avant"],
    ['v', 'seule', "Lance en main, tu ne tires plus : l'arme continue à ta place", 1],
  ],
  'forfait-du-graviton': [
    ['v', 'invisible', "chaque invisibilité accélère grenade et mêlée, jusqu'à +500 %", 3],
    ['d', 'grenade|melee', "grenade et mêlée rechargées jusqu'à six fois plus vite", 3],
    ['d', 'classe', "énergie de classe jusqu'à trois fois plus vite"],
    ['d', 'surbouclier', "15 PV de surbouclier à 3 cumuls", 1],
  ],
  'g1vr-ee5': [
    ['v', 'e:Stase', "+22 % aux armes stasiques sous Armure de givre", 3],
    ['v', 'sprint', "sprinter donne l'Armure de givre et double tes recharges", 3],
    ['d', 'givre', "un cumul d'Armure de givre toutes les 3 s de sprint", 3],
    ['d', TROIS_COMPETENCES, "grenade, mêlée et esquive deux fois plus rapides en sprintant"],
  ],
  'harnais-de-raiju': [
    ['v', 'secousse|cecite', "chaque frag sur une cible sous effet cryo-électrique rend 1 à 4 % de Super", 3],
    ['v', 'super', "le lancement foudroie tout autour et rend jusqu'à 50 %"],
    ['d', 'secousse', "le lancement inflige Secousse", 1],
    ['d', 'ampli', "le lancement donne Amplificateur à l'équipe", 1],
  ],
  'haubert-du-gerfaut': [
    ['v', 'invisible', "chaque fin d'invisibilité donne 9 s de munitions volatiles", 3],
    ['v', 'e:Abyssal', "les munitions volatiles ne servent qu'aux armes abyssales"],
    ['d', 'munvol', "9 s de munitions volatiles à la fin de l'invisibilité", 3],
    ['v', 'grace', "un coup de grâce en étant invisible donne +35 % à toutes les armes"],
    ['d', 'surbouclier', "un surbouclier de réserve pour toi et tes alliés"],
  ],
  'infection-reflechie': [
    ['v', 'e:Cryo-électrique', "+25 % aux armes cryo-électriques pendant 21 s après le Super"],
    ['v', 'super', "la Lance renvoie les tirs, puis explose en aveuglant"],
    ['d', 'cecite', "l'explosion de fin de Super aveugle à 10 m", 1],
  ],
  'le-sixieme-coyote': [
    ['d', 'classe', "une esquive de plus", 3],
    ['d', 'orbe', "un orbe de puissance sur ton premier frag à l'arme après une esquive", 3],
  ],
  'les-bombardiers': [
    ['v', 'classe', "chaque esquive laisse une bombe"],
    ['d', 'cecite|brulure|suppression|ralenti|section', "la bombe applique l'effet de l'élément de ton Super"],
  ],
  'main-de-caliban': [
    ['v', 'embrasement', "chaque frag par Embrasement rend une charge de mêlée", 3],
    ['v', 'brulure', "+7 % de mêlée à chaque dégât de Blessures solaires", 3],
    ['d', 'embrasement', "un frag au couteau de proximité déclenche un Embrasement", 3],
    ['d', 'melee', "le couteau revient sans cesse", 3],
  ],
  'manches-des-mecaniseurs': [
    ['v', 't:Pistolet', "+100 % aux pistolets en santé critique, puis 5 s", 3],
  ],
  'masque-dallegeance': [
    ['v', 'cristal|gel', "briser un cristal ou une cible gelée avec la lame en relance trois autres", 3],
    ['d', 'cristal', "deux cristaux par Lame cinglante", 3],
    ['d', 'melee', "la Lame cinglante se rend elle-même son énergie", 3],
    ['v', 'seule', "les lames t'occupent les mains : une arme qui travaille seule complète bien", 1],
  ],
  'masque-de-bakris': [
    ['v', 'e:Cryo-électrique', "+33 % aux armes cryo-électriques après 3 esquives, en plus de tout le reste", 3],
    ['v', 'e:Stase', "+33 % aux armes stasiques après 3 esquives, en plus de tout le reste", 3],
    ['v', 'ralenti|gel', "+10 % de plus contre une cible ralentie ou gelée"],
    ['v', 'classe', "chaque esquive ajoute un cumul", 1],
  ],
  moirai: [
    ['v', 'enchevetrement', "la Pointe entrelacée fait exploser les Enchevêtrements et te les rend", 3],
    ['d', 'enchevetrement', "un second Enchevêtrement à lancer"],
    ['d', 'melee', "+25 % de mêlée en rattrapant la Pointe"],
  ],
  'ombre-du-dragon': [
    ['d', 'recharge', "l'esquive recharge l'arme et ramasse les munitions à 15 m", 3],
    ['d', 'munition', "l'esquive ramasse les munitions à 15 m", 1],
    ['v', 'classe', "tout part de l'esquive", 1],
    ['v', '*', "maniement, stabilité et rechargement après chaque esquive", 1],
  ],
  omnioculus: [
    ['v', 'invisible', "50 % de résistance tant que tu es invisible", 3],
    ['d', 'invisible', "deux bombes fumigènes", 3],
    ['d', 'resist', "50 % de résistance en étant invisible, alliés compris", 3],
  ],
  'p1etin-eu5e5': [
    ['d', 'air', "sauts bien plus hauts et 30 % de résistance en l'air", 3],
    ['v', 'sprint', "glissade et course plus longues", 1],
  ],
  'pantalon-de-chargeur-rapide': [
    ['d', 'recharge', "l'esquive recharge toutes tes armes et accélère les rechargements suivants", 3],
    ['d', 'classe', "+20 % d'esquive par série de tirs réussis"],
    ['v', '*', "jusqu'à +60 de rechargement et +30 de maniement", 1],
  ],
  'pantalon-porte-bonheur': [
    ['v', 't:Revolver', "+45 % par tir réussi, jusqu'à +450 % juste après avoir dégainé", 3],
  ],
  'poignee-de-main-des-menteurs': [
    ['v', 'coup', "+400 % sur le coup qui suit une mêlée cryo-électrique", 3],
    ['v', 'proche', "encaisser un coup prépare la contre-attaque", 1],
    ['d', 'sante', "la contre-attaque te soigne"],
    ['v', 'melee', "tout part d'une mêlée cryo-électrique chargée"],
  ],
  'poignes-du-garde-mite': [
    ['d', 'cecite', "deux cages de mites qui aveuglent", 3],
    ['d', 'surbouclier', "les mites donnent un surbouclier à l'allié le plus proche"],
    ['v', 'serie', "6 points de frag rechargent les deux cages", 1],
  ],
  'poings-dahamkara-hermetiques': [
    ['v', 'coup|melee', "un frag de mêlée chargée donne +35 % à toutes les armes pendant 7 s", 3],
    ['v', 'grace', "un coup de grâce donne +35 % à toutes les armes pendant 7 s", 3],
    ['v', '*', "+35 % à toutes les armes après un frag de mêlée chargée"],
    ['d', 'plein', "recharge les armes rangées", 1],
  ],
  'poings-du-renouveau': [
    ['d', 'ralenti', "un champ crépusculaire plus large qui ralentit et gèle", 3],
    ['d', 'givre', "un cumul d'Armure de givre toutes les 0,5 s dans le champ", 3],
    ['d', 'cristal', "un cristal de stase au centre du champ"],
    ['d', 'resist', "les ennemis du champ font 50 % de dégâts en moins", 3],
    ['v', 'grenade', "tout part de la Grenade à champ crépusculaire"],
  ],
  'radar-a-decerebres': [
    ['v', '*', "jusqu'à +30 % contre un ennemi presque mort", 1],
  ],
  'rapiere-des-chanceux': [
    ['v', 'secousse', "+20 % de grenade par Secousse, +10 % par éclair en chaîne", 3],
    ['d', 'secousse', "la Grenade à répercussions inflige Secousse à 5 cibles", 3],
    ['d', 'grenades', "la grenade se rend elle-même son énergie", 3],
  ],
  'rodeur-nocturne': [
    ['v', 'precision', "1,5 à 4,5 % de Super par frag de précision", 2],
    ['v', 'affaibli', `le Pistolet d'or ${COUP_UNIQUE}`],
    ['v', 'super', "un seul tir de Pistolet d'or, environ +85 %"],
    ['d', 'super', "33 % du Super rendu sur un frag"],
  ],
  'saltimbanque-radieux': [
    ['v', 'm:Principale', "un frag à l'arme principale rend 34 à 100 % de l'esquive"],
    ['v', 'juge', "+20 % de portée et bien plus de précision sans viser"],
    ['d', 'classe', "jusqu'à 3 esquives en réserve", 3, 'm:Principale'],
  ],
  'serment-de-shinobu': [
    ['v', 'eclair', "+5 % de grenade par Charge éclair, +35 % à dix", 3],
    ['d', 'eclair', "chaque ricochet qui touche donne une Charge éclair", 3],
    ['d', 'grenades', "la Grenade à ricochets revient sans cesse", 3],
  ],
  'spathe-ophidienne': [
    ['d', 'melee', "deux couteaux, et jusqu'à +200 % en enchaînant", 3],
    ['v', 'coup|melee', "chaque frag au couteau renforce le suivant"],
  ],
  'traqueur-dennemi': [
    ['v', 'e:*', "+25 % aux armes de l'élément de la compétence qui vient de toucher"],
    ['d', 'ionique|follet|breche|eclat|enchevetrement', "la cible marquée laisse un objet de son élément"],
  ],
  'velocite-des-eons': [],
  'veste-de-gwishin': [
    ['v', 'invisible', "sortir de l'invisibilité près d'un ennemi l'affaiblit", 3],
    ['d', 'affaibli', "un nuage affaiblissant à chaque fin d'invisibilité", 3],
    ['v', 'super', "les Lames spectrales se prolongent à chaque retour dans l'ombre", 1],
  ],

  // ——— Titan ———
  'armure-de-guerre-dactium': [
    ['v', 't:Fusil automatique', "le chargeur se remplit tout seul, et jusqu'à +15 % de dégâts", 3],
    ['v', 't:Mitrailleuse', "le chargeur se remplit tout seul, et jusqu'à +15 % de dégâts", 3],
    ['d', 'munition', "+50 de génération de munitions après dix frags", 1, 't:Fusil automatique|t:Mitrailleuse'],
  ],
  'berceau-du-phenix': [
    ['v', 'soin|restauration|radiance', "chaque bonus solaire donné à un allié peut créer une Tache solaire"],
    ['d', 'restauration', "les Taches solaires donnent Soleil invaincu à toute l'équipe", 3],
    ['v', 'e:Solaire', "les dégâts solaires prolongent la Tache solaire", 1],
  ],
  'bond-suspendu': [
    ['d', 'suspendu', "deux fouets de plus, et 3 s de suspension en plus", 3],
    ['d', 'maille', "10 s de Maille tissée à chaque cible suspendue", 3],
  ],
  'bouclier-dantee': [
    ['d', 'resist', "un bouclier qui renvoie les tirs pendant une glissade", 1],
    ['v', 'sprint', "le bouclier part en glissant", 1],
  ],
  'caresse-du-ver-divin': [
    ['v', 'coup', "chaque frag de mêlée la renforce, jusqu'à +400 %, et les armes jusqu'à +35 %", 3],
    ['v', 't:Glaive', "les frags de mêlée au glaive comptent, jusqu'à +200 % de mêlée au glaive", 3],
    ['v', 'grace', "les coups de grâce comptent aussi"],
    ['v', '*', "jusqu'à +35 % à toutes les armes après des frags de mêlée"],
    ['d', 'coup', "jusqu'à +400 % de dégâts de mêlée", 3],
    ['v', 'melee', "il faut frapper souvent pour garder ses cumuls"],
  ],
  'casque-de-saint-14': [
    ['v', 'e:Abyssal', "sous Armes de Lumière, les tirs abyssaux suppriment les ennemis", 1],
    ['v', 'e:Cinétique', "sous Armes de Lumière, les tirs cinétiques suppriment les ennemis", 1],
    ['d', 'suppression', "tes tirs suppriment après le Rempart d'aurore"],
    ['v', 'super', "tout part du Rempart d'aurore"],
  ],
  'cicatrices-precieuses': [
    ['v', 'e:*', "Restauration ×1 sur chaque frag avec une arme de l'élément de ton Super", 3],
    ['d', 'restauration', "Restauration ×1 pour toi et tes alliés, à chaque frag", 3, 'e:*'],
  ],
  citadelle: [
    ['v', 't:Épée', "50 % de résistance en bloquant, puis Restauration ×2 en frappant", 3],
    ['d', 'restauration', "Restauration ×2 pendant 4 à 16 s", 3, 't:Épée'],
  ],
  'cloture-electrique-cda-0': [
    ['v', 'melee', "chaque coup de mêlée donne une charge d'armure", 3],
    ['d', 'charge', "une charge d'armure par coup de mêlée", 3],
    ['d', 'resist', "jusqu'à 80 % de résistance en mêlée", 2],
    ['d', 'secousse', "encaisser un coup inflige Secousse à 8 m"],
    ['v', 'proche', "tout se passe au contact", 1],
  ],
  'coeur-de-la-lumiere-intime': [
    ['v', TROIS_COMPETENCES, "chaque compétence lancée renforce et recharge les deux autres", 3],
    ['d', 'grenade|melee', "grenade et mêlée jusqu'à neuf fois plus vite, et plus fortes", 3],
    ['d', 'classe', "énergie de classe jusqu'à +50 %", 1],
  ],
  'coeur-des-flammes-sanctifiees': [
    ['v', 'grenade', "Super chargé, chaque frag de grenade déclenche un Embrasement"],
    ['d', 'grenade', "+250 % de régénération de grenade, Super chargé", 3],
    ['d', 'embrasement', "les frags de grenade déclenchent un Embrasement", 3],
    ['d', 'super', "jusqu'à la moitié du Super rendue, et +150 % de dégâts"],
    ['d', 'soin', "120 PV par frag de compétence"],
    ['v', 'affaibli', "le Marteau du Soleil profite d'un malus posé juste avant"],
  ],
  'coiffe-de-la-crete-de-cadmus': [
    ['v', 'e:Stase', "2 frags stasiques offrent une Pointe de diamant", 3],
    ['v', 'givre', "la Pointe de diamant monte à +480 % selon l'Armure de givre"],
    ['d', 'cristal|gel', "chaque Pointe de diamant crée des cristaux et gèle", 3],
    ['v', 'precision', "3 têtes derrière la Barricade de ralliement donnent aussi une Pointe", 1],
  ],
  'corne-de-khepri': [
    ['v', 'e:Solaire', "+15 % de Barricade par frag solaire"],
    ['d', 'brulure', "trois vagues à 60 Blessures solaires par Barricade", 3],
    ['d', 'restauration', "une Tache solaire sous chaque cible touchée"],
    ['v', 'classe', "chaque Barricade libère les vagues", 1],
  ],
  'cuirasse-de-letoile-filante': [
    ['v', 'super', "+55 % au Coup de tonnerre", 3],
    ['v', 'affaibli', `le Coup de tonnerre ${COUP_UNIQUE}`, 3],
    ['v', 'ampli', "2 % de Super par frag de mêlée sous Amplificateur", 1],
    ['d', 'resist', "50 % de résistance après l'impact", 1],
    ['v', 'seule', "après l'impact, tu te mets à l'abri : l'arme continue à ta place"],
  ],
  'cuirasse-praxique': [
    ['v', 'coup', "le coup de genou (1 509) profite de tous les bonus de mêlée", 3],
    ['d', 'melee', "+40 de Mêlée après un coup de genou", 1],
    ['d', 'cecite', "le coup de genou aveugle"],
    ['d', 'epuise', "le décollage épuise les ennemis : −25 % de dégâts"],
    ['d', 'air', "un jetpack rempli par tes frags", 2],
  ],
  'deuxieme-chance': [
    ['v', 'breche', "chaque Brèche abyssale rend 12,5 % de Lancer de bouclier"],
    ['d', 'affaibli', "le Lancer de bouclier affaiblit de 15 % pendant 10 s", 3],
    ['d', 'breche', "une Brèche abyssale par frag au bouclier", 3],
    ['d', 'melee', "deux Lancers de bouclier"],
  ],
  'ecusson-dalpha-lupi': [
    ['d', 'sante', "160 PV et 110 de bouclier à chaque Barricade", 3],
    ['v', 'classe', "chaque Barricade soigne l'équipe"],
    ['d', 'orbe', "un orbe de puissance de plus par Super", 1],
  ],
  'enclos-de-rupture': [
    ['v', 'coup|melee', "un frag de mêlée chargée fait exploser tout le groupe", 3],
    ['v', 'grace', "un coup de grâce fait exploser tout le groupe", 3],
    ['d', 'serie', "des explosions en chaîne"],
  ],
  'epaulettes-du-croc-de-la-mort': [
    ['v', 'e:Abyssal', "jusqu'à +25 % aux armes abyssales avec des frags abyssaux", 3],
    ['v', 'coup|melee', "un frag de mêlée abyssale donne le bonus d'un coup et 15 % de Super"],
    ['d', 'super', "15 % de Super par frag de mêlée abyssale"],
    ['v', 'serie', "le bonus monte avec les frags rapprochés", 1],
  ],
  'forteresse-cranienne': [
    ['d', 'melee', "la mêlée cryo-électrique revient entière à chaque frag", 3],
    ['v', 'coup|melee', "chaque frag de mêlée soigne et recharge", 3],
    ['d', 'sante', "la régénération repart à chaque frag de mêlée"],
  ],
  'gantelets-du-vent-incandescent': [
    ['v', 'super', "un seul coup de Masse enflammée, à +650 %", 3],
    ['v', 'affaibli', `la Masse enflammée ${COUP_UNIQUE}`, 3],
    ['d', 'brulure', "la Consécration crée un cyclone qui brûle"],
  ],
  'garde-arboricole': [
    ['v', 'orbe', "3 orbes de puissance, et la grenade pose trois Barricades", 3],
    ['d', 'classe', "Barricade rechargée 45 % plus vite"],
  ],
  'givre-z': [
    ['d', 'cristal', "la Barricade devient un mur de 5 cristaux", 3],
    ['d', 'ralenti', "le mur ralentit les ennemis en apparaissant", 1],
    ['v', 'classe', "chaque Barricade crée le mur", 1],
  ],
  'greves-du-pelerin': [
    ['v', 'coup', "+250 % sur la charge d'épaule en l'air, +550 % contre un Champion", 3],
    ['d', 'melee', "la charge est rendue sur un Champion ou un mini-boss"],
    ['v', 'sprint', "il faut 2 s de sprint, puis sauter", 1],
  ],
  'guerrier-eternel': [
    ['v', 'e:Cryo-électrique', "jusqu'à +25 % aux armes cryo-électriques avec des frags cryo-électriques", 3],
    ['v', 'serie', "le bonus monte avec les frags rapprochés", 1],
    ['d', 'surbouclier', "75 PV de surbouclier au lancement de l'Onde dévastatrice", 1],
  ],
  'heaume-de-splendeur-de-loreley': [
    ['d', 'restauration', "une Tache solaire sous tes pieds quand tu vas mourir", 3],
    ['d', 'sante', "te relève tout seul en santé critique", 3],
    ['v', 'classe', "consomme la Barricade", 1],
  ],
  'ignorance-optimiste': [
    ['d', 'melee', "une Lame frénétique de plus, jusqu'à +120 %", 3],
    ['v', 'coup|melee', "chaque coup renforce le suivant"],
  ],
  'jambarts-des-dunes': [
    ['v', 'melee', "un coup de mêlée après un sprint électrise tout le groupe", 3],
    ['v', 't:Glaive', "les coups de glaive déclenchent aussi la décharge"],
    ['v', 'sprint', "1,5 s de sprint charge la décharge", 3],
    ['d', 'eclair', "2 Charges éclair par ennemi touché", 3],
  ],
  'jambieres-a-onde-de-choc': [
    ['d', 'gel', "le saut gèle tout à 15 m"],
    ['d', 'givre', "5 cumuls d'Armure de givre par saut"],
    ['d', 'cristal', "8 éclats qui laissent un cristal chacun", 1],
    ['v', 't:Lance-roquettes', "ton explosion déclenche le saut et te blesse 75 % de moins", 1],
    ['v', 't:Lance-grenades', "ton explosion déclenche le saut et te blesse 75 % de moins", 1],
  ],
  larmementarium: [
    ['d', 'grenade', "une grenade de plus, et 10 % par frag à l'arme", 3],
    ['v', 'grenade', "un frag à la grenade crée un orbe de puissance"],
    ['d', 'orbe', "un orbe de puissance par frag à la grenade"],
    ['d', 'recharge', "lancer une grenade recharge l'arme en main"],
  ],
  'la-voie-des-pas-enflammes': [
    ['v', 'embrasement', "+15 à 25 % aux Embrasements avec Flammes vives", 3],
    ['v', 'e:Solaire', "jusqu'à +12,4 % aux armes solaires avec Flammes vives"],
  ],
  'lion-rampant': [
    ['d', 'air', "4 s de vol, et le droit de tirer en plein saut", 3],
    ['v', 'juge', "+20 % de portée et bien plus de précision sans viser"],
    ['v', 'm:Principale', "ses bonus sans viser vont aux armes principales", 1],
  ],
  'manteau-de-glace': [
    ['d', 'givre', "Armure de givre au maximum à chaque compétence de classe", 3],
    ['d', 'sante', "10 PV par cumul d'Armure de givre gagné", 3],
    ['v', 'e:Stase', "2 frags stasiques rapides donnent de l'Armure de givre"],
    ['d', 'ralenti', "la garde glaciaire ralentit à 8 m", 1],
  ],
  'masque-du-borgne': [
    ['d', 'surbouclier', "95 PV de surbouclier en tuant la cible marquée", 2],
    ['d', 'sante', "50 PV et un surbouclier pour chaque ennemi vengé", 2],
  ],
  'masque-du-silencieux': [
    ['d', 'devoration', "3 frags rapides donnent Dévoration", 3],
    ['v', 'serie', "3 frags rapides donnent Dévoration"],
    ['d', TROIS_COMPETENCES, "5 % de chaque compétence quand on te touche", 1],
  ],
  'melas-panoplia': [
    ['v', 'follet', "un Feu follet permet de rappeler le marteau", 3],
    ['d', 'melee', "le marteau revient tout seul dans ta main", 3],
    ['v', 'e:Solaire', "3 frags solaires rapides suffisent aussi"],
  ],
  'mk-44-ecartez-vous': [
    ['d', 'eclair', "+1 Charge éclair toutes les 1,6 s derrière le bouclier", 3],
    ['d', 'vitesse', "boost de vitesse pour les alliés qui te suivent", 1],
  ],
  'pas-de-plan-b': [
    ['v', 't:Fusil à pompe', "+35 % aux fusils à pompe sous un bonus défensif", 3],
    ['v', 'ampli|restauration|surbouclier|givre|maille', "le bonus défensif allume +35 % aux fusils à pompe et +30 % à la mêlée, et chaque frag le prolonge", 1],
    ['d', 'coup', "+30 % de mêlée sous un bonus défensif", 1],
  ],
  'propulsion-dangereuse': [
    ['v', 'missile', "jusqu'à +35 % aux roquettes et aux micro-missiles", 3],
    ['v', 'precision', "un frag de précision charge un micro-missile", 1],
    ['d', 'missile', "jusqu'à 6 micro-missiles avec ta compétence de classe", 3],
    ['v', 'classe', "la compétence de classe lance les missiles", 1],
  ],
  'protecteurs-de-paix': [
    ['v', 't:Pistolet-mitrailleur', "jusqu'à +100 % aux pistolets-mitrailleurs, et ils se rechargent rangés", 3],
  ],
  'remparts-de-citan': [
    ['v', 't:Fusil de précision', "tu vises à l'abri, à travers ta Barricade", 1],
    ['v', 't:Fusil à fusion linéaire', "tu vises à l'abri, à travers ta Barricade", 1],
  ],
  'renfort-de-canon-a-contact-ponctuel': [
    ['v', 'melee', "le Coup foudroyant fait tomber la foudre à 15 m"],
    ['d', 'secousse', "chaque éclair inflige Secousse", 3],
    ['v', 'ampli', "les éclairs font le double sous Amplificateur"],
    ['d', 'melee', "les frags rendent la moitié de la mêlée"],
  ],
  'resilience-des-eons': [],
  synthoceps: [
    ['d', 'coup', "+165 % de mêlée avec 3 ennemis à moins de 15 m", 3],
    ['v', 'coup', "tout son bonus va à la mêlée", 3],
    ['v', 't:Glaive', "+100 % de mêlée au glaive"],
    ['v', 'proche', "il faut 3 ennemis à moins de 15 m"],
    ['v', 'super', "+50 % de Super, encerclé", 1],
  ],
  'ursa-furiosa': [
    ['d', 'super', "la moitié du Super rendue en bloquant"],
    ['d', 'grenade', "15 à 50 % de grenade rendus en bloquant avec Indestructible", 3],
    ['v', 'super', "tout se joue bouclier levé", 1],
  ],
  'veillee-de-cendre': [
    ['d', 'grenades', "25 à 100 % de Grenade à fusion rendus par frag", 3],
    ['v', 'grenade', "tout part de la Grenade à fusion"],
  ],

  // ——— Arcaniste ———
  'ailes-de-laube-sacree': [
    ['v', 'e:Solaire', "Restauration à chaque frag avec une arme solaire, en plein vol", 3],
    ['d', 'air', "jusqu'à 10 s suspendu en l'air, avec 15 % de résistance", 3],
    ['d', 'restauration', "Restauration ×1 par frag à l'arme solaire", 3, 'e:Solaire'],
  ],
  'alchimie-sanguine': [
    ['v', 'e:*', "+25 % aux armes de l'élément de ton Super, dans une faille", 3],
    ['v', 'classe', "tout se joue dans la faille", 1],
  ],
  'as-de-levasion': [
    ['d', 'ampli', "avaler la grenade donne Amplificateur et une Âme cryo-électrique", 3],
    ['d', 'grenade', "l'Âme cryo-électrique rend 5 % de grenade par rafale"],
    ['v', 'grenade', "consomme la grenade"],
    ['d', 'seule', "l'Âme cryo-électrique tire toute seule", 1],
  ],
  'aspect-ophidien': [
    ['d', 'recharge', "+35 de rechargement et de maniement, tout le temps", 1],
    ['v', '*', "+35 de maniement et de rechargement, tout le temps", 1],
  ],
  'bottes-de-lassembleur': [
    ['v', 'classe', "tout part de la faille"],
    ['d', 'classe', "l'allié touché te rend jusqu'à 36 % de faille"],
    ['d', 'sante', "70 PV et 60 de bouclier par Traqueur noble", 1],
  ],
  'bottes-de-lunafaction': [
    ['d', 'recharge', "+100 de rechargement dans tes failles", 3],
    ['v', 'juge', "+20 % de portée et bien plus de précision sans viser", 1],
    ['v', '*', "+100 de rechargement et le double de portée dans ta faille", 1],
  ],
  'bracelets-de-karnstein': [
    ['v', 'coup|melee', "un frag de mêlée rend 200 PV et 8 s de Restauration", 3],
    ['v', 'grace', "un coup de grâce donne Restauration ×2"],
    ['d', 'soin|restauration', "Soin ×3 et 8 s de Restauration par frag de mêlée", 3],
  ],
  'bras-de-ronces': [
    ['d', 'affaibli', "l'Âme abyssale affaiblit, plus fort et plus longtemps", 2],
  ],
  'brasse-soleil': [
    ['v', 'coup|melee', "un frag de mêlée chargée rend les Grenades solaires quasi illimitées pendant 4 s", 3],
    ['d', 'grenades', "4 à 5 Grenades solaires d'affilée", 3],
    ['d', 'brulure', "des Grenades solaires partout", 3],
  ],
  'choeur-de-laube': [
    ['v', 'embrasement', "+100 % aux Embrasements, d'où qu'ils viennent", 3],
    ['v', 'brulure', "+5 % de mêlée à chaque dégât de Blessures solaires", 3],
    ['d', 'melee', "+40 % de mêlée par ennemi touché par un Embrasement", 3],
  ],
  'couronne-des-tempetes': [
    ['v', 'secousse', "chaque frag par Secousse accélère compétences et Super, jusqu'à +501 %", 3],
    ['d', 'grenade|melee', "grenade et mêlée jusqu'à six fois plus vite", 3],
    ['d', 'super', "Super jusqu'à six fois plus vite"],
  ],
  'crane-du-desespoir-dahamkara': [
    ['v', 'devoration', "1,6 à 4,5 % de Super par frag à l'arme sous Dévoration", 3],
    ['v', 'affaibli', `la Bombe nova ${COUP_UNIQUE}`],
    ['d', 'super', "la moitié du Super rendue, et une lance offerte", 3],
    ['v', 'serie', "sous Dévoration, chaque frag à l'arme rend du Super"],
  ],
  'cuirasse-de-la-danse-de-lorage': [
    ['v', 'super', "la Transe de l'orage monte à +200 %"],
    ['v', 'ampli', "sous Amplificateur, tes compétences donnent des Charges éclair"],
    ['d', 'eclair', "+1 Charge éclair toutes les 0,6 s sous Amplificateur"],
  ],
  'cycle-du-rayon': [
    ['d', 'cecite', "la faille aveugle toutes les 5 s", 3],
    ['v', 'proche', "la faille revient presque aussitôt avec 3 ennemis à moins de 15 m"],
    ['d', 'classe', "la faille revient jusqu'à seize fois plus vite, encerclé"],
  ],
  'emprise-parallele': [
    ['d', 'grenades', "la grenade abyssale chargée se rend elle-même", 3],
    ['d', 'affaibli', "les grenades chargées affaiblissent de 15 %", 3],
    ['v', 'grenade', "tout part de la grenade abyssale"],
  ],
  'eperon-prometheen': [
    ['d', 'radiance', "un frag dans une Faille curative donne Radiance à l'équipe", 3],
    ['d', 'classe', "18 à 100 % de faille par frag à l'arme", 3],
    ['v', '*', "chaque frag à l'arme rend de la faille, puis Radiance ou Soin", 2],
  ],
  'esprit-des-eons': [],
  essaimeurs: [
    ['v', 'brindille', "toutes tes Brindilles effilochent leur cible", 3],
    ['v', 'enchevetrement', "un Enchevêtrement détruit libère 2 Brindilles de plus", 3],
    ['d', 'effiloche', "toutes tes Brindilles effilochent", 3],
    ['d', 'brindille', "2 Brindilles de plus par Enchevêtrement"],
  ],
  'etoile-solaire-dechue': [
    ['v', 'ionique', "chaque Piste ionique rend 25 % de grenade et de mêlée, 30 % de faille", 3],
    ['d', TROIS_COMPETENCES, "25 à 30 % de chaque compétence par Piste ionique", 3],
  ],
  eunoia: [['d', 'brulure', "les projectiles de Trublion éclatent et brûlent", 2]],
  'feu-chromatique': [
    ['v', 'e:Cinétique', "chaque frag à l'arme cinétique explose dans l'élément de ton Super", 3],
    ['v', 'e:Cinétique+precision', "un frag de précision donne l'explosion la plus large", 2],
    ['d', 'cecite|brulure|affaibli|ralenti|section', "l'explosion applique l'effet de l'élément de ton Super", 2, 'e:Cinétique'],
  ],
  'filaments-secants': [
    ['d', 'devoration', "11 s de Dévoration en posant une Faille renforçante", 3],
    ['d', 'classe', "+10 % de faille par frag sous Dévoration"],
    ['v', 'devoration', "+10 % de faille par frag sous Dévoration"],
  ],
  'gants-dosmiomancie': [
    ['d', 'gel', "deux Grenades coup de froid qui poursuivent les ennemis", 3],
    ['d', 'grenades', "10 à 50 % de grenade rendus par cible touchée", 3],
    ['v', 'grenade', "tout part de la Grenade coup de froid", 1],
  ],
  'griffes-dahamkara': [
    ['d', 'melee', "une charge de mêlée de plus", 3],
    ['d', 'orbe', "un orbe de puissance par frag de mêlée chargée"],
    ['v', 'coup|melee', "les frags de mêlée chargée créent les orbes", 1],
  ],
  'heaume-de-felwinter': [
    ['v', 'coup|melee', "un frag de mêlée chargée affaiblit tout à 15 m et plus, de 30 %", 3],
    ['v', 'grace', "un coup de grâce affaiblit tout autour, de 30 %"],
    ['d', 'affaibli', "+30 % de dégâts subis pour tout le groupe, 10 à 20 s", 3],
  ],
  'impregnation-de-deimos': [
    ['d', 'suspendu', "la faille suspend tout à 6,5 m", 3],
    ['v', 'suspendu', "les cibles suspendues perdent de la vie et te soignent"],
    ['d', 'sante', "5 PV par dégât sur une cible suspendue"],
  ],
  'le-cerf': [
    ['d', 'classe', "+50 % de faille en santé critique"],
    ['d', 'resist', "25 % de résistance pour les alliés dans tes failles", 2],
  ],
  'manteau-dharmonie-de-bataille': [
    ['v', 'e:*', "+25 % aux armes de l'élément de ton Super tant qu'il est chargé", 3],
    ['d', 'super', "environ 2 % de Super par frag avec l'élément du Super", 2, 'e:*'],
  ],
  'masque-du-cenotaphe': [
    ['v', 't:Fusil à rayon', "le chargeur se remplit tout seul, même rangé", 3],
    ['d', 'munition', "des munitions lourdes pour tes alliés, spéciales pour toi", 3, 't:Fusil à rayon'],
  ],
  mataiodoxia: [
    ['d', 'suspendu', "l'Aiguille arcanique explose et suspend", 3],
    ['v', 'suspendu', "un frag sur une cible suspendue rend de la mêlée"],
    ['d', 'melee', "15 à 100 % de mêlée rendus par frag"],
    ['v', 'affaibli', "la Tempête d'aiguilles explose pour 5 040 en une fois", 1],
  ],
  'menottes-du-non-etre': [
    ['d', 'grenades', "deux Grenades à dispersion traqueuses", 3],
    ['v', 'grenade', "tout part de la Grenade à dispersion"],
  ],
  'oeil-dun-autre-monde': [
    ['d', TROIS_COMPETENCES, "+50 % de régénération, tout le temps"],
    ['v', '*', "+50 % de régénération des compétences, quoi que tu joues", 1],
  ],
  'pas-transversifs': [
    ['d', 'plein', "1,5 s de sprint recharge l'arme en main", 3],
    ['v', 'sprint', "sprinter recharge l'arme en main"],
    ['v', '*', "sprinter recharge n'importe quelle arme", 1],
  ],
  'peche-de-nezarec': [
    ['v', 'e:Abyssal', "chaque frag abyssal accélère toutes les compétences (+200 à 300 %)", 3],
    ['d', TROIS_COMPETENCES, "toutes les compétences trois à quatre fois plus vite", 3, 'e:Abyssal'],
    ['v', 'volatile|suppression', "les frags Volatile comptent, tuer une cible supprimée prolonge l'effet"],
    ['d', 'super', "Super trois fois plus vite", 1, 'e:Abyssal'],
  ],
  'plastron-de-givre': [
    ['d', 'gel', "des tourelles qui gèlent à 50 m", 3],
    ['d', 'ralenti', "tes tirs dans la tempête ralentissent de 50", 3],
    ['d', 'cristal', "quatre cristaux autour de chaque tourelle"],
    ['v', '*', "tes tirs dans la tempête ralentissent, quelle que soit l'arme", 1],
  ],
  'pluie-de-feu': [
    ['v', 't:Fusil à fusion', "Radiance à chaque frag, et un bond recharge toutes tes armes", 3],
    ['v', 't:Fusil à fusion linéaire', "Radiance à chaque frag, et un bond recharge toutes tes armes", 3],
    ['d', 'radiance', "7,5 s de Radiance par frag au fusil à fusion", 3, 't:Fusil à fusion|t:Fusil à fusion linéaire'],
    ['d', 'plein', "Bond d'Icare ou Marchetoile recharge toutes tes armes", 3],
  ],
  'poignee-necrotique': [
    ['v', 'malheur', "les frags aux Armes du malheur propagent sa corruption", 3],
    ['v', 'melee', "chaque coup de mêlée corrompt (1 366 dégâts)"],
    ['d', 'corruption', "un coup de mêlée répand la corruption dans le groupe", 3],
  ],
  'protocole-de-feu-stellaire': [
    ['v', 'radiance', "sous Radiance, chaque tir réussi rend 5 % de Grenade à fusion", 3],
    ['d', 'grenade', "deux Grenades à fusion, rendues par tes tirs", 3],
    ['d', 'classe', "la faille entière par frag à la Grenade à fusion"],
    ['v', '*', "sous Radiance ou dans une Faille renforçante, tous tes tirs rendent de la grenade", 2],
  ],
  'protocole-du-phenix': [
    ['d', 'super', "la moitié du Super rendue en 9 frags dans la Source", 3],
    ['v', '*', "chaque frag dans la Source de radiance rend du Super", 1],
  ],
  'ruse-de-lhiver': [
    ['v', 'coup', "chaque frag de mêlée renforce la mêlée, jusqu'à +300 %", 3],
    ['v', 't:Glaive', "les frags de mêlée au glaive comptent"],
    ['v', 'grace', "un coup de grâce compte triple"],
    ['d', 'coup|melee', "à 10 cumuls, une charge de plus et +400 %", 3],
    ['v', 'melee', "il faut frapper sans cesse : ses cumuls durent moins de 5 s"],
  ],
  'sourcil-de-verite': [
    ['v', 'e:*', "chaque frag avec l'élément de ta grenade la renforce, jusqu'à +100 %"],
    ['d', 'grenade', "jusqu'à 2,5 % de grenade par seconde, et +100 % de dégâts de grenade", 3],
    ['v', 'grenade', "tout le bonus va à la grenade", 1],
  ],
  'stabilisateurs-de-geomagnetisme': [
    ['v', 'ionique', "chaque Piste ionique rend 4 % de Super", 3],
    ['v', 'eclair', "à 5 Charges éclair, sprinter en ajoute d'autres", 1],
    ['d', 'eclair', "+1 Charge éclair toutes les 0,33 s de sprint"],
    ['v', 'sprint', "sprinter ajoute des Charges éclair", 1],
    ['v', 'super', "l'Extension du chaos dure jusqu'à deux fois plus longtemps"],
    ['v', 'affaibli', "l'Extension du chaos profite d'un malus posé juste avant"],
    ['v', 'seule', "pendant l'Extension du chaos, tu ne tires plus : l'arme continue à ta place"],
  ],
  'tisse-courroux-daiguille-de-glace': [
    ['v', 'super', "+150 % de Brisure sur les cibles gelées par ton Super"],
    ['v', 'e:Stase', "+17 à 25 % aux armes stasiques après le Super ou une faille"],
    ['d', 'givre', "Armure de givre au maximum pour l'équipe"],
  ],
  'verset-de-lastrocyte': [
    ['v', 'e:Abyssal', "9 s de munitions volatiles après chaque Transfert ténébreux", 3],
    ['d', 'munvol', "9 s de munitions volatiles, toutes les 6 s", 3],
    ['d', 'volatile', "rend Volatile tout ce qui est à 10 m", 3],
    ['d', 'air', "un saut éclair en l'air", 1],
  ],
  'vision-du-guide': [
    ['d', 'soin|restauration', "une tourelle qui soigne toute l'équipe", 3],
    ['d', 'orbe', "un orbe de puissance par allié soigné, toutes les 10 s", 3],
    ['v', 'grenade', "chaque Grenade de soin pose une tourelle"],
  ],
  'voile-dapotheose': [
    ['v', 'super', "lancer le Super rend tout à toute l'équipe"],
    ['d', TROIS_COMPETENCES, "toutes les compétences rendues au lancement du Super"],
    ['d', 'sante', "600 PV au lancement du Super", 1],
  ],

  // Les objets de classe exotiques : voir ESPRITS dans esprits.ts.
  relativisme: [],
  stoicisme: [],
  solipsisme: [],
}
