// Doctrines (sous-classes) de chaque classe, Prismatique comprise, tirées du manifest :
// super, capacités (grenade, mêlée, capacité de classe, saut), aspects et fragments, en français.
// Objet de sous-classe : itemType 16 ; chaque emplacement (socket) liste ses choix via un « plug set »
// (DestinyPlugSetDefinition) ; le type d'emplacement se lit dans plug.plugCategoryIdentifier du choix.
import path from 'node:path';

const CLASSES = { 0: 'titan', 1: 'chasseur', 2: 'arcaniste' };
const ELEMENTS = { 1: 'Prismatique', 2: 'Cryo-électrique', 3: 'Solaire', 4: 'Abyssal', 6: 'Stase', 7: 'Filobscur' };
/** Suffixe de plugCategoryIdentifier -> rubrique. */
const KINDS = {
  supers: 'supers', grenades: 'grenades', prism_grenade: 'grenades', melee: 'melees', class_abilities: 'classe',
  movement: 'sauts', aspects: 'aspects', fragments: 'fragments',
  // Stase : aspects = « totems », fragments = « trinkets ».
  totems: 'aspects', trinkets: 'fragments', transcendence: 'transcendance',
};
// Les glyphes de touches (« [Grenade] : maintenez… ») sont retirés, ainsi que les « : » qui restent orphelins.
const clean = (s) => (s ?? '').replace(/\[[^\]]{1,30}\]/g, '').replace(/[\uE000-\uF8FF]/g, '').replace(/\s+/g, ' ').replace(/(^|[.:!]\s*)(:\s*)+/g, '$1').replace(/\s+:\s*:/g, ' :').replace(/^[\s:]+/, '').trim();

export async function buildDoctrines({ ROOT, itemsEn, itemsFr, plugSets, sandboxPerks, download, report }) {
  const icon = async (p) => {
    if (!p) return null;
    const name = path.basename(p);
    const r = await download(`https://www.bungie.net${p}`, path.join(ROOT, 'public', 'images', 'doctrines', name));
    if (String(r).startsWith('erreur')) report.push(`icône ${p} : ${r}`);
    return `/images/doctrines/${name}`;
  };
  /** Description : celle de l'objet, sinon celle de ses perks visibles. */
  const describe = (fr) => {
    const own = clean(fr.displayProperties?.description);
    if (own) return own;
    return (fr.perks ?? []).map((p) => clean(sandboxPerks[p.perkHash]?.displayProperties?.description)).filter(Boolean).join(' ');
  };

  const out = [];
  for (const [hash, en] of Object.entries(itemsEn)) {
    if (en.itemType !== 16 || !(en.classType in CLASSES) || !en.sockets?.socketCategories?.length) continue;
    const fr = itemsFr[hash] ?? en;
    const element = ELEMENTS[en.talentGrid?.hudDamageType ?? en.defaultDamageType];
    if (!element) continue;
    const doc = {
      slug: `${CLASSES[en.classType]}-${element.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]+/g, '-')}`,
      classe: CLASSES[en.classType], element, nom: clean(fr.displayProperties.name), nomEn: en.displayProperties.name,
      icon: await icon(en.displayProperties.icon),
      supers: [], grenades: [], melees: [], classe_: [], sauts: [], aspects: [], fragments: [], transcendance: [],
    };
    const seen = new Set();
    for (const entry of en.sockets.socketEntries) {
      const set = entry.reusablePlugSetHash && plugSets[entry.reusablePlugSetHash];
      const hashes = set ? set.reusablePlugItems.filter((p) => p.currentlyCanRoll !== false).map((p) => p.plugItemHash)
        : [...(entry.reusablePlugItems ?? []).map((p) => p.plugItemHash), entry.singleInitialItemHash].filter(Boolean);
      for (const h of hashes) {
        const pe = itemsEn[h];
        const cat = pe?.plug?.plugCategoryIdentifier ?? '';
        const kind = KINDS[cat.split('.').pop()];
        if (!kind || seen.has(h) || /^Empty /.test(pe.displayProperties.name) || !pe.displayProperties.name) continue;
        seen.add(h);
        const pf = itemsFr[h] ?? pe;
        const it = {
          hash: Number(h), nom: clean(pf.displayProperties.name), nomEn: pe.displayProperties.name,
          description: describe(pf), icon: await icon(pe.displayProperties.icon),
        };
        if (kind === 'aspects') it.fragments = pe.plug.energyCapacity?.capacityValue ?? 0;
        if (kind === 'fragments') it.cout = pe.plug.energyCost?.energyCost ?? 1;
        doc[kind === 'classe' ? 'classe_' : kind].push(it);
      }
    }
    doc.capaciteClasse = doc.classe_;
    delete doc.classe_;
    out.push(doc);
  }
  const ORDER = ['Solaire', 'Cryo-électrique', 'Abyssal', 'Stase', 'Filobscur', 'Prismatique'];
  out.sort((a, b) => a.classe.localeCompare(b.classe) || ORDER.indexOf(a.element) - ORDER.indexOf(b.element));
  return out;
}
