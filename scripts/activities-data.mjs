// Difficultés et activités du Portail, tirées du manifest Bungie en français :
//  - paliers : Entraînement → Ultime, avec les modificateurs que chaque palier impose ou propose ;
//  - conquêtes : les 12 paliers fixes et leurs modificateurs ;
//  - activités : pour chaque mission, les Champions, la menace élémentaire et la faction annoncés par le jeu.
// Nos conseils pour contrer chaque modificateur sont dans scripts/data/activites/contres.txt.
// Écrit src/data/activites.json. Usage : npm run activites   (nécessite la clé API, comme fetch-images)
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
const [tiers, mods, skulls, acts, types] = await Promise.all(['DestinyActivityDifficultyTierCollectionDefinition', 'DestinyActivityModifierDefinition', 'DestinyActivitySelectableSkullCollectionDefinition', 'DestinyActivityDefinition', 'DestinyActivityTypeDefinition'].map(table));

const PORTAIL = 668256998;
const CONQUETES = 2823114633;
// Le palier d'Entraînement est découpé en six étapes ; on les regroupe.
const palierNom = (t) => clean(t.displayProperties.name).replace(/ \(\d sur \d\)$/, '');
const KEYS = { Entraînement: 'entrainement', Normal: 'normal', Avancé: 'avance', Expert: 'expert', Maîtrise: 'maitrise', 'Grand-maître': 'grand-maitre', Ultime: 'ultime' };
const clean = (s) => (s ?? '').replace(/\{var:\d+\}/g, '…').replace(/\s+/g, ' ').trim();
// Modificateurs d'événements ponctuels (Solstice, Halloween, Aurore…) et accélérateurs : sans intérêt pour préparer un build.
const EVENT = /Solstice|citrouille|boules de neige|chapeaux|Jeux des Gardiens|gains d'EXP|Focus bonus|Sponsor de fonderie|^Accélérateur|membre de clan|Modificateur vide|Aucun modificateur|Système de score|Interface de base|Tous les équipements|Pas de temps limite|Aucun Fléau|Aucun Tir concentré|Mode Chapeau|Charge alternative|Athlète réfléchi|Équipement déverrouillé|Munitions de départ normales|Base de santé du joueur|Faction adverse verrouillée/i;
const info = (s) => {
  const a = s.activitySkull ?? s;
  const m = mods[a.hash]?.displayProperties ?? {};
  return { nom: clean(a.displayProperties?.name) || clean(m.name), desc: clean(a.displayProperties?.description) || clean(m.description), score: Math.round((a.modifierMultiplierContribution ?? 0) * 1000) / 10, trait: s.requiredTraitHash, exige: s.requiredTraitExistence };
};

const modificateurs = {};
const FACTION = /^(Cabals|Déchus|Ruche|Vex|Infâmes|Corrompus) :/;
/** Enregistre un modificateur et rend son nom ; un atout et un malus du même nom sont distingués. */
function register(i) {
  const nom = i.nom === 'Supériorité aérienne' && i.score < 0 ? `${i.nom} (atout)` : i.nom;
  const d = i.desc.replace(/\s*Vous allez affronter des Champions.*$/, '').replace(/\[[^\]]*\]\s*/g, '')
    .replace(/^Les dégâts (.+) infligés augmentent de … %\.$/, 'Augmente les dégâts $1 infligés.').replace(/^… % de baisse des dégâts (.+) infligés\.$/, 'Réduit les dégâts $1 infligés.').replace(/ entre … % et … %/, '');
  const m = (modificateurs[nom] ??= { desc: d, score: [i.score, i.score] });
  if (!m.desc && d) m.desc = d;
  m.score = [Math.min(m.score[0], i.score), Math.max(m.score[1], i.score)];
  return nom;
}
/**
 * Modificateurs d'un palier. Un groupe à une seule option est toujours actif ; sinon on choisit.
 * Avec `traits` (étiquettes d'une mission), on obtient ceux qui dépendent de la mission : menace, faction, Champions.
 */
function read(t, traits) {
  const imposes = new Set();
  const choix = [];
  const propres = new Set();
  const champions = new Set();
  for (const i of t.fixedActivitySkulls.map(info)) if (i.nom && !EVENT.test(`${i.nom} ${i.desc}`)) imposes.add(register(i));
  for (const h of t.selectableSkullCollectionHashes) {
    const options = new Map();
    for (const s of skulls[h]?.selectableActivitySkulls ?? []) {
      const i = info(s);
      if (!i.nom && !i.desc) continue;
      const nom = i.nom.replace(/(\s*\[[^\]]+\])+$/, '');
      const lie = !!i.trait;
      // Menace, faction et unités volantes dépendent de la mission : rangés à part.
      const propre = lie && (/^Menace|^Supériorité aérienne$/.test(nom) || FACTION.test(nom));
      if (traits && lie) {
        if (traits.has(i.trait) !== !!i.exige) continue;
        for (const m of i.nom.matchAll(/\[([^\]]+)\]/g)) if (/^Combattants/.test(i.nom) && CH[m[1]]) champions.add(CH[m[1]]);
        if (propre) propres.add(register({ ...i, nom }));
      }
      if (propre) continue;
      if (!options.has(nom)) options.set(nom, { ...i, nom });
    }
    const garde = [...options.values()].filter((i) => !EVENT.test(`${i.nom} ${i.desc}`));
    if (!garde.length) continue;
    const noms = garde.map(register);
    if (options.size === 1) imposes.add(noms[0]);
    else if (!choix.some((c) => c.join() === noms.join())) choix.push(noms);
  }
  return { imposes: [...imposes], choix, propres: [...propres], champions: ['barriere', 'surcharge', 'implacable'].filter((k) => champions.has(k)) };
}

/* Paliers du Portail : les six étapes d'Entraînement sont regroupées. */
const CH = { 'Perforation de bouclier': 'barriere', Perturbation: 'surcharge', Chancellement: 'implacable' };
const paliers = [];
for (const t of tiers[PORTAIL].difficultyTiers) {
  const nom = palierNom(t);
  const key = KEYS[nom];
  const g = read(t);
  const prev = paliers.find((p) => p.key === key);
  if (prev) {
    prev.niveaux[1] = t.activityLevel;
    prev.etapes += 1;
    // Une règle d'étape (chrono, matériel figé…) n'est pas imposée à toutes les étapes.
    for (const x of prev.imposes.filter((m) => !g.imposes.includes(m))) if (!prev.selonEtape.includes(x)) prev.selonEtape.push(x);
    for (const x of g.imposes) if (!prev.imposes.includes(x) && !prev.selonEtape.includes(x)) prev.selonEtape.push(x);
    prev.imposes = prev.imposes.filter((m) => g.imposes.includes(m));
    for (const x of g.choix) if (!prev.choix.some((y) => y.join() === x.join())) prev.choix.push(x);
  } else paliers.push({ key, nom, niveaux: [t.activityLevel, t.activityLevel], puissance: t.minimumFireteamLeaderPower || null, etapes: 1, imposes: g.imposes, selonEtape: [], choix: g.choix });
}

const toutes = Object.values(acts);
const nomMission = (a) => clean(a.displayProperties.name).replace(/\s*:\s*Personnalisation$/i, '');
/* Conquêtes : chaque palier exige une étiquette que porte une seule mission. */
const TH = { solaire: 'Solaire', abyssale: 'Abyssal', 'cryo-électrique': 'Cryo-électrique', stasique: 'Stase', filobscure: 'Filobscur' };
const conquetes = tiers[CONQUETES].difficultyTiers.map((t) => {
  const a = toutes.find((x) => x.difficultyTierCollectionHash === CONQUETES && (x.traitHashes ?? []).includes(t.optionalRequiredTrait));
  const r = read(t, new Set(a?.traitHashes ?? []));
  return { palier: KEYS[palierNom(t)], nom: a ? nomMission(a).replace(/^Conquête [^:]+ : /, '') : null, niveau: t.activityLevel, imposes: [...r.imposes, ...r.propres], choix: r.choix, champions: r.champions, menace: [...r.imposes, ...r.propres].map((m) => m.match(/^Menace (\S+)/)?.[1]).filter(Boolean).map((m) => TH[m])[0] ?? null };
});

/* Activités : Champions, menace et faction annoncés, d'après les étiquettes de chaque mission. */
const activites = [];
for (const a of toutes) {
  if (a.difficultyTierCollectionHash !== PORTAIL) continue;
  const tr = new Set(a.traitHashes ?? []);
  const dispo = [];
  const par = {};
  let champions = [];
  let championsDes = null;
  let menace = null;
  const factions = new Set();
  for (const t of tiers[PORTAIL].difficultyTiers) {
    // Un palier peut exiger une étiquette : toutes les missions n'ont pas de mode Entraînement, par exemple.
    if (t.optionalRequiredTrait && !tr.has(t.optionalRequiredTrait)) continue;
    const key = KEYS[palierNom(t)];
    if (!dispo.includes(key)) dispo.push(key);
    const r = read(t, tr);
    if (r.champions.length > champions.length) champions = r.champions;
    if (r.champions.length && !championsDes) championsDes = key;
    for (const m of r.propres) {
      const th = m.match(/^Menace (\S+)/);
      if (th) menace = TH[th[1]] ?? menace;
      const f = m.match(FACTION);
      if (f) factions.add(f[1]);
      const l = (par[key] ??= []);
      if (!l.includes(m)) l.push(m);
    }
  }
  if (!champions.length && !menace) continue;
  activites.push({ nom: nomMission(a), type: clean(types[a.activityTypeHash]?.displayProperties?.name), joueurs: a.matchmaking?.maxParty ?? null, paliers: dispo, champions, championsDes, menace, factions: [...factions], propres: par });
}
const seen = new Map();
for (const a of activites) { const k = `${a.type}|${a.nom}`; if (!seen.has(k) || seen.get(k).champions.length < a.champions.length) seen.set(k, a); }
const liste = [...seen.values()].sort((a, b) => a.type.localeCompare(b.type, 'fr') || a.nom.localeCompare(b.nom, 'fr'));

/* Nos conseils : un par modificateur, un par Fléau (les paires « Choc et Cascade » les combinent), une phrase par élément. */
const fleaux = {};
const errors = [];
const TAGS = new Set('arme melee grenade super classe precision explosion automatique lourde speciale principale contact immobile vol'.split(' '));
const tags = (s, n) => s.trim().split(/\s+/).filter(Boolean).map((x) => { if (!TAGS.has(x)) errors.push(`contres.txt:${n + 1} : étiquette « ${x} » inconnue`); return x; });
for (const [n, line] of fs.readFileSync(path.join(ROOT, 'scripts', 'data', 'activites', 'contres.txt'), 'utf8').split(/\r?\n/).entries()) {
  if (!line.trim() || line.startsWith('//')) continue;
  const c = line.split('|').map((x) => x.trim());
  if (c[0].startsWith('fleau:')) { fleaux[c[0].slice(6)] = { desc: '', contre: c[1] }; continue; }
  if (c.length !== 5) { errors.push(`contres.txt:${n + 1} : ${c.length} colonnes au lieu de 5`); continue; }
  const m = modificateurs[c[0]];
  if (!m) { errors.push(`contres.txt:${n + 1} : modificateur « ${c[0]} » inconnu`); continue; }
  m.theme = c[1];
  if (c[2]) m.bon = tags(c[2], n);
  if (c[3]) m.mauvais = tags(c[3], n);
  m.contre = c[4];
}
const EL = { solaire: ['Solaire', 'solaire'], abyssale: ['Abyssal', 'abyssale'], 'cryo-électrique': ['Cryo-électrique', 'cryo-électrique'], stasique: ['Stase', 'stasique'], filobscure: ['Filobscur', 'filobscure'] };
for (const [nom, m] of Object.entries(modificateurs)) {
  const e = nom.match(/^(Menace|Surcharge|Antisurcharge|Faim) (\S+)/);
  if (e && EL[e[2]]) {
    const [element, fem] = EL[e[2]];
    m.element = element;
    if (e[1] === 'Menace') { m.theme = 'menace'; m.contre = `Mettre le mod « Résistance ${fem} » sur le torse : il retire 15 % de ces dégâts, 25 % en deux exemplaires.`; }
    if (e[1] === 'Surcharge') { m.theme = 'atout'; m.contre = `25 % de dégâts en plus dans cet élément : à prendre si l'arme principale du build ou la doctrine est ${element === 'Stase' ? 'de stase' : fem}.`; }
    if (e[1] === 'Antisurcharge') { m.theme = 'defi'; m.contre = `Changer l'arme ou la compétence ${fem} qui porte les dégâts du build, ou choisir un autre malus.`; }
    if (e[1] === 'Faim') { m.theme = 'defi'; m.contre = `Porter une arme ${fem} à tir rapide : chaque touche remplit 5 % de la jauge, et une jauge pleine rend les compétences presque sans délai pendant vingt secondes.`; }
  }
  // Fléaux : seuls ou par paire, avec leur description officielle.
  const noms = Object.keys(fleaux).filter((f) => nom === f || nom.startsWith(`${f} et `) || nom.endsWith(` et ${f}`));
  if (noms.length) {
    m.theme = 'fleau';
    m.fleaux = noms;
    for (const f of noms) {
      const at = m.desc.indexOf(`${f} : `);
      const next = noms.filter((x) => x !== f).map((x) => m.desc.indexOf(`${x} : `)).filter((x) => x > at);
      const d = at >= 0 ? m.desc.slice(at + f.length + 3, next.length ? Math.min(...next) : undefined).trim() : m.desc;
      if (!fleaux[f].desc || d.length < fleaux[f].desc.length) fleaux[f].desc = d;
    }
    delete m.desc;
  }
  const types = m.desc?.match(/Types d'armes autorisés : (.*)$/)?.[1];
  if (types) { m.armes = types.split('- ').map((x) => x.replace(/\.$/, '').trim()).filter(Boolean); m.desc = m.desc.replace(/ ?Types d'armes autorisés.*$/, ''); }
}
const sans = Object.entries(modificateurs).filter(([, m]) => !m.contre && !m.fleaux).map(([n]) => n);
if (sans.length) errors.push(`sans conseil : ${sans.join(', ')}`);
for (const [f, v] of Object.entries(fleaux)) if (!v.desc) errors.push(`Fléau « ${f} » absent du jeu`);
if (process.argv.includes('--liste')) for (const [n, m] of Object.entries(modificateurs)) console.log(`${n} [${m.theme}] (${m.score.join(' à ')} %) ${m.desc ?? m.fleaux.join(' + ')}\n     → ${m.contre ?? '(voir Fléaux)'}${m.armes ? ' | ' + m.armes.join(', ') : ''}`);
if (process.argv.includes('--activites')) for (const a of [...conquetes.map((c) => ({ ...c, type: 'Conquête', paliers: [c.palier], championsDes: c.niveau, factions: [], propres: {} })), ...liste]) console.log(`${a.type} | ${a.nom} | ${a.paliers.join(',')} | ${a.champions.join('+') || '-'} dès ${a.championsDes} | ${a.menace ?? '-'} | ${a.factions.join('+') || '-'} | ${JSON.stringify(a.propres).slice(0, 300)}`);
console.log(`Paliers : ${paliers.length} · Conquêtes : ${conquetes.length} · activités : ${liste.length} · modificateurs : ${Object.keys(modificateurs).length} · Fléaux : ${Object.keys(fleaux).length}`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'activites.json'), JSON.stringify({ verifie: new Date().toISOString().slice(0, 10), version: manifest.version, paliers, conquetes, modificateurs, fleaux, activites: liste }));
