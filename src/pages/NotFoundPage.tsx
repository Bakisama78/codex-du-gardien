import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-24 text-center">
      <p className="label text-gold">Erreur 404</p>
      <h1 className="text-5xl font-bold">Introuvable</h1>
      <p className="text-ink-2">Cette page ou ce set n'existe pas.</p>
      <Link to="/sets" className="btn btn-primary">Retour au catalogue</Link>
    </div>
  );
}
