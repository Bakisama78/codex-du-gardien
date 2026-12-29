/**
 * Les liens entre les pièces, écrits à la main à partir des effets mesurés.
 *
 * Chaque pièce dit ce qu'elle donne (d) et ce dont elle se sert (v). Deux
 * pièces vont ensemble quand l'une donne ce dont l'autre se sert : c'est la
 * seule règle. Avant, le site comparait les mots des descriptions, et « fusil à
 * fusion » finissait associé à « grenade à fusion ».
 *
 * Une clé peut proposer plusieurs choix séparés par « | ». La force va de 1 (un
 * à-côté) à 3 (la raison d'être de la pièce) ; sans précision, elle vaut 2.
 *
 * Quand une armure réclame un genre d'arme, la clé commence par :
 *   t: le type          t:Glaive
 *   e: l'élément        e:Stase, ou e:* pour « l'élément de ton Super »
 *   m: les munitions    m:Principale
 * et « + » réunit deux conditions (t:Arc de combat+m:Principale). Un cinquième
 * élément dit avec quelles armes le don existe (« Restauration à chaque frag »,
 * mais seulement avec une arme solaire).
 */
export type Force = 1 | 2 | 3
export type Lien = readonly [sens: 'd' | 'v', cle: string, phrase: string, force?: Force, si?: string]
export type Liens = Readonly<Record<string, readonly Lien[]>>
