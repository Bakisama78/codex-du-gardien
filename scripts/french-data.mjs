// Traductions françaises (noms officiels du jeu) et destinations, tirées du manifest Bungie en français.
// Sources : DestinyEquipableItemSetDefinition (nom du set), DestinySandboxPerkDefinition (bonus),
// DestinyInventoryItemLiteDefinition (pièces), DestinyCollectibleDefinition (source « Raid « … » »),
// DestinyActivityDefinition -> DestinyDestinationDefinition / DestinyPlaceDefinition (planète).
import fs from 'node:fs';
import path from 'node:path';

const fold = (s) => s.replace(/œ/g, 'oe').replace(/Œ/g, 'Oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/['’]/g, ' ');

/** Sources « planète » de la JSON -> nom français de la destination dans le manifest. */
const PLANET_ALIASES = [
  ['cosmodrome', 'Le Cosmodrome'],
  ['zme', 'Zone morte européenne'],
  ['nessus', 'Nessos'],
  ['lune', 'La Lune'],
  ['europe', 'Europe'],
  ['cite des reves', 'La Cité des rêves'],
  ['monde du trone', 'Monde du trône de Savathûn'],
  ['neomuna', 'Néomuna'],
  ['coeur pale', 'Le Cœur pâle'],
  ['kepler', 'Kepler'],
];

/** Nom de planète lisible à partir de la destination et du lieu du manifest. */
function canonDestination(dest, place) {
  if (place && ['Vénus', 'Mars', 'Nessos'].includes(place)) return place;
  return dest || place || null;
}

function cleanSource(s) {
  return s.replace(/^Source\s*:\s*/i, '').replace(/^Terminez le\s+/i, '').replace(/\.$/, '').trim();
}
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export async function buildFrenchData({ ROOT, mine, result, slugify, loadFr, download, report }) {
  const sets = await loadFr('DestinyEquipableItemSetDefinition');
  const perks = await loadFr('DestinySandboxPerkDefinition');
  const lite = await loadFr('DestinyInventoryItemLiteDefinition');
  const coll = await loadFr('DestinyCollectibleDefinition');
  const acts = await loadFr('DestinyActivityDefinition');
  const dests = await loadFr('DestinyDestinationDefinition');
  const places = await loadFr('DestinyPlaceDefinition');
  const overrides = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'destinations-overrides.json'), 'utf8'));

  // Index des activités par nom (sans le suffixe « : Standard », « : Maîtrise »…).
  const actsByName = new Map();
  for (const a of Object.values(acts)) {
    const n = a.displayProperties?.name;
    if (!n) continue;
    const base = fold(n.split(/\s*:\s*/)[0]);
    if (!actsByName.has(base)) actsByName.set(base, []);
    actsByName.get(base).push(a);
  }
  const placeOf = (a) => {
    const d = dests[a.destinationHash];
    return { dest: d?.displayProperties?.name || null, place: places[d?.placeHash ?? a.placeHash]?.displayProperties?.name || null };
  };

  const out = { sets: {}, pieces: {} };
  for (const entry of mine) {
    const slug = slugify(entry.set);
    const r = result[slug];
    if (!r) continue;
    const def = sets[r.manifestHash];
    const perkName = (i) => perks[def?.setPerks?.[i]?.sandboxPerkHash]?.displayProperties?.name || null;

    // Noms des pièces en français.
    out.pieces[slug] = {};
    for (const [cls, pieces] of Object.entries(r.classes)) {
      out.pieces[slug][cls] = {};
      for (const [piece, p] of Object.entries(pieces)) out.pieces[slug][cls][piece] = lite[p.hash]?.displayProperties?.name ?? null;
    }

    // Source française la plus fréquente parmi les pièces.
    const counts = {};
    for (const h of def?.setItems ?? []) {
      const s = coll[lite[h]?.collectibleHash]?.sourceString;
      if (s && !/^Attributs aléatoires/i.test(s)) counts[s] = (counts[s] || 0) + 1;
    }
    const srcFr = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

    // Nom de l'activité : entre guillemets « … », sinon après « Raid » / « Donjon ».
    let activite = null;
    if (srcFr) {
      activite = srcFr.match(/«\s*(.+?)\s*»/)?.[1] ?? cleanSource(srcFr).replace(/^(raid|donjon)\s+/i, '');
      activite = capitalize(activite);
    }

    // Destination : activité du manifest, sinon alias de planète depuis la JSON, sinon hors planète.
    let destination = null, lieu = null, origine = 'aucune', imageActivite = null, correction = null;
    // Seules les activités de raid, de donjon ou de planète ont une planète ; PvP et Portail sont hors planète.
    const placeable = /^(raid|donjon|planete)/.test(fold(entry.famille));
    const hits = activite && placeable ? actsByName.get(fold(activite)) ?? [] : [];
    if (hits.length) {
      const withDest = hits.find((a) => placeOf(a).dest) ?? hits[0];
      const { dest, place } = placeOf(withDest);
      destination = canonDestination(dest, place);
      lieu = place;
      origine = 'manifest';
      const img = hits.find((a) => a.pgcrImage && !/missing/i.test(a.pgcrImage))?.pgcrImage;
      if (img) imageActivite = 'https://www.bungie.net' + img;
    }
    if (activite && overrides[activite]) {
      destination = overrides[activite].destination;
      origine = 'correction';
      correction = overrides[activite].raison;
      report.corrections.push(`${entry.set} – ${activite} : ${correction}`);
    }
    if (!hits.length && !overrides[activite]) {
      const f = fold(entry.source);
      const alias = PLANET_ALIASES.find(([k]) => f.includes(k));
      if (alias && entry.famille.startsWith('Plan')) {
        destination = alias[1];
        origine = 'json';
      }
    }

    // Libellé d'activité pour les sets sans activité nommée.
    const fallbackActivity = (() => {
      if (srcFr && cleanSource(srcFr).length <= 45) return capitalize(cleanSource(srcFr));
      const part = entry.source.split('·')[1]?.trim();
      if (destination && origine === 'json') return part ? capitalize(part) : 'Activités de la destination';
      return entry.source;
    })();

    if (imageActivite) {
      const rel = `/images/activites/${slugify(activite)}.jpg`;
      const st = await download(imageActivite, path.join(ROOT, 'public', rel));
      imageActivite = st.startsWith('erreur') ? null : rel;
    }

    out.sets[slug] = {
      nom: capitalize(def?.displayProperties?.name?.replace(/^Ensemble (de |du |d')/i, '') ?? entry.set),
      bonus2: perkName(0),
      bonus4: perkName(1),
      sourceFr: srcFr ? capitalize(cleanSource(srcFr)) : null,
      activite: hits.length || overrides[activite] ? activite : fallbackActivity,
      destination,
      lieu,
      origineDestination: origine,
      correction,
      imageActivite,
    };
    if (!destination) report.horsPlanete.push(`${entry.set} – ${out.sets[slug].activite}`);
  }
  return out;
}
