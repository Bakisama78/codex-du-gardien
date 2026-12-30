import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/rajdhani/600.css';
import '@fontsource/rajdhani/700.css';
import './index.css';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PAGES } from './lib/pages';
import { retourDeBungie } from './lib/bungie';
import { attendreConnexion } from './hooks/useCompte';

// Retour de bungie.net : l'adresse est nettoyée avant que le routeur ne la lise.
const connexion = retourDeBungie();
if (connexion) attendreConnexion(connexion);

// Après une mise en ligne, un onglet resté ouvert demande des fichiers qui n'existent plus : on recharge une fois.
window.addEventListener('vite:preloadError', () => {
  if (sessionStorage.getItem('d2a:recharge') === location.pathname) return;
  sessionStorage.setItem('d2a:recharge', location.pathname);
  location.reload();
});

// Adresse tapée, favori ou lien reçu : la page s'ouvre en haut. On retrouve sa place seulement en actualisant
// ou en revenant en arrière. (Les pages ouvertes ainsi sont mémorisées par leur adresse, voir ScrollRestoration.)
const [arrivee] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
if (arrivee?.type === 'navigate') {
  const cle = 'react-router-scroll-positions';
  const places = Object.entries(JSON.parse(sessionStorage.getItem(cle) ?? '{}') as Record<string, number>);
  sessionStorage.setItem(cle, JSON.stringify(Object.fromEntries(places.filter(([k]) => !k.startsWith('/')))));
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    hydrateFallbackElement: <div className="skeleton h-dvh" aria-label="Chargement" />,
    children: [
      { path: '/', element: <HomePage /> },
      ...Object.entries(PAGES).map(([path, lazy]) => ({ path, lazy })),
      // Anciennes adresses, gardées pour les favoris.
      { path: '/ou-trouver', element: <Navigate to="/destinations" replace /> },
      { path: '/conquetes', element: <Navigate to="/butin?vue=conquetes" replace /> },
      { path: '/test-armure', element: <Navigate to="/envie?armure=main-de-caliban" replace /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
