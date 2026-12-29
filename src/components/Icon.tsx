import type { CSSProperties } from 'react';

const PATHS = {
  star: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z',
  search: 'M11 4a7 7 0 105.3 11.6L20 19.3M11 4a7 7 0 010 14',
  close: 'M6 6l12 12M18 6L6 18',
  filter: 'M4 6h16M7 12h10M10 18h4',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  list: 'M4 6h16M4 12h16M4 18h16',
  chevronLeft: 'M15 5l-7 7 7 7',
  chevronRight: 'M9 5l7 7-7 7',
  arrowRight: 'M5 12h14M13 6l6 6-6 6',
  plus: 'M12 5v14M5 12h14',
  trash: 'M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  upload: 'M12 20V9M7 14l5-5 5 5M5 4h14',
  expand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  shield: 'M12 3l8 4v6c0 4.5-3.4 7.4-8 8-4.6-.6-8-3.5-8-8V7z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  play: 'M8 5.5v13l10.5-6.5z',
  chest: 'M4 11V9a4 4 0 014-4h8a4 4 0 014 4v2M4 11h16v8H4zM12 10v4',
  route: 'M6 20a2.2 2.2 0 100-4.4A2.2 2.2 0 006 20zM18 8.4A2.2 2.2 0 1018 4a2.2 2.2 0 000 4.4zM8.2 17.8H15a3.2 3.2 0 000-6.4H9A3.2 3.2 0 019 5h6.8',
  idol: 'M12 3c3.6 0 6 2.4 6 6 0 5-3 12-6 12S6 14 6 9c0-3.6 2.4-6 6-6zM9 10l2 1.2M15 10l-2 1.2M10.5 16h3',
  target: 'M12 19a7 7 0 100-14 7 7 0 000 14zM12 13.8a1.8 1.8 0 100-3.6 1.8 1.8 0 000 3.6zM12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5',
  skull: 'M12 3a8 8 0 00-8 8c0 2.6 1.2 4.6 3 6v3.5h10V17c1.8-1.4 3-3.4 3-6a8 8 0 00-8-8zM8.8 11.8h.4M14.8 11.8h.4M10.5 20.5v-2.2M13.5 20.5v-2.2',
  bulb: 'M9.5 18.5h5M10.5 21.2h3M8.7 14.7a6 6 0 116.6 0c-.6.5-.8 1.2-.8 2v.1h-5v-.1c0-.8-.2-1.5-.8-2z',
  layers: 'M12 4l8.5 4.5L12 13 3.5 8.5zM3.5 12.5L12 17l8.5-4.5M3.5 16.5L12 21l8.5-4.5',
  gate: 'M5 21V11a7 7 0 0114 0v10M3 21h18M9.5 21v-8.5a2.5 2.5 0 015 0V21',
  pin: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0113 0c0 5-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  book: 'M5 19.5v-14A2.5 2.5 0 017.5 3H19v14H7.5A2.5 2.5 0 005 19.5zM5 19.5A2.5 2.5 0 007.5 22H19v-5',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5.2l3.2 2',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 18, filled = false, className = '', style }: { name: IconName; size?: number; filled?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
