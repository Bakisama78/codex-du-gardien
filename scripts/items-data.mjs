// Liste compacte des armes, armures et doctrines du jeu, pour reconnaître le coffre d'un joueur connecté.
// Lit le manifest Bungie en français, écrit src/data/objets.json. Usage : npm run objets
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
const table = async (name) => {
  const f = path.join(dir, `${name}.json`);
  if (!fs.existsSync(f)) {
    const r = await fetch(BASE + manifest.jsonWorldComponentContentPaths.fr[name]);
    if (!r.ok) throw new Error(`${name} : ${r.status}`);
    fs.writeFileSync(f, await r.text());
  }
  return JSON.parse(fs.readFileSync(f, 'utf8'));
};
const items = await table('DestinyInventoryItemDefinition');
const plugSets = await table('DestinyPlugSetDefinition');
const setDefs = await table('DestinyEquipableItemSetDefinition');
const noms = await table('DestinyLoadoutNameDefinition');
const icones = await table('DestinyLoadoutIconDefinition');
const couleurs = await table('DestinyLoadoutColorDefinition');

const SLOTS = [1498876634, 2465295065, 953998645, 3448274439, 3551918588, 14239492, 20886954, 1585787867, 3284755031];
const ICONES = '/common/destiny2_content/icons/';
const court = (i) => (i ?? '').replace(ICONES, '');
/** « Ensemble du Bataillon de Fer » s'appelle « Bataillon de Fer » dans le Codex. */
const nomDeSet = (n) => n?.replace(/^Ensemble (de la |du |des |de |d')/i, '').replace(/^./, (c) => c.toUpperCase());
const types = []; const sets = []; const objets = {}; const doctrines = {};
const rang = (liste, v) => { if (!v) return -1; const i = liste.indexOf(v); return i < 0 ? liste.push(v) - 1 : i; };
for (const it of Object.values(items)) {
  const slot = SLOTS.indexOf(it.inventory?.bucketTypeHash);
  if (slot < 0 || it.redacted || !it.displayProperties?.name || ![2, 3, 16].includes(it.itemType)) continue;
  objets[it.hash] = [
    it.displayProperties.name, court(it.displayProperties.icon), slot, it.inventory.tierType ?? 0,
    rang(types, it.itemTypeDisplayName), it.classType ?? 3, it.defaultDamageType ?? 0,
    rang(sets, nomDeSet(setDefs[it.equippingBlock?.equipableItemSetHash]?.displayProperties?.name)),
  ];
  // Doctrine : ce que chaque emplacement accepte (super, grenade, aspects, fragments…).
  if (slot === 8 && it.sockets) doctrines[it.hash] = it.sockets.socketEntries.map((s) => [...new Set([
    ...(s.singleInitialItemHash ? [s.singleInitialItemHash] : []),
    ...(s.reusablePlugItems ?? []).map((p) => p.plugItemHash),
    ...(plugSets[s.reusablePlugSetHash]?.reusablePlugItems ?? []).map((p) => p.plugItemHash),
  ])]);
}
const table2 = (o, f) => Object.fromEntries(Object.values(o).filter((x) => !x.redacted).map((x) => [x.hash, f(x)]));
const out = {
  version: manifest.version, types, sets, objets, doctrines,
  equipements: { noms: table2(noms, (x) => x.name), icones: table2(icones, (x) => court(x.iconImagePath)), couleurs: table2(couleurs, (x) => court(x.colorImagePath)) },
};
const f = path.join(ROOT, 'src', 'data', 'objets.json');
fs.writeFileSync(f, JSON.stringify(out));
console.log(`${Object.keys(objets).length} objets, ${sets.length} sets, ${Object.keys(doctrines).length} doctrines, ${Math.round(fs.statSync(f).size / 1024)} Ko`);
// Contrôle : chaque doctrine d'un build de créateur doit entrer dans une doctrine du jeu.
const { builds } = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'builds.json'), 'utf8'));
let ok = 0; const non = [];
for (const b of builds) {
  const d = b.doctrine; const voulu = [...d.super, ...d.classe, ...d.saut, ...d.melee, ...d.grenade, ...d.aspects, ...d.fragments];
  const t = { titan: 0, chasseur: 1, arcaniste: 2 }[b.classe];
  const scores = Object.entries(doctrines).filter(([h]) => objets[h][5] === t).map(([h, s]) => [objets[h][0], voulu.filter((p) => !s.some((l) => l.includes(p))).length]).sort((a, z) => a[1] - z[1]);
  if (scores[0]?.[1] === 0) ok++; else non.push(`${b.slug} : ${scores[0]}`);
}
console.log(`Doctrines de builds reconnues : ${ok}/${builds.length}`); console.log(non.slice(0, 8).join('\n'));
console.log(`Armes et armures de builds absentes : ${builds.flatMap((b) => [...b.armes, b.armure]).filter((h) => !objets[h]).length}`);
console.log(`Sets de builds absents : ${[...new Set(builds.flatMap((b) => b.sets.map((s) => s.nom)).filter((n) => !sets.includes(n)))].join(', ') || 'aucun'}`);
