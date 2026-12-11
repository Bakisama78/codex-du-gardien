// Capacités anti-champion intrinsèques des armes exotiques (Perce-bouclier, Surcharge, Implacable),
// avec les noms et icônes officiels (DestinyBreakerTypeDefinition, en français).
// Écrit src/data/champions.json et télécharge les icônes dans public/images/champions/.
// Usage : npm run champions   (nécessite la clé API, comme fetch-images)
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
const breakers = await table('DestinyBreakerTypeDefinition');

// Clés stables (enum Bungie) : 1 = Perce-bouclier, 2 = Surcharge, 3 = Implacable.
const KEYS = { 1: 'barriere', 2: 'surcharge', 3: 'implacable' };
const types = {};
for (const b of Object.values(breakers)) {
  const key = KEYS[b.enumValue];
  if (!key) continue;
  const file = `images/champions/${key}.png`;
  const abs = path.join(ROOT, 'public', file);
  if (!fs.existsSync(abs) && b.displayProperties.icon) {
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    const r = await fetch(BASE + b.displayProperties.icon);
    if (r.ok) fs.writeFileSync(abs, Buffer.from(await r.arrayBuffer()));
  }
  types[key] = { nom: b.displayProperties.name, description: b.displayProperties.description, icon: fs.existsSync(abs) ? `/${file}` : null, hash: b.hash };
}

const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'exotiques.json'), 'utf8'));
const weapons = Array.isArray(raw.armes) ? raw.armes : Object.values(raw.armes ?? raw);
const byHash = Object.fromEntries(Object.entries(types).map(([k, t]) => [t.hash, k]));
const armes = {};
for (const w of weapons) {
  const k = byHash[items[w.hash]?.breakerTypeHash];
  if (k) armes[w.slug] = k;
}

fs.writeFileSync(path.join(ROOT, 'src', 'data', 'champions.json'), JSON.stringify({ types, armes }, null, 1));
for (const [k, t] of Object.entries(types)) console.log(`${k.padEnd(11)} ${t.nom.padEnd(16)} icône:${t.icon ? 'oui' : 'NON'} | ${Object.entries(armes).filter(([, v]) => v === k).map(([s]) => s).join(', ')}`);
