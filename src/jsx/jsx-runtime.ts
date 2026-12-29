/**
 * Chaque balise du site est créée ici (branché par `jsxImportSource` dans vite.config.ts).
 * Les textes y reçoivent les espaces insécables du français : plus de « : » ou de « » » seul au début
 * d'une ligne, et le code comme les données continuent de s'écrire avec des espaces simples.
 */
import { jsx as creer, jsxs as creerListe } from 'react/jsx-runtime';
import { soignerTextes } from './typo';

export { Fragment } from 'react/jsx-runtime';
export const jsx: typeof creer = (type, props, key) => creer(type, soignerTextes(type, props), key);
export const jsxs: typeof creerListe = (type, props, key) => creerListe(type, soignerTextes(type, props), key);
