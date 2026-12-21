// Mods d'armure (par emplacement) et mods d'arme, tirés du manifest Bungie en français.
// Une seule version par mod (la plus récente), avec son vrai effet (atout du même nom), son coût d'énergie et son icône.
// Les variantes liées à un artefact ou à une saison (« harmonique », « double », « combo »…) sont écartées.
// Écrit src/data/mods.json et télécharge les icônes dans public/images/mods/.
// Usage : npm run mods   (nécessite la clé API, comme fetch-images)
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
const sandbox = await table('DestinySandboxPerkDefinition');

const fold = (s) => s.replace(/\s+/g, ' ').replace(/œ/g, 'oe').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const slugify = (s) => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const ARMOR = { v2_head: 'casque', v2_arms: 'gants', v2_chest: 'torse', v2_legs: 'jambes', v2_class_item: 'classe', v2_general: 'general' };
const WEAPON = { 'v400.weapon.mod_guns': 'arme', 'v400.weapon.mod_damage': 'arme', 'v400.weapon.mod_magazine': 'arme', 'v900.weapon.mod_mag_adjusting': 'arme', 'v460.weapon.mod_sword': 'epee' };
// Variantes d'artefact ou de saison, mods d'événement ou de JcJ : pas dans les conseils.
const SKIP = /vide|verrouill|harmoni|double|combo|entropique|chargé$|thermique|thermodynamique|Fikrul|radar|Automatique à l'ancienne|Confetti/i;

function describe(i) {
  const perks = (i.perks ?? []).map((p) => sandbox[p.perkHash]).filter(Boolean);
  const own = perks.find((p) => p.displayProperties?.name === i.displayProperties.name && p.displayProperties.description);
  const any = perks.find((p) => p.isDisplayable && p.displayProperties?.description);
  return (own?.displayProperties.description || i.displayProperties.description || any?.displayProperties.description || '').replace(/\s*\n+\s*/g, ' ').replace(/\[[^\]]*\]\s*/g, '').replace(/[\uE000-\uF8FF]/g, '').replace(/\s{2,}/g, ' ').trim();
}

const best = new Map();
for (const i of Object.values(items)) {
  const cat = i.plug?.plugCategoryIdentifier ?? '';
  const slot = cat.startsWith('enhancements.v2_') ? ARMOR[cat.slice('enhancements.'.length)] : WEAPON[cat];
  const name = i.displayProperties?.name;
  if (!slot || !name || SKIP.test(name) || !i.displayProperties.icon) continue;
  const key = `${slot}:${name}`;
  // Même nom en plusieurs versions : la version générale (pas celle des armes à chaleur), sinon la plus récente.
  const heat = (x) => /chaleur/i.test(describe(x));
  const prev = best.get(key);
  if (!prev || (heat(prev) && !heat(i)) || (heat(prev) === heat(i) && (i.index ?? 0) > (prev.index ?? 0))) best.set(key, i);
}

async function download(url, file) {
  const abs = path.join(ROOT, 'public', file);
  if (!fs.existsSync(abs)) {
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    const r = await fetch(BASE + url);
    if (!r.ok) return null;
    fs.writeFileSync(abs, Buffer.from(await r.arrayBuffer()));
    await new Promise((res) => setTimeout(res, 50));
  }
  return '/' + file;
}

const out = { verifie: new Date().toISOString().slice(0, 10), armure: { casque: [], gants: [], torse: [], jambes: [], classe: [], general: [] }, armes: [] };
for (const [key, i] of best) {
  const slot = key.split(':')[0];
  const mod = {
    hash: i.hash,
    nom: i.displayProperties.name,
    description: describe(i),
    cout: i.plug.energyCost?.energyCost ?? 0,
    icon: await download(i.displayProperties.icon, `images/mods/${slugify(i.displayProperties.name)}.jpg`),
  };
  if (slot === 'arme' || slot === 'epee') out.armes.push({ ...mod, epee: slot === 'epee' });
  else out.armure[slot].push(mod);
}
for (const l of [...Object.values(out.armure), out.armes]) l.sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'mods.json'), JSON.stringify(out, null, 1));
console.log(Object.entries(out.armure).map(([k, v]) => `${k} ${v.length}`).join(' · '), `· armes ${out.armes.length}`);
