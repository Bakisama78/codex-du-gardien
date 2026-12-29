import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useStepNav } from '../hooks/useStepNav';

/** Partie d'une longue fiche, que le sommaire peut rejoindre. */
export function Partie({ id, children }: { id: string; children: ReactNode }) {
  return <div id={id} tabIndex={-1} className="partie outline-none">{children}</div>;
}

/** Raccourcis vers les parties d'une longue fiche. Ils restent en haut de l'écran pendant la lecture. */
export function Sommaire({ parties }: { parties: [id: string, nom: string][] }) {
  // Certaines parties ne s'affichent que si elles ont quelque chose à dire : pas de raccourci vers rien.
  const [absentes, setAbsentes] = useState('');
  useEffect(() => { setAbsentes(parties.filter(([id]) => !document.getElementById(id)).map(([id]) => id).join('|')); });
  const visibles = parties.filter(([id]) => !absentes.split('|').includes(id));
  const { courante, aller } = useStepNav(visibles.map(([id]) => id));

  const liste = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = liste.current;
    const li = ul?.querySelector<HTMLElement>('[aria-current]')?.parentElement;
    if (ul && li) ul.scrollTo({ left: li.offsetLeft - (ul.clientWidth - li.offsetWidth) / 2, behavior: 'smooth' });
  }, [courante]);

  return (
    <nav aria-label="Parties de la fiche" className="sticky top-0 z-30 -mx-4 border-b border-line bg-bg/95 backdrop-blur-md sm:-mx-6 lg:top-14 lg:mx-0">
      <ul ref={liste} className="defile relative flex overflow-x-auto px-1.5 sm:px-3.5 lg:px-0">
        {visibles.map(([id, nom]) => (
          <li key={id} className="shrink-0">
            <a href={`#${id}`} aria-current={courante === id ? 'location' : undefined} onClick={(e) => { e.preventDefault(); aller(id); }}
              className="relative block px-2.5 py-3.5 text-sm leading-none font-medium whitespace-nowrap text-ink-2 transition-colors duration-150 hover:text-ink aria-[current]:text-gold lg:px-3">
              {nom}
              {courante === id && <span aria-hidden="true" className="absolute inset-x-2.5 bottom-0 h-0.5 bg-gold lg:inset-x-3" />}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
