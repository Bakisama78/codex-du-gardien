import { LIENS_ARTEFACTS } from '../data/liens/artefacts';
import { LIENS_ARMES } from '../data/liens/armes';
import { LIENS_ARMURES } from '../data/liens/armures';
import { STATUTS } from '../data/liens/statuts';
import { BONUS, MALUS, OBJETS, THEMES } from '../data/liens/themes';
import type { Lien } from '../data/liens/types';
import { ARTIFACTS } from './artifact';
import { DOCTRINE_COLORS, type Doctrine } from './doctrines';
import { ARMORS, WEAPONS } from './exotics';
import { liensPouvoir } from './montage';

/** Une pièce qui donne un statut ou s'en sert, avec la phrase qui le dit. */
export interface Lie { nom: string; icon: string | null; genre: string; href: string | null; phrase: string; force: number }
export interface StatutVu { cle: string; nom: string; fiche?: string; regle: string; color: string; donne: Lie[]; sert: Lie[] }
export interface GroupeStatuts { nom: string; statuts: StatutVu[] }

const FAMILLES = [['Sur toi', BONUS], ["Sur l'ennemi", MALUS], ['À ramasser', OBJETS]] as const;
const icones = new Map(ARTIFACTS.flatMap((a) => a.colonnes.flatMap((c) => c.mods.map((m) => [m.nomEn, m] as const))));

/**
 * Les statuts d'une doctrine, et tout ce qui les touche pour cette classe : ses pouvoirs d'abord,
 * puis les exotiques et les attributs d'artefact. En Prismatique : ceux que ses pouvoirs donnent.
 */
export function statutsDe(d: Doctrine): GroupeStatuts[] {
  const pouvoirs = [...d.supers, ...d.melees, ...d.grenades, ...d.capaciteClasse, ...d.aspects, ...d.fragments];
  const pieces: { nom: string; icon: string | null; genre: string; href: string | null; liens: readonly Lien[]; ordre: number }[] = [
    ...pouvoirs.map((p) => ({ nom: p.nom, icon: p.icon, genre: d.aspects.includes(p) ? 'Aspect' : d.fragments.includes(p) ? 'Fragment' : 'Pouvoir', href: null, liens: liensPouvoir(p.nomEn), ordre: 4 })),
    ...ARMORS.filter((a) => a.classe === d.classe).map((a) => ({ nom: a.nom, icon: a.icon, genre: 'Armure exotique', href: `/envie?armure=${a.slug}`, liens: LIENS_ARMURES[a.slug] ?? [], ordre: 2 })),
    ...WEAPONS.map((w) => ({ nom: w.nom, icon: w.icon, genre: 'Arme exotique', href: `/envie?arme=${w.slug}`, liens: LIENS_ARMES[w.slug] ?? [], ordre: 1 })),
    ...[...icones].map(([en, m]) => ({ nom: m.nom, icon: m.icon, genre: "Attribut d'artefact", href: '/artefact', liens: LIENS_ARTEFACTS[en ?? ''] ?? [], ordre: 0 })),
  ];
  const lier = (cle: string, sens: 'd' | 'v'): Lie[] => pieces.flatMap((p) => {
    const l = p.liens.filter((x) => x[0] === sens && x[1].split('|').includes(cle)).sort((a, b) => (b[3] ?? 2) - (a[3] ?? 2))[0];
    return l ? [{ nom: p.nom, icon: p.icon, genre: p.genre, href: p.href, phrase: l[2], force: (l[3] ?? 2) + p.ordre }] : [];
  }).sort((a, b) => b.force - a.force || a.nom.localeCompare(b.nom, 'fr'));
  const donnes = new Set(pouvoirs.flatMap((p) => liensPouvoir(p.nomEn).filter((l) => l[0] === 'd').flatMap((l) => l[1].split('|'))));
  return FAMILLES.map(([nom, cles]) => ({
    nom,
    statuts: cles.filter((k) => (d.element === 'Prismatique' ? donnes.has(k) || k === 'transcendance' : THEMES[k].element === d.element))
      .map((k) => ({ cle: k, nom: THEMES[k].nom, fiche: STATUTS[k]?.fiche, regle: STATUTS[k]?.regle ?? '', color: DOCTRINE_COLORS[THEMES[k].element ?? ''] ?? '#C3CAD6', donne: lier(k, 'd'), sert: lier(k, 'v') }))
      .filter((s) => s.donne.length + s.sert.length > 0),
  })).filter((g) => g.statuts.length > 0);
}
