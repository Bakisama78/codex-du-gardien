// Armes légendaires du monde (engrammes légendaires) et des vendeurs, tirées du manifest Bungie en français.
//  - Monde : aperçu de l'« Engramme légendaire » le plus récent (le pool actuel des drops du monde).
//  - Vendeurs : vendeurs actifs (enabled) qui vendent ou donnent des armes légendaires.
// Pour chaque arme : type, élément, emplacement, anti-champion (armature, depuis le 9 juin 2026) et icône.
// Écrit src/data/monde.json et télécharge les icônes dans public/images/butin/armes/.
// Usage : npm run monde   (nécessite la clé API, comme fetch-images)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getApiKey } from './env.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://www.bungie.net';
const H = { headers: { 'X-API-Key': getApiKey() } };

const manifest = (await (await fetch(`${BASE}/Platform/Destiny2/Manifest/`, H)).json()).Response;
const dir = path.join(ROOT, '.cache', 'manifest', manifest.version, 'fr');
fs.mkdirSync(dir, { recursive: true });
async function table(name) {
  const f = path.join(dir, `${name}.json`);
  if (!fs.existsSync(f)) {
    const r = await fetch(BASE + manifest.jsonWorldComponentContentPaths.fr[name]);
    fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  }
  return JSON.parse(fs.readFileSync(f, 'utf8'));
}
const items = await table('DestinyInventoryItemDefinition');
const vendors = await table('DestinyVendorDefinition');
const sandbox = await table('DestinySandboxPerkDefinition');
const destinations = await table('DestinyDestinationDefinition');

const fold = (s) => s.replace(/\s+/g, ' ').replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const slugify = (s) => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ELEMENTS = { 1: 'Cinétique', 2: 'Cryo-électrique', 3: 'Solaire', 4: 'Abyssal', 6: 'Stase', 7: 'Filobscur' };
const SLOTS = { 1498876634: 'Cinétique', 2465295065: 'Énergétique', 953998645: 'Puissante' };
const TAG = { Chancellement: 'implacable', Perturbation: 'surcharge', 'Perforation de bouclier': 'barriere' };
const PERK_TYPE = {};
for (const [h, p] of Object.entries(sandbox)) {
  const m = (p.displayProperties?.name ?? '').match(/^\[(Chancellement|Perturbation|Perforation de bouclier)\]/);
  if (m) PERK_TYPE[h] = TAG[m[1]];
}

// Pool du monde : l'engramme légendaire le plus récent (index le plus haut) donne l'aperçu actuel.
const engram = Object.values(items)
  .filter((i) => i.displayProperties?.name === 'Engramme légendaire' && i.preview?.previewVendorHash && vendors[i.preview.previewVendorHash])
  .sort((a, b) => (b.index ?? 0) - (a.index ?? 0))[0];

// Vendeurs actifs. Les noms techniques sont remplacés par ceux du jeu (« Offres d'équipement étrange » = Xûr).
const RENAME = {
  'Offres d\'équipement étrange': { nom: 'Xûr', sousTitre: 'Agent des Neuf · stock de la semaine' },
  'Récompenses d\'armes hebdomadaires de l\'Avant-garde': { nom: 'Avant-garde', sousTitre: 'Récompenses d\'armes de la semaine (Zavala)' },
  'Ancien équipement': { nom: 'Archives de la Tour', sousTitre: 'Anciennes armes à racheter' },
};
const SKIP = new Set(['Spectre']); // récompenses de quêtes, pas un vendeur

const legendaryIn = (v) => {
  const out = new Map();
  for (const e of v.itemList ?? []) {
    const i = items[e.itemHash];
    if (i?.itemType === 3 && i.inventory?.tierType === 5 && !out.has(i.displayProperties.name)) out.set(i.displayProperties.name, i);
  }
  return out;
};

const byName = {};
for (const i of Object.values(items)) if (i.itemType === 3 && i.inventory?.tierType === 5) (byName[i.displayProperties.name] ??= []).push(i);
function championInfo(item) {
  for (const i of [item, ...(byName[item.displayProperties.name] ?? []).sort((a, b) => (b.index ?? 0) - (a.index ?? 0))]) {
    const keys = new Set();
    let armature = null;
    for (const s of i.sockets?.socketEntries ?? []) {
      const plug = items[s.singleInitialItemHash];
      if (plug?.plug?.plugCategoryIdentifier !== 'intrinsics') continue;
      armature ??= plug.displayProperties.name;
      for (const p of plug.perks ?? []) if (PERK_TYPE[p.perkHash]) keys.add(PERK_TYPE[p.perkHash]);
    }
    if (keys.size) return { champions: [...keys], armature };
  }
  return { champions: [], armature: null };
}

async function download(url, file) {
  if (!url) return null;
  const abs = path.join(ROOT, 'public', file);
  if (!fs.existsSync(abs)) {
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    const r = await fetch(BASE + url);
    if (!r.ok) return null;
    fs.writeFileSync(abs, Buffer.from(await r.arrayBuffer()));
    await new Promise((res) => setTimeout(res, 60));
  }
  return '/' + file.replace(/\\/g, '/');
}

const sources = [];
const armes = {};
async function addWeapons(list) {
  for (const [nom, i] of list) {
    if (armes[nom]) continue;
    armes[nom] = {
      type: i.itemTypeDisplayName,
      element: ELEMENTS[i.defaultDamageType] ?? null,
      emplacement: SLOTS[i.inventory?.bucketTypeHash] ?? null,
      ...championInfo(i),
      icon: await download(i.displayProperties?.icon, `images/butin/armes/${slugify(nom)}.jpg`),
    };
  }
}

if (engram) {
  const list = legendaryIn(vendors[engram.preview.previewVendorHash]);
  sources.push({ slug: 'monde', categorie: 'monde', nom: 'Butin du monde', sousTitre: 'Engrammes légendaires', lieu: "Partout : activités, événements publics, ennemis puissants. Décrypte les engrammes chez le Maître des engrammes, à la Tour.", armes: [...list.keys()] });
  await addWeapons(list);
}
for (const v of Object.values(vendors)) {
  const name = v.displayProperties?.name;
  if (!v.enabled || !name || SKIP.has(name)) continue;
  const list = legendaryIn(v);
  if (!list.size) continue;
  const r = RENAME[name] ?? { nom: name, sousTitre: v.displayProperties?.subtitle ?? '' };
  const lieux = [...new Set((v.locations ?? []).map((l) => destinations[l.destinationHash]?.displayProperties?.name).filter(Boolean))];
  sources.push({ slug: `vendeur-${slugify(r.nom)}`, categorie: 'vendeur', nom: r.nom, sousTitre: r.sousTitre, lieu: lieux.join(', ') || null, armes: [...list.keys()] });
  await addWeapons(list);
}
// Même nom de vendeur deux fois (versions du vendeur) : on fusionne.
const merged = [];
for (const s of sources) {
  const prev = merged.find((m) => m.slug === s.slug);
  if (prev) prev.armes = [...new Set([...prev.armes, ...s.armes])];
  else merged.push(s);
}

fs.writeFileSync(path.join(ROOT, 'src', 'data', 'monde.json'), JSON.stringify({ verifie: new Date().toISOString().slice(0, 10), version: manifest.version, sources: merged, armes }, null, 1));
console.log(`Sources : ${merged.length} · armes : ${Object.keys(armes).length} (sans anti-champion : ${Object.entries(armes).filter(([, a]) => !a.champions.length).map(([n]) => n).join(', ') || 'aucune'})`);
for (const s of merged) console.log(`${s.nom.padEnd(28)} ${String(s.armes.length).padStart(3)}  ${s.lieu ?? ''}`);
