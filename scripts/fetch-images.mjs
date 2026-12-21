// npm run fetch-images
// Récupère le manifest Destiny 2, rattache chaque set du JSON à sa DestinyEquipableItemSetDefinition
// (Armure 3.0 : set.setItems -> pièces, pièce.equippingBlock.equipableItemSetHash -> set),
// télécharge icônes + rendus dans public/images/<set>/<classe>/<pièce>.jpg et génère src/data/images.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getApiKey } from './env.mjs';
import { buildFrenchData } from './french-data.mjs';
import { buildExotics } from './exotics-data.mjs';
import { buildDoctrines } from './doctrines-data.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, '.cache', 'manifest');
const OUT_IMG = path.join(ROOT, 'public', 'images');
const OUT_JSON = path.join(ROOT, 'src', 'data', 'images.json');
const OUT_FR = path.join(ROOT, 'src', 'data', 'fr.json');
const OUT_EXO = path.join(ROOT, 'src', 'data', 'exotiques.json');
const OUT_DOC = path.join(ROOT, 'src', 'data', 'doctrines.json');
const BASE = 'https://www.bungie.net';
const PAUSE_MS = 80;

const CLASSES = { 0: 'titan', 1: 'chasseur', 2: 'arcaniste' };
const PIECES = { 26: 'casque', 27: 'gants', 28: 'torse', 29: 'jambes', 30: 'objet-de-classe' };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const slugify = (s) =>
  s.replace(/œ/g, 'oe').replace(/Œ/g, 'Oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const norm = (s) => slugify(s.replace(/\s+set$/i, '')).replace(/-/g, ' ');

async function getJson(url, headers = {}) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const r = await fetch(url, { headers });
    if (r.ok) return r.json();
    if (attempt === 3) throw new Error(`HTTP ${r.status} sur ${url}`);
    await sleep(1000 * attempt);
  }
}

async function loadTable(paths, version, name, locale = 'en') {
  const dir = locale === 'en' ? path.join(CACHE, version) : path.join(CACHE, version, locale);
  const file = path.join(dir, `${name}.json`);
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!paths[name]) return null;
  console.log(`  téléchargement de ${name}…`);
  const data = await getJson(BASE + paths[name]);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data));
  return data;
}

async function download(url, dest) {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) return 'cache';
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const buf = Buffer.from(await r.arrayBuffer());
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, buf);
      await sleep(PAUSE_MS);
      return 'ok';
    } catch (e) {
      if (attempt === 3) return `erreur (${e.message})`;
      await sleep(800 * attempt);
    }
  }
}

function tokens(s) { return new Set(norm(s).split(' ').filter(Boolean)); }
function similarity(a, b) {
  const A = tokens(a), B = tokens(b);
  const inter = [...A].filter((t) => B.has(t)).length;
  return inter / Math.max(A.size, B.size);
}

async function main() {
  const key = getApiKey();
  console.log('1. Manifest…');
  const manifest = (await getJson(`${BASE}/Platform/Destiny2/Manifest/`, { 'X-API-Key': key })).Response;
  const version = manifest.version;
  const paths = manifest.jsonWorldComponentContentPaths.en;
  console.log(`  version ${version}`);
  const sets = await loadTable(paths, version, 'DestinyEquipableItemSetDefinition');
  const items = await loadTable(paths, version, 'DestinyInventoryItemDefinition');
  const perks = await loadTable(paths, version, 'DestinySandboxPerkDefinition');
  if (!sets) throw new Error('DestinyEquipableItemSetDefinition absente du manifest : rattachement impossible.');

  const mine = JSON.parse(fs.readFileSync(path.join(ROOT, 'd2-sets-armure.json'), 'utf8'));
  const setDefs = Object.values(sets).filter((s) => !s.redacted);

  // Index des pièces par set (via equippingBlock), pour confirmer setItems et repérer d'éventuelles versions multiples.
  const byItemSet = new Map();
  for (const [h, it] of Object.entries(items)) {
    const sh = it.equippingBlock?.equipableItemSetHash;
    if (!sh) continue;
    if (!byItemSet.has(sh)) byItemSet.set(sh, []);
    byItemSet.get(sh).push(Number(h));
  }

  console.log(`2. Correspondance de ${mine.length} sets (manifest : ${setDefs.length} sets)…`);
  const result = {};
  const report = { found: [], notFound: [], uncertain: [], missingPieces: [], downloadErrors: [] };
  const usedDefs = new Set();

  for (const entry of mine) {
    const slug = slugify(entry.set);
    let def = setDefs.find((d) => norm(d.displayProperties.name) === norm(entry.set));
    let reason = '';
    if (!def) {
      const ranked = setDefs.map((d) => ({ d, s: similarity(d.displayProperties.name, entry.set) })).sort((a, b) => b.s - a.s);
      if (ranked[0]?.s >= 0.5) { def = ranked[0].d; reason = `nom approché « ${def.displayProperties.name} »`; }
    }
    if (!def) { report.notFound.push(entry.set); continue; }
    usedDefs.add(def.hash);

    // Contrôle croisé : les noms des bonus du manifest doivent correspondre à ceux du JSON.
    const perkNames = def.setPerks.map((p) => perks?.[p.sandboxPerkHash]?.displayProperties?.name ?? '');
    const expected = [entry.bonus2_nom, entry.bonus4_nom];
    const bonusOk = expected.every((n) => perkNames.some((p) => norm(p) === norm(n)));
    if (!bonusOk) reason += `${reason ? ' ; ' : ''}bonus manifest = ${perkNames.join(' / ')}`;
    if (reason) report.uncertain.push(`${entry.set} → ${def.displayProperties.name} (${reason})`);

    const hashes = [...new Set([...def.setItems, ...(byItemSet.get(def.hash) ?? [])])];
    const pick = {};
    for (const h of hashes) {
      const it = items[h];
      if (!it) continue;
      const cls = CLASSES[it.classType];
      const piece = PIECES[it.itemSubType];
      if (!cls || !piece) continue;
      pick[cls] ??= {};
      const prev = pick[cls][piece];
      // Version la plus récente : index de définition le plus élevé, en privilégiant celles qui ont un rendu.
      const score = (x) => (x.screenshot ? 1e9 : 0) + (x.index ?? 0);
      if (!prev || score(it) > score(items[prev])) pick[cls][piece] = h;
    }

    result[slug] = { set: entry.set, manifestName: def.displayProperties.name, manifestHash: def.hash, classes: {} };
    for (const cls of Object.values(CLASSES)) {
      result[slug].classes[cls] = {};
      for (const piece of Object.values(PIECES)) {
        const h = pick[cls]?.[piece];
        if (!h) { report.missingPieces.push(`${entry.set} – ${cls} – ${piece}`); continue; }
        const it = items[h];
        result[slug].classes[cls][piece] = {
          hash: h,
          name: it.displayProperties.name,
          icon: it.displayProperties.icon ? BASE + it.displayProperties.icon : null,
          screenshot: it.screenshot ? BASE + it.screenshot : null,
        };
      }
    }
    report.found.push(entry.set);
  }

  const unused = setDefs.filter((d) => !usedDefs.has(d.hash)).map((d) => d.displayProperties.name);

  console.log('3. Téléchargement des images (cache actif)…');
  let done = 0, fresh = 0;
  const jobs = [];
  for (const [slug, s] of Object.entries(result))
    for (const [cls, pieces] of Object.entries(s.classes))
      for (const [piece, p] of Object.entries(pieces)) jobs.push({ slug, cls, piece, p, set: s.set });

  const out = {};
  for (const { slug, cls, piece, p, set } of jobs) {
    const rel = `/images/${slug}/${cls}`;
    const entry = { name: p.name, hash: p.hash, icon: null, screenshot: null };
    for (const kind of ['icon', 'screenshot']) {
      if (!p[kind]) { report.missingPieces.push(`${set} – ${cls} – ${piece} (${kind} absent du manifest)`); continue; }
      const file = kind === 'icon' ? `${piece}-icon.jpg` : `${piece}.jpg`;
      const st = await download(p[kind], path.join(OUT_IMG, slug, cls, file));
      if (st === 'ok') fresh++;
      if (st.startsWith('erreur')) report.downloadErrors.push(`${set} – ${cls} – ${piece} – ${kind} : ${st}`);
      else entry[kind] = `${rel}/${file}`;
    }
    out[slug] ??= { set, manifestName: result[slug].manifestName, classes: {} };
    out[slug].classes[cls] ??= {};
    out[slug].classes[cls][piece] = entry;
    done++;
    if (done % 60 === 0) console.log(`  ${done}/${jobs.length} pièces`);
  }

  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.writeFileSync(OUT_JSON, JSON.stringify(out, null, 1));

  console.log('4. Traductions françaises et destinations…');
  const frPaths = manifest.jsonWorldComponentContentPaths.fr;
  const frReport = { corrections: [], horsPlanete: [] };
  const fr = await buildFrenchData({
    ROOT, mine, result, slugify, report: frReport, download,
    loadFr: (name) => loadTable(frPaths, version, name, 'fr'),
  });
  fs.writeFileSync(OUT_FR, JSON.stringify(fr, null, 1));
  const withDest = Object.values(fr.sets).filter((s) => s.destination);

  console.log('5. Armes et armures exotiques…');
  const exoErrors = [];
  const exo = await buildExotics({
    ROOT, slugify, download, report: exoErrors, itemsEn: items,
    itemsFr: await loadTable(frPaths, version, 'DestinyInventoryItemDefinition', 'fr'),
    collectibles: await loadTable(frPaths, version, 'DestinyCollectibleDefinition', 'fr'),
    sandboxPerks: await loadTable(frPaths, version, 'DestinySandboxPerkDefinition', 'fr'),
    records: await loadTable(frPaths, version, 'DestinyRecordDefinition', 'fr'),
    seasons: await loadTable(frPaths, version, 'DestinySeasonDefinition', 'fr'),
  });
  fs.writeFileSync(OUT_EXO, JSON.stringify(exo, null, 1));

  console.log('6. Doctrines (super, aspects, fragments)…');
  const docErrors = [];
  const doctrines = await buildDoctrines({
    ROOT, download, report: docErrors, itemsEn: items,
    itemsFr: await loadTable(frPaths, version, 'DestinyInventoryItemDefinition', 'fr'),
    sandboxPerks: await loadTable(frPaths, version, 'DestinySandboxPerkDefinition', 'fr'),
    plugSets: await loadTable(manifest.jsonWorldComponentContentPaths.en, version, 'DestinyPlugSetDefinition'),
  });
  fs.writeFileSync(OUT_DOC, JSON.stringify(doctrines, null, 1));
  console.log(`Doctrines : ${doctrines.length}${docErrors.length ? ' ; erreurs : ' + docErrors.join(', ') : ''}`);

  console.log('\n===== RAPPORT =====');
  console.log(`Manifest              : ${version}`);
  console.log(`Sets trouvés          : ${report.found.length}/${mine.length}`);
  console.log(`Pièces rattachées     : ${jobs.length} (attendu ${mine.length * 15})`);
  console.log(`Images nouvelles      : ${fresh} (le reste venait du cache)`);
  const list = (t, a) => console.log(`${t} (${a.length})${a.length ? '\n  - ' + a.join('\n  - ') : ''}`);
  list('Sets non trouvés', report.notFound);
  list('Correspondances incertaines', report.uncertain);
  list('Pièces/images manquantes', report.missingPieces);
  list('Erreurs de téléchargement', report.downloadErrors);
  list('Sets du manifest non utilisés', unused);
  console.log(`Noms français        : ${Object.values(fr.sets).filter((s) => s.nom).length}/${mine.length}`);
  console.log(`Sets avec planète    : ${withDest.length} (${new Set(withDest.map((s) => s.destination)).size} destinations)`);
  list('Corrections manuelles de destination', frReport.corrections);
  list('Sets hors planète', frReport.horsPlanete);
  console.log(`Exotiques            : ${exo.armes.length} armes, ${exo.armures.length} armures`);
  console.log(`Armes avec source    : ${exo.armes.filter((w) => w.source).length}/${exo.armes.length}`);
  console.log(`Armes avec catalyseur: ${exo.armes.filter((w) => w.catalyseur).length} (dont ${exo.armes.filter((w) => w.catalyseur?.obtention).length} avec obtention, ${exo.armes.filter((w) => w.catalyseur?.effets.length).length} avec effet)`);
  list('Armes sans source', exo.armes.filter((w) => !w.source).map((w) => w.nom));
  list('Erreurs d’images exotiques', exoErrors);
  console.log(`\nÉcrit : ${path.relative(ROOT, OUT_JSON)}, ${path.relative(ROOT, OUT_FR)}, ${path.relative(ROOT, OUT_EXO)}`);
}

main().catch((e) => { console.error('Échec :', e.message); process.exit(1); });
