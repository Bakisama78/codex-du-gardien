// Builds partagés par les créateurs : scripts/data/builds/ → src/data/builds.json
//  - configurations.json : ce que porte chaque build (armes, armure, doctrine, mods), relevé dans les liens DIM publiés ;
//  - *.txt : nos fiches en français (à quoi il sert, comment le jouer, quelles stats viser, combien ça tape).
// Le script vérifie tout : chaque nom doit exister dans le jeu, chaque chiffre dans bonus.json.
// Usage : npm run builds
//
// Format d'une fiche :
//   # 377 | Titre                                 numéro du build et titre français
//   act: grand-maitre nuit-noire                  activités où il est à l'aise
//   niv: avance grand-maitre                      difficulté conseillée : de … à …
//   p: …                                          où l'auteur l'a montré
//   foc: arme|melee|grenade|super|classe          ce qui fait l'essentiel des dégâts
//   st: Armes 200 (raison) ; Grenade 100 (raison) stats à viser, dans l'ordre
//   > résumé        - étape        ! limite et comment la compenser
//   esp: conseil|auteur {A} + {B} (raison)        esprits d'un objet de classe exotique
//   = arme: {Nom} 15 ; surcharge 2 ; @            calcul : bonus cités ; « @ » = bonus de la stat visée ;
//                                                 {Nom} 20 "précision" remplace la condition affichée
// Noms entre accolades : nom anglais, traduit ici. {~Purpose} = le fragment « … of Purpose » du build ;
// {2p:Set}, {4p:Set}, {arme:X}, {asp:X}, {mod:X} lèvent les homonymes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getApiKey } from './env.mjs';
import { calculer, cumuler, familleEcrite } from '../src/lib/degats.ts';
import { ficheDe } from '../src/lib/fiche.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://www.bungie.net';
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const fold = (s) => s.replace(/\s+/g, ' ').replace(/[’‘]/g, "'").replace(/œ/g, 'oe').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const slugify = (s) => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const errors = [];
const warns = [];

/* ---------- Données ---------- */
const conf = read('scripts/data/builds/configurations.json');
const { bonus: BONUS } = read('src/data/bonus.json');
const EXO = read('src/data/exotiques.json');
const DOCTRINES = Object.values(read('src/data/doctrines.json'));
const ARTIFACTS = read('src/data/artefact.json').artefacts;
const FR_SETS = read('src/data/fr.json').sets;
const SETS = read('d2-sets-armure.json');
const CHAMP = read('src/data/champions.json');
const ELEMENTS = { 1: 'Cinétique', 2: 'Cryo-électrique', 3: 'Solaire', 4: 'Abyssal', 6: 'Stase', 7: 'Filobscur' };
const SLOTS = { 1498876634: 'Cinétique', 2465295065: 'Énergétique', 953998645: 'Puissante' };
const PIECES = { v2_head: 'casque', v2_arms: 'gants', v2_chest: 'torse', v2_legs: 'jambes', v2_class_item: 'classe' };

/* ---------- Dictionnaire des objets cités (noms, icônes, Champions), tiré du manifest ---------- */
const wantedHashes = [...new Set(conf.builds.flatMap((b) => [...b.armes, b.armure, b.doctrine, ...(b.pouvoirs ?? []), ...(b.mods ?? [])]).filter(Boolean))];
async function loadObjects() {
  const H = { headers: { 'X-API-Key': getApiKey() } };
  const dirs = fs.readdirSync(path.join(ROOT, '.cache', 'manifest')).map((v) => ({ v, t: fs.statSync(path.join(ROOT, '.cache', 'manifest', v)).mtimeMs })).sort((a, b) => b.t - a.t);
  const cache = path.join(ROOT, '.cache', 'builds', `dictionnaire-${dirs[0]?.v ?? 'x'}.json`);
  if (fs.existsSync(cache)) {
    const d = JSON.parse(fs.readFileSync(cache, 'utf8'));
    if (wantedHashes.every((h) => d[h])) return d;
  }
  console.log('Lecture du manifest (une vingtaine de secondes)…');
  const manifest = (await (await fetch(`${BASE}/Platform/Destiny2/Manifest/`, H)).json()).Response;
  const table = async (name, lang) => {
    const f = path.join(ROOT, '.cache', 'manifest', manifest.version, ...(lang === 'fr' ? ['fr'] : []), `${name}.json`);
    if (!fs.existsSync(f)) {
      fs.mkdirSync(path.dirname(f), { recursive: true });
      const r = await fetch(BASE + manifest.jsonWorldComponentContentPaths[lang][name]);
      fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
    }
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  };
  const fr = await table('DestinyInventoryItemDefinition', 'fr');
  const sandbox = await table('DestinySandboxPerkDefinition', 'fr');
  const TAG = { Chancellement: 'implacable', Perturbation: 'surcharge', 'Perforation de bouclier': 'barriere' };
  const PERK = {};
  for (const [h, p] of Object.entries(sandbox)) {
    const m = (p.displayProperties?.name ?? '').match(/^\[(Chancellement|Perturbation|Perforation de bouclier)\]/);
    if (m) PERK[h] = TAG[m[1]];
  }
  const weapons = {};
  for (const i of Object.values(fr)) if (i.itemType === 3) (weapons[i.displayProperties.name] ??= []).push(i);
  const base = (n) => n.replace(/ \([^)]*\)$/, '');
  const champions = (item) => {
    const same = [...(weapons[item.displayProperties.name] ?? []), ...(weapons[base(item.displayProperties.name)] ?? [])].sort((a, b) => (b.index ?? 0) - (a.index ?? 0));
    for (const i of [item, ...same]) {
      const keys = new Set();
      for (const s of i.sockets?.socketEntries ?? []) {
        const plug = fr[s.singleInitialItemHash];
        if (plug?.plug?.plugCategoryIdentifier !== 'intrinsics') continue;
        for (const p of plug.perks ?? []) if (PERK[p.perkHash]) keys.add(PERK[p.perkHash]);
        const m = plug.displayProperties.name.match(/\[(Chancellement|Perturbation|Perforation de bouclier)\]/);
        if (m) keys.add(TAG[m[1]]);
      }
      if (keys.size) return [...keys];
    }
    return [];
  };
  const en = await table('DestinyInventoryItemDefinition', 'en');
  const out = {};
  for (const h of wantedHashes) {
    const i = fr[h];
    if (!i) { errors.push(`objet ${h} absent du manifest`); continue; }
    out[h] = {
      en: en[h].displayProperties.name, fr: i.displayProperties.name, icon: i.displayProperties.icon ?? null, type: i.itemTypeDisplayName ?? '',
      bucket: i.inventory?.bucketTypeHash ?? 0, tier: i.inventory?.tierType ?? 0, dmg: i.defaultDamageType ?? 0,
      cat: i.plug?.plugCategoryIdentifier ?? null, cost: i.plug?.energyCost?.energyCost ?? 0, index: i.index ?? 0,
      ...(i.itemType === 3 ? { champ: champions(i) } : {}),
    };
  }
  fs.mkdirSync(path.dirname(cache), { recursive: true });
  fs.writeFileSync(cache, JSON.stringify(out));
  return out;
}
const OBJ = await loadObjects();

/* ---------- Champions : ce qu'un pouvoir, un exotique ou un effet sait étourdir ---------- */
// D'après bonus.json : Bloqueur ← Radiance et tirs perçants ; Surchargé ← Secousse, Ralentissement, Suppression ;
// Implacable ← Cécité, Suspension, embrasement, gel puis brisure.
const POWER_CHAMPIONS = {
  "Acrobat's Dodge": [['barriere', 'Radiance']], Ascension: [['surcharge', 'Secousse']], Bladefury: [['implacable', 'Suspension']],
  'Bleak Watcher': [['surcharge', 'Ralentissement'], ['implacable', 'gel, puis brisure']], 'Chain Lightning': [['surcharge', 'Secousse']],
  'Child of the Old Gods': [['surcharge', 'Suppression']], 'Coldsnap Grenade': [['implacable', 'gel, puis brisure']], Consecration: [['implacable', 'embrasement']],
  Crackshot: [['barriere', 'Radiance']], Cryoclasm: [['implacable', 'brisure']], 'Diamond Lance': [['implacable', 'gel, puis brisure']],
  'Disorienting Blow': [['implacable', 'Cécité']], "Drengr's Lash": [['implacable', 'Suspension']], 'Duskfield Grenade': [['surcharge', 'Ralentissement']],
  'Electrified Snare': [['implacable', 'Suspension'], ['surcharge', 'Secousse']], 'Ember of Torches': [['barriere', 'Radiance']], 'Ensnaring Slam': [['implacable', 'Suspension']],
  'Facet of Dawn': [['barriere', 'Radiance']], 'Flashbang Grenade': [['implacable', 'Cécité']], 'Freezing Singularity': [['surcharge', 'Ralentissement et Suppression']],
  Frostpulse: [['implacable', 'gel, puis brisure']], 'Gathering Storm': [['surcharge', 'Secousse']], 'Glacier Grenade': [['implacable', 'gel, puis brisure']],
  'Glacial Quake': [['implacable', 'gel, puis brisure']], 'Gunpowder Gamble': [['implacable', 'embrasement']], 'Hailfire Spike': [['surcharge', 'Ralentissement']],
  'Howl of the Storm': [['implacable', 'gel, puis brisure']], 'Iceflare Bolts': [['implacable', 'gel, puis brisure']], 'Ionic Sentry': [['implacable', 'Cécité']],
  'Lethal Current': [['surcharge', 'Secousse']], 'Lightning Surge': [['surcharge', 'Secousse']], 'Lightweight Knife': [['barriere', 'Radiance']],
  'Penumbral Blast': [['implacable', 'gel, puis brisure']], 'Seismic Strike': [['implacable', 'Cécité']], 'Shackle Grenade': [['implacable', 'Suspension']],
  'Shadowshot: Moebius Quiver': [['surcharge', 'Suppression']], 'Shatter Grenade': [['implacable', 'gel, puis brisure']], Shatterdive: [['implacable', 'brisure']],
  'Shield Bash': [['surcharge', 'Suppression']], 'Shiver Strike': [['surcharge', 'Ralentissement']], 'Silence and Squall': [['surcharge', 'Ralentissement'], ['implacable', 'gel, puis brisure']],
  'Song of Flame': [['barriere', 'Radiance']], 'Spark of Beacons': [['implacable', 'Cécité']], 'Spark of Shock': [['surcharge', 'Secousse']], Stormtrance: [['surcharge', 'Secousse']],
  'Suppressor Grenade': [['surcharge', 'Suppression']], 'Tempest Strike': [['surcharge', 'Secousse']], 'Well of Radiance': [['barriere', 'Radiance']],
  "Winter's Shroud": [['surcharge', 'Ralentissement']], "Winter's Wrath": [['implacable', 'gel, puis brisure']], 'Withering Blade': [['surcharge', 'Ralentissement']],
  'Withering Blades': [['surcharge', 'Ralentissement']],
};
const EXOTIC_CHAMPIONS = {
  "Athrys's Embrace": [['implacable', 'couteau renforcé']], 'Ashen Wake': [['implacable', 'grenade à fusion']], 'Mataiodoxía': [['barriere', 'Aiguilles arcaniques'], ['implacable', 'Suspension']],
  'Second Chance': [['barriere', 'Lancer de bouclier']], 'Point-Contact Cannon Brace': [['surcharge', 'Secousse']], 'Gifted Conviction': [['surcharge', 'Secousse']],
  'Icefall Mantle': [['surcharge', 'Ralentissement']], "Mothkeeper's Wraps": [['implacable', 'Cécité']], "Nezarec's Sin": [['surcharge', 'Suppression']],
  'Praxic Vestment': [['implacable', 'Cécité']], 'Raiden Flux': [['surcharge', 'Secousse']], 'Rain of Fire': [['barriere', 'Radiance']], 'Chromatic Fire': [['implacable', 'Cécité']],
  'Helm of Saint-14': [['surcharge', 'Suppression']], 'Hoarfrost-Z': [['implacable', 'gel, puis brisure']], 'Rime-coat Raiment': [['surcharge', 'Ralentissement']], "Caliban's Hand": [['implacable', 'embrasement']],
};
/** Effets des armes, en plus de leur armature. */
const WEAPON_EFFECTS = {
  'Tractor Cannon': [['surcharge', 'Suppression']], Wavesplitter: [['surcharge', 'Suppression']], 'Collective Obligation': [['surcharge', 'Suppression']], Anarchy: [['surcharge', 'Secousse']],
  'Edge of Concurrence': [['surcharge', 'Secousse']], 'Ice Breaker': [['implacable', 'embrasement']], Winterbite: [['surcharge', 'Ralentissement'], ['implacable', 'gel, puis brisure']],
  'Wish-Keeper': [['implacable', 'Suspension']], 'Verglas Curve': [['surcharge', 'Ralentissement']], "Ager's Scepter": [['surcharge', 'Ralentissement']], "Devil's Ruin": [['implacable', 'embrasement']],
  'Ex Diris': [['implacable', 'Cécité']], "Salvation's Grip": [['implacable', 'gel, puis brisure']],
};

/* ---------- Recherche d'un nom ---------- */
const exoWeapon = new Map(EXO.armes.map((x) => [fold(x.nomEn), x]));
const exoArmor = new Map(EXO.armures.map((x) => [fold(x.nomEn), x]));
const ENTRY = new Map(BONUS.map((b) => [`${b.cat}:${fold(b.nomEn)}`, b]));
const artifactPerk = new Map(ARTIFACTS.flatMap((a) => a.colonnes.flatMap((c) => c.mods.map((m) => [fold(m.nomEn), m]))));
const doctrineItem = new Map();
for (const d of DOCTRINES) for (const k of ['supers', 'grenades', 'melees', 'capaciteClasse', 'sauts', 'aspects', 'fragments', 'transcendance']) for (const i of [d[k] ?? []].flat()) if (i?.nomEn && !doctrineItem.has(fold(i.nomEn))) doctrineItem.set(fold(i.nomEn), i);
// Sets : nom anglais (avec ou sans « Set ») → fiche, atouts et slug.
const setKey = (s) => fold(s).replace(/^the /, '').replace(/ (set|suit|armor)$/, '').replace(/[^a-z0-9]/g, '');
const SET_BY_KEY = new Map(SETS.map((s) => [setKey(s.set), s]));
const setBonusByPerk = new Map(BONUS.filter((b) => b.cat === 'set').map((b) => [fold(b.nomEn), b]));
function findSet(name) {
  const k = setKey(name);
  const s = SET_BY_KEY.get(k) ?? [...SET_BY_KEY].find(([x]) => x.startsWith(k.slice(0, 8)) || k.startsWith(x.slice(0, 8)))?.[1];
  if (!s) return null;
  const two = setBonusByPerk.get(fold(s.bonus2_nom));
  const four = setBonusByPerk.get(fold(s.bonus4_nom));
  const slug = two?.slug ?? four?.slug;
  return slug ? { slug, nom: FR_SETS[slug]?.nom ?? two?.set ?? s.set, bonus2: two ? { nom: two.nom, nomEn: two.nomEn } : null, bonus4: four ? { nom: four.nom, nomEn: four.nomEn } : null, entries: { 2: two, 4: four } } : null;
}
/** Nom → { fr, entrée de bonus.json éventuelle }. */
function resolve(token, build, items) {
  let t = token.trim();
  let kind = null;
  const p = t.match(/^(arme|asp|mod|2p|4p|esp):(.+)$/);
  if (p) { kind = p[1]; t = p[2].trim(); }
  if (kind === '2p' || kind === '4p') {
    const s = findSet(t);
    const n = Number(kind[0]);
    const e = s?.entries[n];
    if (!e) return null;
    return { fr: e.nom, suffix: ` (${n} pièces)`, entry: e };
  }
  if (t.startsWith('~')) {
    const f = items.filter((i) => /fragments|trinkets/.test(i.cat ?? '') && fold(i.en).endsWith(` of ${fold(t.slice(1))}`));
    const alt = f[0] ?? null;
    if (!alt) return null;
    return { fr: alt.fr, entry: ENTRY.get(`doctrine:${fold(alt.en)}`) ?? null };
  }
  const k = fold(t);
  if (kind === 'esp' || k.startsWith('spirit of')) {
    const e = ENTRY.get(`esprit:${k}`) ?? ENTRY.get(`esprit:${k.replace('spirit of the ', 'spirit of ')}`) ?? ENTRY.get(`esprit:${k.replace('spirit of ', 'spirit of the ')}`);
    return e ? { fr: e.nom, entry: e } : null;
  }
  const own = items.filter((i) => fold(i.en) === k || fold(i.en).replace(/ \(adept\)$/, '') === k);
  const byKind = (i) => (kind === 'arme' ? i.champ : kind === 'asp' ? /aspects|totems/.test(i.cat ?? '') : kind === 'mod' ? /^enhancements/.test(i.cat ?? '') : true);
  const mine = own.find(byKind);
  const cats = kind === 'arme' ? ['arme'] : kind === 'asp' ? ['doctrine'] : kind === 'mod' ? ['mod'] : ['arme', 'armure', 'doctrine', 'classe', 'mod', 'artefact', 'attribut', 'origine'];
  const entry = cats.map((c) => ENTRY.get(`${c}:${k}`)).find(Boolean) ?? null;
  if (mine) return { fr: mine.fr, entry: entry ?? null };
  const tuning = Object.values(OBJ).find((i) => fold(i.en) === k && /tuning/.test(i.cat ?? ''));
  if (tuning) return { fr: tuning.fr, entry: null };
  if (kind === 'mod') { const m = Object.values(OBJ).find((i) => fold(i.en) === k && /^enhancements/.test(i.cat ?? '')); return m ? { fr: m.fr, entry } : null; }
  const exo = exoWeapon.get(k) ?? exoArmor.get(k);
  if (exo) return { fr: exo.nom, entry };
  const d = doctrineItem.get(k);
  if (d) return { fr: d.nom, entry };
  const a = artifactPerk.get(k);
  if (a) return { fr: a.nom, entry: ENTRY.get(`artefact:${k}`) ?? null };
  if (entry) return { fr: entry.nom, entry };
  const any = Object.values(OBJ).find((i) => fold(i.en) === k);
  return any ? { fr: any.fr, entry: null } : null;
}

/* ---------- Lecture des fiches ---------- */
const ACT = ['nuit-noire', 'grand-maitre', 'solo', 'conquetes', 'donjon', 'raid', 'boss', 'quotidien'];
const NIV = ['entrainement', 'normal', 'avance', 'expert', 'maitrise', 'grand-maitre', 'ultime'];
const STATS = { Armes: 'armes', Santé: 'sante', Classe: 'classe', Grenade: 'grenade', Super: 'super', Mêlée: 'melee' };
const fiches = new Map();
const dir = path.join(ROOT, 'scripts', 'data', 'builds');
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.txt') && x !== 'priorites.txt').sort()) {
  let cur = null;
  for (const [n, line] of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/).entries()) {
    const l = line.trim();
    const at = `${f}:${n + 1}`;
    if (!l || l.startsWith('//')) continue;
    let m;
    if ((m = l.match(/^# (\d+) \| (.+)$/))) {
      if (fiches.has(+m[1])) errors.push(`${at} : build ${m[1]} déjà décrit`);
      cur = { id: +m[1], titre: m[2], etapes: [], calc: [], at };
      fiches.set(cur.id, cur);
    } else if (!cur) errors.push(`${at} : ligne hors fiche`);
    else if ((m = l.match(/^(act|niv|p|foc|st|esp): (.+)$/))) cur[m[1]] = m[2];
    else if (l.startsWith('> ')) cur.resume = l.slice(2);
    else if (l.startsWith('- ')) cur.etapes.push(l.slice(2));
    else if (l.startsWith('! ')) cur.limite = l.slice(2);
    else if ((m = l.match(/^= ([^:[]+?)(?:\[([^\]]+)\])?: (.+)$/))) cur.calc.push({ label: m[1].trim(), arme: m[2], terms: m[3].split(' ; ').map((x) => x.trim()), at });
    else errors.push(`${at} : ligne incomprise « ${l.slice(0, 60)} »`);
  }
}

/* ---------- Calcul ---------- */
const FOCUS_STAT = { arme: 'armes', melee: 'melee', grenade: 'grenade', super: 'super', classe: 'classe' };
const LABELS = { arme: "Dégâts d'arme", melee: 'Dégâts de mêlée', grenade: 'Dégâts de grenade', super: 'Dégâts de Super', classe: 'Dégâts de la compétence de classe' };
const STAT_FR = Object.fromEntries(Object.entries(STATS).map(([k, v]) => [v, k]));
/** Bonus de dégâts donné par une stat (contenu JcE) ; voir la page « Bonus et pourcentages ». */
function statBonus(focus, points, heavy) {
  if (focus === 'arme') {
    if (heavy) return points > 100 ? { v: (points - 100) * 0.1, c: 'contre les mini-boss et les boss' } : { v: points * 0.15, c: 'contre les ennemis mineurs et majeurs' };
    return points >= 200 ? { v: 15, c: 'contre tous les ennemis' } : { v: Math.min(points, 100) * 0.15, c: 'contre les ennemis mineurs et majeurs' };
  }
  if (points <= 100) return null;
  return { v: (points - 100) * { melee: 0.3, grenade: 0.65, super: 0.45, classe: 0.65 }[focus], c: `stat ${STAT_FR[FOCUS_STAT[focus]]} au-dessus de 100` };
}
const num = (s) => Number(s.replace(',', '.'));
const numbersIn = (v) => [...(v ?? '').replace(/[\u00a0\u202f]/g, ' ').matchAll(/\d+(?:,\d+)?/g)].map((m) => num(m[0]));
const SURGE = [0, 10, 17, 22, 25];
const SURGE_ELEMENT = { 'solar weapon surge': 'Solaire', 'arc weapon surge': 'Cryo-électrique', 'void weapon surge': 'Abyssal', 'stasis weapon surge': 'Stase', 'strand weapon surge': 'Filobscur', 'kinetic weapon surge': 'Cinétique' };

function compile(fiche, build, items, stats) {
  return fiche.calc.map((c) => {
    const focus = FOCUS_STAT[c.label] ? c.label : null;
    // Arme concernée : l'exotique, ou celle nommée entre crochets.
    const weapons = build.armes.map((h) => OBJ[h]);
    let weapon = null;
    if (focus === 'arme') {
      weapon = c.arme ? weapons.find((w) => fold(w.en).replace(/ \(adept\)$/, '') === fold(c.arme)) : weapons.find((w) => w.tier === 6);
      if (!weapon) { errors.push(`${c.at} : arme introuvable pour le calcul du build ${fiche.id}`); weapon = weapons[0]; }
    }
    const exo = weapon ? exoWeapon.get(fold(weapon.en)) : null;
    const heavy = weapon ? (exo ? exo.munition === 'Lourde' : SLOTS[weapon.bucket] === 'Puissante') : false;
    const parts = [];
    let surge = null;
    const seen = {};
    for (const t of c.terms) {
      if (t === '@') {
        if (!focus) { errors.push(`${c.at} : « @ » sans stat pour « ${c.label} »`); continue; }
        const pts = stats.find((s) => s.stat === FOCUS_STAT[focus])?.valeur ?? 0;
        const b = statBonus(focus, pts, heavy);
        if (b && b.v > 0) parts.push({ nom: `${STAT_FR[FOCUS_STAT[focus]]} à ${pts}`, v: Math.round(b.v * 10) / 10, c: b.c, stat: true });
        continue;
      }
      const s = t.match(/^surcharge (\d)$/);
      if (s) { surge = +s[1]; continue; }
      const m = t.match(/^\{([^}]+)\} ([\d,]+)(?: "([^"]+)")?$/);
      if (!m) { errors.push(`${c.at} : terme incompris « ${t} » (build ${fiche.id})`); continue; }
      const r = resolve(m[1], build, items);
      if (!r?.entry) { errors.push(`build ${fiche.id} : pas de fiche chiffrée pour {${m[1]}}`); continue; }
      const v = num(m[2]);
      // Le chiffre peut être la valeur seule, le dernier palier, un autre palier, ou cité dans la condition : dans cet ordre.
      const rank = (e) => { const l = numbersIn(e.v); return l.length === 1 && l[0] === v ? 0 : l[l.length - 1] === v ? 1 : l.includes(v) ? 2 : 3; };
      const hits = r.entry.effets.filter((e) => numbersIn(e.v).includes(v) || numbersIn(e.c).includes(v)).sort((a, z) => rank(a) - rank(z));
      const n = (seen[t] = (seen[t] ?? -1) + 1);
      const e = hits[n] ?? hits[0];
      if (!e) { errors.push(`build ${fiche.id} : ${v} introuvable dans la fiche {${m[1]}} (${r.entry.effets.map((x) => x.v).filter(Boolean).join(' | ')})`); continue; }
      const inValue = numbersIn(e.v).includes(v);
      parts.push({ nom: r.fr, v, ...(m[3] ? { c: m[3] } : { e: inValue ? e.e : undefined, c: e.c }), ...(e.s === 'emp' ? { emp: true } : {}), ...(e.t === 'deb' ? { deb: true } : {}), ...(e.s === 'surge' ? { surge: true } : {}) });
    }
    // Surcharge d'arme : comptée d'après les mods du build qui correspondent à l'élément de l'arme.
    if (focus === 'arme' && !parts.some((p) => p.surge)) {
      const el = ELEMENTS[weapon.dmg];
      const n = surge ?? items.filter((i) => SURGE_ELEMENT[fold(i.en)] === el).length;
      if (n) parts.push({ nom: `Surcharge d'arme ×${Math.min(n, 3)}`, v: SURGE[Math.min(n, 3)], c: "avec de la charge d'armure", surge: true });
    }
    const emps = parts.filter((p) => p.emp);
    if (emps.length > 1) errors.push(`build ${fiche.id} : deux bonus renforçants dans « ${c.label} » (${emps.map((p) => p.nom).join(', ')})`);
    if (parts.filter((p) => p.deb).length > 1) errors.push(`build ${fiche.id} : deux affaiblissements dans « ${c.label} »`);
    if (parts.filter((p) => p.surge).length > 1) errors.push(`build ${fiche.id} : deux surcharges dans « ${c.label} »`);
    const total = parts.reduce((x, p) => x * (1 + p.v / 100), 1);
    return { label: LABELS[c.label] ?? c.label, ...(weapon ? { arme: weapon.fr } : {}), parts, total: Math.round(total * 100) / 100 };
  }).filter((c) => c.parts.length);
}

/* ---------- Icônes ---------- */
const iconFiles = new Map();
const known = new Map();
for (const x of [...EXO.armes, ...EXO.armures]) known.set(x.hash, x.icon);
for (const [k, i] of doctrineItem) if (i.icon) known.set(`d:${k}`, i.icon);
function iconFor(h) {
  const o = OBJ[h];
  const ready = known.get(h) ?? known.get(`d:${fold(o.en)}`);
  if (ready) return ready;
  if (!o.icon) return null;
  const file = `images/builds/${path.basename(o.icon)}`;
  iconFiles.set(o.icon, file);
  return `/${file}`;
}

/* ---------- Assemblage ---------- */
const objets = {};
const use = (h, extra = {}) => {
  const o = OBJ[h];
  if (!o) { errors.push(`objet inconnu ${h}`); return h; }
  objets[h] ??= { nom: o.fr, nomEn: o.en, icon: iconFor(h), ...extra };
  return h;
};
const DEFAULT_SUPER = { titan: 'Glacial Quake', chasseur: 'Silence and Squall', arcaniste: "Winter's Wrath" };
const DEFAULTS = {};
const builds = [];
const order = { Prismatique: 0 };
for (const b of conf.builds) {
  const f = fiches.get(b.id);
  if (!f) { errors.push(`build ${b.id} (${b.titre}) sans fiche`); continue; }
  // Un build publié sans lien DIM reprend la doctrine d'un build équivalent (dit dans sa fiche).
  const ref = b.pouvoirs ? b : conf.builds.find((x) => x.id === 448);
  const doc = OBJ[ref.doctrine];
  const items = [...b.armes, b.armure, ...(ref.pouvoirs ?? []), ...(b.mods ?? [])].map((h) => ({ hash: h, ...OBJ[h] }));
  const D = DOCTRINES.find((d) => d.classe === b.classe && fold(d.nomEn) === fold(doc.en)) ?? DOCTRINES.find((d) => d.classe === b.classe && (ref.pouvoirs ?? []).some((h) => ['aspects'].some((k) => d[k].some((i) => fold(i.nomEn) === fold(OBJ[h].en)))));
  if (!D) { errors.push(`build ${b.id} : doctrine « ${doc.en} » introuvable`); continue; }
  const pow = (re) => (ref.pouvoirs ?? []).filter((h) => re.test(OBJ[h].cat ?? ''));
  const POWER = (h) => use(h, { type: 'pouvoir' });
  const doctrine = {
    slug: D.slug, element: D.element, nom: D.nom, icon: D.icon,
    super: pow(/\.supers$/).map(POWER), classe: pow(/class_abilities$/).map(POWER), saut: pow(/movement$/).map(POWER), melee: pow(/\.melee$/).map(POWER), grenade: pow(/\.grenades$/).map(POWER),
    aspects: pow(/aspects$|totems$/).map(POWER), fragments: pow(/fragments$|trinkets$/).map(POWER),
  };
  // Certaines configurations de stase n'indiquent pas le Super : il n'y en a qu'un par classe.
  if (!doctrine.super.length) {
    const s = D.supers.find((x) => x.nomEn === DEFAULT_SUPER[b.classe]) ?? D.supers[0];
    DEFAULTS[s.hash] = { nom: s.nom, nomEn: s.nomEn, icon: s.icon, type: 'pouvoir' };
    objets[s.hash] ??= DEFAULTS[s.hash];
    doctrine.super = [s.hash];
  }
  for (const [k, n] of [['aspects', 2], ['classe', 1], ['melee', 1], ['grenade', 1]]) if (doctrine[k].length !== n) warns.push(`build ${b.id} : ${doctrine[k].length} ${k}`);

  /* Textes */
  const text = (s, where) => {
    const out = s.replace(/\{([^}]+)\}/g, (all, t, at) => {
      const r = resolve(t, b, items);
      if (!r) { errors.push(`build ${b.id} : nom inconnu {${t}} (${where})`); return all; }
      // Dans une parenthèse, « (4 pièces) » deviendrait une parenthèse imbriquée.
      const open = s.slice(0, at).split('(').length > s.slice(0, at).split(')').length;
      return `{${r.fr}}${r.suffix ? (open ? r.suffix.replace(/ \((\d) pièces\)/, ' en $1 pièces') : r.suffix) : ''}`;
    })
      // Élisions : « de Aconit » → « d'Aconit », « d'Sceptre » → « du Sceptre », « de Le Voile » → « du Voile ».
      .replace(/(^|[\s(])de \{Le /g, '$1du {').replace(/(^|[\s(])de \{(?=[AEIOUYÉÈÊÀÂÎÔÛŒÆ])/g, "$1d'{").replace(/(^|[\s(])(d|D)'\{(?![AEIOUYÉÈÊÀÂÎÔÛŒÆH])/g, '$1$2e {');
    for (const m of out.matchAll(/(?:^|[\s(])((?:la|le) \{[AEIOUYÉÈÊÀÂÎÔÛŒÆ][^}]*\}|l'\{[^AEIOUYÉÈÊÀÂÎÔÛŒÆH][^}]*\})/g)) errors.push(`build ${b.id} : article « ${m[1]} » (${where})`);
    return out;
  };
  for (const k of ['act', 'niv', 'p', 'foc', 'st', 'resume', 'limite']) if (!f[k]) errors.push(`build ${b.id} : champ « ${k} » manquant`);
  const act = f.act.split(/\s+/);
  for (const a of act) if (!ACT.includes(a)) errors.push(`build ${b.id} : activité « ${a} »`);
  const niv = f.niv.split(/\s+/);
  if (niv.length !== 2 || niv.some((x) => !NIV.includes(x)) || NIV.indexOf(niv[0]) > NIV.indexOf(niv[1])) errors.push(`build ${b.id} : niveau « ${f.niv} »`);
  const stats = f.st.split(' ; ').map((x) => {
    const m = x.trim().match(/^(Armes|Santé|Classe|Grenade|Super|Mêlée) (\d+) \((.+)\)$/);
    if (!m) { errors.push(`build ${b.id} : stat « ${x} »`); return null; }
    return { stat: STATS[m[1]], valeur: +m[2], raison: text(m[3], 'st') };
  }).filter(Boolean);
  if (stats.length !== 3) errors.push(`build ${b.id} : ${stats.length} stats`);
  if (stats.reduce((n, s) => n + s.valeur, 0) > 430) warns.push(`build ${b.id} : total des trois stats ${stats.reduce((n, s) => n + s.valeur, 0)}`);

  /* Mods : un général par pièce, trois mods propres à la pièce, un réglage */
  const mods = { casque: [], gants: [], torse: [], jambes: [], classe: [] };
  const generaux = {};
  const reglages = {};
  for (const h of b.mods ?? []) {
    const o = OBJ[h];
    const cat = o.cat ?? '';
    if (/tuning/.test(cat)) reglages[h] = (reglages[h] ?? 0) + 1;
    else if (cat === 'enhancements.v2_general') generaux[h] = (generaux[h] ?? 0) + 1;
    else if (PIECES[cat.replace('enhancements.', '')]) mods[PIECES[cat.replace('enhancements.', '')]].push(use(h, { type: 'mod', cout: o.cost }));
    else if (cat !== 'enhancements.artifice') warns.push(`build ${b.id} : mod « ${o.fr} » non rangé (${cat})`);
  }
  const count = (rec, type) => Object.entries(rec).map(([h, n]) => ({ h: use(+h, { type, cout: OBJ[h].cost }), n })).sort((x, y) => y.n - x.n);

  /* Champions : armes puis pouvoirs, avec la façon de faire */
  const champ = { barriere: [], surcharge: [], implacable: [] };
  const add = (k, par, comment) => { if (!champ[k].some((x) => x.par === par)) champ[k].push({ par, comment }); };
  for (const h of b.armes) {
    const o = OBJ[h];
    const exo = exoWeapon.get(fold(o.en));
    const keys = (exo && CHAMP.armes[exo.slug]) || o.champ || [];
    for (const k of keys) add(k, o.fr, 'ses tirs');
    if (!keys.length) warns.push(`build ${b.id} : aucun type de Champion connu pour ${o.fr}`);
    for (const [k, c] of WEAPON_EFFECTS[o.en] ?? []) add(k, o.fr, c);
  }
  for (const [k, c] of EXOTIC_CHAMPIONS[OBJ[b.armure].en] ?? []) add(k, OBJ[b.armure].fr, c);
  const names = (ref.pouvoirs ?? []).map((h) => OBJ[h].en);
  const arcGrenade = ['Arcbolt Grenade', 'Pulse Grenade', 'Storm Grenade', 'Skip Grenade', 'Lightning Grenade'].some((n) => names.includes(n));
  for (const h of ref.pouvoirs ?? []) {
    for (const [k, c] of POWER_CHAMPIONS[OBJ[h].en] ?? []) add(k, OBJ[h].fr, c);
    if (OBJ[h].en === 'Facet of Dominance' && arcGrenade) add('surcharge', OBJ[h].fr, 'Secousse par la grenade');
  }

  /* Artefact et attributs donnés par l'auteur. Quand ses attributs viennent en majorité d'un autre artefact
   * que celui inscrit dans la source, ce sont eux qui disent vrai : c'est ce qu'il a équipé. */
  const an = fold(b.artefact ?? '').replace('repulsion', 'repulsor');
  let art = an ? ARTIFACTS.find((a) => fold(a.nomEn) === an) : null;
  if (an && !art) errors.push(`build ${b.id} : artefact « ${b.artefact} »`);
  const attributs = [...new Set((b.attributs ?? []).map((x) => artifactPerk.get(fold(x))?.nomEn).filter(Boolean))];

  const couvre = (a) => attributs.filter((n) => a.colonnes.some((c) => c.mods.some((m) => m.nomEn === n))).length;
  if (attributs.length >= 3) {
    const best = [...ARTIFACTS].sort((x, y) => couvre(y) - couvre(x))[0];
    if (best !== art && couvre(best) > attributs.length / 2 && couvre(best) > (art ? couvre(art) : 0)) art = best;
  }

  /* Sets */
  const sets = Object.entries(b.sets ?? {}).map(([n, k]) => {
    const s = findSet(n);
    if (!s) { errors.push(`build ${b.id} : set « ${n} »`); return null; }
    return { slug: s.slug, nom: s.nom, n: k, bonus: [k >= 2 ? s.bonus2 : null, k >= 4 ? s.bonus4 : null].filter(Boolean) };
  }).filter(Boolean);

  /* Esprits d'un objet de classe exotique */
  let esprits;
  if (f.esp) {
    const m = f.esp.match(/^(conseil|auteur) (\{[^}]+\}) \+ (\{[^}]+\})(?: \((.+)\))?$/);
    if (!m) errors.push(`build ${b.id} : esprits « ${f.esp} »`);
    else {
      const pair = [m[2], m[3]].map((x) => resolve(x.slice(1, -1), b, items)?.entry);
      if (pair.some((x) => !x)) errors.push(`build ${b.id} : esprit inconnu dans « ${f.esp} »`);
      else esprits = { source: m[1], noms: pair.map((e) => ({ nom: e.nom, nomEn: e.nomEn })), ...(m[4] ? { raison: text(m[4], 'esp') } : {}) };
    }
  }
  if (['Relativism', 'Stoicism', 'Solipsism'].includes(OBJ[b.armure].en) && !esprits) errors.push(`build ${b.id} : objet de classe exotique sans esprits`);

  const calc = compile(f, b, items, stats);
  const armor = exoArmor.get(fold(OBJ[b.armure].en));
  if (!armor) errors.push(`build ${b.id} : armure exotique « ${OBJ[b.armure].en} » absente du catalogue`);
  for (const h of b.armes) {
    const o = OBJ[h];
    const x = exoWeapon.get(fold(o.en));
    use(h, { type: 'arme', genre: o.type, element: ELEMENTS[o.dmg] ?? null, emplacement: SLOTS[o.bucket] ?? null, ...(x ? { slug: x.slug } : {}) });
  }
  use(b.armure, { type: 'armure', genre: armor?.piece, slug: armor?.slug });

  builds.push({
    id: b.id, slug: `${slugify(f.titre)}-${b.id}`, titre: f.titre, classe: b.classe, element: D.element,
    createur: b.createur, video: b.video, titreVideo: b.titre, date: b.date, dim: b.dim ?? null,
    ...(/build battle/i.test(b.titre) ? { buildBattle: true } : {}),
    activites: act, niveau: niv, preuve: f.p, focus: f.foc, resume: text(f.resume, 'résumé'), etapes: f.etapes.map((x) => text(x, 'étape')), limite: text(f.limite, 'limite'),
    stats, calc, armes: b.armes, armure: b.armure, ...(esprits ? { esprits } : {}), sets, doctrine, ...(ref !== b ? { doctrineReprise: true } : {}),
    mods, generaux: count(generaux, 'mod'), reglages: count(reglages, 'mod'),
    artefact: art?.slug ?? null, attributs, champions: champ, ...(b.statsAuteur ? { statsAuteur: true } : {}),
  });
}
/* ---------- Dégâts : les bonus relevés à la main, ceux que le build contient, et ce qui se cumule vraiment ---------- */
const COUP = Object.fromEntries(Object.entries(LABELS).map(([k, v]) => [v, k]));
const nomAttribut = new Map(ARTIFACTS.flatMap((a) => a.colonnes.flatMap((c) => c.mods.map((m) => [m.nomEn, m.nom]))));
for (const b of builds) {
  const f = ficheDe(b, {
    objet: (h) => objets[h], doctrines: DOCTRINES, attribut: (n) => nomAttribut.get(n) ?? n,
    munition: (o) => (o.slug && EXO.armes.find((w) => w.slug === o.slug)?.munition) || (o.emplacement === 'Puissante' ? 'Lourde' : /^(Fusil à pompe|Fusil de précision|Fusil à fusion|Glaive|Lance-grenades|Pistolet à rayon)/.test(o.genre ?? '') ? 'Spéciale' : 'Principale'),
  });
  const auto = calculer(f, BONUS);
  const ecrits = b.calc.map((c) => {
    const coup = ['arme', 'melee', 'grenade', 'super'].includes(COUP[c.label]) ? COUP[c.label] : null;
    const jumeau = auto.find((x) => x.label === c.label && (!c.arme || x.arme === c.arme));
    const parts = c.parts.map(({ emp, deb, surge, stat, ...p }) => ({ ...p, f: familleEcrite({ ...p, emp, deb, surge, stat }, coup) }));
    const radieux = parts.some((p) => p.e?.startsWith('Radiance'));
    const plus = jumeau ? [...jumeau.parts, ...jumeau.ecartes.map(({ a, ...p }) => p)].filter((p) => !parts.some((q) => fold(q.nom) === fold(p.nom) || (q.f === p.f && ['stat', 'surcharge'].includes(p.f))) && !(radieux && p.nom === 'Radiance')) : [];
    return { label: c.label, ...(c.arme ? { arme: c.arme } : {}), ...cumuler(coup ?? 'super', [...parts, ...plus]) };
  });
  const enPlus = auto.filter((x) => x.coup !== 'arme' && x.parts.some((p) => p.f === 'competence') && (x.min >= 3 || x.parts.filter((p) => p.f === 'competence').length > 1) && !ecrits.some((c) => c.label === x.label)).map(({ coup, ...x }) => x);
  b.calc = [...ecrits, ...enPlus].map((c) => ({ ...c, ...(c.ecartes.length ? {} : { ecartes: undefined }) }));
}
for (const id of fiches.keys()) if (!conf.builds.some((b) => b.id === id)) errors.push(`fiche ${id} sans configuration`);

console.log(`Builds : ${builds.length}/${conf.builds.length} · objets : ${Object.keys(objets).length} · calculs : ${builds.reduce((n, b) => n + b.calc.length, 0)}`);
if (warns.length) console.log(`À savoir (${warns.length}) :\n  ${warns.join('\n  ')}`);
if (process.argv.includes('--calculs')) for (const b of builds) for (const c of b.calc) console.log(`#${b.id} ${b.titre} | ${c.label}${c.arme ? ' ' + c.arme : ''} ×${c.min}${c.max !== c.min ? ' à ' + c.max : ''} = ${c.parts.map((p) => `${p.nom} +${p.v} [${p.f}]`).join(' · ')}${c.ecartes ? ' ; ÉCARTÉ : ' + c.ecartes.map((p) => `${p.nom} +${p.v} (${p.a})`).join(', ') : ''}`);
if (errors.length) {
  console.error(`\n${errors.length} erreurs :\n  ${errors.join('\n  ')}`);
  process.exit(1);
}

/* ---------- Icônes et écriture ---------- */
const todo = [...iconFiles].filter(([, f]) => !fs.existsSync(path.join(ROOT, 'public', f)));
for (let i = 0; i < todo.length; i += 8) {
  await Promise.all(todo.slice(i, i + 8).map(async ([url, f]) => {
    const r = await fetch(BASE + url);
    if (!r.ok) { console.log(`icône absente : ${url}`); return; }
    const abs = path.join(ROOT, 'public', f);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, Buffer.from(await r.arrayBuffer()));
  }));
}
builds.sort((a, b) => b.date.localeCompare(a.date) || a.id - b.id);
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'builds.json'), JSON.stringify({ verifie: new Date().toISOString().slice(0, 10), releve: conf.releve, objets, builds }));
console.log(`src/data/builds.json : ${Math.round(fs.statSync(path.join(ROOT, 'src', 'data', 'builds.json')).size / 1024)} Ko · icônes téléchargées : ${todo.length}`);

/* ---------- Priorités de stats par exotique → src/data/priorites.json (léger, chargé partout) ----------
 * Exotique porté par des créateurs : on reprend leurs stats (1re = 3 points, 2e = 2, 3e = 1).
 * Sinon : ce que ses effets chiffrés renforcent, puis l'ordre habituel des créateurs pour cette classe et ce style.
 * scripts/data/builds/priorites.txt corrige les cas particuliers : « slug | arme|melee|grenade|super|classe | stats dans l'ordre ». */
const STAT_KEYS = ['armes', 'melee', 'grenade', 'super', 'classe', 'sante'];
const STAT_OF_FOCUS = { arme: 'armes', melee: 'melee', grenade: 'grenade', super: 'super', classe: 'classe' };
const rankStats = (pts) => STAT_KEYS.filter((k) => pts[k] > 0).sort((a, b) => pts[b] - pts[a]);
function creatorStats(list) {
  const pts = {};
  for (const b of list) b.stats.forEach((s, i) => { pts[s.stat] = (pts[s.stat] ?? 0) + 3 - i; });
  return pts;
}
const majority = (l) => [...new Set(l)].sort((a, b) => l.filter((x) => x === b).length - l.filter((x) => x === a).length)[0];
/** Ordre habituel : builds de la même classe et du même style, complété par tous les builds du style. */
function usualStats(classe, focus) {
  const same = creatorStats(builds.filter((b) => b.focus === focus && b.classe === classe));
  const all = creatorStats(builds.filter((b) => b.focus === focus));
  const n = builds.filter((b) => b.focus === focus && b.classe === classe).length;
  const pts = Object.fromEntries(STAT_KEYS.map((k) => [k, (same[k] ?? 0) + (n < 5 ? (all[k] ?? 0) / 3 : 0)]));
  pts[STAT_OF_FOCUS[focus]] += 1000;
  return pts;
}
// Poids de chaque type d'effet chiffré (voir bonus.json) dans le choix du style.
const EFFECT = { melee: ['melee', 4], emel: ['melee', 2.5], grenade: ['grenade', 4], egre: ['grenade', 2.5], super: ['super', 4], esup: ['super', 1.5], ecla: ['classe', 2.5], arme: ['armes', 4], mun: ['armes', 1.5], man: ['armes', 1] };
const WORDS = { melee: /melee/g, grenade: /grenade/g, super: /\bsuper\b/g, classe: /competence de classe|barricade|esquive|faille|propulseur/g, armes: /\barmes?\b|munitions|recharg|\btirs?\b/g };
function ownStats(card, text) {
  const pts = Object.fromEntries(STAT_KEYS.map((k) => [k, 0]));
  for (const e of card?.effets ?? []) if (EFFECT[e.t]) pts[EFFECT[e.t][0]] += EFFECT[e.t][1];
  const f = fold(text);
  for (const [k, re] of Object.entries(WORDS)) pts[k] += Math.min(3, (f.match(re) ?? []).length) * (k === 'armes' ? 0.6 : 1);
  return pts;
}
const overrides = new Map();
const prioFile = path.join(ROOT, 'scripts', 'data', 'builds', 'priorites.txt');
for (const l of fs.existsSync(prioFile) ? fs.readFileSync(prioFile, 'utf8').split(/\r?\n/) : []) {
  if (!l.trim() || l.startsWith('//')) continue;
  const [slug, f, s] = l.split('|').map((x) => x.trim());
  const list = s.split(/\s+/);
  if (!STAT_OF_FOCUS[f] || list.length !== 3 || list.some((x) => !STAT_KEYS.includes(x))) errors.push(`priorites.txt : ligne mal écrite « ${l} »`);
  overrides.set(slug, { f, s: list });
}
const cardOf = (cat, x) => BONUS.find((b) => b.cat === cat && b.slug === x.slug);
function priority(kind, x) {
  const list = builds.filter((b) => (kind === 'arme' ? b.armes : [b.armure]).some((h) => objets[h]?.slug === x.slug && objets[h]?.type === kind));
  const forced = overrides.get(x.slug);
  overrides.delete(x.slug);
  if (forced) return { ...forced, n: list.length };
  if (kind === 'arme') {
    // Sur la fiche d'une arme, c'est l'arme qu'on veut faire taper : seuls comptent les builds dont elle fait les dégâts.
    const own = list.filter((b) => b.focus === 'arme' && b.stats[0].stat === 'armes');
    if (x.type === 'Glaive') return { f: 'melee', s: ['melee', 'armes', 'classe'], n: list.length };
    return { f: 'arme', s: own.length ? rankStats(creatorStats(own)).slice(0, 3) : ['armes'], n: list.length };
  }
  const own = ownStats(cardOf(kind, x), `${x.perk.nom} ${x.perk.description}`);
  if (list.length) {
    // Un seul build relevé ne dit pas tout : plus il y en a, plus il pèse face à ce que l'exotique renforce lui-même.
    const seen = creatorStats(list);
    const w = list.length / (list.length + 1);
    const max = Math.max(1, ...Object.values(own));
    const pts = Object.fromEntries(STAT_KEYS.map((k) => [k, (w * (seen[k] ?? 0)) / list.length + ((1 - w) * 3 * own[k]) / max]));
    let f = majority(list.map((b) => b.focus));
    pts[STAT_OF_FOCUS[f]] += 0.5;
    const s = rankStats(pts).slice(0, 3);
    // L'exotique renforce lui-même la stat que les créateurs poussent en premier : c'est elle qui donne le style de jeu.
    const g = Object.keys(STAT_OF_FOCUS).find((k) => STAT_OF_FOCUS[k] === s[0]);
    if (g && g !== f && own[s[0]] === max) f = g;
    return { f, s, n: list.length };
  }
  const first = [...STAT_KEYS].sort((a, b) => own[b] - own[a])[0];
  const f = own[first] > 0 ? Object.keys(STAT_OF_FOCUS).find((k) => STAT_OF_FOCUS[k] === first) : 'arme';
  const usual = usualStats(x.classe, f);
  const top = Math.max(1, ...STAT_KEYS.filter((k) => k !== first).map((k) => usual[k] ?? 0));
  const pts = Object.fromEntries(STAT_KEYS.map((k) => [k, own[k] + (3 * (usual[k] ?? 0)) / top]));
  pts[STAT_OF_FOCUS[f]] += 1000;
  pts.sante = Math.min(pts.sante, 0.5);
  return { f, s: rankStats(pts).slice(0, 3), n: 0 };
}
const hard = (b) => ['grand-maitre', 'ultime'].includes(b.niveau[1]);
/* Pouvoirs que les créateurs équipent, par doctrine : départage deux pouvoirs qui servent aussi bien l'un que l'autre. */
const NOM_POUVOIR = new Map(JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'doctrines.json'), 'utf8')).flatMap((d) => ['supers', 'melees', 'grenades', 'capaciteClasse', 'sauts', 'aspects', 'fragments'].flatMap((k) => d[k].map((i) => [i.hash, i.nomEn]))));
const pouvoirs = {};
for (const b of builds) {
  const p = (pouvoirs[b.doctrine.slug] ??= { n: 0 });
  p.n++;
  for (const k of ['super', 'melee', 'grenade', 'classe', 'saut', 'aspects', 'fragments']) for (const h of b.doctrine[k] ?? []) { const nom = NOM_POUVOIR.get(h); if (nom) p[nom] = (p[nom] ?? 0) + 1; }
}

const priorites = {
  pouvoirs,
  // Ce que font les créateurs de la stat Santé : dans leurs trois objectifs ? retirée par les réglages d'armure de palier 5 ?
  mesures: {
    total: builds.length, sante: builds.filter((b) => b.stats.some((s) => s.stat === 'sante')).length,
    difficiles: builds.filter(hard).length, difficilesSante: builds.filter((b) => hard(b) && b.stats.some((s) => s.stat === 'sante')).length,
    reglages: builds.filter((b) => b.reglages.length).length, moinsSante: builds.filter((b) => b.reglages.some((g) => /-Santé$/.test(objets[g.h].nom))).length,
  },
  // Ordre habituel des créateurs, par classe et par style : complète les exotiques sans build relevé.
  habitudes: Object.fromEntries(['titan', 'chasseur', 'arcaniste'].map((c) => [c, Object.fromEntries(Object.keys(STAT_OF_FOCUS).map((f) => [f, rankStats(usualStats(c, f)).slice(0, 4)]))])),
  armes: Object.fromEntries(EXO.armes.map((w) => [w.slug, priority('arme', w)])),
  armures: Object.fromEntries(EXO.armures.map((a) => [a.slug, priority('armure', a)])),
  builds: builds.map((b) => ({
    slug: b.slug, titre: b.titre, classe: b.classe, element: b.element, createur: b.createur, ...(b.buildBattle ? { buildBattle: true } : {}),
    activites: b.activites, niveau: b.niveau, exos: [...b.armes, b.armure].map((h) => objets[h]).filter((o) => o?.slug && EXO[o.type === 'arme' ? 'armes' : 'armures'].some((e) => e.slug === o.slug)).map((o) => `${o.type}:${o.slug}`),
  })),
};
for (const s of overrides.keys()) errors.push(`priorites.txt : exotique inconnu « ${s} »`);
if (errors.length) { console.log(errors.join('\n')); process.exit(1); }
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'priorites.json'), JSON.stringify(priorites));
console.log(`src/data/priorites.json : ${Math.round(fs.statSync(path.join(ROOT, 'src', 'data', 'priorites.json')).size / 1024)} Ko`);
