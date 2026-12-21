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
import { CatalogPage } from './pages/CatalogPage';
import { SetPage } from './pages/SetPage';
import { BuilderPage } from './pages/BuilderPage';
import { MyBuildsPage } from './pages/MyBuildsPage';
import { IntentPage } from './pages/IntentPage';
import { DestinationsPage } from './pages/DestinationsPage';
import { ExoticsPage } from './pages/ExoticsPage';
import { LootPage } from './pages/LootPage';
import { ArtifactPage } from './pages/ArtifactPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { QuizPage } from './pages/QuizPage';
import { DoctrinesPage } from './pages/DoctrinesPage';

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/sets', element: <CatalogPage /> },
      { path: '/sets/:slug', element: <SetPage /> },
      { path: '/builder', element: <BuilderPage /> },
      { path: '/mes-builds', element: <MyBuildsPage /> },
      { path: '/envie', element: <IntentPage /> },
      { path: '/destinations', element: <DestinationsPage /> },
      { path: '/exotiques', element: <ExoticsPage /> },
      { path: '/butin', element: <LootPage /> },
      { path: '/artefact', element: <ArtifactPage /> },
      { path: '/guide', element: <QuizPage /> },
      { path: '/doctrines', element: <DoctrinesPage /> },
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
