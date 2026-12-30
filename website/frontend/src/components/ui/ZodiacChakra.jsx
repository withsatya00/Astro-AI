import React from 'react';

// Line-art Kaal Chakra (zodiac wheel) used as a faint watermark (footer, home hero). Drawn in currentColor.
const C = 200;
const SIGNS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
const polar = (r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};

// 12-pointed star between two radii, like the petals of a lotus seen from above.
const star = (outer, inner, points) =>
  Array.from({ length: points * 2 }, (_, i) => polar(i % 2 ? inner : outer, (i * 180) / points).join(',')).join(' ');

export default function ZodiacChakra({ className = '' }) {
  return (
    <svg viewBox="0 0 400 400" className={className} fill="none" stroke="currentColor" aria-hidden="true">
      <circle cx={C} cy={C} r="196" strokeWidth="0.8" strokeDasharray="2 5" />
      <circle cx={C} cy={C} r="186" strokeWidth="1.2" />
      {Array.from({ length: 72 }, (_, i) => {
        const [x1, y1] = polar(186, i * 5);
        const [x2, y2] = polar(i % 6 === 0 ? 176 : 181, i * 5);
        return <line key={`t${i}`} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="0.8" />;
      })}
      <circle cx={C} cy={C} r="176" strokeWidth="0.8" />
      <circle cx={C} cy={C} r="140" strokeWidth="1.2" />
      {SIGNS.map((sign, i) => {
        const [x1, y1] = polar(140, i * 30);
        const [x2, y2] = polar(176, i * 30);
        const [tx, ty] = polar(158, i * 30 + 15);
        return (
          <g key={sign}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="0.8" />
            <text x={tx} y={ty} fill="currentColor" stroke="none" fontSize="20" textAnchor="middle" dominantBaseline="central">
              {`${sign}︎`}
            </text>
          </g>
        );
      })}
      <circle cx={C} cy={C} r="128" strokeWidth="0.6" strokeDasharray="1 4" />
      <polygon points={star(124, 74, 12)} strokeWidth="1" strokeLinejoin="round" />
      <polygon points={star(96, 58, 8)} strokeWidth="0.9" strokeLinejoin="round" transform={`rotate(22.5 ${C} ${C})`} />
      <circle cx={C} cy={C} r="54" strokeWidth="1.2" />
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={`p${i}`}
          d={`M${C} ${C - 12} C ${C + 12} ${C - 24}, ${C + 9} ${C - 42}, ${C} ${C - 50} C ${C - 9} ${C - 42}, ${C - 12} ${C - 24}, ${C} ${C - 12} Z`}
          strokeWidth="0.9"
          transform={`rotate(${i * 45} ${C} ${C})`}
        />
      ))}
      <circle cx={C} cy={C} r="10" strokeWidth="1.2" />
      <circle cx={C} cy={C} r="3" fill="currentColor" stroke="none" />
    </svg>
  );
}
