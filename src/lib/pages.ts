/* Chaque page est un fichier à part, chargé quand on l'ouvre : l'accueil reste léger.
 * Une seule liste pour les routes et pour le chargement anticipé. */
import { chargerActivites } from '../hooks/useActivity';
import { chargerBonus } from '../hooks/useBonus';

/** Affiche la page d'un coup avec ses données : arrivées après, elles pousseraient le texte pendant la lecture.
 * Si elles ne se chargent pas, la page s'affiche quand même. */
const avec = async <T>(page: Promise<T>, ...donnees: Promise<void>[]) => {
  await Promise.all(donnees.map((d) => d.catch(() => {})));
  return page;
};

export const PAGES = {
  '/guide': () => {
    // Pour les résultats, à la fin du questionnaire : inutile de les attendre pour la première question.
    void avec(Promise.resolve(), chargerBonus(), chargerActivites());
    return import('../pages/QuizPage').then((m) => ({ Component: m.QuizPage }));
  },
  '/builds': () => import('../pages/BuildsPage').then((m) => ({ Component: m.BuildsPage })),
  '/builds/:slug': () => avec(import('../pages/BuildPage').then((m) => ({ Component: m.BuildPage })), chargerBonus(), chargerActivites()),
  '/builder': () => import('../pages/BuilderPage').then((m) => ({ Component: m.BuilderPage })),
  '/partage': () => avec(import('../pages/SharedPage').then((m) => ({ Component: m.SharedPage })), chargerBonus()),
  '/mes-builds': () => import('../pages/MyBuildsPage').then((m) => ({ Component: m.MyBuildsPage })),
  '/raids-et-donjons': () => import('../pages/RaidsPage').then((m) => ({ Component: m.RaidsPage })),
  '/raids-et-donjons/:slug': () => import('../pages/RaidGuidePage').then((m) => ({ Component: m.RaidGuidePage, loader: m.loader, shouldRevalidate: m.shouldRevalidate })),
  '/coffres-caches': () => import('../pages/HiddenChestsPage').then((m) => ({ Component: m.HiddenChestsPage })),
  '/destinations': () => import('../pages/DestinationsPage').then((m) => ({ Component: m.DestinationsPage })),
  '/butin': () => import('../pages/LootPage').then((m) => ({ Component: m.LootPage })),
  '/exotiques': () => avec(import('../pages/ExoticsPage').then((m) => ({ Component: m.ExoticsPage })), chargerBonus()),
  '/sets': () => import('../pages/CatalogPage').then((m) => ({ Component: m.CatalogPage })),
  '/sets/:slug': () => import('../pages/SetPage').then((m) => ({ Component: m.SetPage })),
  '/doctrines': () => avec(import('../pages/DoctrinesPage').then((m) => ({ Component: m.DoctrinesPage })), chargerBonus()),
  '/artefact': () => avec(import('../pages/ArtifactPage').then((m) => ({ Component: m.ArtifactPage })), chargerBonus()),
  '/bonus': () => avec(import('../pages/BonusPage').then((m) => ({ Component: m.BonusPage })), chargerBonus()),
  '/envie': () => avec(import('../pages/IntentPage').then((m) => ({ Component: m.IntentPage })), chargerBonus(), chargerActivites()),
  // Essai en cours : la future fiche d'une armure exotique. Aucun lien du site n'y mène.
  '/test-armure': () => avec(import('../pages/TestArmorPage').then((m) => ({ Component: m.TestArmorPage })), chargerBonus(), chargerActivites()),
};

const deja = new Set<string>();
/** Charge une page dès qu'on approche de son lien (souris, doigt ou clavier) : elle s'ouvre alors sans attente. */
export function precharger(to: string) {
  const racine = `/${to.split(/[/?#]/)[1] ?? ''}`;
  if (deja.has(racine) || !(racine in PAGES)) return;
  deja.add(racine);
  PAGES[racine as keyof typeof PAGES]().catch(() => deja.delete(racine));
}
