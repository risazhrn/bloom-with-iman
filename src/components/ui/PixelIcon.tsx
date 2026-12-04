import type { ReactNode } from 'react';

type PixelIconName =
  | 'home'
  | 'calendar'
  | 'heart'
  | 'journal'
  | 'target'
  | 'settings'
  | 'rug'
  | 'book'
  | 'cloud'
  | 'moon'
  | 'sun'
  | 'sunrise'
  | 'flower'
  | 'sparkle';

const SHAPES: Record<PixelIconName, ReactNode> = {
  home: <><path fill="#d7799b" d="M1 7h2V5h2V3h2V1h2v2h2v2h2v2h2v2h-2v6H3V9H1z"/><path fill="#fff0da" d="M5 8h6v5H9V9H7v4H5z"/><path fill="#783e50" d="M7 10h2v5H7z"/></>,
  calendar: <><path fill="#ab5271" d="M1 3h3V1h2v2h4V1h2v2h3v12H1z"/><path fill="#fff0da" d="M3 7h10v6H3z"/><path fill="#d7799b" d="M4 8h2v2H4zm4 0h2v2H8zm-4 3h2v1H4zm4 0h2v1H8z"/></>,
  heart: <><path fill="#ab5271" d="M2 2h4v2h4V2h4v2h2v5h-2v2h-2v2h-2v2H6v-2H4v-2H2V9H0V4h2z"/><path fill="#f5b2c9" d="M2 4h4v2h4V4h4v5h-2v2h-2v2H6v-2H4V9H2z"/><path fill="#fff4e5" d="M3 5h2v2H3z"/></>,
  journal: <><path fill="#98516a" d="M3 1h11v14H3z"/><path fill="#f4bad0" d="M5 3h7v10H5z"/><path fill="#fff5df" d="M6 4h5v2H6zm0 4h5v1H6zm0 3h4v1H6z"/><path fill="#783e50" d="M1 4h4v1H1zm0 4h4v1H1zm0 4h4v1H1z"/></>,
  target: <><path fill="#98516a" d="M4 1h8v2h2v2h2v6h-2v2h-2v2H4v-2H2v-2H0V5h2V3h2z"/><path fill="#f7c2d1" d="M4 3h8v2h2v6h-2v2H4v-2H2V5h2z"/><path fill="#98516a" d="M6 5h4v2h2v2h-2v2H6V9H4V7h2z"/><path fill="#ffe1a0" d="M7 7h2v2H7z"/></>,
  settings: <><path fill="#d7799b" d="M6 0h4v3h3v3h3v4h-3v3h-3v3H6v-3H3v-3H0V6h3V3h3z"/><path fill="#fff0da" d="M5 5h6v6H5z"/><path fill="#783e50" d="M7 7h2v2H7z"/></>,
  rug: <><path fill="#98516a" d="M2 1h12v13H2zM2 14h2v2H2zm5 0h2v2H7zm5 0h2v2h-2z"/><path fill="#e99ab5" d="M4 3h8v9H4z"/><path fill="#ffe1a0" d="M7 4h2v2h2v5H5V6h2z"/></>,
  book: <><path fill="#98516a" d="M0 3h6v1h4V3h6v11h-6v1H6v-1H0z"/><path fill="#fff0da" d="M2 5h4v1h1v7H2zm7 1h1V5h4v8H9z"/><path fill="#d7799b" d="M3 7h3v1H3zm0 3h3v1H3zm7-3h3v1h-3zm0 3h3v1h-3z"/></>,
  cloud: <><path fill="#a75c76" d="M4 4h2V2h5v2h2v3h3v5h-2v2H2v-2H0V7h4z"/><path fill="#f6c4d5" d="M6 4h5v3h3v5H2V8h4z"/></>,
  moon: <><path fill="#d3a04e" d="M6 1h5v2H8v3H6v4h2v2h5v-2h2v3h-2v2H5v-2H2V5h2V3h2z"/><path fill="#ffe4a0" d="M6 3h2v3H4v5h2v2h5v1H5v-2H3V6h2z"/></>,
  sun: <><path fill="#d99b45" d="M7 0h2v3H7zM0 7h3v2H0zm13 0h3v2h-3zM7 13h2v3H7zM2 2h2v2H2zm10 0h2v2h-2zM2 12h2v2H2zm10 0h2v2h-2zM5 4h6v1h1v6h-1v1H5v-1H4V5h1z"/><path fill="#ffe1a0" d="M6 6h4v4H6z"/></>,
  sunrise: <><path fill="#d99b45" d="M7 1h2v3H7zM1 5h2v2H1zm12 0h2v2h-2zM5 6h6v2h2v4H3V8h2z"/><path fill="#ffe1a0" d="M6 8h4v4H6z"/><path fill="#b76c86" d="M0 12h16v2H0z"/></>,
  flower: <><path fill="#86a078" d="M7 8h2v8H7zm-5 3h4v3H2zm8 2h4v2h-4z"/><path fill="#d7799b" d="M5 0h6v3h3v5h-3v3H5V8H2V3h3z"/><path fill="#ffe1a0" d="M6 4h4v3H6z"/></>,
  sparkle: <path fill="#d3a04e" d="M7 0h2v5h2v2h5v2h-5v2H9v5H7v-5H5V9H0V7h5V5h2z"/>,
};

const ALIASES: Record<string, PixelIconName> = {
  subuh: 'sunrise',
  zuhur: 'sun',
  asar: 'sun',
  magrib: 'sunrise',
  isya: 'moon',
};

export default function PixelIcon({
  name,
  className = '',
}: {
  name: string;
  className?: string;
}) {
  const key = (ALIASES[name] || name) as PixelIconName;
  return (
    <svg
      className={`pixel-icon ${className}`.trim()}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {SHAPES[key] || SHAPES.heart}
    </svg>
  );
}
