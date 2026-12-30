import React from 'react';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import { PlantCluster } from '../HomePage/HomeArt.jsx';

// Shared look for the Bhakti sub-pages (same hero as the Aarti & Chalisa library).
// The Bhakti stylesheet styles every h1-h3 under .bh, so headings here carry important utilities.

export const h1Cls = '!m-0 !font-serif !text-[34px] !font-bold !leading-[1.1] !text-leaf-900 sm:!text-[44px]';
export const h2Cls = '!m-0 !font-serif !text-[22px] !font-bold !leading-tight !text-leaf-900 sm:!text-[26px]';
export const cardCls = 'rounded-[24px] border border-cream-line bg-white shadow-[0_24px_50px_-36px_rgba(24,62,17,0.55)] sm:rounded-[28px]';
export const eyebrowCls = 'm-0 flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-[0.14em] text-honey-600 [&:lang(hi)]:tracking-normal';

export function BhaktiHero({ eyebrow, title, accent, sub, aside, children }) {
  return (
    <section className="relative isolate overflow-hidden rounded-[28px] border border-cream-line bg-[linear-gradient(105deg,#FCFAF1_0%,#FBF7EA_45%,#F8F1DE_100%)] px-5 py-6 shadow-[0_24px_50px_-40px_rgba(24,62,17,0.55)] sm:rounded-[32px] sm:px-10 sm:py-8">
      <PlantCluster className="pointer-events-none absolute -left-8 -top-8 -z-10 h-24 w-24 rotate-[135deg] opacity-30 sm:h-28 sm:w-28" />
      <ZodiacChakra className="pointer-events-none absolute -right-20 -top-24 -z-10 h-80 w-80 text-honey-400/25 motion-safe:animate-[spin_160s_linear_infinite]" />
      <div className={`flex flex-col gap-6 ${aside ? 'lg:flex-row lg:items-center lg:justify-between' : ''}`}>
        <div className="min-w-0 text-center sm:text-left motion-safe:animate-[heroIn_0.7s_cubic-bezier(0.22,1,0.36,1)_both]">
          {eyebrow && <p className={`${eyebrowCls} justify-center sm:justify-start`}><span className="h-px w-6 bg-honey-400" />{eyebrow}</p>}
          <h1 className={`${h1Cls} mt-2`}>{title}{accent && <> <span className="italic text-honey-600">{accent}</span></>}</h1>
          {sub && <p className="m-0 mx-auto mt-3 max-w-[600px] text-[16px] leading-relaxed text-stone-600 sm:mx-0 sm:text-[17px]">{sub}</p>}
          {children}
        </div>
        {aside && <div className="min-w-0 shrink-0 motion-safe:animate-[heroIn_0.7s_0.1s_cubic-bezier(0.22,1,0.36,1)_both]">{aside}</div>}
      </div>
    </section>
  );
}

// Small strokes the shared Icon set does not have.
export function Glyph({ name, className = 'h-5 w-5' }) {
  const p = { className, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  if (name === 'pause') return <svg {...p}><path d="M9 5v14M15 5v14" /></svg>;
  if (name === 'minus') return <svg {...p}><path d="M5 12h14" /></svg>;
  if (name === 'mic') return <svg {...p}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>;
  if (name === 'reset') return <svg {...p}><path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4" /></svg>;
  if (name === 'book') return <svg {...p}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20" /></svg>;
  if (name === 'clock') return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
  if (name === 'music') return <svg {...p}><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></svg>;
  return null;
}
