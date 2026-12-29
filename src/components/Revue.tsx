import type { Genre, Remarque } from '../lib/revue';

const GENRES: Record<Genre, { nom: string; couleur: string }> = {
  attention: { nom: 'Ne marche pas', couleur: '#FF8A80' }, manque: { nom: 'Il manque', couleur: '#FFB36B' }, echange: { nom: 'À échanger', couleur: '#E0B44C' }, doublon: { nom: 'Double emploi', couleur: '#7CC7FF' },
};

/** Les remarques de la relecture, de la plus gênante au détail. */
export function Revue({ remarques, soin }: { remarques: readonly Remarque[]; soin: readonly string[] }) {
  return (
    <div className="flex flex-col gap-3">
      {remarques.length > 0 && (
        <ul className="grid items-start gap-3 md:grid-cols-2">
          {remarques.map((r) => (
            <li key={r.titre} className="panel p-4">
              <p className="text-xs font-semibold" style={{ color: GENRES[r.genre].couleur }}>{GENRES[r.genre].nom}</p>
              <p className="mt-0.5 font-display text-lg leading-tight font-bold">{r.titre}</p>
              <p className="mt-1 text-sm text-ink-2">{r.texte}</p>
            </li>
          ))}
        </ul>
      )}
      {soin.length > 0 && <p className="text-sm text-ink-2"><span className="font-semibold text-planete">Ce qui te garde en vie : </span>{soin.slice(0, 5).join(', ')}.</p>}
    </div>
  );
}
