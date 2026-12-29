/** Même chose que jsx-runtime.ts, pour le serveur de développement. */
import { jsxDEV as creer } from 'react/jsx-dev-runtime';
import { soignerTextes } from './typo';

export { Fragment } from 'react/jsx-dev-runtime';
export const jsxDEV: typeof creer = (type, props, ...reste) => creer(type, soignerTextes(type, props), ...reste);
