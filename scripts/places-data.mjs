// Paysages officiels des planètes (écrans de fin de mission de Bungie) → public/images/lieux/ (généré, non versionné).
// Les adresses viennent de DestinyActivityDefinition.pgcrImage : missions d'exploration libre de chaque planète.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'public', 'images', 'lieux');
const PGCR = 'https://www.bungie.net/img/destiny_content/pgcr/';
/** Nom du fichier = adresse de la planète sur le site (page « Où trouver »). */
const LIEUX = {
  'zone-morte-europeenne': 'patrol_edz.jpg',
  'le-cosmodrome': 'cosmodrome-explore.jpg',
  'la-lune': 'patrol_moon.jpg',
  'la-cite-des-reves': 'free_roam_dreaming_city.jpg',
  europe: 'europa-mission-club.jpg',
  'monde-du-trone-de-savathun': 'throneworld_freeroam.jpg',
  neomuna: 'neomuna_explore.jpg',
  'le-coeur-pale': 'tfs_freeroam.jpg',
  nessos: 'patrol_nessus.jpg',
  kepler: 'kepler_freeroam.jpg',
  titan: 'patrol_titan.jpg',
};
const files = [
  ...Object.entries(LIEUX).map(([slug, f]) => [`${slug}.jpg`, PGCR + f]),
  // Le Spectre (Coque généraliste) : image de l'onglet « Guide pour les nuls ».
  ['spectre.jpg', 'https://www.bungie.net/common/destiny2_content/screenshots/1715842350.jpg'],
];

fs.mkdirSync(DIR, { recursive: true });
const todo = files.filter(([name]) => !fs.existsSync(path.join(DIR, name)));
const failed = [];
await Promise.all(todo.map(async ([name, url]) => {
  const r = await fetch(url).catch(() => null);
  if (!r?.ok) { failed.push(`${name} (${r?.status ?? 'réseau'})`); return; }
  fs.writeFileSync(path.join(DIR, name), Buffer.from(await r.arrayBuffer()));
}));
if (failed.length) { console.error(`Images absentes : ${failed.join(', ')}`); process.exit(1); }
console.log(`Paysages : ${files.length} images dans public/images/lieux (${todo.length} téléchargées).`);
