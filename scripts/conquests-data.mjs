// Conquêtes : butin (armes et sets d'armure) de chaque mission, tiré du manifest Bungie en français.
// Pour chaque activité « Conquête … » :
//  - l'engramme qu'elle donne (« Équipement des Opérations d'escouade », palier 3 à 5) et son contenu ;
//  - les tables de récompenses de l'activité de base (même mission hors Conquête).
// Écrit src/data/conquetes.json et télécharge l'image de chaque mission et l'icône des armes.
// Usage : npm run conquetes   (nécessite la clé API, comme fetch-images)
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
const acts = await table('DestinyActivityDefinition');
const types = await table('DestinyActivityTypeDefinition');
const vendors = await table('DestinyVendorDefinition');
const images = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'images.json'), 'utf8'));

const fold = (s) => s.replace(/\s+/g, ' ').replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const slugify = (s) => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ELEMENTS = { 1: 'Cinétique', 2: 'Cryo-électrique', 3: 'Solaire', 4: 'Abyssal', 6: 'Stase', 7: 'Filobscur' };
const LEVELS = ['Expert', 'Maîtrise', 'Grand-maître', 'Ultime'];

// Pièce d'armure -> slug du set (via equipableItemSetHash).
const setSlugByHash = {};
for (const [slug, s] of Object.entries(images)) {
  const any = Object.values(s.classes).flatMap((c) => Object.values(c)).find((x) => x?.hash);
  const h = items[any?.hash]?.equippingBlock?.equipableItemSetHash;
  if (h) setSlugByHash[h] = slug;
}

// Les aperçus d'engrammes utilisent des objets factices (itemType 0) : on retrouve le vrai objet par son nom.
const realByName = new Map();
for (const [h, i] of Object.entries(items)) {
  const n = i.displayProperties?.name;
  if (!n || (i.itemType !== 2 && i.itemType !== 3)) continue;
  const prev = realByName.get(n);
  const score = (x) => (x.collectibleHash ? 2 : 0) + (x.equippingBlock?.equipableItemSetHash ? 1 : 0);
  if (!prev || score(i) > score(items[prev])) realByName.set(n, Number(h));
}

/** Armes et sets contenus dans un objet (récompense directe ou engramme/colis, deux niveaux). */
function loot(hash, out, depth = 0) {
  let i = items[hash];
  if (!i) return;
  if (i.itemType === 0 && realByName.has(i.displayProperties?.name)) {
    hash = realByName.get(i.displayProperties.name);
    i = items[hash];
  }
  if (i.itemType === 3 && i.displayProperties?.name) out.weapons.add(Number(hash));
  if (i.itemType === 2) {
    const set = setSlugByHash[i.equippingBlock?.equipableItemSetHash];
    if (set) out.sets.add(set);
  }
  if (depth < 2) {
    for (const c of i.preview?.derivedItemCategories ?? []) for (const x of c.items ?? []) loot(x.itemHash, out, depth + 1);
    // Contenu d'un engramme décrit par son « vendeur d'aperçu ».
    for (const x of vendors[i.preview?.previewVendorHash]?.itemList ?? []) loot(x.itemHash, out, depth + 1);
  }
}

const strip = (n) => n.replace(/:\s*(Personnalisation|Matchmaking)$/, '').trim();
const baseName = (n) => strip(n).replace(/^Conquête [^:]+:\s*/, '').replace(/^Opération\s*:\s*/, '').trim();
// Noms courts des Conquêtes qui ne correspondent pas mot pour mot à l'activité de base.
const BASE_ALIASES = { 'braquage sur mars': 'champ de bataille braquage : mars', 'zme indocile': 'champ de bataille resistance : zme', lune: 'champ de bataille braquage : lune' };

const conquests = new Map();
for (const a of Object.values(acts)) {
  const n = a.displayProperties?.name ?? '';
  const m = n.match(/^Conquête (\S+(?:-\S+)?)\s*:/);
  if (!m || conquests.has(strip(n))) continue;
  conquests.set(strip(n), { a, level: m[1] });
}

async function download(url, file) {
  if (!url) return null;
  const abs = path.join(ROOT, 'public', file);
  if (!fs.existsSync(abs)) {
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    const r = await fetch(BASE + url);
    if (!r.ok) return null;
    fs.writeFileSync(abs, Buffer.from(await r.arrayBuffer()));
    await new Promise((res) => setTimeout(res, 80));
  }
  return '/' + file.replace(/\\/g, '/');
}

const out = [];
const weaponIndex = new Map();
for (const [name, { a, level }] of conquests) {
  const base = fold(baseName(name));
  const target = BASE_ALIASES[base] ?? base;
  const engram = { weapons: new Set(), sets: new Set() };
  const activity = { weapons: new Set(), sets: new Set() };
  const rewardNames = [];
  for (const r of a.rewards ?? []) for (const ri of r.rewardItems ?? []) {
    loot(ri.itemHash, engram);
    const i = items[ri.itemHash];
    if (i) rewardNames.push(`${i.displayProperties.name}${i.itemTypeDisplayName ? ` (${i.itemTypeDisplayName})` : ''}`);
  }
  for (const b of Object.values(acts)) {
    const bn = b.displayProperties?.name;
    if (!bn || /conqu/i.test(bn)) continue;
    const f = fold(strip(bn).replace(/^Opération\s*:\s*/, ''));
    if (f !== target && !f.endsWith(`: ${target}`) && !f.endsWith(` ${target}`)) continue;
    for (const r of b.rewards ?? []) for (const ri of r.rewardItems ?? []) loot(ri.itemHash, activity);
  }
  const short = baseName(name);
  const slug = slugify(`${level} ${short}`);
  const weapons = [];
  for (const h of new Set([...engram.weapons, ...activity.weapons])) {
    const w = items[h];
    const key = w.displayProperties.name;
    if (!weaponIndex.has(key)) {
      weaponIndex.set(key, {
        nom: key,
        type: w.itemTypeDisplayName ?? '',
        element: ELEMENTS[w.defaultDamageType] ?? null,
        exotique: w.inventory?.tierType === 6,
        icon: await download(w.displayProperties.icon, `images/conquetes/armes/${slugify(key)}.jpg`),
      });
    }
    weapons.push({ nom: key, source: engram.weapons.has(h) ? 'engramme' : 'activite' });
  }
  const uniq = [...new Map(weapons.map((w) => [w.nom, w])).values()].sort((x, y) => x.nom.localeCompare(y.nom, 'fr'));
  out.push({
    slug,
    nom: short,
    niveau: level,
    ordre: LEVELS.indexOf(level),
    type: types[a.activityTypeHash]?.displayProperties?.name ?? 'Mission',
    description: (a.displayProperties.description ?? '').replace(/\s+/g, ' ').trim(),
    recompense: rewardNames,
    image: await download(a.pgcrImage, `images/conquetes/${slug}.jpg`),
    setsEngramme: [...engram.sets].sort(),
    setsActivite: [...activity.sets].filter((s) => !engram.sets.has(s)).sort(),
    armes: uniq,
  });
}
out.sort((x, y) => x.ordre - y.ordre || x.nom.localeCompare(y.nom, 'fr'));

const data = { verifie: new Date().toISOString().slice(0, 10), version: manifest.version, conquetes: out, armes: Object.fromEntries(weaponIndex) };
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'conquetes.json'), JSON.stringify(data, null, 1));

console.log(`Conquêtes : ${out.length}, armes distinctes : ${weaponIndex.size}`);
for (const c of out) console.log(`- ${c.niveau.padEnd(12)} ${c.nom.padEnd(32)} sets engramme: ${c.setsEngramme.join(', ') || '-'} | sets activité: ${c.setsActivite.join(', ') || '-'} | armes: ${c.armes.length}`);
