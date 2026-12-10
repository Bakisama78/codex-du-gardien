# Arsenal – sets d'armure Destiny 2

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
| `npm run fetch-images` | Lit le manifest Bungie, rattache chaque set à sa `DestinyEquipableItemSetDefinition`, télécharge icônes et rendus dans `public/images/`, génère `src/data/images.json` et affiche un rapport. Les fichiers déjà présents ne sont pas retéléchargés. |
| `npm run dev` | Serveur de développement (http://localhost:5173). |
| `npm run build` | Vérification TypeScript et build de production dans `dist/`. |
| `npm run preview` | Sert le build de production en local. |

## Données

- Les textes (noms, bonus, effets, source, build, méta S+) viennent uniquement de `d2-sets-armure.json`.
- Les images viennent de `src/data/images.json`. Si une image manque, un visuel de remplacement s'affiche.
- Favoris, brouillon du constructeur et builds sont stockés dans le `localStorage` du navigateur. Exporte-les depuis « Mes builds ».
