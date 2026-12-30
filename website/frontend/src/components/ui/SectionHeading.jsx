import React from 'react';

// Small leaf sprig used either side of section eyebrows, as in the theme reference.
function Sprig({ flip = false, className = 'h-3 w-8 text-honey-500' }) {
  return (
    <svg viewBox="0 0 40 16" className={`max-w-none shrink-0 ${className} ${flip ? '-scale-x-100' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true">
      <path d="M2 8h22" />
      <path d="M24 8c3-4 7-5 12-4-2 4-6 6-12 4z" fill="currentColor" fillOpacity="0.25" />
      <path d="M17 8c2-3 5-4 8-3-1 3-4 4-8 3z" fill="currentColor" fillOpacity="0.25" />
    </svg>
  );
}

// Section title block: gold eyebrow with sprigs, serif heading and a short supporting line.
// flank puts the sprigs either side of the title instead (the theme's "~ Our Services ~" look).
export default function SectionHeading({ eyebrow, title, subtitle, align = 'center', flank = false, className = '', children }) {
  const centered = align === 'center';
  return (
    <div className={`${centered ? 'mx-auto max-w-2xl text-center' : ''} ${className}`}>
      {eyebrow && (
        <p className={`m-0 flex items-center gap-2.5 text-[13px] font-semibold uppercase tracking-[0.18em] text-honey-600 [&:lang(hi)]:tracking-normal ${centered ? 'justify-center' : ''}`}>
          <Sprig flip />
          <span>{eyebrow}</span>
          {centered && <Sprig />}
        </p>
      )}
      <h2 className={`mb-0 font-serif text-[28px] font-bold leading-tight tracking-[-0.01em] text-leaf-900 sm:text-[34px] ${eyebrow ? 'mt-3' : 'mt-0'} ${flank ? 'flex items-center justify-center gap-2 sm:gap-3' : ''}`}>
        {flank && <Sprig flip className="h-3 w-7 text-leaf-500 sm:h-4 sm:w-10" />}
        <span>{title}</span>
        {flank && <Sprig className="h-3 w-7 text-leaf-500 sm:h-4 sm:w-10" />}
      </h2>
      {subtitle && <p className="mb-0 mt-2 text-[16px] leading-relaxed text-stone-600 sm:text-[17px]">{subtitle}</p>}
      {children}
    </div>
  );
}
