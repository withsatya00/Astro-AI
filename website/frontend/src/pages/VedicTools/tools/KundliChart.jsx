import React from 'react';

// North Indian (diamond) birth chart. houses: [{ house, sign_num, planets: ['सूर्य', 'राहु (व)', ...] }] in house order.
// The lagna house (1) is tinted; planets stack inside their house; (व) / retrograde shows as a small "R".

// Planet centre and sign-number position for each house in a 400 x 400 box.
const SPOTS = {
  1: [200, 100, 200, 180], 2: [100, 36, 100, 86], 3: [36, 100, 86, 100], 4: [100, 200, 180, 200],
  5: [36, 300, 86, 300], 6: [100, 364, 100, 316], 7: [200, 300, 200, 222], 8: [300, 364, 300, 316],
  9: [364, 300, 314, 300], 10: [300, 200, 222, 200], 11: [364, 100, 314, 100], 12: [300, 36, 300, 86],
};

const PLANET = {
  'सूर्य': ['Su', 'सू', '#C2410C'], 'चन्द्र': ['Mo', 'चं', '#2563EB'], 'चंद्र': ['Mo', 'चं', '#2563EB'], 'मंगल': ['Ma', 'मं', '#DC2626'],
  'बुध': ['Me', 'बु', '#15803D'], 'गुरु': ['Ju', 'गु', '#B45309'], 'शुक्र': ['Ve', 'शु', '#BE185D'], 'शनि': ['Sa', 'श', '#334155'],
  'राहु': ['Ra', 'रा', '#4B5563'], 'केतु': ['Ke', 'के', '#6B4F2A'], 'लग्न': ['As', 'ल', '#3F6212'],
};

export function planetLabel(raw, isHi) {
  const name = String(raw || '').replace(/\s*\(.*\)\s*/g, '').trim();
  const retro = /\((व|R|वक्री)\)/.test(String(raw || ''));
  const p = PLANET[name];
  return { text: p ? (isHi ? p[1] : p[0]) : name.slice(0, 3), color: p ? p[2] : '#14532D', retro };
}

export default function KundliChart({ houses = [], isHi, className = '', title }) {
  const byHouse = Object.fromEntries(houses.map((h) => [h.house, h]));
  return (
    <svg viewBox="0 0 400 400" className={`h-auto w-full select-none ${className}`} role="img" aria-label={title || 'Birth chart'}>
      <defs>
        <linearGradient id="kc-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFDF5" /><stop offset="1" stopColor="#F8EFD6" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="396" height="396" rx="6" fill="url(#kc-bg)" stroke="#C9962F" strokeWidth="3" />
      <polygon points="200,2 300,100 200,200 100,100" fill="#EAF3DC" />
      <g stroke="#C9962F" strokeWidth="1.6" fill="none">
        <line x1="2" y1="2" x2="398" y2="398" /><line x1="398" y1="2" x2="2" y2="398" />
        <polygon points="200,2 398,200 200,398 2,200" />
      </g>
      {Object.entries(SPOTS).map(([h, [px, py, sx, sy]]) => {
        const data = byHouse[h] || {};
        const list = (data.planets || []).map((p) => planetLabel(p, isHi));
        const lh = list.length > 3 ? 14 : 17;
        const start = py - ((list.length - 1) * lh) / 2;
        return (
          <g key={h}>
            <text x={sx} y={sy} textAnchor="middle" dominantBaseline="middle" fontSize="13" fontWeight="700" fill="#A16207" opacity="0.9">{data.sign_num || ''}</text>
            {list.map((p, i) => (
              <text key={i} x={px} y={start + i * lh} textAnchor="middle" dominantBaseline="middle" fontSize={list.length > 3 ? 13 : 15} fontWeight="700" fill={p.color}>
                {p.text}{p.retro && <tspan fontSize="9" dy="-5">R</tspan>}
              </text>
            ))}
            {String(h) === '1' && <text x="200" y="40" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#3F6212" letterSpacing="1">{isHi ? 'लग्न' : 'ASC'}</text>}
          </g>
        );
      })}
    </svg>
  );
}
