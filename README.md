# Destiny 2 : Build pour les nuls

Site statique (Vite + React + TypeScript + Tailwind) pour explorer, filtrer et combiner les 56 sets d'armure de `d2-sets-armure.json`.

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
| `npm run deploy` | Construit le site pour GitHub Pages et le publie sur la branche `gh-pages` (adresse : https://bakisama78.github.io/destiny2-build-pour-les-nuls/). Vérifie avant que la clé API n'est pas dans les fichiers publiés. |
| `npm run dev` | Serveur de développement (http://localhost:5173). |
| `npm run build` | Vérification TypeScript et build de production dans `dist/`. |
| `npm run preview` | Sert le build de production en local. |

## Données

- Les textes (noms, bonus, effets, source, build, méta S+) viennent uniquement de `d2-sets-armure.json`.
- Les noms affichés (sets, bonus, pièces, activités, planètes, exotiques) sont les noms officiels du jeu en français, tirés du manifest ; le nom anglais reste visible en rappel.
- Planètes : tirées des activités du manifest. Les quelques cas corrigés à la main sont listés, avec leur raison, dans `scripts/destinations-overrides.json`.
- Build autour d'une arme exotique (page « Trouve ton set ») : association calculée à partir des textes du jeu (type d'arme, munitions, élément, mots des perks). C'est un point de départ, pas un classement méta.
- Les images viennent de `src/data/images.json`. Si une image manque, un visuel de remplacement s'affiche.
- Favoris, brouillon du constructeur et builds sont stockés dans le `localStorage` du navigateur. Exporte-les depuis « Mes builds ».
