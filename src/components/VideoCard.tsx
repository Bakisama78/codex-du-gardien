import { useState } from 'react';
import type { Video } from '../lib/parcours';
import { Icon } from './Icon';

/** Vidéo YouTube : rien n'est demandé à YouTube tant qu'on n'a pas cliqué. */
export function VideoCard({ v }: { v: Video }) {
  const [on, setOn] = useState(false);
  if (on) return (
    <iframe
      title={v.titre} src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`} referrerPolicy="strict-origin-when-cross-origin"
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen" className="aspect-video w-full rounded-lg border border-line bg-black"
    />
  );
  return (
    <button type="button" onClick={() => setOn(true)} className="group flex w-full items-center gap-3 rounded-lg border border-line bg-surface p-2.5 text-left transition-colors duration-150 hover:border-ink-3/50">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface-2 text-ink transition-colors duration-150 group-hover:bg-ink group-hover:text-bg"><Icon name="play" size={18} filled /></span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold">Vidéo de {v.auteur}{v.langue === 'en' ? ', en anglais' : ''}</span>
        <span className="line-clamp-1 text-xs text-ink-3" lang={v.langue}>{v.titre}</span>
      </span>
    </button>
  );
}
