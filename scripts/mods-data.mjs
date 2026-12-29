// Mods d'armure (par emplacement) et mods d'arme, tirés du manifest Bungie en français.
// Une seule version par mod, avec son vrai effet (atout du même nom), son coût d'énergie et son icône.
// Le jeu garde aussi des copies à prix réduit (1 énergie) : on prend la version que les créateurs de builds utilisent,
// sinon la plus chère, pour ne pas annoncer un coût trop bas.
// Les variantes liées à une ancienne saison (« double », « combo », « entropique »…) sont écartées.
// `pop` : part des builds de créateurs (src/data/builds.json) qui portent le mod, en %.
// `fam` / `el` : famille et élément des mods qui existent pour chaque élément (« Siphon solaire »…) ; `cumul` : plusieurs copies s'ajoutent.
// `familles` : part des builds qui portent la famille, selon ce qui fait les dégâts du build (arme, mêlée, grenade…).
// `stats` : nom et icône officiels des six statistiques d'armure.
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
const statDefs = await table('DestinyStatDefinition');

const fold = (s) => s.replace(/\s+/g, ' ').replace(/œ/g, 'oe').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const slugify = (s) => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const ARMOR = { v2_head: 'casque', v2_arms: 'gants', v2_chest: 'torse', v2_legs: 'jambes', v2_class_item: 'classe', v2_general: 'general' };
const WEAPON = { 'v400.weapon.mod_guns': 'arme', 'v400.weapon.mod_damage': 'arme', 'v400.weapon.mod_magazine': 'arme', 'v900.weapon.mod_mag_adjusting': 'arme', 'v460.weapon.mod_sword': 'epee' };
// Variantes d'artefact ou de saison, mods d'événement ou de JcJ : pas dans les conseils.
const SKIP = /vide|verrouill|siphon double|combo|entropique|^Siphon cinétique chargé$|thermique|thermodynamique|Fikrul|radar|Automatique à l'ancienne|Confetti/i;

/* Familles déclinées par élément. « Harmonique » prend l'élément du Super équipé (texte d'aide du jeu). */
const FAMILIES = [
  ['siphon', /^Siphon /], ['ciblage', /^Ciblage /], ['ravitailleur', /^Ravitailleur /], ['dexterite', /^Dextérité /],
  ['resistance', /^Résistance (?!aux)/], ['generation', /^Génération de munitions/], ['visee', /^Visée /],
  ['pillage', /^Pillage /], ['surcharge', /^Surcharge d'arme/], ['etui', /^Étui /],
];
const ELEMENT_OF = [['Harmonique', /harmoni/i], ['Cinétique', /cinétique/i], ['Cryo-électrique', /cryo-électrique/i], ['Solaire', /solaire/i], ['Abyssal', /abyssa/i], ['Stase', /stasique/i], ['Filobscur', /filobscur/i]];
const family = (n) => FAMILIES.find(([, re]) => re.test(n))?.[0] ?? null;
const elementOf = (n) => ELEMENT_OF.find(([, re]) => re.test(n))?.[0] ?? null;
/** Le jeu affiche le texte cryo-électrique pour les mods harmoniques : on écrit ce qu'ils font vraiment. */
const harmonic = (t) => t
  .replace(/à l'arme cryo-électrique/, "avec une arme de l'élément de votre Super")
  .replace(/avec une arme cryo-électrique/, "avec une arme de l'élément de votre Super")
  .replace(/les dégâts cryo-électriques/, "les dégâts de l'élément de votre Super")
  .replace(/armes cryo-électriques/, "armes de l'élément de votre Super");

function describe(i) {
  const perks = (i.perks ?? []).map((p) => sandbox[p.perkHash]).filter(Boolean);
  const own = perks.find((p) => p.displayProperties?.name === i.displayProperties.name && p.displayProperties.description);
  const any = perks.find((p) => p.isDisplayable && p.displayProperties?.description);
  return (own?.displayProperties.description || i.displayProperties.description || any?.displayProperties.description || '').replace(/\s*\n+\s*/g, ' ').replace(/\[[^\]]*\]\s*/g, '').replace(/[\uE000-\uF8FF]/g, '').replace(/\s{2,}/g, ' ').trim();
}

/* Mods réellement équipés par les créateurs de builds. */
const buildsFile = path.join(ROOT, 'src', 'data', 'builds.json');
const { builds = [], objets = {} } = fs.existsSync(buildsFile) ? JSON.parse(fs.readFileSync(buildsFile, 'utf8')) : {};
const usage = new Map();
const popularity = new Map();
const equipped = builds.filter((b) => Object.values(b.mods ?? {}).some((l) => l.length));
for (const b of equipped) {
  const hashes = [...Object.values(b.mods).flat(), ...(b.generaux ?? []).map((g) => g.h)];
  for (const h of hashes) usage.set(h, (usage.get(h) ?? 0) + 1);
  for (const n of new Set(hashes.map((h) => objets[h]?.nom).filter(Boolean))) popularity.set(n, (popularity.get(n) ?? 0) + 1);
}
const cost = (i) => i.plug.energyCost?.energyCost ?? 0;
/** Part (en %) des builds qui portent un mod ou une famille, par ce qui fait les dégâts. Les petits groupes sont ramenés vers la moyenne. */
const FOCUS = ['arme', 'melee', 'grenade', 'super', 'classe'];
const families = {};
for (const b of equipped) {
  const names = Object.values(b.mods).flat().map((h) => objets[h]?.nom).filter(Boolean);
  for (const k of new Set(names.map((n) => family(n) ?? n))) { families[k] ??= { tous: 0, ...Object.fromEntries(FOCUS.map((f) => [f, 0])) }; families[k].tous++; families[k][b.focus]++; }
}
for (const f of Object.values(families)) {
  const all = f.tous / equipped.length;
  for (const k of FOCUS) { const n = equipped.filter((b) => b.focus === k).length; f[k] = Math.round((100 * (f[k] + 12 * all)) / (n + 12)); }
  f.tous = Math.round(100 * all);
}

const best = new Map();
for (const i of Object.values(items)) {
  const cat = i.plug?.plugCategoryIdentifier ?? '';
  const slot = cat.startsWith('enhancements.v2_') ? ARMOR[cat.slice('enhancements.'.length)] : WEAPON[cat];
  const name = i.displayProperties?.name;
  if (!slot || !name || SKIP.test(name) || !i.displayProperties.icon) continue;
  const key = `${slot}:${name}`;
  // Même nom en plusieurs versions : la version générale (pas celle des armes à chaleur), puis la plus utilisée, la plus chère, la plus récente.
  const heat = (x) => (/chaleur/i.test(describe(x)) ? 0 : 1);
  const rank = (x) => [heat(x), usage.get(x.hash) ?? 0, cost(x), x.index ?? 0];
  const prev = best.get(key);
  const [a, b] = prev ? [rank(i), rank(prev)] : [];
  const k = prev ? a.findIndex((v, n) => v !== b[n]) : 0;
  if (!prev || (k >= 0 && a[k] > b[k])) best.set(key, i);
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

const STATS = { armes: 2996146975, sante: 392767087, classe: 1943323491, grenade: 1735777505, super: 144602215, melee: 4244567218 };
const stats = {};
for (const [k, h] of Object.entries(STATS)) {
  const d = statDefs[h].displayProperties;
  stats[k] = { nom: d.name, description: d.description, icon: await download(d.icon, `images/mods/stat-${k}.png`) };
}
const out = { verifie: new Date().toISOString().slice(0, 10), stats, familles: families, armure: { casque: [], gants: [], torse: [], jambes: [], classe: [], general: [] }, armes: [] };
for (const [key, i] of best) {
  const slot = key.split(':')[0];
  const nom = i.displayProperties.name;
  const help = (i.tooltipNotifications ?? []).map((t) => t.displayString).join(' ');
  const armor = slot !== 'arme' && slot !== 'epee';
  const mod = {
    hash: i.hash,
    nom,
    description: armor && /harmoni/i.test(nom) ? harmonic(describe(i)) : describe(i),
    ...(armor && family(nom) ? { fam: family(nom), el: elementOf(nom) } : {}),
    ...(armor && /plusieurs copies/i.test(help) ? { cumul: true } : {}),
    cout: cost(i),
    pop: equipped.length ? Math.round((100 * (popularity.get(i.displayProperties.name) ?? 0)) / equipped.length) : 0,
    icon: await download(i.displayProperties.icon, `images/mods/${slugify(i.displayProperties.name)}.jpg`),
  };
  if (slot === 'arme' || slot === 'epee') out.armes.push({ ...mod, epee: slot === 'epee' });
  else out.armure[slot].push(mod);
}
for (const l of [...Object.values(out.armure), out.armes]) l.sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'mods.json'), JSON.stringify(out, null, 1));
console.log(Object.entries(out.armure).map(([k, v]) => `${k} ${v.length}`).join(' · '), `· armes ${out.armes.length}`);
