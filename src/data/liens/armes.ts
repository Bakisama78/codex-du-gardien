import type { Liens } from './types.ts'

/** Les effets qui comptent pour l'attribut Fondamental : cryo-électriques, solaires et abyssaux. */
const TROIS = 'secousse|cecite|ampli|eclair|brulure|radiance|restauration|affaibli|suppression|volatile|surbouclier|devoration|invisible'
const MALHEUR = 'fait partie des Armes du malheur'
const TOUTES_COMPETENCES = "jusqu'à 100 % d'énergie de grenade, de mêlée et de classe en dix frags"

export const LIENS_ARMES: Liens = {
  aconit: [
    ['d', 'resist|sante', "15 à 30 % de résistance après ses coups légers, et des nanites qui soignent"],
    ['d', 'proche', "une épée, tu es au contact"],
  ],
  'aile-de-vigilance': [],
  alethonyme: [
    ['d', 'munition', "crée des briques de munitions spéciales, puis lourdes, pour toute l'équipe", 3],
    ['d', 'serie', "chaque frag laisse un vestige à ramasser", 1],
    ['v', 'recharge|plein', "une seule grenade au chargeur"],
  ],
  anarchie: [
    ['d', 'seule', "ses pièges font les dégâts pendant que tu fais autre chose", 3],
    ['d', 'secousse', "avec le catalyseur, ses pièges infligent Secousse", 1],
    ['v', 'ampli', "avec le catalyseur, Secousse arrive plus vite sous Amplificateur", 1],
  ],
  arbalete: [['d', 'precision', "un seul gros tir de précision"]],
  'as-de-pique': [
    ['d', 'precision', "chaque frag de précision fait exploser la cible", 3],
    ['v', 'recharge', "recharger dans les 3,5 s après un frag donne 6 balles à +68 %"],
  ],
  bastion: [
    ['d', 'coup', "une salve bien placée donne +300 % au coup de mêlée suivant (3 s)", 3],
    ['v', 'melee', "un coup de mêlée, même à vide, lui donne +35 % de dégâts pendant 8,5 s", 2],
    ['d', 'proche', "se joue à bout portant"],
  ],
  'belle-affaire': [
    ['v', 'munition', "ramasser des munitions remplit son chargeur d'un coup", 3],
    ['d', 'serie', "un tir continu qui nettoie les groupes"],
  ],
  'bobine-de-wardcliff': [
    ['d', 'eclair', "+1 Charge éclair toutes les 2 roquettes, pour toi et tes alliés"],
    ['d', 'missile', "un lance-roquettes, 8 roquettes par salve", 3],
    ['v', 'munition', "ramasser des munitions lourdes la recharge"],
  ],
  borealis: [
    ['v', TROIS, "+30 % de dégâts en infligeant ou en recevant un effet de l'élément choisi (11 s)", 1],
    ['d', 'precision', "un fusil de précision", 1],
  ],
  'brise-glace': [
    ['v', 'gel|cristal', "briser une cible gelée déclenche un Embrasement, briser un cristal une explosion", 3],
    ['v', 'melee|grenade|grenades', "tes frags de compétence lui créent ses munitions"],
    ['d', 'embrasement', "un frag de précision déclenche un Embrasement", 3],
    ['d', 'precision', "tout se joue sur le tir de précision"],
  ],
  'canon-tracteur': [
    ['d', 'affaibli', "la cible subit +30 % de dégâts pendant 10 s, pour toute l'équipe", 3],
    ['d', 'suppression', "coupe les compétences de la cible", 3],
  ],
  cardiombre: [
    ['v', 'invisible', "+25 % de dégâts pendant l'invisibilité, et ses coups affaiblissent", 3],
    ['d', 'invisible', "l'attaque lourde rend invisible, chaque frag relance l'effet"],
    ['d', 'affaibli', "affaiblit la cible au sortir de l'invisibilité"],
    ['d', 'proche', "une épée, tu es au contact"],
  ],
  'casse-cou': [
    ['d', 'serie', "des éclairs qui passent d'un ennemi à l'autre", 3],
    ['d', 'resist', "50 % de résistance aux dégâts cryo-électriques", 1],
  ],
  centrifuse: [
    ['v', 'sprint', "sprinter et glisser la chargent et remplissent son chargeur", 3],
    ['d', 'cecite', "à pleine charge, ses frags explosent et aveuglent", 3],
    ['v', 'ampli', "avec le catalyseur, la charge monte toute seule sous Amplificateur"],
    ['d', 'serie', "ses explosions nettoient les groupes"],
  ],
  'cerberus-1': [['d', 'serie', "chaque frag relance ses +50 % de dégâts (catalyseur)", 1]],
  'chaos-deterministe': [
    ['d', 'volatile', "une balle sur quatre rend la cible Volatile", 3],
    ['d', 'affaibli', "affaiblit la cible de 15 % toutes les 32 balles"],
  ],
  chardon: [
    ['d', 'malheur', MALHEUR, 3],
    ['d', 'corruption', "chaque balle empoisonne, trois fois plus fort après un vestige", 3],
  ],
  'chasse-a-laffut': [
    ['v', 'orbe', "chaque orbe de puissance charge son Pistolet d'or de 8,3 %"],
    ['d', 'precision', "chaque tir de précision charge son Pistolet d'or de 16,7 %", 3],
  ],
  'chorale-solitaire': [['d', 'serie', "les frags rapprochés font exploser les cibles", 1]],
  'coeur-de-glace': [
    ['d', 'ionique', "une Piste ionique toutes les 2 s à pleine énergie", 3],
    ['v', 'ampli', "avec le catalyseur, son chargeur se remplit tout seul sous Amplificateur", 1],
  ],
  'courbe-verglacee': [
    ['d', 'cristal', "jusqu'à 5 grands cristaux de stase tirés d'un coup", 3],
    ['d', 'gel', "ses flèches de grêle gèlent la cible", 3],
    ['v', 'gel|cristal', "+50 % de dégâts contre une cible gelée et contre les cristaux"],
    ['v', 'ralenti', "avec le catalyseur, l'arc se tend 35 % plus vite après un Ralentissement", 1],
  ],
  'cristal-de-promethee': [
    ['d', 'brulure', "20 Blessures solaires tous les 20 impacts"],
    ['d', 'serie', "un champ brûlant qui touche tout ce qui est proche", 1],
  ],
  'croc-du-bourreau': [
    ['v', 'breche', "ramasser une Brèche abyssale lance son bonus de précision et d'Affaiblissement", 3],
    ['d', 'affaibli', "après un frag ou une Brèche, elle affaiblit de 15 %"],
    ['d', 'precision', "+15 % en précision pendant son bonus", 1],
    ['d', 'proche', "un fusil à pompe, tu es au contact"],
  ],
  'cryosthesie-77k': [
    ['d', 'gel', "son tir chargé gèle à 6 m autour de la cible", 3],
    ['v', 'gel', "avec le catalyseur, tuer un ennemi gelé remplit le chargeur", 1],
  ],
  'd-a-r-c-i': [
    ['d', 'secousse', "inflige Secousse à la cible analysée", 1],
    ['d', 'precision', "+31 % en précision sur la cible analysée", 3],
  ],
  dallage: [
    ['v', 'grenade', "chaque tir explosif (3 552 dégâts) coûte une charge de grenade", 3],
    ['d', 'grenade', "+20 % d'énergie de grenade par frag"],
    ['d', 'transcendance', "+2,5 % d'énergie de Transcendance par frag"],
    ['d', 'cecite|brulure|affaibli|ralenti|section', "avec le catalyseur, l'effet de l'élément de ta grenade à 10 m", 1],
  ],
  'dernier-avertissement': [
    ['d', 'effiloche', "sa rafale chargée effiloche la cible", 3],
    ['d', 'precision', "dégâts de précision doublés sur une cible marquée"],
  ],
  'dernieres-paroles': [
    ['d', 'juge', "+88 % en précision quand tu tires sans viser", 3],
    ['d', 'proche', "se joue de près", 1],
  ],
  'divination-de-ticuu': [
    ['d', 'juge', "ses flèches traqueuses partent quand tu tires sans viser"],
    ['d', 'serie', "des explosions qui s'enchaînent sur les groupes", 3],
  ],
  divinite: [
    ['d', 'affaibli', "la cible subit +15 % de dégâts et tout tir dans la cage compte en précision", 3],
    ['d', 'precision', "sa cage transforme chaque tir en tir de précision"],
    ['d', 'secousse', "avec le catalyseur, un tir prolongé inflige Secousse", 1],
    ['v', 'ampli', "avec le catalyseur, Secousse arrive plus vite sous Amplificateur", 1],
  ],
  'diviseur-dondes': [
    ['v', 'orbe', "un orbe de puissance, 10 s de tir à pleine puissance", 3],
    ['d', 'suppression', "supprime la cible tant que la batterie est surchargée"],
  ],
  dualite: [
    ['d', 'precision', "sa balle unique vise la tête, jusqu'à +55 %"],
    ['d', 'proche', "un fusil à pompe, tu es au contact", 1],
  ],
  'effigie-desastreuse': [
    ['d', 'resist|sante', "sa sphère bloque 80 % des dégâts et draine la vie des ennemis proches", 3],
    ['d', 'suppression', "l'attaque lourde de la sphère supprime à moins de 5 m"],
    ['d', 'serie', "chaque frag laisse une sphère à lancer", 1],
  ],
  'elu-du-voyageur': [
    ['d', 'melee', TOUTES_COMPETENCES, 3],
    ['d', 'grenade', TOUTES_COMPETENCES, 3],
    ['d', 'classe', TOUTES_COMPETENCES, 3],
  ],
  'empereur-des-rats': [
    ['d', 'invisible', "6 s d'invisibilité abyssale en rechargeant après un frag", 3],
    ['v', 'recharge', "il faut recharger dans les 3 s après un frag", 1],
  ],
  'ergo-sum': [
    ['d', 'melee', "ranger l'épée transforme tes frags en énergie de compétence"],
    ['d', 'grenade', "ranger l'épée transforme tes frags en énergie de compétence"],
    ['d', 'classe', "ranger l'épée transforme tes frags en énergie de compétence"],
    ['d', 'transcendance', "ses frags chargent la Transcendance, puis la prolongent"],
    ['v', 'transcendance', "+35 % de dégâts pendant la Transcendance", 3],
    ['d', 'proche', "une épée, tu es au contact"],
  ],
  euphonie: [
    ['v', 'brindille', "+2 % de dégâts par impact de Brindille, +50 % au maximum", 3],
    ['d', 'brindille', "3 Brindilles tous les 6 tirs réussis", 3],
    ['d', 'precision', "une Brindille de plus par frag de précision", 1],
  ],
  'ex-diris': [
    ['d', 'cecite', "ses mites explosent et aveuglent", 3],
    ['d', 'ampli', "avec le catalyseur, un frag donne Amplificateur"],
    ['d', 'serie', "une mite tous les frags ou tous les deux impacts", 1],
    ['v', 'recharge|plein', "une seule grenade au chargeur"],
  ],
  'exegese-du-vex': [
    ['d', 'embrasement', "un frag de précision au tir linéaire déclenche un Embrasement"],
    ['d', 'precision', "son tir linéaire vise la tête (×3,2)"],
  ],
  fafnir: [
    ['d', 'affaibli', "la cible subit +30 % de dégâts pendant Nova quantique, pour toute l'équipe", 3],
    ['d', 'precision', "un tir linéaire qui vise la tête", 1],
  ],
  'fardeau-dizanagi': [
    ['v', 'recharge|plein', "chaque gros tir avale les 4 balles du chargeur : il faut recharger sans cesse", 3],
    ['d', 'precision', "un seul tir de précision énorme", 3],
  ],
  'finalite-conditionnelle': [
    ['d', 'gel', "son premier tir gèle la cible", 3],
    ['d', 'embrasement', "son second tir déclenche un Embrasement", 3],
    ['d', 'proche', "un fusil à pompe, tu es au contact"],
    ['v', 'recharge|plein', "deux cartouches : une de Stase, une solaire"],
  ],
  'foreuse-finale': [['d', 'seule', "sa tourelle tire toute seule pendant 25 s", 3]],
  'frappe-nuageuse': [
    ['d', 'eclair', "+5 Charges éclair sur un frag de précision, +1 toutes les 3 têtes", 3],
    ['d', 'precision', "tout se joue sur le tir de précision", 3],
  ],
  garance: [['d', 'sante', "32 PV rendus à chaque frag, et la régénération repart", 3]],
  'garde-souhaits': [
    ['v', 'suspendu', "+50 % de dégâts contre une cible suspendue, par toi ou par une compétence", 3],
    ['d', 'suspendu', "sa flèche-piège suspend jusqu'à 6 ennemis", 3],
    ['d', 'precision', "les tirs de précision chargent la flèche-piège"],
  ],
  girouette: [
    ['v', 'missile', "arme en main et chargée, elle donne +30 % aux roquettes et aux micro-missiles"],
    ['d', 'affaibli', "affaiblit de 15 % pendant la Puissance déchaînée"],
    ['d', 'surbouclier', "avec le catalyseur, jusqu'à 45 PV de surbouclier à la fin", 1],
  ],
  gjallarhorn: [
    ['d', 'missile', "un lance-roquettes, et ses balles de la meute", 3],
    ['v', 'recharge|plein', "une ou deux roquettes seulement au chargeur"],
  ],
  'gouffre-necrotique': [
    ['d', 'malheur', MALHEUR, 3],
    ['d', 'corruption', "ses frags de précision explosent et répandent la corruption", 3],
    ['d', 'precision', "tout part des frags de précision"],
    ['d', 'serie', "une explosion d'Esclave maudit par frag de précision"],
  ],
  'goule-trinitaire': [
    ['d', 'serie', "des éclairs en chaîne sur tout le groupe", 3],
    ['v', 'secousse|eclair', "avec le catalyseur, n'importe quel frag cryo-électrique charge ses éclairs", 1],
  ],
  'grande-ouverture': [
    ['d', 'missile', "une salve de 20 micro-missiles", 3],
    ['d', 'cecite', "avec le catalyseur, ses missiles aveuglent", 1],
  ],
  'griffe-noire': [
    ['d', 'suppression', "son projectile coupe les compétences sur 3 m"],
    ['d', 'proche', "une épée, tu es au contact", 1],
  ],
  'guide-stellaire': [
    ['v', 'secousse|cecite', "+30 % de dégâts contre une cible sous un effet cryo-électrique", 3],
    ['d', 'secousse', "une fois alignée, elle inflige Secousse pendant 7 à 20 s"],
    ['d', 'cecite', "un frag sur une cible affectée aveugle à 8 m"],
    ['v', 'ampli', "avec le catalyseur, +50 de rechargement sous Amplificateur", 1],
  ],
  'heritage-evident': [
    ['d', 'resist', "un bouclier de 80 PV tant que le canon tourne", 3],
    ['v', 'soin|restauration|sante', "il faut toute ta santé pour allumer le bouclier"],
  ],
  'hierarchie-des-besoins': [
    ['d', 'brulure', "chaque projectile traqueur applique 15 Blessures solaires"],
    ['d', 'precision', "3 tirs de précision chargent l'anneau"],
  ],
  hoirie: [
    ['d', 'brulure', "avec le catalyseur, jusqu'à 60 Blessures solaires par carreau"],
    ['v', 'brulure', "avec le catalyseur, +10 % contre une cible brûlée", 1],
  ],
  'image-de-lesprit-dormant': [],
  impitoyable: [['v', 'recharge', "+50 % de dégâts en rechargeant dans les 5 s après un frag"]],
  'impulsion-lorentz': [['d', 'precision', "ses frags de précision font imploser le groupe"]],
  'infection-parfaite': [['d', 'precision', "chaque frag de précision libère ses nanites", 3]],
  jotunn: [['d', 'brulure', "avec le catalyseur, chaque frag applique des Blessures solaires autour de la cible", 1]],
  'khvostov-7g-0x': [
    ['v', 'orbe', "un orbe de puissance, jusqu'à 7 ricochets de plus", 3],
    ['d', 'orbe', "ramasse les orbes de loin, en tirant dessus", 1],
    ['d', 'serie', "ses ricochets nettoient les groupes"],
  ],
  lintrus: [
    ['v', 'recharge', "+200 % de dégâts en rechargeant dans les 3,5 s après un frag"],
    ['d', 'serie', "chaque frag de sa supersalve relance la suivante"],
  ],
  lopportun: [['d', 'serie', "chaque frag remplit le chargeur et augmente ses dégâts", 3]],
  'la-colonie': [
    ['d', 'seule', "ses robots poursuivent les ennemis tout seuls"],
    ['d', 'serie', "chaque frag libère de nouveaux robots", 1],
  ],
  'la-faucheuse': [['d', 'missile', "un lance-roquettes dont les orbes pleuvent", 3], ['v', 'recharge|plein', "une seule roquette au chargeur"]],
  'la-gouvernante': [
    ['d', 'precision', "une cartouche unique qui vise la tête", 3],
    ['d', 'proche', "un fusil à pompe, tu restes proche", 1],
  ],
  'la-manticore': [
    ['v', 'air', "jusqu'à +100 % de dégâts en touchant depuis les airs", 3],
    ['d', 'surbouclier', "avec le catalyseur, 15 PV de surbouclier par frag en l'air"],
  ],
  'lame-daction': [
    ['d', 'surbouclier', "son bouclier à distance donne 45 PV de surbouclier", 3],
    ['d', 'volatile', "ses frags rendent Volatile tout ce qui est à 7 m"],
    ['d', 'munvol', "ses frags donnent des munitions volatiles", 1],
    ['d', 'proche', "un glaive, tu es au contact"],
  ],
  'lame-dintention': [
    ['d', 'soin|restauration', "sa tourelle donne Soin et Restauration à toute l'équipe", 3],
    ['d', 'brulure', "ses frags appliquent 30 Blessures solaires autour de la cible"],
    ['d', 'proche', "un glaive, tu es au contact"],
  ],
  'lame-de-competition': [
    ['d', 'secousse', "4 projectiles réussis, et le suivant inflige Secousse"],
    ['v', 'ampli', "Secousse arrive un tir plus tôt sous Amplificateur", 1],
    ['d', 'proche', "un glaive, tu es au contact"],
  ],
  'lame-praxique': [
    ['d', 'proche', "une épée, tu es au contact", 3],
    ['d', 'eclair|brulure|affaibli|ralenti|section', "ses coups appliquent l'effet de l'élément de ton Super", 1],
  ],
  lamentation: [
    ['d', 'sante', "te soigne à chaque coup", 3],
    ['d', 'proche', "une épée, tu es au contact", 3],
    ['v', 'brulure', "avec le catalyseur, ses coups ajoutent des Blessures solaires et te soignent encore", 1],
  ],
  'lance-de-polaris': [
    ['d', 'brulure', "40 Blessures solaires tous les 4 tirs de précision", 3],
    ['d', 'precision', "elle vit des tirs de précision", 3],
  ],
  'lance-du-graviton': [['d', 'serie', "chaque frag explose et lance deux traqueurs", 3]],
  'le-lapin-de-jade': [
    ['d', 'precision', "3 têtes remplissent le chargeur"],
    ['d', 'orbe', "ramasse les orbes de loin, en tirant dessus", 1],
  ],
  'le-monarque': [['d', 'precision', "un tir de précision répand le poison autour de la cible"]],
  'le-navigateur': [
    ['v', 'maille', "+25 % de dégâts sous Maille tissée", 3],
    ['d', 'maille', "donne Maille tissée à l'allié visé et à toi", 3],
    ['d', 'section', "sectionne la cible après 20 impacts"],
  ],
  'le-parjure': [
    ['d', 'cecite', "son tir de précision rebondit et aveugle jusqu'à 5 cibles"],
    ['d', 'precision', "un fusil linéaire, tout se joue à la tête", 3],
  ],
  'le-prospecteur': [['d', 'serie', "ses grenades nettoient les groupes"]],
  'le-quatrieme-cavalier': [
    ['v', 'recharge|plein', "vide ses 4 cartouches en un instant"],
    ['d', 'proche', "se joue à bout portant", 3],
  ],
  'legende-dacrius': [['d', 'proche', "se joue à bout portant", 3]],
  'ligne-dunivers-zero': [
    ['v', 'sprint', "son attaque téléportée part en plein sprint", 3],
    ['d', 'proche', "une épée, tu es au contact"],
  ],
  'lignee-enterree': [
    ['d', 'devoration', "Dévoration après 4 frags mineurs ou un seul majeur", 3],
    ['d', 'sante', "chaque trait qui touche rend 11 PV"],
    ['v', 'devoration', "avec le catalyseur, elle affaiblit de 15 % sous Dévoration"],
    ['d', 'affaibli', "avec le catalyseur, affaiblit de 15 % sous Dévoration", 1],
  ],
  'lion-de-guerre': [['d', 'volatile', "un impact direct rend Volatile tout ce qui est à 7,5 m", 3], ['v', 'recharge|plein', "une seule grenade au chargeur", 1]],
  lumina: [['d', 'classe', "+100 de Classe pour toi et l'allié touché par une Balle noble", 1]],
  'maitre-du-tonnerre': [
    ['d', 'eclair', "+1 Charge éclair par éclair, un éclair tous les 10 tirs", 3],
    ['d', 'serie', "un éclair par frag", 1],
  ],
  malveillance: [],
  'messager-mort': [
    ['v', TROIS, "+30 % de dégâts en infligeant ou en recevant un effet de l'élément choisi (11 s)", 1],
    ['d', 'serie', "trois vagues qui balaient 12 m", 1],
    ['v', 'recharge|plein', "une seule grenade au chargeur"],
  ],
  microcosme: [
    ['v', 'super', "rechargé au lancement du Super, puis +20 % pendant 20 s à la fin", 3],
    ['d', 'super', "chaque frag rend un peu de Super"],
  ],
  'mille-voix': [['d', 'brulure', "10 Blessures solaires par explosion, neuf explosions par rayon"]],
  'monte-carlo': [
    ['d', 'melee', "chaque balle rend 2 % de mêlée, chaque frag a une chance sur quatre de la rendre entière", 3],
    ['v', 'coup|melee', "un frag de mêlée lui donne ses +65 % d'un coup", 3],
    ['d', 'proche', "se joue de près, entre deux coups", 1],
  ],
  'morsure-hivernale': [
    ['d', 'gel', "son orbe gèle tout ce qu'il croise", 3],
    ['d', 'ralenti', "ses coups ralentissent de 40"],
    ['d', 'proche', "un glaive, tu es au contact"],
  ],
  'mort-rouge-reformee': [
    ['d', 'soin', "120 PV rendus à chaque frag", 3],
    ['d', 'restauration', "avec le catalyseur, Restauration ×2 tous les 3 frags"],
  ],
  'murmure-du-ver': [['d', 'precision', "3 tirs de précision remplissent le chargeur", 3]],
  'neo-finis-terrae': [['d', 'precision', "+3 % à chaque tir de précision, +70 % au bout de vingt", 3]],
  'nouveau-malpais': [
    ['d', 'suspendu', "6 balles plantées, et la cible est suspendue", 3],
    ['d', 'effiloche', "avec le catalyseur, ses explosions effilochent", 1],
  ],
  'obligation-collective': [
    ['v', 'affaibli|suppression|volatile', "absorbe d'un coup les malus d'une cible déjà affectée, puis les recopie", 3],
    ['v', 'devoration|surbouclier|invisible', "son chargeur se remplit dès que tu gagnes Dévoration, un surbouclier ou l'invisibilité"],
    ['d', 'affaibli|suppression|volatile', "applique les trois malus abyssaux à la fois pendant 15 s", 3],
  ],
  'ombre-de-cull': [
    ['d', 'malheur', MALHEUR, 3],
    ['v', 'coup', "ses lames profitent de ta statistique Mêlée et des bonus de mêlée", 3],
    ['d', 'corruption', "corruption puissante, 2 985 dégâts au total", 3],
    ['d', 'sante', "35 PV à chaque charge gagnée"],
    ['d', 'proche', "tu alternes tirs et coups de lame", 3],
  ],
  'ombres-et-lumiere': [
    ['v', TROIS, "+30 % de dégâts en infligeant ou en recevant un effet de l'élément choisi (11 s)", 1],
  ],
  'once-de-mechancete': [
    ['d', 'malheur', MALHEUR, 3],
    ['v', 'soin|restauration|sante', "sa dernière balle te coûte 7 PV à chaque tir", 3],
    ['d', 'precision', "10 têtes chargent son projectile de Fléau"],
    ['d', 'corruption|cecite', "son projectile de Fléau aveugle et corrompt", 1],
  ],
  'osteo-striga': [
    ['d', 'malheur', MALHEUR, 3],
    ['d', 'corruption', "un frag empoisonne tout ce qui est à 7 m", 3],
    ['d', 'serie', "sa corruption passe d'un ennemi à l'autre", 3],
  ],
  'outil-de-folie': [
    ['d', 'ralenti', "4 têtes, puis chaque tir de précision ralentit de 40", 3],
    ['v', 'cristal|eclat', "un cristal brisé ou un éclat ramassé remplit le chargeur", 3],
    ['d', 'eclat', "ses frags de précision créent des éclats de stase"],
    ['d', 'precision', "elle vit des tirs de précision", 3],
  ],
  'outil-multifonction-mida': [],
  'ovation-tourbillonnante': [
    ['d', 'missile', "un lance-roquettes", 3],
    ['d', 'brulure', "avec le catalyseur, l'explosion laisse un champ de Blessures solaires", 1],
  ],
  parasite: [
    ['d', 'serie', "chaque frag la charge, jusqu'à +200 % au bout de vingt", 1],
  ],
  'pique-du-graviton': [
    ['d', 'cristal', "en stase, sa surcharge crée 2 cristaux"],
    ['d', 'precision', "les tirs de précision chargent le mode opposé"],
  ],
  'pochette-dallumettes-de-tommy': [
    ['v', 'soin|restauration|sante', "+99 % de dégâts en surchauffe, mais elle te brûle", 3],
    ['d', 'juge', "se tire sans viser, la brûlure est divisée par deux"],
    ['d', 'brulure', "avec le catalyseur, 15 Blessures solaires toutes les 5 balles en surchauffe"],
  ],
  'poigne-du-salut': [
    ['d', 'cristal', "6 cristaux par tir chargé", 3],
    ['d', 'gel', "gèle les ennemis autour de l'impact", 3],
    ['v', 'gel|cristal', "+25 % contre une cible gelée, et les cristaux brisés la rechargent"],
  ],
  'poupee-vaudou': [
    ['d', 'super', "0,8 à 2 % de Super par frag, sans jamais s'arrêter", 3],
    ['d', 'serie', "chaque frag remplit le chargeur et augmente ses dégâts", 3],
  ],
  predecesseur: [
    ['d', 'precision', "ses balles font ×5,2 à la tête", 3],
    ['d', 'grenade', "avec le catalyseur, une grenade à fragmentation après chaque frag", 1],
  ],
  'rapace-noir': [['d', 'precision', "chaque tête charge la dernière balle", 3]],
  'rayon-de-soleil': [
    ['d', 'brulure', "10 Blessures solaires autour de chaque frag"],
    ['d', 'serie', "chaque frag explose, et les explosions s'enchaînent", 3],
  ],
  'recit-dun-homme-mort': [['d', 'precision', "chaque tête augmente ses dégâts et rend une balle", 3]],
  'regard-du-lendemain': [['d', 'missile', "un lance-roquettes, 6 roquettes traqueuses", 3], ['v', 'recharge|plein', "un seul tir au chargeur"]],
  'regne-de-suros': [['d', 'munition', "ses frags à plein régime font monter la jauge de munitions spéciales", 1]],
  'renard-a-deux-queues': [
    ['d', 'missile', "un lance-roquettes, deux roquettes par tir", 3],
    ['d', 'suppression', "la première roquette supprime la cible"],
    ['d', 'brulure', "la seconde applique 60 Blessures solaires"],
    ['d', 'secousse', "avec le catalyseur, une troisième inflige Secousse", 1],
    ['v', 'recharge|plein', "un seul tir au chargeur"],
  ],
  'revision-zero': [
    ['d', 'precision', "12 têtes chargent son tir de sniper", 3],
    ['d', 'epuise', "son tir de sniper épuise les ennemis : −25 % de dégâts"],
  ],
  'ruines-du-diable': [
    ['v', 'follet', "un Feu follet charge son laser", 3],
    ['d', 'follet', "chaque frag fait apparaître un Feu follet", 3],
    ['d', 'embrasement', "tuer au laser déclenche un Embrasement", 3],
    ['d', 'brulure', "20 Blessures solaires par impact de laser", 3],
    ['v', 'follet|ionique|breche|eclat|enchevetrement', "avec le catalyseur, chaque objet élémentaire ramassé augmente ses dégâts", 1],
    ['v', 'suspendu', "tuer une cible suspendue déclenche un Embrasement"],
  ],
  'sceptre-dager': [
    ['d', 'ralenti|gel', "chaque frag ralentit de 100, assez pour geler le groupe", 3],
    ['v', 'super', "avec le catalyseur, consomme ton Super pour +80 % de dégâts"],
    ['d', 'serie', "un frag en entraîne un autre"],
  ],
  'seigneur-des-loups': [
    ['d', 'proche', "se joue à bout portant", 3],
    ['d', 'juge', "tire plus vite et plus fort sans viser"],
    ['d', 'brulure', "avec le catalyseur, 10 Blessures solaires par salve au jugé", 1],
  ],
  'serment-deriana': [
    ['d', 'embrasement', "briser un bouclier solaire ou celui d'un Champion déclenche un Embrasement", 1],
    ['d', 'precision', "+32 % sur chaque premier tir en visant", 1],
  ],
  'serment-des-embraseurs': [
    ['d', 'brulure', "5 Blessures solaires par balle tirée sans viser"],
    ['d', 'juge', "les Blessures solaires n'existent qu'au jugé"],
  ],
  'service-de-luzaku': [
    ['d', 'brindille', "un nid par frag, une Brindille toutes les 5 s", 3],
    ['d', 'sante', "soigne les alliés que tu touches", 1],
  ],
  'souffle-du-dragon': [
    ['v', 'embrasement', "chaque Embrasement proche lui rend 2 crans de carburant", 3],
    ['d', 'brulure', "des flaques à 40 Blessures solaires, largement assez pour embraser", 3],
    ['d', 'missile', "un lance-roquettes", 3],
    ['d', 'follet', "avec le catalyseur, ses frags créent des Feux follets", 1],
  ],
  'souffle-du-leviathan': [
    ['d', 'volatile', "son explosion rend Volatile"],
    ['v', 'recharge|plein', "une seule flèche à la fois", 1],
  ],
  sturm: [],
  symetrie: [
    ['d', 'eclair', "2 à 3 Charges éclair par traqueur qui touche", 3],
    ['v', 'eclair', "ses traqueurs peuvent dépenser la Charge éclair", 1],
    ['v', 'ampli', "avec le catalyseur, se recharge et se manie plus vite sous Amplificateur", 1],
    ['d', 'precision', "les tirs de précision chargent ses traqueurs"],
  ],
  tarrabah: [
    ['v', 'brulure', "Bête vorace se charge plus vite sur les cibles brûlées"],
    ['d', 'serie', "ses +190 % durent tant que tu touches", 1],
  ],
  telesto: [['v', 'volatile|munvol', "3 frags abyssaux rapides, de n'importe quelle source, remplissent son chargeur"]],
  'tempete-de-vif-argent': [
    ['d', 'missile', "un micro-missile tous les 13 tirs réussis", 3],
    ['d', 'enchevetrement', "avec le catalyseur, un frag à la grenade crée un Enchevêtrement"],
  ],
  'tombe-delicate': [
    ['v', 'ionique', "+100 % et Secousse sur le tir qui suit une Piste ionique", 3],
    ['d', 'ionique', "une Piste ionique sur chaque frag solide"],
    ['d', 'secousse', "le tir surchargé inflige Secousse"],
    ['d', 'proche', "son tir au jugé part en éventail", 1],
  ],
  'tresor-asseche': [['d', 'seule', "sa zone fait les dégâts toute seule pendant que tu fais autre chose", 3]],
  'troisieme-iteration': [
    ['d', 'invisible', "7 s d'invisibilité abyssale en tuant la cible marquée", 3],
    ['d', 'affaibli', "avec le catalyseur, l'explosion affaiblit à 8 m", 1],
    ['d', 'precision', "le tir concentré vise la tête", 3],
  ],
  'trop-long-a-expliquer': [
    ['v', 'gel|ralenti', "les tirs sur une cible ralentie ou gelée reviennent au chargeur et ouvrent le portail"],
    ['d', 'precision', "10 têtes ouvrent son portail", 3],
  ],
  'tueur-de-souhaits': [],
  'tumulus-dyadique': [['d', 'serie', "ses traqueurs de Fléau partent dans le groupe"]],
  verite: [['d', 'missile', "un lance-roquettes à tête chercheuse", 3], ['v', 'recharge|plein', "une seule roquette au chargeur"]],
  vexcalibur: [
    ['d', 'surbouclier', "surbouclier abyssal en bloquant, pour toi et tes alliés", 3],
    ['v', 'surbouclier', "+20 % de mêlée au glaive sous surbouclier, et chaque frag le remplit"],
    ['d', 'proche', "un glaive, tu es au contact", 3],
  ],
  xenophage: [],
}
