import { Link } from 'react-router';
import { usePageTitle } from '../hooks/usePageTitle';
import { useSite } from '../components/Layout';

export function NotFoundPage() {
  usePageTitle('Page introuvable');
  const { chercher } = useSite();
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-24 text-center">
      <h1 className="text-5xl font-bold">Cette page n'existe pas</h1>
      <p className="text-ink-2">L'adresse a changé, ou elle contient une faute. Cherche ce que tu voulais par son nom.</p>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" className="btn btn-primary" onClick={chercher}>Chercher</button>
        <Link to="/" className="btn">Aller à l'accueil</Link>
      </div>
    </div>
  );
}
