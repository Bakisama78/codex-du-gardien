// Bonus chiffrés du jeu : lit scripts/data/bonus/*.txt (textes français écrits à la main), rattache chaque bonus
// à son objet du jeu (nom officiel, icône) et compare chaque chiffre à deux sources communautaires :
//   - Clarity (https://d2clarity.com), base publique « Live-Clarity-Database »
//   - Destiny Data Compendium, export public « Compendium-data »
// Écrit src/data/bonus.json et télécharge les icônes manquantes dans public/images/bonus/.
// Usage : npm run bonus            (génère)
//         npm run bonus -- --details   (affiche aussi les chiffres introuvables dans les sources)
//         npm run bonus -- --maj       (retélécharge les deux sources)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => path.join(ROOT, ...p);
const DETAILS = process.argv.includes('--details');
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/* ---------- Sources ---------- */
const CACHE = at('.cache', 'bonus');
fs.mkdirSync(CACHE, { recursive: true });
const SOURCES = {
  'clarity.json': 'https://raw.githubusercontent.com/Database-Clarity/Live-Clarity-Database/HEAD/descriptions/clarity.json',
  'versions.json': 'https://raw.githubusercontent.com/Database-Clarity/Live-Clarity-Database/HEAD/versions.json',
  'compendium.json': 'https://raw.githubusercontent.com/Database-Clarity/Compendium-data/HEAD/compendium.json',
};
for (const [f, url] of Object.entries(SOURCES)) {
  const abs = path.join(CACHE, f);
  if (fs.existsSync(abs) && !process.argv.includes('--maj')) continue;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${f} : ${r.status}`);
  fs.writeFileSync(abs, Buffer.from(await r.arrayBuffer()));
}
const clarity = Object.values(readJson(path.join(CACHE, 'clarity.json')));
const compendium = readJson(path.join(CACHE, 'compendium.json'));
const versions = readJson(path.join(CACHE, 'versions.json'));

const norm = (s) => (s ?? '').toLowerCase().replace(/[’‘`]/g, "'").replace(/œ/g, 'oe').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s*:\s*/g, ': ').replace(/\s+/g, ' ').trim();
const slugify = (s) => norm(s).replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* ---------- Manifest (déjà en cache : voir fetch-images) ---------- */
const mdir = at('.cache', 'manifest');
const version = fs.readdirSync(mdir).sort().at(-1);
// Le manifest pèse 400 Mo : on en garde un résumé (les « plugs » : atouts, mods, capacités) pour les fois suivantes.
const plugFile = path.join(CACHE, `plugs-${version}.json`);
if (!fs.existsSync(plugFile)) {
  const itemsEn = readJson(path.join(mdir, version, 'DestinyInventoryItemDefinition.json'));
  const itemsFr = readJson(path.join(mdir, version, 'fr', 'DestinyInventoryItemDefinition.json'));
  const list = [];
  for (const i of Object.values(itemsEn)) {
    const cat = i.plug?.plugCategoryIdentifier;
    const n = i.displayProperties?.name;
    if (!cat || !n) continue;
    list.push({ hash: i.hash, cat, nomEn: n, nom: itemsFr[i.hash]?.displayProperties?.name || n, icon: i.displayProperties.icon ?? null, cost: i.plug.energyCost?.energyCost ?? 0, tier: i.inventory?.tierType ?? 0 });
  }
  fs.writeFileSync(plugFile, JSON.stringify(list));
}
const plugs = new Map(); // nom anglais -> versions du plug
for (const p of readJson(plugFile)) { const k = norm(p.nomEn); if (!plugs.has(k)) plugs.set(k, []); plugs.get(k).push(p); }

/* ---------- Données du site ---------- */
const exo = readJson(at('src', 'data', 'exotiques.json'));
const doctrines = readJson(at('src', 'data', 'doctrines.json'));
const artefact = readJson(at('src', 'data', 'artefact.json'));
const frSets = readJson(at('src', 'data', 'fr.json')).sets;
const rawSets = readJson(at('d2-sets-armure.json'));
const setSlug = (s) => norm(s).replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const armureByName = new Map(exo.armures.map((a) => [norm(a.nomEn), a]));
const armeByName = new Map(exo.armes.map((a) => [norm(a.nomEn), a]));
const DOCTRINE_ITEMS = new Map();
for (const d of doctrines) {
  for (const [liste, genre] of [['supers', 'Super'], ['grenades', 'Grenade'], ['melees', 'Mêlée'], ['capaciteClasse', 'Compétence de classe'], ['aspects', 'Aspect'], ['fragments', 'Fragment']]) {
    for (const x of d[liste] ?? []) {
      const k = norm(x.nomEn);
      const prev = DOCTRINE_ITEMS.get(k);
      if (prev) { if (!prev.classes.includes(d.classe)) prev.classes.push(d.classe); continue; }
      DOCTRINE_ITEMS.set(k, { ...x, genre, classes: [d.classe], element: d.element });
    }
  }
}
const artefactByName = new Map(artefact.artefacts.flatMap((a) => a.colonnes.flatMap((c) => c.mods)).map((m) => [norm(m.nomEn), m]));
const setByBonus = new Map();
for (const s of rawSets) {
  const slug = setSlug(s.set);
  setByBonus.set(norm(s.bonus2_nom), { slug, pieces: 2, nom: frSets[slug]?.bonus2 ?? s.bonus2_nom, set: frSets[slug]?.nom ?? s.set });
  setByBonus.set(norm(s.bonus4_nom), { slug, pieces: 4, nom: frSets[slug]?.bonus4 ?? s.bonus4_nom, set: frSets[slug]?.nom ?? s.set });
}

/* ---------- Lecture des fichiers ---------- */
const TYPES = new Set('tout arme melee grenade super capa rd soin emel egre ecla esup eall deb aff dgt stat mun man champ effet duree rech'.split(' '));
const SUFFIXES = new Set(['emp', 'surge', 'libre', 'cata']);
const FILES = [
  [/^armures-exotiques/, 'armure'], [/^objets-de-classe/, 'esprit'], [/^armes-exotiques/, 'arme'], [/^doctrine-/, 'doctrine'],
  [/^classes/, 'classe'], [/^mods/, 'mod'], [/^bonus-de-sets/, 'set'], [/^artefact/, 'artefact'], [/^attributs-armes/, 'attribut'], [/^attributs-origine/, 'origine'],
];
const errors = [];
const entries = [];
for (const f of fs.readdirSync(at('scripts', 'data', 'bonus')).filter((x) => x.endsWith('.txt')).sort()) {
  const cat = FILES.find(([re]) => re.test(f))?.[1];
  if (!cat) { errors.push(`${f} : catégorie inconnue`); continue; }
  let cur = null;
  fs.readFileSync(at('scripts', 'data', 'bonus', f), 'utf8').split(/\r?\n/).forEach((l, n) => {
    if (!l.trim() || l.startsWith('//')) return;
    if (l.startsWith('# ')) {
      const [head, label] = l.slice(2).split('|').map((x) => x.trim());
      cur = { cat, nomEn: head, label: label || null, fichier: f, effets: [] };
      entries.push(cur);
      return;
    }
    const p = l.split('|').map((x) => x.trim());
    const [type, suffixe] = p[0].split(':');
    if (!cur || p.length < 3 || p.length > 4 || !TYPES.has(type) || (suffixe && !SUFFIXES.has(suffixe))) { errors.push(`${f}:${n + 1} ligne illisible : ${l}`); return; }
    cur.effets.push({ t: type, ...(suffixe ? { s: suffixe } : {}), e: p[1], ...(p[2] && p[2] !== 'oui' ? { v: p[2] } : {}), ...(p[3] ? { c: p[3] } : {}) });
  });
}

/* ---------- Rattachement au jeu ---------- */
const ELEMENT_EN = { Solar: 'Solaire', Arc: 'Cryo-électrique', Void: 'Abyssal', Stasis: 'Stase', Strand: 'Filobscur', Kinetic: 'Cinétique', Harmonic: 'Harmonique' };
const ELEMENT_FILE = { solaire: 'Solaire', 'cryo-electrique': 'Cryo-électrique', abyssale: 'Abyssal', stase: 'Stase', filobscur: 'Filobscur', prismatique: 'Prismatique' };
/** La bonne version d'un atout ou d'un mod parmi ses homonymes : plein tarif pour un mod, version de base pour un attribut. */
const pick = (list, re) => list?.filter((x) => re.test(x.cat)).sort((a, b) => b.cost - a.cost || a.tier - b.tier || a.hash - b.hash)[0];
const ARMOR_MOD = /^enhancements\.v2_/;
const WEAPON_PLUG = /^(frames|origins|barrels|magazines|magazines_gl|batteries|scopes|stocks|grips|tubes|bowstrings|arrows|blades|guards|hafts|v400\.|intrinsics)/;
const out = [];
for (const e of entries) {
  const k = norm(e.nomEn);
  const o = { cat: e.cat, nom: null, nomEn: e.nomEn, effets: e.effets, fichier: e.fichier };
  if (e.cat === 'armure') {
    const a = armureByName.get(k);
    if (a) Object.assign(o, { nom: a.nom, slug: a.slug, icon: a.icon, classe: a.classe });
    else if (/^sect of/i.test(e.nomEn)) { const p = pick(plugs.get(k), /./); Object.assign(o, { nom: p?.nom, icon: p?.icon, slug: 'secte' }); }
  } else if (e.cat === 'arme') {
    const a = armeByName.get(k);
    if (a) Object.assign(o, { nom: a.nom, slug: a.slug, icon: a.icon, element: a.element });
  } else if (e.cat === 'esprit') {
    const p = pick(plugs.get(k), /./);
    if (p) Object.assign(o, { nom: p.nom, icon: p.icon, hash: p.hash });
  } else if (e.cat === 'doctrine' || e.cat === 'classe') {
    const el = Object.entries(ELEMENT_FILE).find(([x]) => e.fichier.includes(x))?.[1];
    if (k.startsWith('mot:')) Object.assign(o, { nomEn: e.nomEn.slice(4), nom: e.label, genre: 'Mot-clé', element: el });
    else if (k.startsWith('classe:')) Object.assign(o, { nom: e.label, genre: 'Classe', classe: e.nomEn.slice(7) });
    else {
      const d = DOCTRINE_ITEMS.get(k);
      if (d) Object.assign(o, { nom: d.nom, icon: d.icon, hash: d.hash, genre: d.genre, element: e.cat === 'classe' ? undefined : el, classe: d.classes.length === 1 ? d.classes[0] : undefined });
    }
  } else if (e.cat === 'mod') {
    if (e.nomEn.includes('*')) {
      // Famille : « *Weapon Surge » = Solar Weapon Surge, Void Weapon Surge… On garde la liste des noms français.
      const re = new RegExp('^' + norm(e.nomEn).replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '(.+)').replace(/^\(\.\+\)/, '(.+) ') + '$');
      const fam = [...plugs].filter(([n]) => re.test(n)).map(([, l]) => pick(l, ARMOR_MOD)).filter(Boolean);
      const solar = fam.find((x) => /^Solar|Unflinching Solar/.test(x.nomEn)) ?? fam[0];
      if (solar) Object.assign(o, { nom: solar.nom.replace(/\s*(aux armes )?solaires?$/i, ''), icon: solar.icon, hash: solar.hash, famille: [...new Set(fam.map((x) => x.nom))].sort() });
      o.cout = solar?.cost;
    } else {
      const p = pick(plugs.get(k), ARMOR_MOD);
      if (p) Object.assign(o, { nom: p.nom, icon: p.icon, hash: p.hash, cout: p.cost });
    }
  } else if (e.cat === 'set') {
    const s = setByBonus.get(k);
    if (s) Object.assign(o, { nom: s.nom, slug: s.slug, pieces: s.pieces, set: s.set });
  } else if (e.cat === 'artefact') {
    const m = artefactByName.get(k);
    if (m) Object.assign(o, { nom: m.nom, icon: m.icon });
  } else {
    const p = pick(plugs.get(k), e.cat === 'origine' ? /^origins/ : WEAPON_PLUG) ?? pick(plugs.get(k), /./);
    if (p) Object.assign(o, { nom: p.nom, icon: p.icon, hash: p.hash });
  }
  if (!o.nom) errors.push(`${e.fichier} : « ${e.nomEn} » introuvable dans le jeu`);
  if (!e.effets.length) errors.push(`${e.fichier} : « ${e.nomEn} » sans effet`);
  out.push(o);
}

/* ---------- Comparaison des chiffres ---------- */
const claritySource = new Map(); // nom -> texte
const push = (m, k, t) => { if (k) m.set(k, (m.get(k) ?? '') + '\n' + t); };
for (const x of clarity) {
  const t = (x.descriptions?.en ?? []).map((l) => (l.linesContent ?? []).map((c) => c.text ?? '').join('') + ((l.table ?? []).map((r) => (r.rowContent ?? []).map((c) => (c.cellContent ?? []).map((y) => y.text ?? '').join(' ')).join(' | ')).join('\n'))).join('\n');
  const n = norm(x.name).replace(/ enhanced$/, '');
  push(claritySource, n, t);
  if (x.itemName) push(claritySource, 'item:' + norm(x.itemName), t);
}
const TABS = {
  armure: ['Exotic Armors'], esprit: ['Exotic Class'], arme: ['Exotic Weapons'], mod: ['Armor Mods'], set: ['Armor Perks'], artefact: ['Artifact Perks'],
  attribut: ['Weapon Perks'], origine: ['Weapon Perks'], classe: ['Class Abilities', 'Arc', 'Solar', 'Void', 'Stasis', 'Strand', 'Prismatic', 'Game Mechanics'],
  doctrine: ['Arc', 'Solar', 'Void', 'Stasis', 'Strand', 'Prismatic', 'Class Abilities'],
};
const rowsByTab = new Map(compendium.tabs.map((t) => [t.name, t.rows]));
// Bonus de sets : une ligne par set, « 2 Piece | Nom … 4 Piece | Nom … ».
const setText = new Map();
for (const r of rowsByTab.get('Armor Perks') ?? []) for (const m of (r.cell?.plain ?? '').split(/(?=\b[24] Piece \|)/)) {
  const h = m.match(/^[24] Piece \|\s*([^\n]+)/);
  if (h) setText.set(norm(h[1]), m);
}
/** Le Compendium écrit « Dilation » pour « Echo of Dilation », « Huckleberry » pour « The Huckleberry », « Cerberus +1 »… */
const loose = (s) => norm(s).replace(/^(echo|spark|thread|facet|ember|whisper) of /, '').replace(/^the /, '').replace(/ ?& ?/g, ' and ').replace(/ \+/g, '+').replace(/ grenade$/, '').trim();
const compText = (e) => {
  const want = loose(e.nomEn.replace(/^classe:titan$/, 'Titan').replace(/^classe:chasseur$/, 'Hunter').replace(/^classe:arcaniste$/, 'Warlock'));
  if (e.cat === 'set') return setText.get(norm(e.nomEn)) ?? '';
  const re = e.nomEn.includes('*') ? new RegExp(norm(e.nomEn).replace(/\*/g, '.*')) : null;
  let t = '';
  for (const tab of TABS[e.cat]) for (const r of rowsByTab.get(tab) ?? []) {
    const lines = r.name.replace(/:\s*\n\s*/g, ': ').split('\n').map((l) => loose(l.replace(/\(.*?\)/g, '').replace(/^Spirit of the (Inmost|Synthoceps)/, 'Spirit of $1')));
    const n = lines[0];
    const hit = re ? re.test(norm(r.name)) : lines.includes(want) || n.split(/\s*\/\s*|\s+or\s+/).map(loose).includes(want) || n.startsWith(want + ' ');
    if (hit) t += '\n' + (r.cell?.plain ?? '');
  }
  // Mots-clés : leur explication est dispersée dans l'onglet de l'élément et dans « Game Mechanics ».
  if (e.genre === 'Mot-clé' || e.genre === 'Classe') for (const tab of [...TABS.doctrine, 'Game Mechanics']) for (const r of rowsByTab.get(tab) ?? []) {
    const p = r.cell?.plain ?? '';
    if (norm(p).includes(want)) t += '\n' + p;
  }
  return t;
};
const clarText = (e) => {
  const want = norm(e.nomEn);
  if (e.nomEn.includes('*')) { const re = new RegExp(want.replace(/\*/g, '.*')); return [...claritySource].filter(([n]) => re.test(n)).map(([, t]) => t).join('\n'); }
  return (claritySource.get(want) ?? '') + '\n' + (claritySource.get('item:' + want) ?? '');
};
const numsOf = (t) => {
  const set = new Set();
  for (const m of t.replace(/(\d),(\d{3})(?!\d)/g, '$1$2').matchAll(/\d+(?:\.\d+)?|\.\d+/g)) set.add(+(+m[0]).toFixed(3));
  return set;
};
const ONES = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, double: 2, twice: 2, triple: 3, half: 50 };
const sourceNums = (t) => { const s = numsOf(t); for (const [w, n] of Object.entries(ONES)) if (new RegExp(`\\b${w}\\b`, 'i').test(t)) s.add(n); return s; };
/** Chiffres d'un texte français : « 1 000 », « 3,75 », « ×0,5 ». */
const frNums = (t) => [...(t ?? '').replace(/(\d)[\u00a0\u202f ](\d{3})(?!\d)/g, '$1$2').matchAll(/([×x])?(\d+(?:,\d+)?)/g)].map((m) => ({ mult: !!m[1], n: +m[2].replace(',', '.') }));
/** Valeurs fixes d'un mot-clé cité dans l'effet (vérifiées une fois sur la fiche du mot-clé). */
const CONSTANTES = [[/surcharge d'arme/, [10, 17, 22, 25]], [/affaibli/, [15]], [/radiance/, [20]], [/soin ×/, [60, 120, 180]], [/100 %|recharge|energie/, [100]]];
const constante = (x, n) => CONSTANTES.some(([re, l]) => l.includes(n) && re.test(norm(x.e + ' ' + (x.v ?? '') + ' ' + (x.s === 'surge' ? "surcharge d'arme" : ''))));
const near = (a, b) => Math.abs(a - b) <= Math.max(0.051, Math.abs(b) * 0.006);
const has = (set, n) => { for (const x of set) if (near(x, n)) return true; return false; };
/** Même chiffre écrit autrement : 0.65x = −35 %, 1.2x = +20 %, 3 tirs × 5… */
const derived = (set, { n, mult }) => {
  const alt = mult ? [n * 100, (n - 1) * 100, (1 - n) * 100] : [1 + n / 100, 1 - n / 100, n / 100, 100 - n, 100 + n, n - 100];
  if (alt.some((x) => x > 0 && has(set, x))) return true;
  for (const x of set) for (let k = 2; k <= 10; k++) if (near(x * k, n)) return true;
  return false;
};
const totals = { chiffres: 0, deux: 0, une: 0, calcules: 0, introuvables: 0 };
const missing = [];
const ecarts = [];
for (const e of out) {
  const A = sourceNums(clarText(e)); const B = sourceNums(compText(e));
  let worst = 2;
  for (const x of e.effets) for (const [champ, txt] of [['v', x.v], ['c', x.c], ['e', x.e]]) for (const n of frNums(txt)) {
    if (champ !== 'v' && n.n <= 1) continue;
    totals.chiffres++;
    const a = has(A, n.n); const b = has(B, n.n);
    if (a && b) totals.deux++;
    else if (a || b) { totals.une++; if (champ === 'v') { worst = Math.min(worst, 1); if (A.size && B.size) ecarts.push({ e, x, n: n.n, ou: a ? 'Clarity' : 'Compendium' }); } }
    else if (constante(x, n.n) || derived(A, n) || derived(B, n)) { totals.calcules++; if (champ === 'v') worst = Math.min(worst, 1); }
    else { totals.introuvables++; if (champ === 'v') worst = 0; missing.push({ e, x, champ, n: n.n, sa: A.size, sb: B.size }); }
  }
  e.fiab = worst;
}

/* ---------- Icônes ---------- */
async function icon(url, name) {
  if (!url) return null;
  if (url.startsWith('/images/')) return url;
  const rel = `images/bonus/${slugify(name)}${path.extname(url)}`;
  const abs = at('public', rel);
  if (!fs.existsSync(abs)) {
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    const r = await fetch('https://www.bungie.net' + url);
    if (!r.ok) return null;
    fs.writeFileSync(abs, Buffer.from(await r.arrayBuffer()));
    await new Promise((res) => setTimeout(res, 40));
  }
  return '/' + rel;
}
const setImages = readJson(at('src', 'data', 'images.json'));
const modIcons = new Map(Object.values(readJson(at('src', 'data', 'mods.json')).armure).flat().map((m) => [m.nom, m.icon]));
for (const e of out) {
  if (e.cat === 'set') { const s = setImages[e.slug]; e.icon = Object.values(s?.classes ?? {})[0]?.casque?.icon ?? null; continue; }
  e.icon = (e.cat === 'mod' && modIcons.get(e.nom)) || (await icon(e.icon, e.nomEn));
}

for (const e of out) { delete e.fichier; for (const k of Object.keys(e)) if (e[k] === undefined || e[k] === null) delete e[k]; }
const result = { verifie: new Date().toISOString().slice(0, 10), clarity: versions.descriptions ?? versions, bonus: out };
fs.writeFileSync(at('src', 'data', 'bonus.json'), JSON.stringify(result));

const count = {};
for (const e of out) count[e.cat] = (count[e.cat] ?? 0) + 1;
console.log(`${out.length} fiches, ${out.reduce((n, e) => n + e.effets.length, 0)} effets :`, count);
console.log('Chiffres :', totals);
console.log('Fiabilité des fiches :', out.reduce((m, e) => ((m[e.fiab] = (m[e.fiab] ?? 0) + 1), m), {}));
if (errors.length) console.log(`\n${errors.length} problème(s) :\n` + errors.join('\n'));
if (DETAILS) for (const m of missing) console.log(`${m.e.cat} | ${m.e.nomEn} | ${m.n} (${m.champ}) | ${m.x.t} | ${m.x.e} | ${m.x.v ?? 'oui'} | ${m.x.c ?? ''}${m.sa ? '' : ' [pas dans Clarity]'}${m.sb ? '' : ' [pas dans Compendium]'}`);
if (process.argv.includes('--ecarts')) for (const m of ecarts) console.log(`ECART ${m.e.cat} | ${m.e.nomEn} | ${m.n} seulement dans ${m.ou} | ${m.x.t} | ${m.x.e} | ${m.x.v}`);
await import('./bonus-index.mjs');
