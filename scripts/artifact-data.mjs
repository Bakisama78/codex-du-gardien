// Artefact saisonnier actuel : paliers et attributs, avec effets, icônes et étiquettes
// (éléments et types d'armes concernés) pour conseiller des attributs selon l'arme.
// L'artefact actuel est lu sur le profil public d'un joueur (composant 104, seasonalArtifact),
// sinon pris dans DestinyArtifactDefinition.
// Écrit src/data/artefact.json et télécharge les icônes dans public/images/artefact/.
// Usage : npm run artefact   (nécessite la clé API)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getApiKey } from './env.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://www.bungie.net';
const H = { headers: { 'X-API-Key': getApiKey() } };
// Profil public servant à savoir quel artefact est en cours : variable BUNGIE_PROFIL="plateforme/identifiant"
// (ex. 1/4611686018…). Gardée hors du dépôt. Sans elle, on prend l'artefact du manifest.
const [ptype, pid] = (process.env.BUNGIE_PROFIL ?? '').split('/');
const PROFILE = ptype && pid ? { type: ptype, id: pid } : null;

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
const artifacts = await table('DestinyArtifactDefinition');
const perks = await table('DestinySandboxPerkDefinition');

let current = null;
if (PROFILE) try {
  const p = await (await fetch(`${BASE}/Platform/Destiny2/${PROFILE.type}/Profile/${PROFILE.id}/?components=104`, H)).json();
  current = p.Response?.profileProgression?.data?.seasonalArtifact?.artifactHash ?? null;
} catch { /* profil indisponible : on prend l'artefact du manifest */ }
const art = artifacts[current] ?? Object.values(artifacts)[0];
if (!art) throw new Error('Aucun artefact dans le manifest.');

const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const clean = (s) => s.replace(/\[([^\]]+)\]\s*/g, '').replace(/\s+/g, ' ').trim();

// Mots du texte qui rattachent un attribut à un élément (verbes et effets compris).
const ELEMENT_WORDS = {
  'Cryo-électrique': ['cryo-electrique', 'secousse', 'cecite', 'aveugl', 'charge eclair', 'fluctuante', 'magnetique'],
  Abyssal: ['abyssal', 'affaibli', 'devoration', 'invisib'],
  Solaire: ['solaire', 'brulure', 'embras', 'restauration', 'radian'],
  Stase: ['stase', 'stasique', ' gel', 'cristal'],
  Filobscur: ['filobscur', 'suspens', 'delie', 'enchev', 'fil '],
  Cinétique: ['cinetique'],
};
// Types d'armes (libellés du jeu) et mots qui les désignent.
const TYPE_WORDS = {
  Revolver: ['revolver'],
  'Fusil de précision': ['fusil de precision', 'fusils de precision'],
  'Fusil à impulsion': ['fusil a impulsion', 'fusils a impulsion'],
  'Pistolet-mitrailleur': ['pistolet-mitrailleur', 'pistolets-mitrailleurs'],
  'Arc de combat': ['arc ', 'arcs '],
  Arbalète: ['arbalete'],
  'Fusil à fusion': ['fusil a fusion', 'fusils a fusion'],
  'Fusil à fusion linéaire': ['fusion lineaire'],
  Mitrailleuse: ['mitrailleuse'],
  Épée: ['epee'],
};

const ICONS = path.join(ROOT, 'public', 'images', 'artefact');
fs.mkdirSync(ICONS, { recursive: true });
async function icon(url, slug) {
  if (!url) return null;
  const file = path.join(ICONS, `${slug}.png`);
  if (!fs.existsSync(file)) {
    const r = await fetch(BASE + url);
    if (!r.ok) return null;
    fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
  }
  return `/images/artefact/${slug}.png`;
}
const slugify = (s) => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const paliers = [];
for (const [n, t] of art.tiers.entries()) {
  const mods = [];
  for (const x of t.items) {
    const i = items[x.itemHash];
    if (!i) continue;
    const raw = (i.perks ?? []).map((p) => perks[p.perkHash]?.displayProperties?.description).filter(Boolean).join(' ') || i.displayProperties.description || '';
    const text = ` ${fold(`${i.displayProperties.name} ${raw}`)} `;
    const elements = Object.entries(ELEMENT_WORDS).filter(([, ws]) => ws.some((w) => text.includes(w))).map(([e]) => e);
    const armes = Object.entries(TYPE_WORDS).filter(([, ws]) => ws.some((w) => text.includes(w))).map(([e]) => e);
    const champion = /\[(Perforation de bouclier|Perturbation|Chancellement)\]/.test(raw);
    mods.push({
      nom: i.displayProperties.name,
      description: clean(raw),
      icon: await icon(i.displayProperties.icon, slugify(i.displayProperties.name)),
      elements,
      armes,
      champion,
    });
  }
  paliers.push({ titre: t.displayTitle || `Palier ${n + 1}`, points: t.minimumUnlockPointsUsedRequirement ?? 0, mods });
}

const data = {
  verifie: new Date().toISOString().slice(0, 10),
  nom: art.displayProperties.name,
  description: art.displayProperties.description,
  icon: await icon(art.displayProperties.icon, 'artefact'),
  depuisProfil: current === art.hash,
  paliers,
};
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'artefact.json'), JSON.stringify(data, null, 1));
console.log(`${data.nom} (${data.depuisProfil ? 'lu sur le profil' : 'pris dans le manifest'})`);
for (const p of paliers) {
  console.log(`-- ${p.titre} (${p.points} points)`);
  for (const m of p.mods) console.log(`   ${m.nom.padEnd(36)} él: ${m.elements.join(',') || '-'} | armes: ${m.armes.join(',') || '-'}${m.champion ? ' | champion' : ''}`);
}
