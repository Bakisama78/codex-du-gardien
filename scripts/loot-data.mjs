// Butin des raids, donjons et Conquêtes (armes et sets d'armure), tiré du manifest Bungie en français.
//  - Raids et donjons : objets dont la source dans les Collections nomme l'activité.
//  - Conquêtes : engramme de fin (« Équipement des Opérations d'escouade ») + tables de récompenses
//    de la mission reprise.
// Seul le butin propre à une activité est gardé : un objet présent dans plusieurs activités est retiré
// (il n'a rien d'exceptionnel). L'engramme commun à toutes les Conquêtes est décrit à part.
// Écrit src/data/butin.json et télécharge images d'activités et icônes d'armes.
// Usage : npm run butin   (nécessite la clé API, comme fetch-images)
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
const collectibles = await table('DestinyCollectibleDefinition');
const images = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'images.json'), 'utf8'));

const fold = (s) => s.replace(/\s+/g, ' ').replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const slugify = (s) => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ELEMENTS = { 1: 'Cinétique', 2: 'Cryo-électrique', 3: 'Solaire', 4: 'Abyssal', 6: 'Stase', 7: 'Filobscur' };
const LEVELS = ['Expert', 'Maîtrise', 'Grand-maître', 'Ultime'];

// Raids et donjons jouables aujourd'hui (les raids retirés du jeu, comme Léviathan, ne sont pas listés).
const RAIDS = ['Dernier vœu', 'Jardin du Salut', 'Crypte de la pierre', 'Le Caveau de verre', 'Serment du disciple', 'La Chute du roi', 'Origine des Cauchemars', 'La Chute de Cropta', 'Orée du Salut', 'Le Désert perpétuel'];
const DUNGEONS = ['Le Trône brisé', "Fosse de l'hérésie", 'Prophétie', "Étreinte de l'avarice", 'Dualité', 'Flèche de la vigie', 'Fantômes des Profondeurs', 'Ruine de la Guerrière', 'Hôte Vesper', 'Dogme fragmenté', 'Équilibre'];

// Pièce d'armure -> slug du set.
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

const newLoot = () => ({ weapons: new Set(), sets: new Set() });
/** Ajoute à `out` les armes (par nom) et sets d'un objet, d'un engramme ou d'un colis (deux niveaux). */
function addItem(hash, out, depth = 0) {
  let i = items[hash];
  if (!i) return;
  if (i.itemType === 0 && realByName.has(i.displayProperties?.name)) i = items[realByName.get(i.displayProperties.name)];
  if (i.itemType === 3 && i.displayProperties?.name) out.weapons.add(i.displayProperties.name);
  if (i.itemType === 2) {
    const set = setSlugByHash[i.equippingBlock?.equipableItemSetHash];
    if (set) out.sets.add(set);
  }
  if (depth < 2) {
    for (const c of i.preview?.derivedItemCategories ?? []) for (const x of c.items ?? []) addItem(x.itemHash, out, depth + 1);
    for (const x of vendors[i.preview?.previewVendorHash]?.itemList ?? []) addItem(x.itemHash, out, depth + 1);
  }
}

const weaponInfo = new Map();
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
async function describeWeapon(name) {
  if (weaponInfo.has(name)) return;
  const w = items[realByName.get(name)];
  weaponInfo.set(name, {
    type: w?.itemTypeDisplayName ?? '',
    element: ELEMENTS[w?.defaultDamageType] ?? null,
    exotique: w?.inventory?.tierType === 6,
    icon: await download(w?.displayProperties?.icon, `images/butin/armes/${slugify(name)}.jpg`),
  });
}

/** Activité la plus parlante portant ce nom (avec image et description). */
function activityNamed(name) {
  const f = fold(name);
  const cands = Object.values(acts).filter((a) => {
    const n = fold((a.displayProperties?.name ?? '').replace(/:\s*(Standard|Normal|Maîtrise|Personnalisation|Matchmaking|Expert|Légende)$/i, ''));
    return n === f;
  });
  return cands.sort((a, b) => (b.pgcrImage ? 2 : 0) + (b.displayProperties?.description ? 1 : 0) - ((a.pgcrImage ? 2 : 0) + (a.displayProperties?.description ? 1 : 0)))[0];
}

// Exotiques obtenus par une quête faite dans l'activité : leur source dans les Collections ne la nomme pas.
const QUEST_EXOTICS = { 'Jardin du Salut': ['Divinité'], 'Le Trône brisé': ['Tueur de souhaits'], "Étreinte de l'avarice": ['Gjallarhorn'], "Fosse de l'hérésie": ['Xénophage'] };

// --- Raids et donjons : Collections ---
const activities = [];
const sourceMatches = (src, name) => {
  const s = fold(src);
  const n = fold(name);
  return s.includes(`« ${n} »`) || s.includes(`« ${n}`) || new RegExp(`(source|raid|donjon)\\s*:?\\s*${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\.?$`).test(s);
};
for (const [cat, list] of [['raid', RAIDS], ['donjon', DUNGEONS]]) {
  for (const name of list) {
    const loot = newLoot();
    for (const c of Object.values(collectibles)) {
      if (c.sourceString && sourceMatches(c.sourceString, name)) addItem(c.itemHash, loot);
    }
    for (const w of QUEST_EXOTICS[name] ?? []) {
      if (!realByName.has(w)) throw new Error(`Exotique introuvable : ${w}`);
      loot.weapons.add(w);
    }
    const a = activityNamed(name);
    activities.push({ cat, name, a, loot, typeLabel: cat === 'raid' ? 'Raid' : 'Donjon' });
  }
}

// --- Conquêtes : engramme + mission reprise ---
const strip = (n) => n.replace(/:\s*(Personnalisation|Matchmaking)$/, '').trim();
const baseName = (n) => strip(n).replace(/^Conquête [^:]+:\s*/, '').replace(/^Opération\s*:\s*/, '').trim();
const BASE_ALIASES = { 'braquage sur mars': 'champ de bataille braquage : mars', 'zme indocile': 'champ de bataille resistance : zme', lune: 'champ de bataille braquage : lune' };
const seen = new Set();
const engrams = [];
for (const a of Object.values(acts)) {
  const n = a.displayProperties?.name ?? '';
  const m = n.match(/^Conquête (\S+)\s*:/);
  if (!m || seen.has(strip(n))) continue;
  seen.add(strip(n));
  const engram = newLoot();
  const rewards = [];
  for (const r of a.rewards ?? []) for (const ri of r.rewardItems ?? []) {
    addItem(ri.itemHash, engram);
    const i = items[ri.itemHash];
    if (i) rewards.push(`${i.displayProperties.name}${i.itemTypeDisplayName ? ` (${i.itemTypeDisplayName})` : ''}`);
  }
  const target = BASE_ALIASES[fold(baseName(n))] ?? fold(baseName(n));
  const loot = newLoot();
  for (const b of Object.values(acts)) {
    const bn = b.displayProperties?.name;
    if (!bn || /conqu/i.test(bn)) continue;
    const f = fold(strip(bn).replace(/^Opération\s*:\s*/, ''));
    if (f !== target && !f.endsWith(`: ${target}`) && !f.endsWith(` ${target}`)) continue;
    for (const r of b.rewards ?? []) for (const ri of r.rewardItems ?? []) addItem(ri.itemHash, loot);
  }
  engrams.push(engram);
  activities.push({ cat: 'conquete', name: baseName(n), level: m[1], a, loot, engram, rewards, typeLabel: types[a.activityTypeHash]?.displayProperties?.name ?? 'Mission' });
}

// Butin commun à toutes les Conquêtes (engramme de fin).
const inter = (sets) => sets.reduce((acc, s, i) => (i === 0 ? new Set(s) : new Set([...acc].filter((x) => s.has(x)))), new Set());
const commonConquest = { weapons: inter(engrams.map((e) => e.weapons)), sets: inter(engrams.map((e) => e.sets)) };

// Combien d'activités donnent chaque objet (butin de mission + engramme).
const count = new Map();
const bump = (k) => count.set(k, (count.get(k) ?? 0) + 1);
for (const x of activities) {
  const all = { w: new Set([...x.loot.weapons, ...(x.engram?.weapons ?? [])]), s: new Set([...x.loot.sets, ...(x.engram?.sets ?? [])]) };
  all.w.forEach((w) => bump(`w:${w}`));
  all.s.forEach((s) => bump(`s:${s}`));
  x.all = all;
}

const out = [];
for (const x of activities) {
  const own = (k) => count.get(k) === 1;
  const armes = [...x.all.w].filter((w) => own(`w:${w}`)).sort((a, b) => a.localeCompare(b, 'fr'));
  const sets = [...x.all.s].filter((s) => own(`s:${s}`)).sort();
  const partages = [...x.all.w].filter((w) => !own(`w:${w}`)).length + [...x.all.s].filter((s) => !own(`s:${s}`)).length;
  for (const w of armes) await describeWeapon(w);
  const slug = slugify(x.cat === 'conquete' ? `conquete ${x.level} ${x.name}` : `${x.cat} ${x.name}`);
  out.push({
    slug,
    categorie: x.cat,
    nom: x.name,
    niveau: x.level ?? null,
    ordre: x.level ? LEVELS.indexOf(x.level) : 0,
    type: x.typeLabel,
    description: (x.a?.displayProperties?.description ?? '').replace(/\s+/g, ' ').trim(),
    recompense: x.rewards ?? [],
    image: await download(x.a?.pgcrImage, `images/butin/${slug}.jpg`),
    sets,
    armes,
    partages,
  });
}
for (const w of commonConquest.weapons) await describeWeapon(w);

const data = {
  verifie: new Date().toISOString().slice(0, 10),
  version: manifest.version,
  communConquetes: { sets: [...commonConquest.sets].sort(), armes: [...commonConquest.weapons].sort((a, b) => a.localeCompare(b, 'fr')) },
  activites: out,
  armes: Object.fromEntries(weaponInfo),
};
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'butin.json'), JSON.stringify(data, null, 1));

console.log(`Activités : ${out.length} (raids ${out.filter((x) => x.categorie === 'raid').length}, donjons ${out.filter((x) => x.categorie === 'donjon').length}, conquêtes ${out.filter((x) => x.categorie === 'conquete').length})`);
console.log(`Commun aux Conquêtes : sets ${data.communConquetes.sets.join(', ') || '-'} ; ${data.communConquetes.armes.length} armes`);
for (const x of out) console.log(`- ${x.categorie.padEnd(8)} ${(x.niveau ?? '').padEnd(12)} ${x.nom.padEnd(30)} image:${x.image ? 'oui' : 'NON'} sets: ${x.sets.join(', ') || '-'} | armes propres: ${x.armes.length} | retirés (partagés): ${x.partages}`);
