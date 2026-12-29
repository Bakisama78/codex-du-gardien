# Le Codex du Gardien

Site statique (Vite + React + TypeScript + Tailwind) sur Destiny 2, en français : builds de créateurs triés par activité, guides des raids et des donjons, bonus chiffrés, exotiques, doctrines, artefacts et 56 sets d'armure.

## Installation

```bash
npm install
```

## Clé API Bungie

1. Crée une application sur https://www.bungie.net/fr/Application et copie la clé API.
2. Mets-la dans un fichier `.env` à la racine (le script lit aussi `codeapibungie.env`) :

```
BUNGIE_API_KEY=ta_clé
```

La clé ne sert qu'au script Node `fetch-images`. Elle n'est jamais envoyée au navigateur, et les fichiers `.env` sont exclus par `.gitignore`.

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm run fetch-images` | Lit le manifest Bungie (anglais et français), rattache chaque set à sa `DestinyEquipableItemSetDefinition`, télécharge les images dans `public/images/` et génère `src/data/images.json`, `src/data/fr.json` (noms français, activités, planètes) et `src/data/exotiques.json` (armes et armures exotiques). Affiche un rapport. Les fichiers déjà présents ne sont pas retéléchargés. |
| `npm run lieux` | Télécharge les photos des planètes. |
| `npm run builds` | Vérifie les builds de `scripts/data/builds/` avec le manifest et génère `src/data/builds.json` et `src/data/priorites.json`. |
| `npm run bonus` | Même chose pour les bonus chiffrés (`scripts/data/bonus/`). |
| `npm run activites` | Même chose pour les activités, leurs difficultés et leurs modificateurs. |
| `npm run parcours` | Même chose pour les guides de raid et de donjon (`scripts/data/parcours/`), avec leurs images. |
| `npm run mods`, `artefact`, `champions`, `butin`, `monde`, `guides` | Les autres données du site, une commande par sujet. |
| `npm run deploy` | Construit le site pour GitHub Pages et le publie sur la branche `gh-pages` (adresse : https://bakisama78.github.io/codex-du-gardien/). Vérifie avant que la clé API n'est pas dans les fichiers publiés. |
| `npm run dev` | Serveur de développement (http://localhost:5173). |
| `npm run build` | Vérification TypeScript et build de production dans `dist/`. |
| `npm run preview` | Sert le build de production en local. |

## Données

- Origine des builds, des pourcentages et des guides, avec leurs limites : `docs/chantier-builds.md`.
- Les textes (noms, bonus, effets, source, build, méta S+) viennent uniquement de `d2-sets-armure.json`.
- Les noms affichés (sets, bonus, pièces, activités, planètes, exotiques) sont les noms officiels du jeu en français, tirés du manifest ; le nom anglais reste visible en rappel.
- Planètes : tirées des activités du manifest. Les quelques cas corrigés à la main sont listés, avec leur raison, dans `scripts/destinations-overrides.json`.
- Build autour d'une arme exotique (page « Trouve ton set ») : association calculée à partir des textes du jeu (type d'arme, munitions, élément, mots des perks). C'est un point de départ, pas un classement méta.
- Les images viennent de `src/data/images.json`. Si une image manque, un visuel de remplacement s'affiche.
- Favoris, filtres et progression dans les guides sont stockés dans le `localStorage` du navigateur.
- « Constructeur » et « Mes builds » sont en travaux, en attendant la connexion au compte Bungie. L'ancienne version est dans le commit `a2c8fec`.
