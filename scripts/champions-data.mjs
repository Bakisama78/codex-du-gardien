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
const sandbox = await table('DestinySandboxPerkDefinition');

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
// Depuis la mise à jour du 9 juin 2026, l'anti-champion d'un exotique est décrit dans le texte de son atout
// (« Efficace contre les [Chancellement] Champions implacables »). Ce texte prime sur breakerTypeHash,
// parfois resté à l'ancienne valeur (ex. Poigne du Salut, aujourd'hui anti-Implacable).
const TAG = { Chancellement: 'implacable', Perturbation: 'surcharge', 'Perforation de bouclier': 'barriere' };
const TAG_RE = /\[(Chancellement|Perturbation|Perforation de bouclier)\]/g;
// Exotiques qui changent de type selon leur mode (annonce Bungie, mise à jour « Edge of Fate »).
const BOTH = { 'finalite-conditionnelle': ['surcharge', 'implacable'] };
// Source principale depuis le 9 juin 2026 : l'atout intrinsèque de l'arme porte un effet
// « [Perturbation] Surchargé », « [Chancellement] Implacable » ou « [Perforation de bouclier] … ».
const PERK_TYPE = {};
for (const [h, p] of Object.entries(sandbox)) {
  const m = (p.displayProperties?.name ?? '').match(/^\[(Chancellement|Perturbation|Perforation de bouclier)\]/);
  if (m) PERK_TYPE[h] = TAG[m[1]];
}
const sources = { intrinseque: 0, texte: 0, ancien: 0 };
const armes = {};
for (const w of weapons) {
  const i = items[w.hash];
  const fromIntrinsic = new Set();
  for (const s of i?.sockets?.socketEntries ?? []) {
    const plug = items[s.singleInitialItemHash];
    if (plug?.plug?.plugCategoryIdentifier !== 'intrinsics') continue;
    for (const p of plug.perks ?? []) if (PERK_TYPE[p.perkHash]) fromIntrinsic.add(PERK_TYPE[p.perkHash]);
  }
  const fromText = new Set();
  for (const s of i?.sockets?.socketEntries ?? []) {
    for (const h of [s.singleInitialItemHash, ...(s.reusablePlugItems ?? []).map((x) => x.plugItemHash)]) {
      for (const m of (items[h]?.displayProperties?.description ?? '').matchAll(TAG_RE)) fromText.add(TAG[m[1]]);
    }
  }
  let keys = [];
  if (BOTH[w.slug]) keys = BOTH[w.slug];
  else if (fromIntrinsic.size) { keys = [...fromIntrinsic]; sources.intrinseque++; }
  else if (fromText.size) { keys = [...fromText]; sources.texte++; }
  else if (byHash[i?.breakerTypeHash]) { keys = [byHash[i.breakerTypeHash]]; sources.ancien++; }
  if (keys.length) armes[w.slug] = keys;
}

// Armes légendaires des activités (butin.json) : depuis le 9 juin 2026, chaque armature (atout intrinsèque)
// étourdit un type de Champion. On garde aussi l'emplacement (cinétique, énergétique, puissante).
const SLOTS = { 1498876634: 'Cinétique', 2465295065: 'Énergétique', 953998645: 'Puissante' };
const butin = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'butin.json'), 'utf8'));
const byName = {};
for (const i of Object.values(items)) {
  if (i.itemType !== 3 || i.inventory?.tierType !== 5) continue;
  (byName[i.displayProperties.name] ??= []).push(i);
}
const legendaires = {};
let sansChampion = [];
for (const [nom, w] of Object.entries(butin.armes)) {
  if (w.exotique) continue;
  const list = byName[nom] ?? byName[nom.replace(/\s*\(.*\)$/, '')] ?? [];
  let best = null;
  for (const i of list) {
    const keys = new Set();
    let armature = null;
    for (const s of i.sockets?.socketEntries ?? []) {
      const plug = items[s.singleInitialItemHash];
      if (plug?.plug?.plugCategoryIdentifier !== 'intrinsics') continue;
      armature ??= plug.displayProperties.name;
      for (const p of plug.perks ?? []) if (PERK_TYPE[p.perkHash]) keys.add(PERK_TYPE[p.perkHash]);
    }
    const emplacement = SLOTS[i.inventory?.bucketTypeHash] ?? null;
    // La version la plus récente (index le plus haut) l'emporte quand plusieurs ont un anti-champion.
    if (keys.size && (!best || (i.index ?? 0) > best.index)) best = { index: i.index ?? 0, champions: [...keys], armature, emplacement };
  }
  if (best) legendaires[nom] = { champions: best.champions, armature: best.armature, emplacement: best.emplacement };
  else sansChampion.push(nom);
}
console.log(`Légendaires : ${Object.keys(legendaires).length} avec anti-champion${sansChampion.length ? `, sans : ${sansChampion.join(', ')}` : ''}`);
console.log(`Armes : ${Object.keys(armes).length}/${weapons.length} (atout intrinsèque ${sources.intrinseque}, texte ${sources.texte}, ancien champ ${sources.ancien})`);
const sans = weapons.filter((w) => !armes[w.slug]).map((w) => w.nom);
if (sans.length) console.log(`Sans donnée : ${sans.join(', ')}`);
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'champions.json'), JSON.stringify({ types, armes, legendaires }, null, 1));
for (const [k, t] of Object.entries(types)) console.log(`${k.padEnd(11)} ${t.nom.padEnd(16)} icône:${t.icon ? 'oui' : 'NON'} | ${Object.entries(armes).filter(([, v]) => v.includes(k)).map(([s]) => s).join(', ')}`);
