// Guides des raids et des donjons, étape par étape (chemins, affrontements, coffres cachés, effigies, bonus).
// Les textes sont écrits à la main dans scripts/data/parcours/<slug>.txt, à partir des sources citées dans chaque fichier.
// Le script les met en forme et vérifie ce qui peut l'être :
//  - l'activité existe dans src/data/butin.json, avec son image ;
//  - le nombre de coffres cachés est celui attendu, et il y a une effigie par activité ;
//  - le nom de chaque défi existe dans le manifest Bungie en français (si la copie locale est là) ;
//  - chaque schéma cité est dessiné dans src/lib/schemas.ts, et chaque schéma dessiné est cité ;
//  - les vidéos existent et peuvent être intégrées (YouTube oEmbed, réponses gardées dans .cache).
// Écrit src/data/parcours/index.json (sommaire) et un fichier par guide.
// Usage : npm run parcours   (ajouter « -- --liens » pour tester aussi toutes les adresses des sources)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'scripts', 'data', 'parcours');
const OUT = path.join(ROOT, 'src', 'data', 'parcours');
const CACHE = path.join(ROOT, '.cache', 'parcours');
const butin = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'butin.json'), 'utf8')).activites;

/** Coffres cachés : triomphes du jeu quand ils donnent le compte, sinon les guides de 2026. */
const COFFRES = {
  'raid-dernier-voeu': 2, 'raid-jardin-du-salut': 2, 'raid-crypte-de-la-pierre': 2, 'raid-le-caveau-de-verre': 4, 'raid-serment-du-disciple': 2,
  'raid-la-chute-du-roi': 3, 'raid-origine-des-cauchemars': 2, 'raid-la-chute-de-cropta': 2, 'raid-oree-du-salut': 2, 'raid-le-desert-perpetuel': 3,
  'donjon-le-trone-brise': 6, 'donjon-fosse-de-l-heresie': 2, 'donjon-prophetie': 2, 'donjon-etreinte-de-l-avarice': 2,
  'donjon-dualite': 2, 'donjon-fleche-de-la-vigie': 2, 'donjon-fantomes-des-profondeurs': 2, 'donjon-ruine-de-la-guerriere': 2,
  'donjon-hote-vesper': 2, 'donjon-dogme-fragmente': 2, 'donjon-equilibre': 2,
};
const TYPES = ['chemin', 'affrontement', 'coffre', 'effigie', 'bonus'];
const LISTES = { role: 'roles', mort: 'mort', astuce: 'astuces', solo: 'solo', note: 'notes' };
/** Troisième champ d'un titre : un repère en français, ou le nom anglais de l'étape. */
const REPERE = /^(Vers|De|Du|Entre|Avant|Après|Basilica|Premier|Deuxième|Troisième|Quatrième|Cinquième|Sixième)(?=[ ,]|$)/;

const erreurs = [];
const err = (f, m) => erreurs.push(`${f} : ${m}`);
const slugify = (s) => s.replace(/œ/g, 'oe').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function lire(fichier) {
  const nomFichier = path.basename(fichier, '.txt');
  const slug = nomFichier;
  const categorie = slug.split('-')[0];
  const a = butin.find((x) => x.slug === slug);
  if (!a || a.categorie !== categorie) { err(nomFichier, 'activité inconnue dans butin.json'); return null; }
  const g = { slug, categorie, nom: a.nom, image: a.image, intro: '', prep: [], etapes: [], glyphes: [], videos: [], sources: [] };
  let e = null;
  const ids = new Set();
  for (const [i, brut] of fs.readFileSync(fichier, 'utf8').split(/\r?\n/).entries()) {
    const l = brut.trim();
    if (!l || (l.startsWith('#') && !l.startsWith('## '))) continue;
    const ou = `ligne ${i + 1}`;
    if (l.startsWith('## ')) {
      const [type, titre, repere] = l.slice(3).split('|').map((x) => x.trim());
      if (!TYPES.includes(type)) err(nomFichier, `${ou} : type « ${type} » inconnu`);
      let id = slugify(titre);
      if (ids.has(id)) id += `-${type}`;
      if (ids.has(id)) err(nomFichier, `${ou} : deux étapes du même nom`);
      ids.add(id);
      e = { id, type, titre };
      if (repere && type !== 'effigie') e[REPERE.test(repere) ? 'repere' : 'en'] = repere;
      g.etapes.push(e);
      continue;
    }
    const [, mot, texte] = l.match(/^(-|[a-z]+) (.+)$/) ?? [];
    const champs = texte?.split('|').map((x) => x.trim());
    if (mot === 'intro') g.intro = texte;
    else if (mot === 'prep') g.prep.push(texte);
    else if (mot === 'source') g.sources.push({ nom: champs[0], url: champs[1] });
    // Une vidéo placée avant la première étape vaut pour tout le guide ; dans une étape, elle montre cette étape.
    // « | en » : vidéo en anglais (français par défaut).
    else if (mot === 'video') (e ? (e.videos ??= []) : g.videos).push({ id: champs[0], ...(champs[1] ? { langue: champs[1] } : {}) });
    else if (mot === 'glyphe') g.glyphes.push({ nom: champs[0], en: champs[1], desc: champs[2] });
    else if (!e) err(nomFichier, `${ou} : « ${mot} » avant la première étape`);
    else if (mot === 'but' || mot === 'ou' || mot === 'schema') { if (e[mot]) err(nomFichier, `${ou} : deux « ${mot} »`); e[mot] = texte; }
    else if (mot === 'defi') (e.defis ??= []).push({ nom: champs[0], texte: champs[1] });
    // Actions et phases de dégâts restent dans l'ordre du texte : la suite se lit de haut en bas.
    else if (mot === '-') (e.suite ??= []).push(texte);
    else if (mot === 'dps') (e.suite ??= []).push({ dps: texte });
    else if (LISTES[mot]) (e[LISTES[mot]] ??= []).push(texte);
    else err(nomFichier, `${ou} : mot-clé inconnu « ${l.slice(0, 40)} »`);
  }
  // Contrôles de forme
  if (!g.intro || !g.prep.length || !g.sources.length) err(nomFichier, 'intro, prep ou source manquants');
  for (const x of g.etapes) {
    if (['chemin', 'affrontement', 'bonus'].includes(x.type) && !x.but) err(nomFichier, `« ${x.titre} » : pas de but`);
    if (['coffre', 'effigie'].includes(x.type) && !x.ou) err(nomFichier, `« ${x.titre} » : pas de lieu`);
    if (x.type !== 'effigie' && !x.suite?.some((s) => typeof s === 'string')) err(nomFichier, `« ${x.titre} » : pas d'étapes`);
  }
  // Un coffre à part (clé scintillante de Dernier vœu) est signalé par une note « à part ».
  const caches = g.etapes.filter((x) => x.type === 'coffre' && !x.notes?.some((n) => /est à part/.test(n)));
  for (const x of g.etapes) if (x.type === 'coffre' && !caches.includes(x)) x.apart = true;
  if (caches.length !== COFFRES[slug]) err(nomFichier, `${caches.length} coffres cachés, ${COFFRES[slug]} attendus`);
  if (g.etapes.filter((x) => x.type === 'effigie').length !== 1) err(nomFichier, 'il faut une effigie, et une seule');
  if (!g.glyphes.length) delete g.glyphes;
  return g;
}

const guides = fs.readdirSync(SRC).filter((f) => f.endsWith('.txt')).map((f) => lire(path.join(SRC, f))).filter(Boolean)
  .sort((a, b) => butin.findIndex((x) => x.slug === a.slug) - butin.findIndex((x) => x.slug === b.slug));
const attendus = butin.filter((a) => a.categorie === 'raid' || a.categorie === 'donjon');
for (const a of attendus) if (!guides.some((g) => g.slug === a.slug)) err(a.slug, 'guide manquant');

// Défis : leur nom doit exister dans le manifest français.
const versions = path.join(ROOT, '.cache', 'manifest');
const frDir = fs.existsSync(versions) ? fs.readdirSync(versions).map((v) => path.join(versions, v, 'fr')).filter((d) => fs.existsSync(path.join(d, 'DestinyObjectiveDefinition.json'))).at(-1) : null;
let defis = 0;
if (frDir) {
  const plat = (s) => (s ?? '').replace(/[’]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
  const noms = new Set();
  for (const t of ['DestinyActivityModifierDefinition', 'DestinyRecordDefinition', 'DestinyObjectiveDefinition', 'DestinyMilestoneDefinition', 'DestinyInventoryItemLiteDefinition']) {
    const f = path.join(frDir, `${t}.json`);
    if (!fs.existsSync(f)) continue;
    for (const d of Object.values(JSON.parse(fs.readFileSync(f, 'utf8')))) { noms.add(plat(d.displayProperties?.name)); if (d.progressDescription) noms.add(plat(d.progressDescription)); }
  }
  for (const g of guides) for (const e of g.etapes) for (const d of e.defis ?? []) {
    defis++;
    const n = plat(d.nom);
    if (!noms.has(n) && ![...noms].some((x) => x.startsWith(n) && x.length < n.length + 6)) err(g.slug, `défi « ${d.nom} » absent du manifest`);
  }
}

// Schémas : cités et dessinés doivent correspondre.
const fichierSchemas = path.join(ROOT, 'src', 'lib', 'schemas.ts');
const dessines = fs.existsSync(fichierSchemas) ? [...fs.readFileSync(fichierSchemas, 'utf8').matchAll(/^ {2}'?([a-z0-9-]+)'?: \{ titre:/gm)].map((m) => m[1]) : [];
const cites = new Set(guides.flatMap((g) => g.etapes.map((e) => e.schema)).filter(Boolean));
const manquants = [...cites].filter((s) => !dessines.includes(s));
if (manquants.length) err('schémas', `à dessiner : ${manquants.join(', ')}`);
const orphelins = dessines.filter((s) => !cites.has(s));
if (orphelins.length) err('schémas', `dessinés mais jamais cités : ${orphelins.join(', ')}`);

// Vidéos : titre et auteur par oEmbed (service public de YouTube).
const memo = path.join(CACHE, 'oembed.json');
const vus = fs.existsSync(memo) ? JSON.parse(fs.readFileSync(memo, 'utf8')) : {};
const toutesVideos = guides.flatMap((g) => [...g.videos, ...g.etapes.flatMap((e) => e.videos ?? [])].map((v) => [g, v]));
for (const [g, v] of toutesVideos) {
  if (!vus[v.id]) {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${v.id}`)}`);
    if (!r.ok) { err(g.slug, `vidéo ${v.id} : réponse ${r.status}`); continue; }
    const o = await r.json();
    vus[v.id] = { titre: o.title, auteur: o.author_name };
  }
  Object.assign(v, vus[v.id]);
}
fs.mkdirSync(CACHE, { recursive: true });
fs.writeFileSync(memo, JSON.stringify(vus, null, 1));

if (process.argv.includes('--liens')) {
  const urls = [...new Set(guides.flatMap((g) => g.sources.map((s) => s.url)))];
  console.log(`Test de ${urls.length} adresses…`);
  // Un site à la fois pour chaque domaine, avec une pause ; les domaines différents en parallèle.
  const parSite = Map.groupBy(urls, (u) => new URL(u).host);
  await Promise.all([...parSite].map(async ([, liste]) => {
    for (const u of liste) {
      try {
        const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; personal-fan-site-check)' }, redirect: 'follow' });
        const fin = r.url.replace(/\/$/, '');
        if (!r.ok) err('lien', `${r.status} ${u}`);
        else if (decodeURI(fin) !== decodeURI(u.replace(/\/$/, ''))) console.log(`  redirigé : ${u}\n         → ${r.url}`);
        await r.body?.cancel();
      } catch (x) { err('lien', `${u} (${x.message})`); }
      await new Promise((ok) => setTimeout(ok, 1500));
    }
  }));
}

if (erreurs.length) {
  console.error(`✖ ${erreurs.length} problème(s) :\n- ${erreurs.join('\n- ')}`);
  if (!process.argv.includes('--quand-meme')) process.exit(1);
}

fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f !== 'index.json' && !guides.some((g) => `${g.slug}.json` === f)) fs.rmSync(path.join(OUT, f));
for (const g of guides) fs.writeFileSync(path.join(OUT, `${g.slug}.json`), JSON.stringify(g));
const index = {
  verifie: new Date().toISOString().slice(0, 10),
  guides: guides.map((g) => ({
    slug: g.slug, categorie: g.categorie, nom: g.nom, image: g.image, intro: g.intro,
    etapes: g.etapes.map((e) => ({
      id: e.id, type: e.type, titre: e.titre, en: e.en,
      ...(e.type === 'coffre' || e.type === 'effigie' ? { ou: e.ou, solo: e.solo?.[0], apart: e.apart } : {}),
    })),
  })),
};
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index));
const n = (t) => guides.reduce((s, g) => s + g.etapes.filter((e) => e.type === t).length, 0);
console.log(`✔ ${guides.length} guides : ${n('chemin')} chemins, ${n('affrontement')} affrontements, ${n('coffre')} coffres, ${n('effigie')} effigies, ${n('bonus')} bonus ; ${defis} défis vérifiés ; ${cites.size} schémas ; ${new Set(toutesVideos.map(([, v]) => v.id)).size} vidéos (${toutesVideos.length} emplacements).`);
