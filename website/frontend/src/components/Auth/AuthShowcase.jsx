import React from 'react';
import Icon from '../ui/Icon.jsx';
import ZodiacChakra from '../ui/ZodiacChakra.jsx';

// Deep-green brand panel beside the sign-in form: slowly turning zodiac chakra, twinkling stars, the shloka,
// what an account gives you and the first-consultation offer. `compact` trims it for the dialog.
const STARS = [
  [12, 14, 3, 0], [28, 8, 2, 1.2], [70, 10, 2.5, 0.6], [86, 22, 2, 2.1], [8, 46, 2, 1.7],
  [92, 52, 3, 0.3], [18, 78, 2.5, 2.6], [78, 84, 2, 1], [55, 92, 2, 1.9], [40, 4, 1.5, 2.4],
];

const enter = 'motion-safe:animate-[heroIn_0.9s_cubic-bezier(0.22,1,0.36,1)_both]';

export default function AuthShowcase({ c, mode, compact = false, className = '' }) {
  const perks = compact ? c.perks.slice(0, 3) : c.perks;
  return (
    <div className={`relative isolate flex flex-col overflow-hidden bg-[radial-gradient(120%_90%_at_15%_0%,#2F6B1A_0%,#1E4A12_45%,#123009_100%)] text-white ${className}`}>
      {/* chakra watermark, stars and a soft gold glow */}
      <ZodiacChakra className="pointer-events-none absolute -bottom-40 -right-40 -z-10 h-[560px] w-[560px] text-honey-300/[0.16] motion-safe:animate-[spin_140s_linear_infinite]" />
      <span aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 -z-10 h-72 w-72 rounded-full bg-honey-400/20 blur-3xl" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-10 left-1/3 -z-10 h-56 w-56 rounded-full bg-leaf-400/20 blur-3xl" />
      {STARS.map(([x, y, s, d]) => (
        <span
          key={`${x}-${y}`}
          aria-hidden="true"
          className="pointer-events-none absolute -z-10 rounded-full bg-honey-100 shadow-[0_0_8px_2px_rgba(248,239,196,0.6)] motion-safe:animate-[twinkle_3.2s_ease-in-out_infinite]"
          style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${d}s` }}
        />
      ))}

      <div className={`flex flex-1 flex-col ${compact ? 'p-8' : 'p-10 xl:p-12'}`}>
        <img
          src="/assets/brand/logo-lockup-h60.webp"
          srcSet="/assets/brand/logo-lockup-h60.webp 1x, /assets/brand/logo-lockup-h120.webp 2x"
          alt="Astro Jyotish"
          className={`${enter} w-auto self-start rounded-2xl bg-cream/95 px-3 py-2 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.5)] ${compact ? 'h-12' : 'h-14'}`}
        />

        <div className={`${compact ? 'mt-8' : 'mt-auto pt-12'}`}>
          <p className={`${enter} m-0 inline-flex items-center gap-2 font-serif text-[17px] text-honey-200`} style={{ animationDelay: '80ms' }}>
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-honey-300" />
            <span lang="sa">{c.shloka}</span>
          </p>
          <p className={`${enter} m-0 mt-1 pl-10 text-[13px] italic text-white/60`} style={{ animationDelay: '120ms' }}>{c.shlokaMeaning}</p>

          <h2 key={mode} className={`${enter} m-0 mt-5 font-serif font-bold leading-[1.15] text-white ${compact ? 'text-[28px]' : 'text-[36px] xl:text-[40px]'}`} style={{ animationDelay: '160ms' }}>
            {mode === 'login' ? c.loginHeadline : c.registerHeadline}
          </h2>
          {!compact && <p className={`${enter} m-0 mt-3 max-w-md text-[16px] leading-relaxed text-white/75`} style={{ animationDelay: '200ms' }}>{c.panelSub}</p>}

          <ul className={`m-0 list-none space-y-3 p-0 ${compact ? 'mt-6' : 'mt-8'}`}>
            {perks.map(([icon, text], i) => (
              <li key={icon} className={`${enter} group flex items-center gap-3.5`} style={{ animationDelay: `${260 + i * 90}ms` }}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-honey-200 ring-1 ring-white/15 transition duration-300 group-hover:bg-honey-300 group-hover:text-leaf-900">
                  <Icon name={icon} className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <span className="text-[15px] font-medium text-white/90">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={`${enter} flex flex-wrap items-center gap-3 ${compact ? 'mt-8' : 'mt-10'}`} style={{ animationDelay: '640ms' }}>
          <span className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-honey-200 to-honey-300 py-2 pl-2.5 pr-4 text-leaf-900 shadow-[0_12px_30px_-14px_rgba(225,178,68,0.9)]">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/70"><Icon name="gift" className="h-[18px] w-[18px] text-honey-700" strokeWidth={1.9} /></span>
            <span className="text-[14px] font-bold">{c.offerLead}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-white/70">
            <Icon name="lock" className="h-4 w-4 text-leaf-300" strokeWidth={1.9} />
            {c.secure}
          </span>
        </div>
      </div>
    </div>
  );
}
