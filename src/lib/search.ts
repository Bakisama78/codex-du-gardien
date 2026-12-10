import { SETS, fold, type ArmorSet } from './data';

/**
 * Petit vocabulaire d'intention : élargit une envie (« DPS boss ») vers les mots
 * réellement employés dans le JSON. Ce ne sont pas des données de set.
 */
const SYNONYMS: Record<string, string[]> = {
  dps: ['degats', 'boss', 'lourdes', 'dps'],
  boss: ['boss', 'champions', 'dps'],
  degats: ['degats', 'dps'],
  survie: ['survie', 'tank', 'sante', 'resistance', 'degats subis', 'soin', 'bouclier'],
  tank: ['tank', 'survie', 'resistance', 'degats subis'],
  soin: ['soin', 'sante', 'regeneration', 'survie'],
  epee: ['epee', 'glaive'],
  sword: ['epee'],
  grenade: ['grenade'],
  grenades: ['grenade'],
  melee: ['melee'],
  solaire: ['solaire'],
  solar: ['solaire'],
  arc: ['arc', 'cryo'],
  cryo: ['cryo'],
  neant: ['abyssal', 'neant'],
  abyssal: ['abyssal', 'abyssaux', 'neant'],
  void: ['abyssal'],
  stase: ['stase'],
  stasis: ['stase'],
  filament: ['filobscur', 'filament', 'filin'],
  filobscur: ['filobscur', 'filament', 'filin'],
  strand: ['filobscur'],
  prismatique: ['prismatique'],
  super: ['super'],
  orbe: ['orbe'],
  orbes: ['orbe'],
  munitions: ['munition', 'reserve'],
  ammo: ['munition'],
  equipe: ['equipe', 'allies'],
  team: ['equipe', 'allies'],
  pvp: ['crucible', 'pvp', 'trials', 'banniere'],
  mobilite: ['mobilite', 'glissade', 'sprint'],
  vitesse: ['mobilite', 'sprint', 'glissade'],
  precision: ['precision', 'tir a la tete', 'critique'],
  heavy: ['lourde'],
  lourdes: ['lourde'],
  lourde: ['lourde'],
  speciale: ['speciale'],
  speciales: ['speciale'],
};

const STOP = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'un', 'une', 'et', 'en', 'pour', 'avec', 'a', 'au', 'aux', 'je', 'veux', 'mon', 'ma', 'build', 'set']);

interface Field { key: keyof ArmorSet; label: string; weight: number }
const FIELDS: Field[] = [
  { key: 'build', label: 'le build', weight: 5 },
  { key: 'nom', label: 'le nom du set', weight: 3 },
  { key: 'set', label: 'le nom anglais du set', weight: 2.5 },
  { key: 'bonus2Fr', label: 'le bonus 2 pièces', weight: 2.5 },
  { key: 'bonus4Fr', label: 'le bonus 4 pièces', weight: 2.5 },
  { key: 'bonus2_nom', label: 'le nom anglais du bonus 2 pièces', weight: 2 },
  { key: 'bonus4_nom', label: 'le nom anglais du bonus 4 pièces', weight: 2 },
  { key: 'bonus4_effet', label: "l'effet 4 pièces", weight: 2 },
  { key: 'bonus2_effet', label: "l'effet 2 pièces", weight: 1.8 },
  { key: 'activite', label: "l'activité", weight: 2 },
  { key: 'destination', label: 'la planète', weight: 2 },
  { key: 'source', label: 'la source', weight: 1 },
  { key: 'famille', label: 'la famille', weight: 1 },
];

export interface Match {
  set: ArmorSet;
  score: number;
  reasons: string[];
}

/** Retire le pluriel le plus simple pour faire matcher « grenades » et « grenade ». */
const stem = (w: string) => (w.length > 4 ? w.replace(/(es|s|x)$/, '') : w);

/** Mot complet du texte d'origine (avec accents) à la position trouvée dans le texte normalisé. */
function wordAt(original: string, index: number) {
  const rest = original.slice(index);
  return rest.match(/^[\p{L}\p{N}'’-]+/u)?.[0] ?? rest.slice(0, 12);
}

export function searchByIntent(query: string): Match[] {
  const words = query.split(/[^\p{L}\p{N}]+/u).filter(Boolean)
    .map((label) => ({ label, key: fold(label).trim() }))
    .filter((w) => w.key && !STOP.has(w.key));
  if (!words.length) return [];

  const groups = words.map((w) => ({ ...w, base: stem(w.key), terms: [...new Set([stem(w.key), ...(SYNONYMS[w.key] ?? []).map(stem)])] }));

  const all = SETS.map((set) => {
    let score = 0;
    const reasons: string[] = [];
    let matchedGroups = 0;
    for (const g of groups) {
      let best: { w: number; field: Field; found: string; direct: boolean } | null = null;
      for (const f of FIELDS) {
        const original = String(set[f.key] ?? '');
        const text = fold(original);
        for (const t of g.terms) {
          const m = new RegExp(`(^|[^a-z])(${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`).exec(text);
          if (!m) continue;
          const direct = t === g.base;
          const w = f.weight * (direct ? 1 : 0.7);
          score += w;
          if (!best || w > best.w) best = { w, field: f, found: wordAt(original, m.index + m[1].length), direct };
        }
      }
      if (best) {
        matchedGroups++;
        reasons.push(best.direct ? `« ${g.label} » dans ${best.field.label}` : `« ${g.label} » → « ${best.found} » dans ${best.field.label}`);
      }
    }
    // Bonus si toutes les intentions sont couvertes, puis petit coup de pouce méta.
    if (matchedGroups === groups.length && groups.length > 1) score *= 1.5;
    if (score > 0 && set.meta_s_plus) score += 0.5;
    return { set, score, reasons };
  })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score || a.set.set.localeCompare(b.set.set));

  // On écarte les correspondances trop faibles par rapport au meilleur résultat.
  const top = all[0]?.score ?? 0;
  return all.filter((m) => m.score >= top * 0.15);
}
