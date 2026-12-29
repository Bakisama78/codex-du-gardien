# Chantier « Builds par activité »

Commencé le 29 décembre 2026. Ce fichier contient le prompt (la commande, remise au propre), le plan et le suivi.

## 1. Le prompt

> **Rôle.** Tu es un expert de Destiny 2 (buildcraft, dégâts, contenu de fin de jeu) et le développeur du Codex du Gardien.
>
> **Objectif.** Créer une section « Builds » où chaque build est rangé par activité et par difficulté, et où l'on comprend *pourquoi* il est fort : synergies, statistiques à viser et pourcentages réels des bonus.
>
> **À trouver**
> 1. Les builds partagés par la communauté : sites de builds, YouTube, et en particulier les builds d'Aztecross et ses « Build Battles ».
> 2. Les activités du jeu aujourd'hui (Nuit noire, Grand-maître, missions solo, Conquêtes, raids, donjons…) et ce qui change d'une difficulté à l'autre : modificateurs, Champions, boucliers, réanimations.
> 3. Les pourcentages de tous les bonus : armures et armes exotiques, aspects, fragments, mots-clés de doctrine, mods, bonus de sets, artefact, atouts d'armes. Pour chacun : valeur par cumul, maximum, durée, et si ça se multiplie avec le reste.
> 4. Ce que donne chaque statistique (Armes, Santé, Classe, Grenade, Super, Mêlée), de 0 à 200.
>
> **À produire pour chaque exotique** (demande ajoutée en cours de route) : le détail chiffré de ses buffs sur sa fiche — valeur par cumul, maximum, durée, condition.
>
> **À produire pour chaque build**
> - l'exotique, la doctrine (Super, capacités, aspects, fragments), l'artefact, les armes, les mods, les sets ;
> - les statistiques à viser, dans l'ordre, avec la raison chiffrée ;
> - la boucle de jeu, et le calcul du bonus quand tout est actif ;
> - ce qu'il faut changer selon la difficulté : un build d'entraînement n'est pas un build d'Ultime.
>
> **Règles**
> - Une valeur n'est affichée que si elle a une source. Une valeur ancienne ou incertaine est signalée.
> - Les auteurs des builds sont cités, avec un lien vers l'original. Aucun texte n'est recopié : on reprend les faits et on les explique en français.
> - Noms du jeu en français, nom anglais en rappel.
> - Les règles déjà données restent valables : un attribut d'artefact ou un mod doit servir aux armes du build ; un pouvoir cité par l'exotique passe en premier ; les 3 Champions sont couverts ; les armes faciles à obtenir sont proposées ; les filtres retiennent la sélection et n'affichent que des choix possibles.
> - La clé d'API reste hors du site et hors du dépôt.

## 2. Le plan

| Étape | Contenu |
| --- | --- |
| 0 | Étapes de connexion au compte Bungie |
| 1 | Prompt et plan (ce fichier) |
| 2 | Activités, difficultés, modificateurs et statistiques |
| 3 | Pourcentages de tous les bonus, avec leurs sources |
| 4 | Builds de la communauté : Aztecross, YouTube, sites |
| 5 | Moteur : synergies, statistiques à viser, adaptation à la difficulté |
| 6 | Pages « Builds » et « Bonus et pourcentages » |
| 6 bis | Détail des buffs sur chaque fiche d'arme et d'armure exotique |
| 7 | Mêmes informations dans les builds existants (armes, armures, guide) |
| 8 | Vérification, publication, compte rendu |

Demandes ajoutées en cours de route :

| Étape | Contenu |
| --- | --- |
| 9 | Guides des 10 raids et des 11 donjons : chemins, affrontements, coffres cachés, schémas, raccourcis vers chaque étape |
| 10 | Nouvelle navigation (cinq onglets), recherche dans tout le site, nouvel accueil, raccourcis dans les longues fiches |
| 11 | « Constructeur » et « Mes builds » mis en travaux, en attendant la connexion au compte Bungie |

## 3. Sources et suivi

Relevé du 29 décembre 2026.

### Ce qui est en ligne

- **Builds** : 127 builds publiés entre juin et novembre 2026 par 17 créateurs, dont 8 d'Aztecross. Chacun est rattaché à ses exotiques, sa doctrine, son artefact, ses stats, ses activités et sa difficulté. Deux viennent d'un Build Battle : ce sont les seuls dont l'équipement publié a été retrouvé.
- **Bonus** : 1 253 fiches chiffrées (exotiques, pouvoirs, mods, sets, artefacts, attributs), avec le cumul, le maximum et la durée quand ils sont connus.
- **Guides** : 21 activités, 69 chemins, 83 affrontements, 51 coffres cachés, 21 effigies, 52 schémas dessinés pour le site, 123 vidéos.

### Sources

| Sujet | Source |
| --- | --- |
| Noms, icônes, textes, activités, Champions | Manifest Bungie |
| Mise à jour 9.7.0 (coffres cachés, butin, difficultés) | help.bungie.net et bungie.net |
| Pourcentages des bonus | Clarity (version 2.066) et Destiny Data Compendium |
| Équipement des builds | d2forever.build, liens DIM publiés par les auteurs, titres des vidéos |
| Guides de raid et de donjon | Citées en bas de chaque guide |

### À savoir

- **Clarity** autorise l'usage de ses données sans accord jusqu'à 150 visiteurs environ, avec crédit. Au-delà, il faut demander un partenariat.
- Aucun texte ni aucune capture d'écran n'est repris d'un autre site : les faits sont réécrits, les schémas sont dessinés par le site.
- Certains sites refusent les robots (light.gg, builders.gg, et une bonne partie de la presse) : ils n'ont pas été utilisés.
- Les vidéos ont été choisies d'après leur titre et leur auteur, pas regardées en entier. Beaucoup datent d'avant juin 2026 : le butin et les armes conseillées ont changé depuis, et une mécanique a pu être retouchée.
- Les guides viennent de sources écrites recoupées entre elles. Ils n'ont pas été rejoués en jeu.
- Le butin du monde et des vendeurs est déduit du manifest, qui ne le dit pas toujours clairement.

### Mettre à jour après un correctif du jeu

1. `npm run fetch-images`, qui relit le manifest.
2. `npm run mods`, `npm run artefact`, `npm run bonus`, `npm run builds`, `npm run activites`, `npm run parcours`. Chaque commande signale ce qui ne correspond plus.
3. `npm run deploy`.
