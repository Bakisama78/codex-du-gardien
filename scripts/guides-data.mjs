// Guides pour les armes exotiques dont l'obtention ou le catalyseur demande une quête, une mission ou un puzzle.
// Pour chaque arme retenue : la page Destinypedia (wiki de référence, étapes détaillées, en anglais),
// vérifiée en ligne, et une recherche vidéo YouTube en français. Quelques guides écrits choisis à la main.
// Écrit src/data/guides.json. Usage : npm run guides (pas besoin de clé API).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'exotiques.json'), 'utf8'));
const weapons = Array.isArray(raw.armes) ? raw.armes : Object.values(raw.armes ?? raw);

// Exotiques des Archives dont la mission d'origine reste la partie difficile (mission, puzzles, catalyseur).
const ORIGINS = {
  'Infection parfaite': 'Mission exotique « Dernière heure » (Zero Hour), dans les Opérations de prestige : énigmes, salle des coffres et catalyseur.',
  'Murmure du Ver': 'Mission exotique « Le Murmure », dans les Opérations de prestige : parcours chronométré et catalyseur.',
  'Khvostov 7G-0X': 'Exploration du Cœur pâle : 15 fragments pour la version légendaire, puis 17 particules pour l\'exotique.',
  "Ligne d'univers zéro": "Quête à énigmes sur Mars (fragments de mémoire de l'IA Rasputin) et catalyseur.",
};
// Guides écrits repérés à la main (titre, adresse).
const EXTRA_LINKS = {
  'Khvostov 7G-0X': [
    { label: 'Shacknews : chaque endroit en photo', url: 'https://www.shacknews.com/article/140289/unlock-khvostov-7g-0x-destiny-2' },
  ],
  'Infection parfaite': [
    { label: 'Shacknews : guide de la mission Dernière heure (Zero Hour)', url: 'https://www.shacknews.com/article/111630/outbreak-perfected-zero-hour-destiny-2' },
    { label: 'Pro Game Guides : améliorations et catalyseurs', url: 'https://progameguides.com/destiny/how-to-get-all-zero-hour-upgrades-and-catalysts-in-destiny-2/' },
  ],
  'Xénophage': [
    { label: 'Shacknews : quête « The Journey »', url: 'https://www.shacknews.com/article/114700/get-the-xenophage-exotic-machine-gun-in-destiny-2' },
  ],
};

const HARD = /qu[eê]te|mission|d[ée]fi|raid|donjon|dernier v[œo]eu|h[ôo]te vesper|dogme fragment|[ée]quilibre|forteresse|opus/i;
const HARD_CATALYST = /qu[eê]te|mission|secret|puzzle|[ée]nigme|raid|donjon|coffre/i;

function reason(w) {
  if (ORIGINS[w.nom]) return ORIGINS[w.nom];
  const parts = [];
  if (w.source && HARD.test(w.source)) parts.push(`Obtention : ${w.source.replace(/\.$/, '')}.`);
  const c = w.catalyseur;
  if (c?.obtention && HARD_CATALYST.test(c.obtention)) parts.push(`Catalyseur : ${c.obtention.replace(/\.$/, '')}.`);
  if (c?.deblocage && /secret|puzzle|[ée]nigme/i.test(c.deblocage)) parts.push(`Déblocage du catalyseur : ${c.deblocage.replace(/\.$/, '')}.`);
  return parts.join(' ');
}

async function exists(url) {
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; link-check)' }, redirect: 'follow' });
    if (!r.ok) return false;
    const html = await r.text();
    return !/There is currently no text in this page|may refer to:/i.test(html);
  } catch {
    return false;
  }
}

const out = {};
const missing = [];
for (const w of weapons) {
  const why = reason(w);
  if (!why) continue;
  const links = [];
  if (w.nomEn) {
    const base = `https://www.destinypedia.com/${encodeURIComponent(w.nomEn.replace(/ /g, '_')).replace(/%2F/g, '/')}`;
    // Homonymes sur le wiki : la page de l'arme porte alors le suffixe « _(weapon) ».
    let url = null;
    for (const u of [base, `${base}_(weapon)`]) if (!url && (await exists(u))) url = u;
    if (url) links.push({ label: `Destinypedia : ${w.nomEn} (étapes détaillées, anglais)`, url, kind: 'wiki' });
    else missing.push(`${w.nom} (${w.nomEn})`);
    await new Promise((r) => setTimeout(r, 300));
  }
  for (const l of EXTRA_LINKS[w.nom] ?? []) links.push({ ...l, kind: 'article' });
  const q = `destiny 2 ${w.nom} ${w.catalyseur ? 'quête catalyseur' : 'quête'} guide`;
  links.push({ label: 'Vidéos en français (YouTube)', url: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, kind: 'video' });
  out[w.slug] = { raison: why, liens: links };
}

fs.writeFileSync(path.join(ROOT, 'src', 'data', 'guides.json'), JSON.stringify({ verifie: new Date().toISOString().slice(0, 10), armes: out }, null, 1));
console.log(`Armes avec guide : ${Object.keys(out).length}`);
for (const [slug, g] of Object.entries(out)) console.log(`- ${slug.padEnd(28)} ${g.liens.length} liens | ${g.raison.slice(0, 90)}`);
if (missing.length) console.log(`Sans page Destinypedia : ${missing.join(', ')}`);
