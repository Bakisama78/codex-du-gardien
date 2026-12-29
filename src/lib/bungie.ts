/* Connexion au compte Bungie, depuis le navigateur du joueur.
 * Ces deux valeurs sont publiques par nature (application de type « Public ») : elles ne donnent accès à rien sans
 * l'accord du joueur. La clé privée des scripts, elle, n'est jamais dans le site. */
const CLIENT_ID = '58093';
const API_KEY = '295fc48c8477491a877f8f652274e20b';
const API = 'https://www.bungie.net/Platform';
const JETON = 'd2a:bungie';
const DEPART = 'd2a:bungie-depart';

interface Jeton { acces: string; fin: number }
/** Adresse à laquelle Bungie accepte de renvoyer le joueur : la connexion ne marche que là. */
export const SITE = 'https://bakisama78.github.io';

const lire = (): Jeton | null => {
  try {
    const j = JSON.parse(localStorage.getItem(JETON) ?? 'null') as Jeton | null;
    return j && j.fin > Date.now() ? j : null;
  } catch { return null; }
};
export const jetonValable = () => !!lire();
/** Moment où Bungie demandera de se reconnecter (une heure après la connexion). */
export const finDeConnexion = () => lire()?.fin ?? 0;
export const oublierJeton = () => localStorage.removeItem(JETON);

/** Envoie le joueur sur bungie.net, où il se connecte et donne son accord. */
export function allerSurBungie() {
  const state = crypto.randomUUID();
  sessionStorage.setItem(DEPART, JSON.stringify({ state, retour: location.pathname + location.search }));
  location.assign(`https://www.bungie.net/fr/OAuth/Authorize?${new URLSearchParams({ client_id: CLIENT_ID, response_type: 'code', state })}`);
}

/** Retour de bungie.net : l'adresse porte un code à usage unique. À lire avant que le routeur ne démarre. */
export function retourDeBungie(): Promise<void> | null {
  const p = new URLSearchParams(location.search);
  const [code, state, refus] = [p.get('code'), p.get('state'), p.get('error')];
  const brut = sessionStorage.getItem(DEPART);
  if (!brut || !state || (!code && !refus)) return null;
  sessionStorage.removeItem(DEPART);
  const depart = JSON.parse(brut) as { state: string; retour: string };
  history.replaceState(null, '', depart.retour);
  // Une réponse que ce navigateur n'a pas demandée est ignorée.
  if (depart.state !== state) return Promise.reject(new Error('La réponse de Bungie ne correspond pas à ta demande. Recommence la connexion.'));
  if (!code) return Promise.reject(new Error("Tu n'as pas donné ton accord sur bungie.net : rien n'a été connecté."));
  return (async () => {
    const r = await fetch(`${API}/App/OAuth/token/`, { method: 'POST', headers: { 'X-API-Key': API_KEY }, body: new URLSearchParams({ grant_type: 'authorization_code', code, client_id: CLIENT_ID }) });
    const j = await r.json().catch(() => null) as { access_token?: string; expires_in?: number } | null;
    if (!r.ok || !j?.access_token) throw new Error("Bungie n'a pas validé la connexion. Recommence.");
    localStorage.setItem(JETON, JSON.stringify({ acces: j.access_token, fin: Date.now() + ((j.expires_in ?? 3600) - 60) * 1000 } satisfies Jeton));
  })();
}

export class ErreurBungie extends Error {
  statut: string;
  constructor(statut: string, message: string) { super(message); this.statut = statut; }
}
const CLAIR: Record<string, string> = {
  SystemDisabled: 'Les serveurs de Bungie sont en maintenance. Réessaie plus tard.',
  DestinyCannotPerformActionAtThisLocation: "Impossible en pleine activité : va en orbite ou dans un espace social, ou quitte le jeu.",
  DestinyCharacterNotInTower: "Impossible en pleine activité : va en orbite ou dans un espace social, ou quitte le jeu.",
  DestinyNoRoomInDestination: "Il n'y a plus de place pour cet objet.",
  DestinyItemUniqueEquipRestricted: 'Un seul exotique à la fois : un autre est encore équipé.',
  DestinyItemNotFound: "L'objet n'est plus là où il était. Actualise ton coffre.",
  AccessNotPermittedByApplicationScope: "L'application n'a pas le droit d'équiper des objets.",
};
const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function appel<T>(chemin: string, corps?: unknown, essai = 0): Promise<T> {
  const j = lire();
  if (!j) throw new ErreurBungie('WebAuthRequired', 'Ta connexion a expiré. Reconnecte-toi.');
  const r = await fetch(API + chemin, {
    method: corps ? 'POST' : 'GET',
    headers: { 'X-API-Key': API_KEY, Authorization: `Bearer ${j.acces}`, ...(corps ? { 'Content-Type': 'application/json' } : {}) },
    body: corps ? JSON.stringify(corps) : undefined,
  }).catch(() => { throw new ErreurBungie('Reseau', 'Bungie ne répond pas. Vérifie ta connexion internet.'); });
  const d = await r.json().catch(() => null) as { Response: T; ErrorCode: number; ErrorStatus: string; Message: string; ThrottleSeconds: number } | null;
  if (r.status === 401 || d?.ErrorStatus === 'WebAuthRequired') { oublierJeton(); throw new ErreurBungie('WebAuthRequired', 'Ta connexion a expiré. Reconnecte-toi.'); }
  if (d?.ErrorCode === 1) return d.Response;
  if (d && /Throttle/.test(d.ErrorStatus) && essai < 2) { await attendre(Math.max(1, d.ThrottleSeconds) * 1000); return appel(chemin, corps, essai + 1); }
  throw new ErreurBungie(d?.ErrorStatus ?? `HTTP ${r.status}`, CLAIR[d?.ErrorStatus ?? ''] ?? d?.Message ?? 'Bungie a répondu par une erreur.');
}
