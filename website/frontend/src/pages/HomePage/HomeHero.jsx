import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import { LeafBranch, PlantCluster } from './HomeArt.jsx';

// Staggered entrance for the hero; each block sets its own delay.
const enter = 'motion-safe:animate-[heroIn_0.9s_cubic-bezier(0.22,1,0.36,1)_both]';

export default function HomeHero({ t }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const search = (e) => {
    e.preventDefault();
    navigate(query.trim() ? `/astrologers?search=${encodeURIComponent(query.trim())}` : '/astrologers');
  };

  return (
    <section aria-labelledby="home-title" className="relative isolate overflow-hidden bg-[linear-gradient(105deg,#FCFAF1_0%,#FBF7EA_42%,#F8F1DE_100%)]">
      {/* background artwork: leaves top-left, a soft creeper between copy and photo, a plant on the far right */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <PlantCluster className="absolute left-0 top-0 h-36 w-36 rotate-[135deg] opacity-45 sm:h-40 sm:w-40 2xl:left-2 2xl:top-2 2xl:h-72 2xl:w-72 2xl:opacity-55" />
        <LeafBranch className="absolute left-0 top-40 hidden h-56 w-56 -scale-y-100 text-leaf-500 opacity-45 2xl:block" />
        <PlantCluster className="absolute left-[40%] top-6 hidden h-44 w-44 rotate-[200deg] opacity-45 blur-[3px] lg:block" />
        <div className="absolute -right-24 -top-24 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,#FFFDF3_0%,rgba(255,253,243,0)_70%)]" />
      </div>

      {/* photo: on phones and tablets a very light background behind the copy; on desktop the right side, faded into the page on its left and bottom edges */}
      <div className={`pointer-events-none absolute inset-0 -z-10 lg:pointer-events-auto lg:left-auto lg:z-auto lg:w-[60%] [animation-delay:150ms] ${enter}`}>
        <img
          src="/assets/img/hero_astrologer_clean.webp"
          alt="Experienced Vedic astrologer studying a kundli in a refined consultation studio"
          width="1150"
          height="900"
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover object-[68%_top] opacity-[0.13] brightness-[1.08] contrast-[0.95] saturate-[0.9] [mask-image:linear-gradient(to_bottom,#000_55%,transparent_100%)] lg:object-[64%_22%] lg:opacity-100 lg:[mask-composite:intersect] lg:[-webkit-mask-composite:source-in] lg:[mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.55)_16%,#000_34%,#000_88%,transparent_100%),linear-gradient(to_bottom,#000_80%,transparent)]"
        />
        {/* warm daylight wash so the room reads light and airy like the theme */}
        <div className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(70%_60%_at_85%_10%,rgba(255,250,232,0.55),transparent_70%),linear-gradient(to_right,rgba(251,247,234,0.9)_0%,rgba(251,247,234,0.25)_38%,transparent_60%)] mix-blend-soft-light lg:block" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(to_right,#FBF7EA_0%,rgba(251,247,234,0)_30%)] lg:block" aria-hidden="true" />
        {/* gold zodiac wheel on the wall */}
        <ZodiacChakra className="pointer-events-none absolute left-[10%] top-[2%] hidden h-[46%] w-auto lg:block text-[#F3D27A] opacity-80 drop-shadow-[0_0_12px_rgba(243,210,122,0.45)] mix-blend-screen motion-safe:animate-[spin_240s_linear_infinite] lg:left-[14%] lg:top-[3%] lg:h-[50%]" />
        <PlantCluster className="pointer-events-none absolute -right-14 -top-6 hidden h-52 w-52 -scale-x-100 opacity-75 blur-[2px] xl:block" />
      </div>

      <div className="relative mx-auto max-w-[1440px] px-4 pb-24 pt-10 sm:px-6 sm:pt-14 lg:min-h-[540px] lg:px-12 lg:pb-28 lg:pt-12 xl:px-16">
        <div className="relative z-10 max-w-[600px] text-center lg:text-left">
          <p className={`m-0 hidden items-center gap-2 rounded-full sm:inline-flex border border-honey-200 bg-honey-100/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.04em] sm:px-4 sm:tracking-[0.08em] text-leaf-800 [&:lang(hi)]:tracking-normal sm:text-[13px] ${enter}`}>
            <Icon name="sparkle" className="h-3.5 w-3.5 text-leaf-600" strokeWidth={2} />
            {t.kicker}
            <Icon name="sparkle" className="h-3.5 w-3.5 text-leaf-600" strokeWidth={2} />
          </p>

          <h1 id="home-title" className={`mb-0 mt-0 font-serif text-[40px] sm:mt-5 font-bold leading-[1.06] tracking-[-0.015em] text-leaf-900 sm:text-[54px] lg:text-[60px] [animation-delay:80ms] ${enter}`}>
            {t.titleLead}{' '}
            <span className="relative inline-block whitespace-nowrap italic text-honey-600">
              {t.titleHighlight}
              <svg viewBox="0 0 120 20" className="pointer-events-none absolute left-full top-[58%] ml-[0.15em] hidden h-[0.36em] w-[1.15em] max-w-none -translate-y-1/2 sm:block" fill="none" aria-hidden="true">
                <path d="M4 14C40 2 86 2 116 10" stroke="#D4A23A" strokeWidth="5" strokeLinecap="round" className="motion-safe:animate-[drawLine_1.1s_0.7s_ease-out_both] [stroke-dasharray:240]" />
              </svg>
            </span>
          </h1>

          <p className={`mx-auto mb-0 mt-5 max-w-[520px] text-[16.5px] leading-relaxed text-stone-700 sm:text-[18px] lg:mx-0 [animation-delay:160ms] ${enter}`}>{t.hero}</p>

          <form
            role="search"
            onSubmit={search}
            className={`group mx-auto mt-7 flex max-w-[560px] items-center gap-2 rounded-full border border-leaf-200 bg-white p-1.5 pl-5 shadow-[0_12px_30px_-18px_rgba(24,62,17,0.4)] transition focus-within:border-leaf-400 focus-within:shadow-[0_14px_34px_-14px_rgba(76,128,8,0.45)] lg:mx-0 [animation-delay:240ms] ${enter}`}
          >
            <Icon name="search" className="h-5 w-5 text-leaf-600" strokeWidth={2} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search}
              aria-label={t.search}
              className="min-w-0 flex-1 border-0 bg-transparent py-2.5 text-[15.5px] text-stone-800 outline-none placeholder:text-stone-500"
            />
            <Button type="submit" size="md" icon="search" className="shrink-0 !px-4 sm:!px-6">
              <span className="hidden min-[380px]:inline">{t.searchBtn}</span>
            </Button>
          </form>

          <div className={`mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center lg:justify-start [animation-delay:320ms] ${enter}`}>
            <Button to="/astrologers" size="lg" icon="user" arrow className="w-full sm:w-auto">{t.talk}</Button>
            <Button href="#home-services" variant="gold" size="lg" icon="play" className="w-full sm:w-auto [&_svg:first-of-type]:text-honey-500">{t.explore}</Button>
          </div>

          <ul className={`m-0 mt-6 flex list-none flex-wrap justify-center gap-2 p-0 lg:justify-start [animation-delay:400ms] ${enter}`}>
            {t.checks.map((label) => (
              <li key={label} className="flex items-center gap-2 rounded-full border border-leaf-100 bg-white/90 py-1.5 pl-1.5 pr-3.5 text-[14px] font-medium text-stone-700 shadow-[0_4px_12px_-8px_rgba(24,62,17,0.35)]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-leaf-600 text-white">
                  <Icon name="check" className="h-3 w-3" strokeWidth={3} />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
