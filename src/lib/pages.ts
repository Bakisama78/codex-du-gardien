/* Chaque page est un fichier à part, chargé quand on l'ouvre : l'accueil reste léger.
 * Une seule liste pour les routes et pour le chargement anticipé. */

export const PAGES = {
  '/guide': () => import('../pages/QuizPage').then((m) => ({ Component: m.QuizPage })),
  '/builds': () => import('../pages/BuildsPage').then((m) => ({ Component: m.BuildsPage })),
  '/builds/:slug': () => import('../pages/BuildPage').then((m) => ({ Component: m.BuildPage })),
  '/builder': () => import('../pages/ComingSoonPage').then((m) => ({ Component: m.BuilderSoonPage })),
  '/mes-builds': () => import('../pages/ComingSoonPage').then((m) => ({ Component: m.MyBuildsSoonPage })),
  '/raids-et-donjons': () => import('../pages/RaidsPage').then((m) => ({ Component: m.RaidsPage })),
  '/raids-et-donjons/:slug': () => import('../pages/RaidGuidePage').then((m) => ({ Component: m.RaidGuidePage, loader: m.loader, shouldRevalidate: m.shouldRevalidate })),
  '/coffres-caches': () => import('../pages/HiddenChestsPage').then((m) => ({ Component: m.HiddenChestsPage })),
  '/destinations': () => import('../pages/DestinationsPage').then((m) => ({ Component: m.DestinationsPage })),
  '/butin': () => import('../pages/LootPage').then((m) => ({ Component: m.LootPage })),
  '/exotiques': () => import('../pages/ExoticsPage').then((m) => ({ Component: m.ExoticsPage })),
  '/sets': () => import('../pages/CatalogPage').then((m) => ({ Component: m.CatalogPage })),
  '/sets/:slug': () => import('../pages/SetPage').then((m) => ({ Component: m.SetPage })),
  '/doctrines': () => import('../pages/DoctrinesPage').then((m) => ({ Component: m.DoctrinesPage })),
  '/artefact': () => import('../pages/ArtifactPage').then((m) => ({ Component: m.ArtifactPage })),
  '/bonus': () => import('../pages/BonusPage').then((m) => ({ Component: m.BonusPage })),
  '/envie': () => import('../pages/IntentPage').then((m) => ({ Component: m.IntentPage })),
};

const deja = new Set<string>();
/** Charge une page dès qu'on approche de son lien (souris, doigt ou clavier) : elle s'ouvre alors sans attente. */
export function precharger(to: string) {
  const racine = `/${to.split(/[/?#]/)[1] ?? ''}`;
  if (deja.has(racine) || !(racine in PAGES)) return;
  deja.add(racine);
  PAGES[racine as keyof typeof PAGES]().catch(() => deja.delete(racine));
}
