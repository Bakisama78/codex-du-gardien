// Armes et armures exotiques (noms et perks en français, nom anglais en rappel), tirées du manifest.
// Arme : itemType 3, tierType 6 ; perks = plugs « intrinsics » et « frames » de ses sockets.
// Armure : itemType 2, tierType 6 ; perk = plug « intrinsics » exotique (ou « enhancements.exotic.* » pour les Éons).
// Source de l'arme : DestinyCollectibleDefinition.sourceString.
// Catalyseur : objet « Catalyseur de <arme> » (effet = ses perks visibles) et triomphe du même nom
// (stateInfo.obscuredDescription = où l'obtenir, description = comment le débloquer).
import fs from 'node:fs';
import path from 'node:path';

// Extension de sortie : le jeu ne la donne pas, mais le filigrane de l'icône (iconWatermark) identifie la saison
// de sortie. Table filigrane -> numéro de saison : projet DIM « d2-additional-info »
// (github.com/DestinyItemManager/d2-additional-info, output/watermark-to-season.json), copiée dans scripts/data.
const WATERMARK_TO_SEASON = JSON.parse(fs.readFileSync(new URL('./data/watermark-to-season.json', import.meta.url), 'utf8'));
/** Numéro de saison -> extension de l'année (noms français du jeu). */
function extensionOf(season) {
  if (season <= 1) return 'La Guerre rouge';
  if (season === 2) return "La Malédiction d'Osiris";
  if (season === 3) return "L'Esprit tutélaire";
  if (season <= 7) return 'Renégats';
  if (season <= 11) return 'Bastion des Ombres';
  if (season <= 15) return 'Au-delà de la Lumière';
  if (season <= 19) return 'La Reine Sorcière';
  if (season <= 23) return 'Éclipse';
  if (season <= 26) return 'La Forme Finale';
  if (season === 27) return 'Les Confins du Destin';
  return 'Rebelles';
}

const ELEMENTS = { 1: 'Cinétique', 2: 'Cryo-électrique', 3: 'Solaire', 4: 'Abyssal', 6: 'Stase', 7: 'Filobscur' };
const AMMO = { 1: 'Principale', 2: 'Spéciale', 3: 'Lourde' };
/** Emplacement d'arme (seau d'inventaire) : noms du jeu. */
const SLOTS = { 1498876634: 'Cinétique', 2465295065: 'Énergétique', 953998645: 'Puissante' };
const CLASSES = { 0: 'titan', 1: 'chasseur', 2: 'arcaniste' };
const PIECES = { 26: 'casque', 27: 'gants', 28: 'torse', 29: 'jambes', 30: 'objet-de-classe' };

// « [Abyssal]Brèches » : les crochets sont des icônes dans le jeu, on les retire.
const clean = (s) => (s ?? '').replace(/\[[^\]]{1,30}\]/g, '').replace(/\s+/g, ' ').trim();
const fold = (s) => s.replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’]/g, "'");
/** « Catalyseur du Navigateur » / « Le Navigateur » -> « navigateur ». */
const coreName = (s) => fold(s).replace(/^catalyseur\s+(de la |de l'|du |des |de |d')?/, '').replace(/^(la |le |les |l')/, '').trim();
const cleanSource = (s) => { const t = clean(s).replace(/^Source\s*:\s*/i, ''); return t ? t.charAt(0).toUpperCase() + t.slice(1) : null; };

/** Une seule définition par nom : celle des Collections, avec rendu, la plus récente. */
function dedupe(entries) {
  const best = new Map();
  const score = ([, i]) => (i.collectibleHash ? 2e9 : 0) + (i.screenshot ? 1e9 : 0) + (i.index ?? 0);
  for (const e of entries) {
    const k = e[1].displayProperties.name;
    if (!best.has(k) || score(e) > score(best.get(k))) best.set(k, e);
  }
  return [...best.values()];
}

export async function buildExotics({ ROOT, itemsFr, itemsEn, collectibles, sandboxPerks, records, seasons, slugify, download, report }) {
  const seasonByNumber = new Map(Object.values(seasons ?? {}).map((s) => [s.seasonNumber, s.displayProperties?.name ?? '']));
  /** Saison et extension de sortie, d'après le filigrane de l'icône. */
  const sortieOf = (i) => {
    const n = WATERMARK_TO_SEASON[i.iconWatermark] ?? WATERMARK_TO_SEASON[i.iconWatermarkShelved];
    if (!n) return null;
    const saison = (seasonByNumber.get(n) || '').replace(/^Saison\s*:\s*/, 'Saison ');
    return { saison: n, saisonNom: n === 1 ? 'Lancement de Destiny 2' : saison || null, extension: extensionOf(n) };
  };
  // Index des catalyseurs (objets) et de leurs triomphes, par nom d'arme.
  const catalystItems = new Map();
  for (const i of Object.values(itemsFr)) {
    const n = i.displayProperties?.name;
    if (n && /^Catalyseur /.test(n) && /masterwork/.test(i.plug?.plugCategoryIdentifier ?? '')) {
      const k = coreName(n);
      const prev = catalystItems.get(k);
      if (!prev || (i.perks?.length ?? 0) > (prev.perks?.length ?? 0)) catalystItems.set(k, i);
    }
  }
  const catalystRecords = new Map();
  for (const r of Object.values(records)) {
    const n = r.displayProperties?.name;
    if (n && /^Catalyseur /.test(n) && !catalystRecords.has(coreName(n))) catalystRecords.set(coreName(n), r);
  }
  const catalystFor = (name) => {
    // « Catalyseur de Khvostov » pour le Khvostov 7G-0X : le jeu laisse tomber le numéro de modèle.
    const entier = coreName(name), court = entier.replace(/\s+\S*\d\S*$/, '');
    const k = catalystRecords.has(entier) || !catalystRecords.has(court) ? entier : court;
    // Nom identique (« Catalyseur de Gjallarhorn »), sinon triomphe qui cite l'arme (« Catalyseur des Murmures » -> Murmure du Ver).
    const rec = catalystRecords.get(k) ?? [...catalystRecords.values()].find((r) => fold(r.displayProperties.description ?? '').includes(fold(name)));
    const item = catalystItems.get(k) ?? (rec ? catalystItems.get(coreName(rec.displayProperties.name)) : undefined);
    if (!item && !rec) return null;
    const effets = (item?.perks ?? [])
      .map((p) => sandboxPerks[p.perkHash])
      .filter((p) => p?.isDisplayable && p.displayProperties?.name)
      .map((p) => ({ nom: clean(p.displayProperties.name), description: clean(p.displayProperties.description) }));
    const where = rec?.stateInfo?.obscuredDescription;
    return {
      nom: clean(item?.displayProperties?.name ?? rec?.displayProperties?.name),
      effets,
      obtention: where && fold(where) !== fold(rec?.displayProperties?.name ?? '') ? cleanSource(where) : null,
      deblocage: clean(rec?.displayProperties?.description) || null,
    };
  };

  const all = Object.entries(itemsFr).filter(
    ([, i]) => i.inventory?.tierType === 6 && (i.itemType === 2 || i.itemType === 3) && i.displayProperties?.name && !i.redacted,
  );
  const plugsOf = (i, cats) =>
    (i.sockets?.socketEntries ?? [])
      .map((s) => itemsFr[s.singleInitialItemHash])
      .filter((p) => p?.displayProperties?.name && cats.some((c) => (c.endsWith('.') ? p.plug?.plugCategoryIdentifier?.startsWith(c) : p.plug?.plugCategoryIdentifier === c)))
      .map((p) => ({ nom: clean(p.displayProperties.name), description: clean(p.displayProperties.description) }))
      .filter((p, idx, arr) => p.description && arr.findIndex((q) => q.nom === p.nom) === idx);

  const fetchImages = async (kind, slug, i) => {
    const out = { icon: null, screenshot: null };
    for (const [k, src, file] of [
      ['icon', i.displayProperties.icon, `${slug}-icon.jpg`],
      ['screenshot', i.screenshot, `${slug}.jpg`],
    ]) {
      if (!src) continue;
      const rel = `/images/exotiques/${kind}/${file}`;
      const st = await download('https://www.bungie.net' + src, path.join(ROOT, 'public', rel));
      if (st.startsWith('erreur')) report.push(`${i.displayProperties.name} – ${k} : ${st}`);
      else out[k] = rel;
    }
    return out;
  };

  const weapons = [];
  for (const [h, i] of dedupe(all.filter(([, i]) => i.itemType === 3))) {
    const slug = slugify(i.displayProperties.name);
    weapons.push({
      hash: Number(h),
      slug,
      nom: i.displayProperties.name,
      nomEn: itemsEn[h]?.displayProperties?.name ?? null,
      type: i.itemTypeDisplayName,
      element: ELEMENTS[i.defaultDamageType] ?? null,
      munition: AMMO[i.equippingBlock?.ammoType] ?? null,
      emplacement: SLOTS[i.inventory?.bucketTypeHash] ?? null,
      perks: plugsOf(i, ['intrinsics', 'frames']).slice(0, 4),
      source: cleanSource(collectibles[i.collectibleHash]?.sourceString ?? ''),
      catalyseur: catalystFor(i.displayProperties.name),
      sortie: sortieOf(i),
      description: clean(i.flavorText),
      ...(await fetchImages('armes', slug, i)),
    });
  }

  const armors = [];
  for (const [h, i] of dedupe(all.filter(([, i]) => i.itemType === 2 && CLASSES[i.classType] && PIECES[i.itemSubType]))) {
    const slug = slugify(i.displayProperties.name);
    // Gants des Éons : leur atout est un plug « enhancements.exotic.aeon_* » et non « intrinsics ».
    const perk = plugsOf(i, ['intrinsics'])[0] ?? plugsOf(i, ['enhancements.exotic.'])[0] ?? null;
    if (!perk) continue;
    armors.push({
      hash: Number(h),
      slug,
      nom: i.displayProperties.name,
      nomEn: itemsEn[h]?.displayProperties?.name ?? null,
      classe: CLASSES[i.classType],
      piece: PIECES[i.itemSubType],
      perk,
      source: cleanSource(collectibles[i.collectibleHash]?.sourceString ?? ''),
      sortie: sortieOf(i),
      ...(await fetchImages('armures', slug, i)),
    });
  }

  const byName = (a, b) => a.nom.localeCompare(b.nom, 'fr');
  return { armes: weapons.sort(byName), armures: armors.sort(byName) };
}
