/**
 * Un build tient tout entier dans son lien : rien n'est gardé sur un serveur.
 * On y met les numéros des objets dans le jeu, jamais le compte du joueur.
 */
export interface Partage {
  nom: string;
  /** 0 Titan, 1 Chasseur, 2 Arcaniste. */
  classe: number;
  /** Armes, Mêlée, Grenade, Super, Classe, Santé. */
  stats: number[];
  /** Neuf emplacements : trois armes, cinq armures, la doctrine. 0 : vide. */
  objets: number[];
  /** Mods et attributs, pour les huit premiers emplacements. */
  plugs: number[][];
  pouvoirs: number[];
  artefact: number;
  attributs: number[];
}
const VERSION = 1;
export const NOM_MAX = 60;

export function encoder(p: Partage): string {
  const o: number[] = [VERSION, p.classe, ...Array.from({ length: 6 }, (_, i) => Math.max(0, Math.min(255, Math.round(p.stats[i] ?? 0))))];
  const n32 = (n: number) => o.push((n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255);
  const liste = (l: number[]) => { const x = l.slice(0, 30); o.push(x.length); x.forEach(n32); };
  for (let i = 0; i < 9; i++) n32(p.objets[i] ?? 0);
  for (let i = 0; i < 8; i++) liste(p.plugs[i] ?? []);
  liste(p.pouvoirs);
  n32(p.artefact);
  liste(p.attributs);
  return btoa(String.fromCharCode(...o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** null si le lien est abîmé ou coupé. */
export function decoder(code: string, nom: string): Partage | null {
  if (!code || code.length > 6000) return null;
  try {
    const s = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
    let i = 0;
    const n8 = () => { if (i >= s.length) throw new RangeError(); return s.charCodeAt(i++); };
    const n32 = () => ((n8() << 24) | (n8() << 16) | (n8() << 8) | n8()) >>> 0;
    const liste = () => Array.from({ length: n8() }, n32);
    if (n8() !== VERSION) return null;
    const classe = n8();
    if (classe > 2) return null;
    const stats = Array.from({ length: 6 }, n8);
    const objets = Array.from({ length: 9 }, n32);
    const plugs = Array.from({ length: 8 }, liste);
    return { nom: nom.trim().slice(0, NOM_MAX), classe, stats, objets, plugs, pouvoirs: liste(), artefact: n32(), attributs: liste() };
  } catch { return null; }
}

export const adresse = (p: Partage) => new URLSearchParams({ n: p.nom.trim().slice(0, NOM_MAX), b: encoder(p) }).toString();
