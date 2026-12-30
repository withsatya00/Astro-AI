import React from 'react';

// Decorative artwork for the home page, drawn as SVG so it stays sharp and on-palette.

// A leafy branch for the corners of the hero and the offer banner.
export function LeafBranch({ className = '' }) {
  const leaf = (x, y, r, s = 1) => (
    <path
      key={`${x}-${y}`}
      d="M0 0c6-8 18-10 28-6-6 8-18 10-28 6z"
      transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}
      fill="currentColor"
      fillOpacity="0.18"
      stroke="currentColor"
      strokeWidth="1"
    />
  );
  return (
    <svg viewBox="0 0 160 160" className={className} fill="none" aria-hidden="true">
      <path d="M6 154C40 120 70 80 92 30" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      {leaf(20, 138, -70, 0.9)}{leaf(26, 132, 10, 0.9)}
      {leaf(40, 114, -78, 1)}{leaf(46, 108, 0, 1)}
      {leaf(58, 88, -84, 1.05)}{leaf(64, 82, -8, 1.05)}
      {leaf(74, 62, -90, 1)}{leaf(80, 56, -16, 1)}
      {leaf(88, 38, -96, 0.85)}{leaf(92, 32, -24, 0.85)}
    </svg>
  );
}

// A soft cluster of solid leaves (indoor plant / creeper) for the hero edges. Usually rendered slightly blurred.
export function PlantCluster({ className = '' }) {
  const leaves = [
    [70, 150, -40, 1.25, '#7FB24A'], [96, 120, -12, 1.1, '#94C25E'], [60, 104, -62, 1, '#6AA23A'],
    [110, 86, 8, 1.05, '#A6CC72'], [82, 70, -30, 0.95, '#7FB24A'], [128, 56, 24, 0.9, '#94C25E'],
    [52, 58, -78, 0.85, '#8CBC55'], [100, 34, -6, 0.8, '#A6CC72'], [140, 120, 30, 1, '#6AA23A'],
    [150, 82, 46, 0.85, '#8CBC55'],
  ];
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <path d="M100 200C96 160 90 120 76 70M100 200c6-40 18-80 40-120M100 200c-12-30-28-60-46-82" stroke="#5E8F2E" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.6" />
      {leaves.map(([x, y, r, s, c], i) => (
        <path key={i} d="M0 0c-10-14-8-34 6-46 12 12 14 32 4 46-3 4-7 4-10 0z" fill={c} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} />
      ))}
    </svg>
  );
}

// Stylised lotus with gold petals and green leaves, for the offer banner.
export function LotusArt({ className = '' }) {
  return (
    <svg viewBox="0 0 220 150" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="lotusPetal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF4C9" />
          <stop offset="0.55" stopColor="#F1D27A" />
          <stop offset="1" stopColor="#D4A23A" />
        </linearGradient>
        <linearGradient id="lotusInner" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFBEA" />
          <stop offset="1" stopColor="#EBC35E" />
        </linearGradient>
        <linearGradient id="lotusLeaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9CC45A" />
          <stop offset="1" stopColor="#4C8008" />
        </linearGradient>
        <radialGradient id="lotusGlow" cx="0.5" cy="0.55" r="0.5">
          <stop offset="0" stopColor="#FFF3C4" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFF3C4" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="110" cy="80" rx="105" ry="70" fill="url(#lotusGlow)" />
      <path d="M8 126c30-22 70-26 102-10-36 12-70 14-102 10z" fill="url(#lotusLeaf)" />
      <path d="M212 126c-30-22-70-26-102-10 36 12 70 14 102 10z" fill="url(#lotusLeaf)" />
      <path d="M110 120c-30-6-62-24-78-52 30 0 58 18 78 52z" fill="url(#lotusPetal)" stroke="#C49A3A" strokeWidth="1" />
      <path d="M110 120c30-6 62-24 78-52-30 0-58 18-78 52z" fill="url(#lotusPetal)" stroke="#C49A3A" strokeWidth="1" />
      <path d="M110 120c-24-12-42-38-44-70 22 12 40 38 44 70z" fill="url(#lotusPetal)" stroke="#C49A3A" strokeWidth="1" />
      <path d="M110 120c24-12 42-38 44-70-22 12-40 38-44 70z" fill="url(#lotusPetal)" stroke="#C49A3A" strokeWidth="1" />
      <path d="M110 120c-14-20-16-56 0-86 16 30 14 66 0 86z" fill="url(#lotusInner)" stroke="#C49A3A" strokeWidth="1" />
      <path d="M78 124c10 4 22 6 32 6s22-2 32-6" stroke="#4C8008" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

// Small gift box in theme colours.
export function GiftArt({ className = '' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="giftBox" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4B23E" />
          <stop offset="1" stopColor="#D9771F" />
        </linearGradient>
      </defs>
      <rect x="7" y="20" width="34" height="23" rx="3" fill="url(#giftBox)" />
      <rect x="4" y="14" width="40" height="9" rx="2.5" fill="#E8902A" />
      <rect x="21" y="14" width="6" height="29" fill="#C0392B" />
      <path d="M24 14c-3-7-12-9-12-4 0 3 6 4 12 4zM24 14c3-7 12-9 12-4 0 3-6 4-12 4z" fill="#C0392B" />
    </svg>
  );
}

// Filled gold icons for the stats strip, as in the theme.
const GOLD = (
  <defs>
    <linearGradient id="statGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F6CF5A" />
      <stop offset="1" stopColor="#D49A22" />
    </linearGradient>
  </defs>
);
const STAT_PATHS = {
  users: <><circle cx="9" cy="8" r="3.6" /><circle cx="16.5" cy="9" r="3" /><path d="M2.5 20c0-4 3-6.5 6.5-6.5s6.5 2.5 6.5 6.5z" /><path d="M14.5 14.3c.6-.2 1.3-.3 2-.3 3 0 5 2 5 6h-5.2c0-2.2-.7-4.2-1.8-5.7z" /></>,
  star: <path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" />,
  shield: <><path d="M12 2.5 4 5.5v6c0 5 3.4 9.1 8 10.2 4.6-1.1 8-5.2 8-10.2v-6z" /><path d="m8.6 12.2 2.4 2.4 4.6-4.8" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></>,
  bolt: <path d="M13.5 2 5 13.5h6L10 22l9-12h-6.2z" />,
  crown: <><path d="M3 8.5 7.5 12 12 5l4.5 7L21 8.5 19 18H5z" /><rect x="5" y="19" width="14" height="2.2" rx="1" /></>,
};
export function StatIcon({ name, className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 24 24" className={`max-w-none shrink-0 ${className}`} fill="url(#statGold)" aria-hidden="true">
      {GOLD}
      {STAT_PATHS[name]}
    </svg>
  );
}
