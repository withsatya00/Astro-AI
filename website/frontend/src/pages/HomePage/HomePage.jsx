import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ALL_ASTROLOGERS } from '../DirectoryPage/astrologersData.js';
import { useLiveAstrologers, withLive } from '../../utils/liveAstrologers.js';
import { useAuth } from '../../context/AuthContext.jsx';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import Reveal, { useInView, useCountUp } from '../../components/ui/Reveal.jsx';
import SectionHeading from '../../components/ui/SectionHeading.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import HomeHero from './HomeHero.jsx';
import { LeafBranch, LotusArt, GiftArt, StatIcon } from './HomeArt.jsx';
import { timeLeft } from '../MandirSevaPage/mandirApi.js';
import useEndlessCarousel from './useEndlessCarousel.js';
import { COPY, SERVICES, TOOLS, STEP_ICONS, LANGUAGE_HI } from './homeCopy.js';

// Featured astrologers come from the same real astrologer list as the directory, so a card, its profile and its chat agree.
const FEATURED = ['pt-rameshwar-dwivedi', 'vidushi-meera-devi', 'acharya-kn-rao'];
const CAROUSEL = [
  ...FEATURED.map((slug) => ALL_ASTROLOGERS.find((a) => a.slug === slug)),
  ...ALL_ASTROLOGERS.filter((a) => !FEATURED.includes(a.slug)),
].filter(Boolean).slice(0, 8);

const useSiteLang = () => {
  const [lang, setLang] = useState(() => { try { return localStorage.getItem('astro_preferred_lang') === 'hi' ? 'hi' : 'en'; } catch (e) { return 'en'; } });
  useEffect(() => {
    const onLang = (e) => setLang(e.detail?.language === 'hi' ? 'hi' : 'en');
    window.addEventListener('astro:languagechange', onLang);
    return () => window.removeEventListener('astro:languagechange', onLang);
  }, []);
  return lang;
};

const container = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';

/* ---------------- stats strip ---------------- */
function StatBadge({ icon }) {
  return (
    <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[radial-gradient(circle_at_30%_25%,#FFFCEE_0%,#FBEDC2_80%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_16px_-10px_rgba(185,139,39,0.7)] ring-1 ring-honey-200 transition duration-300 group-hover:-rotate-6 group-hover:scale-105 sm:h-14 sm:w-14">
      <StatIcon name={icon} className="h-7 w-7 sm:h-8 sm:w-8" />
    </span>
  );
}

function Stat({ icon, value, suffix = '', text, label, start }) {
  const n = useCountUp(value || 0, start);
  return (
    <div className="group flex items-center gap-3 rounded-2xl bg-[#FCF9EF] p-3 ring-1 ring-cream-line transition duration-300 lg:justify-center lg:rounded-none lg:bg-transparent lg:px-3 lg:py-1.5 lg:ring-0">
      <StatBadge icon={icon} />
      <span className="min-w-0">
        <span className="block text-[21px] font-extrabold leading-none tracking-tight text-leaf-900 tabular-nums sm:text-[26px]">{text || `${n}${suffix}`}</span>
        <span className="mt-1 block text-[13px] leading-tight text-stone-600 sm:text-[14px] xl:whitespace-nowrap">{label}</span>
      </span>
    </div>
  );
}

function StatsStrip({ t }) {
  const [ref, inView] = useInView({ threshold: 0.4 });
  return (
    <div className="relative z-10 mx-auto -mt-16 max-w-[1440px] px-4 sm:px-6 lg:-mt-20 lg:px-12 xl:px-16">
      <div ref={ref} className="relative overflow-hidden rounded-[28px] border border-cream-line bg-white p-3 shadow-[0_28px_56px_-30px_rgba(24,62,17,0.45)] sm:p-4 lg:px-4 lg:py-5">
        <span className="pointer-events-none absolute inset-x-16 top-0 h-[2px] rounded-b-full bg-gradient-to-r from-transparent via-honey-400 to-transparent" aria-hidden="true" />
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-5 lg:gap-0 lg:divide-x lg:divide-cream-line">
          <Stat icon="users" value={30} suffix="+" label={t.stats[0]} start={inView} />
          <Stat icon="star" value={13} suffix="+" label={t.stats[1]} start={inView} />
          <Stat icon="shield" value={100} suffix="%" label={t.stats[2]} start={inView} />
          <Stat icon="bolt" text="24x7" label={t.stats[3]} start={inView} />
          <div className="group col-span-2 flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-leaf-50 via-honey-50 to-leaf-50 p-3 ring-1 ring-honey-200 lg:col-span-1 lg:rounded-none lg:bg-none lg:px-3 lg:py-1.5 lg:ring-0">
            <StatBadge icon="crown" />
            <span className="text-[15.5px] font-bold leading-tight text-leaf-900 sm:text-[16px]">{t.trusted}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- service tile ---------------- */
// Compact card with a green medallion. On hover it scales up slightly and the medallion turns gold.
function ServiceTile({ to, icon, label, hidden = false }) {
  return (
    <Link
      to={to}
      tabIndex={hidden ? -1 : undefined}
      className="group relative flex h-full w-[128px] shrink-0 flex-col items-center gap-2.5 rounded-[18px] border border-[#EFE3C4] bg-[linear-gradient(180deg,#FFFFFF_0%,#FFFBEF_100%)] px-2 pb-4 pt-4 text-center shadow-[0_12px_26px_-22px_rgba(24,62,17,0.7)] transition duration-300 ease-out hover:z-10 hover:scale-[1.06] hover:border-honey-300 hover:shadow-[0_20px_34px_-20px_rgba(185,139,39,0.6)] active:scale-[0.97] [-webkit-tap-highlight-color:transparent] touch-manipulation sm:w-[148px]"
    >
      <span className="relative flex h-[58px] w-[58px] shrink-0 items-center justify-center sm:h-16 sm:w-16">
        <span className="absolute inset-0 rounded-full border-[1.5px] border-dashed border-leaf-300 transition duration-700 group-hover:rotate-90 group-hover:border-honey-300" aria-hidden="true" />
        <span className="absolute inset-[4px] rounded-full bg-[radial-gradient(circle_at_30%_25%,#9CCB5E_0%,#5E9F19_60%,#4C8008_100%)] shadow-[0_8px_16px_-8px_rgba(76,128,8,0.7)] transition duration-500 group-hover:bg-[radial-gradient(circle_at_30%_25%,#FFFBEA_0%,#FBEDC2_70%,#F3DC98_100%)] group-hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_14px_-8px_rgba(185,139,39,0.7)]" aria-hidden="true" />
        <Icon name={icon} className="relative h-7 w-7 text-white transition duration-500 group-hover:text-honey-600 sm:h-8 sm:w-8" strokeWidth={1.5} />
      </span>
      <span className="text-[13.5px] font-bold leading-tight text-leaf-900 sm:text-[14.5px]">{label}</span>
    </Link>
  );
}

/* ---------------- astrologer card ---------------- */
function ExpertCard({ a, t, lang, onConsult }) {
  const online = String(a.availability).toLowerCase() === 'online';
  const name = lang === 'hi' ? a.name_hi || a.name : a.name;
  const title = lang === 'hi' ? a.title_hi || a.title : a.title;
  const languages = (a.languages || []).slice(0, 2).map((l) => (lang === 'hi' ? LANGUAGE_HI[l] || l : l)).join(', ');
  const hasReviews = Number(a.review_count) > 0;
  return (
    <article className="group relative isolate flex h-full flex-col overflow-hidden rounded-[24px] border border-cream-line bg-white shadow-[0_16px_36px_-26px_rgba(24,62,17,0.55)] transition duration-500 ease-out hover:-translate-y-2 hover:border-honey-300 hover:shadow-[0_30px_50px_-22px_rgba(24,62,17,0.42),0_14px_36px_-10px_rgba(214,170,70,0.42),0_0_0_1px_rgba(214,170,70,0.28)]">
      {/* warm glow that fills the card from the bottom on hover */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(130%_75%_at_50%_105%,rgba(251,236,190,0.85)_0%,rgba(234,243,211,0.45)_45%,transparent_75%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      {/* header band */}
      <div className="relative h-20 overflow-hidden bg-[linear-gradient(120deg,#EAF3D3_0%,#F7F4E2_55%,#FBEFC9_100%)] sm:h-24">
        <ZodiacChakra className="absolute -right-10 -top-14 h-44 w-44 text-honey-500/30 transition duration-1000 group-hover:rotate-45" />
        {online && (
          <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[12px] font-semibold text-leaf-700 shadow-sm">
            <span className="relative flex h-2 w-2"><span className="absolute inset-0 animate-ping rounded-full bg-leaf-400 opacity-60 motion-reduce:hidden" /><span className="relative h-2 w-2 rounded-full bg-leaf-500" /></span>
            {t.online}
          </span>
        )}
      </div>

      <div className="-mt-12 flex flex-1 flex-col items-center px-4 pb-4 text-center sm:-mt-14 sm:px-5 sm:pb-5">
        <Link to={`/astrologers/${a.slug}`} className="relative block" aria-label={name}>
          <span className="block h-[92px] w-[92px] overflow-hidden rounded-full sm:h-[104px] sm:w-[104px] bg-cream ring-4 ring-white shadow-[0_12px_24px_-12px_rgba(24,62,17,0.6)] outline outline-2 outline-offset-[3px] outline-honey-300 transition duration-500 group-hover:outline-honey-500">
            <img src={`/assets/portraits/individual/${a.slug}.webp`} onError={(ev) => { ev.currentTarget.onerror = null; ev.currentTarget.src = a.fallbackAvatar || '/assets/portraits/default-avatar.svg'; }} alt={name} width="208" height="208" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
          </span>
        </Link>

        <h3 className="m-0 mt-4 flex items-center justify-center gap-1.5 font-sans text-[17px] font-bold leading-snug text-leaf-900">
          <Link to={`/astrologers/${a.slug}`} className="line-clamp-1 transition-colors hover:text-leaf-700">{name}</Link>
          <Icon name="badge" className="h-[18px] w-[18px] text-leaf-600" />
        </h3>
        <p className="m-0 mt-1 line-clamp-1 text-[13.5px] text-stone-500">{title}</p>

        {hasReviews && (
          <span className="mt-2.5 flex items-center gap-1 rounded-full bg-honey-50 px-2.5 py-1 text-[12.5px] font-medium text-stone-600 ring-1 ring-honey-200">
            <Icon name="star" className="h-3.5 w-3.5 text-honey-500" />
            <b className="text-leaf-900">{Number(a.rating).toFixed(1)}</b> ({a.review_count} {t.reviews})
          </span>
        )}

        {/* experience and languages, one clear line each */}
        <div className="mb-4 mt-3.5 w-full divide-y divide-cream-line rounded-2xl bg-[#FCF9EF] text-left ring-1 ring-cream-line">
          <div className="flex items-center gap-2.5 px-3 py-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-honey-100 text-honey-600">
              <Icon name="badge" className="h-4 w-4" />
            </span>
            <span className="text-[13.5px] leading-tight text-stone-600">
              <b className="text-[15px] font-extrabold text-leaf-900">{a.experience_years}+</b> {t.expLabel}
            </span>
          </div>
          <div className="flex items-center gap-2.5 px-3 py-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-leaf-50 text-leaf-600">
              <Icon name="language" className="h-4 w-4" strokeWidth={2} />
            </span>
            <span className="min-w-0 text-[13.5px] font-semibold leading-tight text-leaf-900">{languages}</span>
          </div>
        </div>

        <div className="mt-auto flex w-full items-center gap-2 border-t border-dashed border-cream-line pt-4">
          <span className="mr-auto text-left leading-tight">
            <span className="block text-[12px] text-stone-500">{t.from}</span>
            <span translate="no" className="block text-[16px] font-extrabold text-leaf-900">₹{Math.round(a.price_per_minute || 25)}<span className="text-[12.5px] font-medium text-stone-500">{t.perMin}</span></span>
          </span>
          <Button href={`/consultation/${a.slug}`} onClick={(e) => onConsult(e, `/consultation/${a.slug}`)} size="sm" icon="chat">{t.chatNow}</Button>
          <a
            href={`/consultation/${a.slug}?call=true`}
            onClick={(e) => onConsult(e, `/consultation/${a.slug}?call=true`)}
            aria-label={`${t.call} ${name}`}
            title={t.call}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-leaf-700 ring-2 ring-inset ring-leaf-200 transition duration-300 hover:-translate-y-0.5 hover:rotate-[-10deg] hover:bg-leaf-600 hover:text-white hover:ring-leaf-600 hover:shadow-[0_10px_20px_-10px_rgba(76,128,8,0.8)] active:scale-95"
          >
            <Icon name="phone" className="h-4 w-4" strokeWidth={2} />
          </a>
        </div>
      </div>
    </article>
  );
}

/* ---------------- puja card ---------------- */
// Same price and deadline rules as the Mandir Seva listing: "from" is the cheapest puja tier, add-ons excluded.
function PujaCard({ e, t, lang }) {
  const offerings = e.offerings || [];
  const tierPrices = offerings.filter((o) => o.category === 'puja_tier').map((o) => Number(o.price)).filter((p) => p > 0);
  const allPrices = offerings.map((o) => Number(o.price)).filter((p) => p > 0);
  const from = tierPrices.length ? Math.min(...tierPrices) : allPrices.length ? Math.min(...allPrices) : null;
  const left = timeLeft(e.deadline, Date.now(), lang);
  const open = e.bookable && left;
  const benefits = (Array.isArray(e.benefits) ? e.benefits : (e.benefits || {})[lang] || (e.benefits || {}).en || []).slice(0, 2);
  const to = `/mandir-seva/event/${e.id}`;
  const temple = e.temple || {};
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[20px] sm:rounded-[24px] border border-cream-line bg-white shadow-[0_16px_36px_-26px_rgba(24,62,17,0.55)] transition duration-300 ease-out hover:-translate-y-1.5 hover:border-honey-300 hover:shadow-[0_28px_48px_-26px_rgba(185,139,39,0.55)]">
      <Link to={to} className="relative block aspect-[16/10] overflow-hidden bg-cream sm:aspect-[4/3]" tabIndex={-1} aria-hidden="true">
        <img
          src={e.image_url || '/assets/img/temples/mahakaleshwar-ujjain.jpg'}
          onError={(ev) => { ev.currentTarget.onerror = null; ev.currentTarget.src = '/assets/img/temples/mahakaleshwar-ujjain.jpg'; }}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-leaf-900/80 via-leaf-900/10 to-transparent" />
        {temple.city && (
          <span className="absolute bottom-3 left-3 right-3 flex items-center gap-1.5 truncate text-[13px] font-medium text-white">
            <Icon name="temple" className="h-4 w-4 shrink-0 text-honey-200" strokeWidth={1.8} />
            <span className="truncate">{temple.city}{temple.state ? `, ${temple.state}` : ''}</span>
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        {temple.deity && <p className="m-0 mb-1 line-clamp-1 text-[12px] font-bold uppercase tracking-[0.08em] text-honey-600 [&:lang(hi)]:tracking-normal">{temple.deity}</p>}
        <h3 className="m-0 font-serif text-[16px] font-bold leading-snug sm:text-[18px] text-leaf-900">
          <Link to={to} className="line-clamp-2 transition-colors hover:text-leaf-700">{e.title}</Link>
        </h3>
        {temple.name && <p className="m-0 mt-1 line-clamp-1 text-[13.5px] text-stone-500">{temple.name}</p>}

        {benefits.length > 0 && (
          <ul className="m-0 mt-3 hidden list-none space-y-1.5 p-0 sm:block">
            {benefits.map((b) => (
              <li key={b} className="flex items-start gap-2 text-[13.5px] leading-snug text-stone-700">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-leaf-600 text-white"><Icon name="check" className="h-2.5 w-2.5" strokeWidth={3.2} /></span>
                <span className="line-clamp-1">{b}</span>
              </li>
            ))}
          </ul>
        )}
        {e.video_hours > 0 && (
          <span className="mt-2.5 inline-flex w-fit items-center gap-1.5 rounded-full bg-leaf-50 px-2.5 py-1 text-[12px] sm:mt-3 sm:text-[12.5px] font-medium text-leaf-700 ring-1 ring-leaf-100">
            <Icon name="play" className="h-3 w-3" />
            {t.videoProof(e.video_hours)}
          </span>
        )}

        <div className="min-h-3 flex-1 sm:min-h-4" aria-hidden="true" />
        <div className="flex items-center gap-2 border-t border-dashed border-cream-line pt-3 sm:pt-4">
          {from && (
            <span className="mr-auto leading-tight">
              <span className="block text-[12px] text-stone-500">{t.from}</span>
              <span translate="no" className="block text-[16px] font-extrabold sm:text-[18px] text-leaf-900">₹{from.toLocaleString('en-IN')}</span>
            </span>
          )}
          <Button to={to} size="sm" variant={open ? 'primary' : 'outline'} arrow>{open ? t.bookNow : t.viewDetails}</Button>
        </div>
      </div>
    </article>
  );
}

/* ---------------- page ---------------- */
export default function HomePage() {
  const { currentUser, openAuthModal } = useAuth();
  const navigate = useNavigate();
  const lang = useSiteLang();
  const t = COPY[lang];
  const k = lang === 'hi' ? 1 : 0;
  const live = useLiveAstrologers();
  const [pujas, setPujas] = useState(null);
  const track = useRef(null);
  const carousel = useRef(null);
  const pujaTrack = useRef(null);
  const pujaBox = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/v1/mandir/chadhava/events?lang=${lang}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setPujas((d.events || []).filter((e) => e.kind === 'puja')))
      .catch(() => setPujas((p) => p || []));
    return () => controller.abort();
  }, [lang]);

  // Chat and call need an account; signed-out visitors get the sign-in dialog first.
  const onConsult = (e, to) => {
    e.preventDefault();
    if (!currentUser && !localStorage.getItem('token')) {
      if (typeof openAuthModal === 'function') openAuthModal('login');
      else navigate('/login');
      return;
    }
    navigate(to);
  };

  const astrologers = CAROUSEL.map((a) => withLive(a, live));
  const scrollByCards = useEndlessCarousel(track, carousel, astrologers.length, { centerOnPhone: true });
  const pujaList = pujas || [];
  const scrollPujas = useEndlessCarousel(pujaTrack, pujaBox, pujaList.length, { interval: 4000 });

  return (
    // ui-v2: headings here are styled by their own classes, not the old global heading rules.
    <div className="ui-v2 overflow-x-clip bg-cream" lang={lang}>
      <HomeHero t={t} />
      <StatsStrip t={t} />

      {/* ---------- our services ---------- */}
      <section id="home-services" className={`${container} scroll-mt-24 pb-6 pt-14 lg:pt-16`}>
        <Reveal><SectionHeading flank title={t.servicesTitle} subtitle={t.servicesSub} /></Reveal>
        {/* Slowly drifting row (left to right), faded at both edges; pauses under the pointer, a finger or keyboard focus. */}
        <Reveal className="mt-8 overflow-hidden py-3 [mask-image:linear-gradient(to_right,transparent,#000_9%,#000_91%,transparent)] motion-reduce:overflow-x-auto">
          <div className="flex w-max motion-safe:animate-[marqueeRight_38s_linear_infinite] hover:[animation-play-state:paused] active:[animation-play-state:paused] focus-within:[animation-play-state:paused]">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex gap-3 pr-3 sm:gap-4 sm:pr-4" aria-hidden={copy === 1 || undefined}>
                {SERVICES.map(([en, hi, icon, to]) => (
                  <ServiceTile key={en} to={to} icon={icon} label={k ? hi : en} hidden={copy === 1} />
                ))}
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ---------- expert astrologers ---------- */}
      <section className={`${container} py-10 lg:py-12`}>
        <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading align="left" title={t.expertsTitle} subtitle={t.expertsSub} className="text-center sm:text-left" />
          <Button to="/astrologers" variant="outline" arrow className="hidden sm:inline-flex">{t.viewAllAstrologers}</Button>
        </Reveal>

        <Reveal className="mt-7">
          <div ref={carousel} className="relative">
          <button type="button" onClick={() => scrollByCards(-1)} aria-label={t.prev} className="group/arrow absolute -left-5 top-[45%] z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-leaf-800 ring-1 ring-cream-line shadow-[0_12px_26px_-12px_rgba(24,62,17,0.55)] transition duration-300 hover:scale-110 hover:bg-[linear-gradient(180deg,#6DB032,#4C8008)] hover:text-white hover:ring-leaf-600 active:scale-95 lg:flex min-[1360px]:-left-16">
            <Icon name="chevronLeft" className="h-5 w-5 transition-transform group-hover/arrow:-translate-x-0.5" strokeWidth={2.2} />
          </button>
          <div
            ref={track}
            className="-mx-4 -mb-5 -mt-3 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-12 pt-5 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {[0, 1, 2].flatMap((copy) => astrologers.map((a) => (
              <div key={`${copy}-${a.slug}`} aria-hidden={copy !== 1 || undefined} className="w-[78%] max-w-[300px] shrink-0 snap-center sm:max-w-[320px] sm:snap-start sm:w-[calc(50%-10px)] md:w-[calc(33.333%-14px)] lg:w-[calc(25%-15px)] lg:max-w-none">
                <ExpertCard a={a} t={t} lang={lang} onConsult={onConsult} />
              </div>
            )))}
          </div>
          <button type="button" onClick={() => scrollByCards(1)} aria-label={t.next} className="group/arrow absolute -right-5 top-[45%] z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-leaf-800 ring-1 ring-cream-line shadow-[0_12px_26px_-12px_rgba(24,62,17,0.55)] transition duration-300 hover:scale-110 hover:bg-[linear-gradient(180deg,#6DB032,#4C8008)] hover:text-white hover:ring-leaf-600 active:scale-95 lg:flex min-[1360px]:-right-16">
            <Icon name="chevronRight" className="h-5 w-5 transition-transform group-hover/arrow:translate-x-0.5" strokeWidth={2.2} />
          </button>
          </div>
        </Reveal>
        <div className="mt-5 text-center sm:hidden">
          <Button to="/astrologers" variant="outline" arrow>{t.viewAllAstrologers}</Button>
        </div>
      </section>

      {/* ---------- how it works ---------- */}
      <section className={`${container} py-10 lg:py-12`}>
        <Reveal><SectionHeading title={t.howTitle} subtitle={t.howSub} /></Reveal>
        <ol className="relative m-0 mx-auto mt-9 grid max-w-xl list-none grid-cols-1 gap-4 p-0 sm:max-w-none sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-start lg:gap-x-2 lg:gap-y-0">
          <span className="absolute bottom-10 left-[46px] top-10 border-l-2 border-dashed border-honey-300 sm:hidden" aria-hidden="true" />
          {t.steps.map(([title, sub], i) => (
            <React.Fragment key={title}>
              <Reveal as="li" delay={i * 110} className="group relative flex items-center gap-4 rounded-2xl border border-cream-line bg-white p-4 text-left shadow-[0_12px_28px_-22px_rgba(24,62,17,0.6)] sm:flex-col sm:text-center lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
                <span className="relative flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-leaf-50 to-white text-leaf-700 shadow-[0_14px_30px_-18px_rgba(24,62,17,0.6)] ring-2 ring-leaf-100 transition duration-300 group-hover:-translate-y-1 group-hover:bg-[linear-gradient(180deg,#6DB032,#4C8008)] group-hover:text-white group-hover:ring-leaf-300 lg:h-[76px] lg:w-[76px]">
                  <Icon name={STEP_ICONS[i]} className="h-7 w-7 lg:h-8 lg:w-8" strokeWidth={1.6} />
                  <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-honey-400 to-honey-600 text-[12px] font-bold text-white ring-2 ring-white">{i + 1}</span>
                </span>
                <span className="min-w-0">
                  <span className="block text-[16.5px] font-bold text-leaf-900 lg:mt-4 lg:text-[17px]">{title}</span>
                  <span className="mt-0.5 block text-[14.5px] text-stone-600">{sub}</span>
                </span>
              </Reveal>
              {i < 3 && (
                <li aria-hidden="true" className="hidden pt-8 text-leaf-300 lg:block">
                  <svg viewBox="0 0 90 12" className="h-3 w-24 max-w-none" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M2 6h84M80 1l6 5-6 5" /></svg>
                </li>
              )}
            </React.Fragment>
          ))}
        </ol>
      </section>

      {/* ---------- first consultation offer ---------- */}
      <section className={`${container} py-6`}>
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[1.75rem] border border-leaf-200 bg-gradient-to-r from-[#E4EEC2] via-[#EEF5D8] to-[#E7F0CB] px-6 py-8 sm:px-10 lg:flex lg:items-center lg:gap-8 lg:py-7">
            <LeafBranch className="pointer-events-none absolute -left-6 -top-6 -z-10 h-36 w-36 -scale-y-100 text-leaf-500 opacity-40" />
            <LeafBranch className="pointer-events-none absolute -bottom-8 -right-4 -z-10 h-40 w-40 -scale-x-100 text-leaf-500 opacity-40" />
            <LotusArt className="mx-auto h-24 w-36 shrink-0 motion-safe:animate-[floatY_6s_ease-in-out_infinite] lg:mx-0 lg:h-28 lg:w-44" />
            <GiftArt className="mx-auto mt-2 hidden h-12 w-12 shrink-0 lg:block" />
            <div className="mt-4 flex-1 text-center lg:mt-0 lg:text-left">
              <p className="m-0 inline-flex items-center gap-1.5 rounded-full bg-honey-200 px-3 py-1 text-[13px] font-bold text-leaf-900">
                <Icon name="star" className="h-3.5 w-3.5 text-honey-700" />
                {t.offerChip}
              </p>
              <h2 className="mb-0 mt-2.5 font-serif text-[26px] font-bold leading-tight text-leaf-900 sm:text-[32px]">
                {t.offerLead} <span className="italic text-leaf-600">{t.offerFree}</span>
              </h2>
              <p className="m-0 mt-2.5 flex items-center justify-center gap-2 text-[16px] text-stone-700 lg:justify-start">
                {t.useCode}
                <strong translate="no" className="rounded-lg bg-honey-200 px-3 py-1 font-bold tracking-[0.1em] text-leaf-900 ring-1 ring-honey-300">FIRSTFREE</strong>
              </p>
            </div>
            <div className="mt-6 flex justify-center lg:mt-0 lg:shrink-0">
              <Button to="/astrologers" size="lg" arrow className="w-full !px-9 sm:w-auto">{t.consultNow}</Button>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------- puja & rituals ---------- */}
      <section className={`${container} py-10 lg:py-12`}>
        <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading align="left" title={t.pujaTitle} subtitle={t.pujaSub} className="text-center sm:text-left" />
          <Button to="/mandir-seva/puja" variant="outline" arrow className="mx-auto sm:mx-0">{t.viewAllPujas}</Button>
        </Reveal>
        {pujas && pujaList.length === 0 ? (
          // no puja open for booking right now: say so and point to temples instead of an empty carousel
          <Reveal className="mt-7">
            <div className="relative isolate flex flex-col items-center gap-5 overflow-hidden rounded-[24px] border border-cream-line bg-white px-6 py-9 text-center shadow-[0_16px_36px_-30px_rgba(24,62,17,0.55)] sm:flex-row sm:px-9 sm:text-left">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] text-honey-700 ring-1 ring-honey-200"><Icon name="temple" className="h-8 w-8" strokeWidth={1.7} /></span>
              <div className="min-w-0 flex-1">
                <h3 className="m-0 font-serif text-[22px] font-bold text-leaf-900">{t.noPujasTitle}</h3>
                <p className="m-0 mt-1.5 text-[15.5px] leading-relaxed text-stone-600">{t.noPujasText}</p>
              </div>
              <Button to="/mandir-seva" icon="temple" arrow className="shrink-0">{t.noPujasCta}</Button>
            </div>
          </Reveal>
        ) : (
        <Reveal className="mt-7">
          <div ref={pujaBox} className="relative">
          <button type="button" onClick={() => scrollPujas(-1)} aria-label={t.prevPujas} className="group/arrow absolute top-[40%] z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-leaf-800 ring-1 ring-cream-line shadow-[0_12px_26px_-12px_rgba(24,62,17,0.55)] transition duration-300 hover:scale-110 hover:bg-[linear-gradient(180deg,#6DB032,#4C8008)] hover:text-white hover:ring-leaf-600 active:scale-95 lg:flex -left-5 min-[1360px]:-left-16">
            <Icon name="chevronLeft" className="h-5 w-5 transition-transform group-hover/arrow:-translate-x-0.5" strokeWidth={2.2} />
          </button>
          <div
            ref={pujaTrack}
            className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-6 pt-2 [scrollbar-width:none] sm:-mx-6 sm:gap-5 sm:px-6 lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {pujas
              ? [0, 1, 2].flatMap((copy) => pujaList.map((e) => (
                <div key={`${copy}-${e.id}`} aria-hidden={copy !== 1 || undefined} className="w-[62vw] max-w-[240px] shrink-0 snap-start sm:w-[calc(50%-10px)] sm:max-w-none md:w-[calc(33.333%-14px)] lg:w-[calc(25%-15px)]">
                  <PujaCard e={e} t={t} lang={lang} />
                </div>
              )))
              : Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="w-[62vw] max-w-[240px] shrink-0 snap-start sm:w-[calc(50%-10px)] sm:max-w-none md:w-[calc(33.333%-14px)] lg:w-[calc(25%-15px)]">
                  <div className="h-[330px] animate-pulse rounded-[20px] border border-cream-line bg-white sm:h-[420px]" />
                </div>
              ))}
          </div>
          <button type="button" onClick={() => scrollPujas(1)} aria-label={t.nextPujas} className="group/arrow absolute top-[40%] z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-leaf-800 ring-1 ring-cream-line shadow-[0_12px_26px_-12px_rgba(24,62,17,0.55)] transition duration-300 hover:scale-110 hover:bg-[linear-gradient(180deg,#6DB032,#4C8008)] hover:text-white hover:ring-leaf-600 active:scale-95 lg:flex -right-5 min-[1360px]:-right-16">
            <Icon name="chevronRight" className="h-5 w-5 transition-transform group-hover/arrow:translate-x-0.5" strokeWidth={2.2} />
          </button>
          </div>
        </Reveal>
        )}
      </section>

      {/* ---------- free astrology tools ---------- */}
      <section className={`${container} pb-16 pt-8 lg:pb-20`}>
        <Reveal><SectionHeading flank title={t.toolsTitle} subtitle={t.toolsSub} /></Reveal>
        <Reveal className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-[repeat(6,minmax(0,1fr))_auto]">
          {TOOLS.map(([en, hi, icon, to]) => (
            <Link key={to} to={to} className="group flex items-center gap-3 rounded-2xl border border-cream-line bg-white p-3 text-left shadow-[0_10px_26px_-22px_rgba(24,62,17,0.6)] transition duration-300 hover:-translate-y-1 hover:border-leaf-300 hover:shadow-[0_18px_34px_-20px_rgba(76,128,8,0.5)] active:scale-[0.97] sm:flex-col sm:gap-2.5 sm:px-2 sm:py-5 sm:text-center">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-leaf-50 text-leaf-600 ring-1 ring-leaf-100 transition duration-300 group-hover:bg-[linear-gradient(180deg,#6DB032,#4C8008)] group-hover:text-white group-active:bg-leaf-600 group-active:text-white sm:h-14 sm:w-14 sm:rounded-2xl">
                <Icon name={icon} className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.6} />
              </span>
              <span className="text-[14px] font-semibold leading-tight text-leaf-900 sm:text-[15px]">{k ? hi : en}</span>
            </Link>
          ))}
          <Button to="/calculators" variant="outline" arrow className="col-span-2 self-center sm:col-span-3 lg:col-span-1">{t.exploreTools}</Button>
        </Reveal>
      </section>
    </div>
  );
}
