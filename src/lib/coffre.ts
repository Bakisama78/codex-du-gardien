import raw from '../data/objets.json';
import { appel, ErreurBungie } from './bungie';
import type { ClassKey } from './base';
import type { StatKey } from './stats';

/* Le coffre et les personnages d'un joueur connecté, et les actions « déplacer » et « équiper ».
 * Rien ne sort du navigateur, sauf les demandes faites à Bungie. Fichier lourd : chargé à la demande. */

type Def = [nom: string, icone: string, slot: number, rarete: number, type: number, classe: number, degats: number, set: number];
const data = raw as unknown as { types: string[]; sets: string[]; objets: Record<string, Def>; doctrines: Record<string, number[][]>; equipements: Record<'noms' | 'icones' | 'couleurs', Record<string, string>> };
const image = (i?: string) => (i ? `https://www.bungie.net${i.startsWith('/') ? i : `/common/destiny2_content/icons/${i}`}` : null);

export const SLOTS = ['Cinétique', 'Énergétique', 'Puissante', 'Casque', 'Gants', 'Torse', 'Jambes', 'Objet de classe', 'Doctrine'] as const;
export const DOCTRINE = 8;
const CLASSES: ClassKey[] = ['titan', 'chasseur', 'arcaniste'];
const DEGATS: Record<number, string> = { 1: 'Cinétique', 2: 'Cryo-électrique', 3: 'Solaire', 4: 'Abyssal', 6: 'Stase', 7: 'Filobscur' };
const STAT_HASH: Record<StatKey, number> = { armes: 2996146975, sante: 392767087, classe: 1943323491, grenade: 1735777505, super: 144602215, melee: 4244567218 };

export interface Objet {
  id: string; hash: number; nom: string; icone: string | null; slot: number; exotique: boolean; type: string;
  classe: ClassKey | null; element: string | null; set: string | null; puissance: number;
  stats: Partial<Record<StatKey, number>> | null;
  /** Personnage qui l'a (null : dans le coffre). */
  perso: string | null; equipe: boolean; deplacable: boolean; verrouille: boolean;
}
export interface EquipementJeu { index: number; nom: string; icone: string | null; fond: string | null; objets: Objet[] }
export interface Personnage { id: string; classe: ClassKey; puissance: number; embleme: string | null; equipements: EquipementJeu[] }
export interface Compte { type: number; id: string; pseudo: string; persos: Personnage[]; objets: Objet[] }

interface Brut { itemHash: number; itemInstanceId?: string; bucketHash: number; state: number; transferStatus: number }
interface Profil {
  characters: { data: Record<string, { characterId: string; classType: number; light: number; emblemBackgroundPath?: string; dateLastPlayed: string }> };
  profileInventory: { data?: { items: Brut[] } };
  characterInventories: { data?: Record<string, { items: Brut[] }> };
  characterEquipment: { data?: Record<string, { items: Brut[] }> };
  characterLoadouts?: { data?: Record<string, { loadouts: { nameHash: number; iconHash: number; colorHash: number; items: { itemInstanceId: string }[] }[] }> };
  itemComponents: { instances: { data?: Record<string, { damageType: number; primaryStat?: { value: number } }> }; stats: { data?: Record<string, { stats: Record<string, { value: number }> }> } };
}
const COURRIER = 215593132;

export async function lireCompte(): Promise<Compte> {
  const m = await appel<{ destinyMemberships: { membershipType: number; membershipId: string; crossSaveOverride: number; displayName: string; bungieGlobalDisplayName?: string }[]; primaryMembershipId?: string }>('/User/GetMembershipsForCurrentUser/');
  const liste = m.destinyMemberships;
  const croise = liste.find((x) => x.crossSaveOverride && x.crossSaveOverride === x.membershipType);
  const moi = liste.find((x) => x.membershipId === m.primaryMembershipId) ?? croise ?? liste[0];
  if (!moi) throw new ErreurBungie('SansDestiny', "Ce compte Bungie n'a pas de Gardien. Connecte-toi avec la plateforme sur laquelle tu joues.");
  const p = await appel<Profil>(`/Destiny2/${moi.membershipType}/Profile/${moi.membershipId}/?components=102,200,201,205,206,300,304`);
  if (!p.profileInventory?.data) throw new ErreurBungie('Prive', "Bungie n'a pas donné accès à ton coffre. Reconnecte-toi en acceptant les autorisations.");
  const objets: Objet[] = [];
  const ajouter = (b: Brut, perso: string | null, equipe: boolean) => {
    const d = data.objets[b.itemHash]; const id = b.itemInstanceId;
    if (!d || !id || b.bucketHash === COURRIER) return;
    const inst = p.itemComponents.instances.data?.[id];
    const st = d[2] >= 3 && d[2] <= 7 ? p.itemComponents.stats.data?.[id]?.stats : undefined;
    objets.push({
      id, hash: b.itemHash, nom: d[0], icone: image(d[1]), slot: d[2], exotique: d[3] === 6, type: data.types[d[4]] ?? '',
      classe: CLASSES[d[5]] ?? null, element: d[2] < 3 ? DEGATS[inst?.damageType ?? d[6]] ?? null : null, set: data.sets[d[7]] ?? null,
      puissance: inst?.primaryStat?.value ?? 0,
      stats: st ? Object.fromEntries(Object.entries(STAT_HASH).map(([k, h]) => [k, st[h]?.value ?? 0])) : null,
      perso, equipe, deplacable: !(b.transferStatus & 2), verrouille: !!(b.state & 1),
    });
  };
  p.profileInventory.data.items.forEach((b) => ajouter(b, null, false));
  for (const [c, v] of Object.entries(p.characterInventories.data ?? {})) v.items.forEach((b) => ajouter(b, c, false));
  for (const [c, v] of Object.entries(p.characterEquipment.data ?? {})) v.items.forEach((b) => ajouter(b, c, true));
  const parId = new Map(objets.map((o) => [o.id, o]));
  const persos = Object.values(p.characters.data).sort((a, b) => b.dateLastPlayed.localeCompare(a.dateLastPlayed)).map((c): Personnage => ({
    id: c.characterId, classe: CLASSES[c.classType], puissance: c.light, embleme: image(c.emblemBackgroundPath),
    equipements: (p.characterLoadouts?.data?.[c.characterId]?.loadouts ?? []).map((l, index) => ({
      index, nom: data.equipements.noms[l.nameHash] ?? `Équipement ${index + 1}`, icone: image(data.equipements.icones[l.iconHash]), fond: image(data.equipements.couleurs[l.colorHash]),
      objets: l.items.flatMap((i) => parId.get(i.itemInstanceId) ?? []).sort((a, b) => a.slot - b.slot),
    })).filter((l) => l.objets.length > 0),
  }));
  return { type: moi.membershipType, id: moi.membershipId, pseudo: moi.bungieGlobalDisplayName || moi.displayName, persos, objets };
}

/* ---------- Équiper ---------- */
export interface Etape { texte: string; ok: boolean; erreur?: string }
const PLACES = 9;
const pause = () => new Promise((r) => setTimeout(r, 150));

/** Équipe un équipement enregistré dans le jeu, avec ses mods et sa doctrine. */
export const equiperDuJeu = (c: Compte, perso: string, index: number) =>
  appel('/Destiny2/Actions/Loadouts/EquipLoadout/', { loadoutIndex: index, characterId: perso, membershipType: c.type });

/** Ce qu'il faudra déplacer pour équiper ces objets : à montrer avant d'agir. */
export function preparer(c: Compte, perso: string, choix: Objet[]) {
  const pris = new Set(choix.map((o) => o.id));
  const aVenir = choix.filter((o) => o.perso !== perso);
  /** Objets renvoyés au coffre parce que l'emplacement est plein. */
  const sortis = aVenir.flatMap((o) => {
    const la = c.objets.filter((x) => x.perso === perso && x.slot === o.slot && !x.equipe);
    if (la.length < PLACES) return [];
    return la.filter((x) => !pris.has(x.id) && x.deplacable).sort((a, b) => Number(a.exotique) - Number(b.exotique) || a.puissance - b.puissance).slice(0, 1);
  });
  return { aVenir, sortis };
}

/** Amène les objets sur le personnage puis les équipe. `dire` reçoit chaque étape au fur et à mesure. */
export async function equiper(c: Compte, perso: string, choix: Objet[], pouvoirs: number[], dire: (e: Etape) => void) {
  const deplacer = (o: Objet, versCoffre: boolean, qui: string) => appel('/Destiny2/Actions/Items/TransferItem/', { itemReferenceHash: o.hash, stackSize: 1, transferToVault: versCoffre, itemId: o.id, characterId: qui, membershipType: c.type }).then(pause);
  const prets: Objet[] = [];
  const { sortis } = preparer(c, perso, choix);
  const essayer = async (texte: string, f: () => Promise<unknown>) => {
    try { await f(); dire({ texte, ok: true }); return true; } catch (e) {
      // Connexion perdue ou serveurs arrêtés : inutile de continuer avec les autres objets.
      if (e instanceof ErreurBungie && ['WebAuthRequired', 'Reseau', 'SystemDisabled'].includes(e.statut)) throw e;
      dire({ texte, ok: false, erreur: (e as Error).message }); return false;
    }
  };
  for (const o of choix) {
    if (o.perso === perso) { if (!o.equipe) prets.push(o); continue; }
    const amene = await essayer(`Amener ${o.nom}`, async () => {
      if (!o.deplacable && !o.equipe) throw new Error('Cet objet ne peut pas changer de personnage.');
      if (o.perso) {
        if (o.equipe) {
          const autre = c.objets.find((x) => x.perso === o.perso && x.slot === o.slot && !x.equipe && !x.exotique);
          if (!autre) throw new Error("Il est équipé sur un autre personnage, qui n'a rien pour le remplacer.");
          await appel('/Destiny2/Actions/Items/EquipItem/', { itemId: autre.id, characterId: o.perso, membershipType: c.type }).then(pause);
        }
        await deplacer(o, true, o.perso);
      }
      const place = sortis.find((x) => x.slot === o.slot);
      if (place) await deplacer(place, true, perso);
      await deplacer(o, false, perso);
    });
    if (amene) prets.push(o);
  }
  // Les exotiques en dernier : le jeu refuse d'en équiper un tant que l'ancien est en place.
  for (const o of prets.sort((a, b) => Number(a.exotique) - Number(b.exotique))) {
    await essayer(`Équiper ${o.nom}`, () => appel('/Destiny2/Actions/Items/EquipItem/', { itemId: o.id, characterId: perso, membershipType: c.type }).then(pause));
  }
  const doctrine = choix.find((o) => o.slot === DOCTRINE);
  // Sur une autre doctrine que celle du build, on ne touche à rien.
  if (doctrine && pouvoirs.length && accepte(doctrine, pouvoirs)) await regler(c, perso, doctrine, pouvoirs, essayer);
}

/** Place les pouvoirs, aspects et fragments voulus dans une doctrine. */
async function regler(c: Compte, perso: string, d: Objet, voulus: number[], essayer: (t: string, f: () => Promise<unknown>) => Promise<boolean>) {
  await essayer('Régler la doctrine', async () => {
    const r = await appel<{ sockets: { data?: { sockets: { plugHash?: number }[] } } }>(`/Destiny2/${c.type}/Profile/${c.id}/Item/${d.id}/?components=305`);
    const actuel = r.sockets.data?.sockets.map((s) => s.plugHash ?? 0) ?? [];
    const places = data.doctrines[d.hash] ?? [];
    // Dans l'ordre des emplacements : les aspects passent avant les fragments, dont ils fixent le nombre.
    const reste = new Set(voulus);
    const plan = places.map((permis, i) => {
      const deja = actuel[i] && reste.has(actuel[i]) ? actuel[i] : 0;
      if (deja) reste.delete(deja);
      return { i, permis, plug: deja };
    });
    let rates = 0;
    for (const p of plan) {
      if (p.plug) continue;
      const plug = [...reste].find((h) => p.permis.includes(h));
      if (!plug) continue;
      reste.delete(plug);
      try {
        await appel('/Destiny2/Actions/Items/InsertSocketPlugFree/', { plug: { socketIndex: p.i, socketArrayType: 0, plugItemHash: plug }, itemId: d.id, characterId: perso, membershipType: c.type });
        await new Promise((r2) => setTimeout(r2, 500));
      } catch (e) { if (e instanceof ErreurBungie && e.statut === 'WebAuthRequired') throw e; rates++; }
    }
    if (rates) throw new Error(`${rates} pouvoir${rates > 1 ? 's' : ''}, aspect${rates > 1 ? 's' : ''} ou fragment${rates > 1 ? 's' : ''} à placer à la main : pas encore débloqué${rates > 1 ? 's' : ''}, ou refusé${rates > 1 ? 's' : ''} par le jeu.`);
  });
}

/** Vrai si cette doctrine peut recevoir tous ces pouvoirs. */
const accepte = (o: Objet, pouvoirs: number[]) => pouvoirs.every((h) => data.doctrines[o.hash]?.some((l) => l.includes(h)));
/** Doctrine du joueur faite pour ces pouvoirs (null : pas débloquée). */
export const doctrinePour = (objets: Objet[], pouvoirs: number[]) => objets.find((o) => o.slot === DOCTRINE && accepte(o, pouvoirs)) ?? null;
