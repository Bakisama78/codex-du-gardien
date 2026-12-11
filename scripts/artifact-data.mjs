// Les 7 artefacts disponibles depuis la mise à jour « Monument des Triomphes » (9 juin 2026).
// Composition (artefact -> colonnes -> attributs, noms anglais) : scripts/data/artefacts-source.json,
// relevée sur GameRant. Noms français, effets et icônes : manifest Bungie (FR et EN).
// L'artefact actif sur un compte peut être signalé via la variable BUNGIE_PROFIL="plateforme/identifiant"
// (gardée hors du dépôt).
// Écrit src/data/artefact.json et télécharge les icônes dans public/images/artefact/.
// Usage : npm run artefact   (nécessite la clé API)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getApiKey } from './env.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://www.bungie.net';
const H = { headers: { 'X-API-Key': getApiKey() } };
const source = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'data', 'artefacts-source.json'), 'utf8'));

const manifest = (await (await fetch(`${BASE}/Platform/Destiny2/Manifest/`, H)).json()).Response;
const cache = path.join(ROOT, '.cache', 'manifest', manifest.version);
async function table(name, lang) {
  const dir = lang === 'fr' ? path.join(cache, 'fr') : cache;
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, `${name}.json`);
  if (!fs.existsSync(f)) {
    const r = await fetch(BASE + manifest.jsonWorldComponentContentPaths[lang][name]);
    fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  }
  return JSON.parse(fs.readFileSync(f, 'utf8'));
}
const itemsFr = await table('DestinyInventoryItemDefinition', 'fr');
const itemsEn = await table('DestinyInventoryItemDefinition', 'en');
const perksFr = await table('DestinySandboxPerkDefinition', 'fr');
const artifactDefs = await table('DestinyArtifactDefinition', 'fr');

// Artefact actif sur le profil (facultatif).
let activeName = null;
const [ptype, pid] = (process.env.BUNGIE_PROFIL ?? '').split('/');
if (ptype && pid) {
  try {
    const p = await (await fetch(`${BASE}/Platform/Destiny2/${ptype}/Profile/${pid}/?components=104`, H)).json();
    const h = p.Response?.profileProgression?.data?.seasonalArtifact?.artifactHash;
    activeName = artifactDefs[h]?.displayProperties?.name ?? null;
  } catch { /* profil indisponible */ }
}

const norm = (s) => s.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const clean = (s) => s.replace(/\[([^\]]+)\]\s*/g, '').replace(/\s+/g, ' ').trim();
const slugify = (s) => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const perkByEn = new Map();
for (const [h, i] of Object.entries(itemsEn)) {
  if (i.plug?.plugCategoryIdentifier !== 'artifact_perks') continue;
  const k = norm(i.displayProperties.name);
  // Plusieurs versions d'un même attribut : on garde celle qui a un effet décrit en français.
  const desc = (itemsFr[h]?.perks ?? []).some((p) => perksFr[p.perkHash]?.displayProperties?.description);
  if (!perkByEn.has(k) || desc) perkByEn.set(k, Number(h));
}
const artifactItemByEn = new Map();
for (const [h, i] of Object.entries(itemsEn)) {
  if (/Artifact/.test(i.itemTypeDisplayName ?? '') && i.displayProperties?.name) artifactItemByEn.set(norm(i.displayProperties.name), Number(h));
}

// Mots du texte qui rattachent un attribut à un élément (verbes et effets compris).
const ELEMENT_WORDS = {
  'Cryo-électrique': ['cryo-electrique', 'secousse', 'cecite', 'aveugl', 'charge eclair', 'amplifi', 'foudre', 'eclair'],
  Abyssal: ['abyssal', 'affaibli', 'devoration', 'volatil', 'breche', 'invisib'],
  Solaire: ['solaire', 'brulure', 'brule', 'embras', 'radian', 'restauration', 'enflamm'],
  Stase: ['stase', 'stasique', ' gel', 'lenteur', 'ralenti ', 'ralentie', 'cristal', 'givre', 'armure de glace'],
  Filobscur: ['filobscur', 'suspen', 'delie', 'enchev', 'fil ', 'tisse', 'sectionn', 'fileur'],
  Cinétique: ['cinetique'],
  Prismatique: ['prismatique', 'transcend'],
};
// Types d'armes (libellés du jeu) et mots qui les désignent.
const TYPE_WORDS = {
  Revolver: ['revolver'],
  'Fusil de précision': ['fusil de precision', 'fusils de precision'],
  'Fusil à impulsion': ['fusil a impulsion', 'fusils a impulsion'],
  'Fusil automatique': ['fusil automatique', 'fusils automatiques'],
  "Fusil d'éclaireur": ["fusil d'eclaireur", "fusils d'eclaireur"],
  'Pistolet-mitrailleur': ['pistolet-mitrailleur', 'pistolets-mitrailleurs'],
  'Arc de combat': [' arc ', ' arcs '],
  'Fusil à fusion': ['fusil a fusion', 'fusils a fusion'],
  'Fusil à fusion linéaire': ['fusion lineaire'],
  'Fusil à rayon': ['fusil a rayon', 'fusils a rayon'],
  'Fusil à pompe': ['fusil a pompe', 'fusils a pompe'],
  Mitrailleuse: ['mitrailleuse'],
  'Lance-roquettes': ['lance-roquettes'],
  'Lance-grenades': ['lance-grenades'],
  Glaive: ['glaive'],
  Épée: ['epee'],
};

const ICONS = path.join(ROOT, 'public', 'images', 'artefact');
fs.mkdirSync(ICONS, { recursive: true });
async function icon(url, slug) {
  if (!url) return null;
  const ext = url.endsWith('.jpg') ? 'jpg' : 'png';
  const file = path.join(ICONS, `${slug}.${ext}`);
  if (!fs.existsSync(file)) {
    const r = await fetch(BASE + url);
    if (!r.ok) return null;
    fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
  }
  return `/images/artefact/${slug}.${ext}`;
}

const COLUMN_RULES = [
  'Colonne 1 : utilisable dans les 7 emplacements',
  'Colonne 2 : seulement dans les 5 derniers emplacements',
  'Colonne 3 : 2 emplacements au maximum',
];

const artefacts = [];
const missing = [];
for (const a of source.artefacts) {
  const itemHash = artifactItemByEn.get(norm(a.en)) ?? artifactItemByEn.get(norm(a.en.replace('Repulsor', 'Repulsion')));
  const fr = itemsFr[itemHash]?.displayProperties;
  const nom = fr?.name ?? a.en;
  const colonnes = [];
  for (const [n, col] of a.colonnes.entries()) {
    const mods = [];
    for (const en of col) {
      const h = perkByEn.get(norm(en));
      if (!h) { missing.push(`${a.en} : ${en}`); continue; }
      const i = itemsFr[h];
      const raw = (i.perks ?? []).map((p) => perksFr[p.perkHash]?.displayProperties?.description).filter(Boolean).join(' ') || i.displayProperties.description || '';
      const text = ` ${fold(`${i.displayProperties.name} ${raw}`)} `;
      mods.push({
        nom: i.displayProperties.name,
        nomEn: en,
        description: clean(raw),
        icon: await icon(i.displayProperties.icon, slugify(en)),
        elements: Object.entries(ELEMENT_WORDS).filter(([, ws]) => ws.some((w) => text.includes(w))).map(([e]) => e),
        armes: Object.entries(TYPE_WORDS).filter(([, ws]) => ws.some((w) => text.includes(w))).map(([e]) => e),
        champion: /champion/i.test(raw),
      });
    }
    colonnes.push({ titre: COLUMN_RULES[n] ?? `Colonne ${n + 1}`, mods });
  }
  artefacts.push({
    slug: slugify(nom),
    nom,
    nomEn: a.en,
    origine: a.origine,
    description: fr?.description ?? '',
    icon: await icon(fr?.icon, `artefact-${slugify(a.en)}`),
    elements: a.elements,
    armes: a.armes,
    actif: !!activeName && norm(activeName) === norm(nom),
    colonnes,
  });
}

const data = { verifie: new Date().toISOString().slice(0, 10), source: source.source, artefacts };
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'artefact.json'), JSON.stringify(data, null, 1));
for (const a of artefacts) console.log(`${a.actif ? '*' : ' '} ${a.nom.padEnd(42)} ${a.origine.padEnd(24)} icône:${a.icon ? 'oui' : 'NON'} attributs:${a.colonnes.reduce((n, c) => n + c.mods.length, 0)} sans effet:${a.colonnes.flatMap((c) => c.mods).filter((m) => !m.description).length}`);
if (missing.length) console.log(`Introuvables : ${missing.join(' ; ')}`);
