import React from 'react';
import Icon from './Icon.jsx';
import ZodiacChakra from './ZodiacChakra.jsx';
import { PlantCluster } from '../../pages/HomePage/HomeArt.jsx';

// Page hero in the style of the home page: light cream wash, a photo on the right that fades into the page
// (a faint background behind the copy on phones), a serif title with an underlined gold highlight.
// children go under the description (search box, buttons). Pair with <TrustStrip> right after it.
const enter = 'motion-safe:animate-[heroIn_0.9s_cubic-bezier(0.22,1,0.36,1)_both]';
const container = 'mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8';

export default function PageHero({ image, imageAlt = '', imagePosition = 'object-[70%_center]', kicker, lead, highlight, sub, children, id, caption, onImageError }) {
  return (
    <section aria-labelledby={id} className="relative isolate overflow-hidden bg-[linear-gradient(105deg,#FCFAF1_0%,#FBF7EA_42%,#F8F1DE_100%)]">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <PlantCluster className="absolute left-0 top-0 h-36 w-36 rotate-[135deg] opacity-45 sm:h-40 sm:w-40" />
        <PlantCluster className="absolute left-[40%] top-6 hidden h-44 w-44 rotate-[200deg] opacity-40 blur-[3px] lg:block" />
        <div className="absolute -right-24 -top-24 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,#FFFDF3_0%,rgba(255,253,243,0)_70%)]" />
      </div>
      <div key={image} className={`pointer-events-none absolute inset-0 -z-10 lg:left-auto lg:w-[58%] [animation-delay:150ms] ${enter}`}>
        <img
          src={image}
          alt={imageAlt}
          fetchPriority="high"
          decoding="async"
          onError={onImageError}
          className={`h-full w-full object-cover ${imagePosition} opacity-[0.14] [mask-image:linear-gradient(to_bottom,#000_55%,transparent_100%)] lg:opacity-100 lg:[mask-composite:intersect] lg:[-webkit-mask-composite:source-in] lg:[mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.55)_16%,#000_34%,#000_90%,transparent_100%),linear-gradient(to_bottom,#000_78%,transparent)]`}
        />
        <div className="absolute inset-0 hidden bg-[linear-gradient(to_right,#FBF7EA_0%,rgba(251,247,234,0)_30%)] lg:block" />
        <ZodiacChakra className="absolute left-[12%] top-[4%] hidden h-[44%] w-auto text-[#F3D27A] opacity-70 mix-blend-screen motion-safe:animate-[spin_240s_linear_infinite] lg:block" />
        {caption && <span className="absolute bottom-24 right-4 hidden rounded-full bg-black/35 px-3 py-1 text-[12px] text-white/85 backdrop-blur lg:block">{caption}</span>}
      </div>

      <div className={`${container} relative pb-24 pt-10 sm:pt-14 lg:min-h-[500px] lg:pb-28 lg:pt-14`}>
        <div className="relative z-10 max-w-[620px] text-center lg:text-left">
          {kicker && (
            <p className={`m-0 hidden items-center gap-2 rounded-full border border-honey-200 bg-honey-100/80 px-4 py-1.5 text-[13px] font-bold uppercase tracking-[0.08em] text-leaf-800 sm:inline-flex [&:lang(hi)]:tracking-normal ${enter}`}>
              <Icon name="sparkle" className="h-3.5 w-3.5 text-leaf-600" strokeWidth={2} />{kicker}<Icon name="sparkle" className="h-3.5 w-3.5 text-leaf-600" strokeWidth={2} />
            </p>
          )}
          <h1 id={id} className={`!m-0 !font-serif !text-[38px] !font-bold !leading-[1.08] !tracking-[-0.015em] !text-leaf-900 sm:!mt-5 sm:!text-[52px] lg:!text-[58px] [animation-delay:80ms] ${enter}`}>
            {lead}{' '}
            <span className="relative inline-block italic text-honey-600">
              {highlight}
              <svg viewBox="0 0 120 20" className="pointer-events-none absolute -bottom-2 left-0 h-3 w-full" fill="none" preserveAspectRatio="none" aria-hidden="true">
                <path d="M4 14C40 2 86 2 116 10" stroke="#D4A23A" strokeWidth="4" strokeLinecap="round" className="motion-safe:animate-[drawLine_1.1s_0.7s_ease-out_both] [stroke-dasharray:240]" />
              </svg>
            </span>
          </h1>
          {sub && <p className={`mx-auto mb-0 mt-6 max-w-[540px] text-[16.5px] leading-relaxed text-stone-700 sm:text-[18px] lg:mx-0 [animation-delay:160ms] ${enter}`}>{sub}</p>}
          {children && <div className={`[animation-delay:240ms] ${enter}`}>{children}</div>}
        </div>
      </div>
    </section>
  );
}

// The white strip that overlaps the bottom of the hero, like the stats bar on the home page.
// items: [icon, title, subtitle]
export function TrustStrip({ items }) {
  return (
    <div className={`${container} relative z-10 -mt-14 lg:-mt-16`}>
      <ul className={`m-0 grid list-none grid-cols-2 gap-px overflow-hidden rounded-[24px] border border-cream-line bg-cream-line p-0 shadow-[0_24px_50px_-30px_rgba(24,62,17,0.5)] ${items.length === 3 ? 'sm:grid-cols-3 [&>li:last-child]:col-span-2 sm:[&>li:last-child]:col-span-1' : 'lg:grid-cols-4'}`}>
        {items.map(([icon, title, subtitle]) => (
          <li key={title} className="flex flex-col items-center gap-2 bg-white px-3 py-4 text-center lg:flex-row lg:items-center lg:gap-3.5 lg:px-5 lg:py-5 lg:text-left">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] text-honey-700 ring-1 ring-honey-200 lg:h-12 lg:w-12"><Icon name={icon} className="h-5 w-5" strokeWidth={1.8} /></span>
            <span className="min-w-0">
              <b className="block text-[15px] font-bold leading-tight text-leaf-900 sm:text-[16px]">{title}</b>
              <span className="mt-0.5 block text-[13px] leading-snug text-stone-500 sm:text-[13.5px]">{subtitle}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
