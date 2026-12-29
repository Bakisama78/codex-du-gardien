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

// Après une mise en ligne, un onglet resté ouvert demande des fichiers qui n'existent plus : on recharge une fois.
window.addEventListener('vite:preloadError', () => {
  if (sessionStorage.getItem('d2a:recharge') === location.pathname) return;
  sessionStorage.setItem('d2a:recharge', location.pathname);
  location.reload();
});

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
      { path: '*', element: <NotFoundPage /> },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
