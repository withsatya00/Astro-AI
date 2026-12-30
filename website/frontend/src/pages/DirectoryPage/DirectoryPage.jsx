import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { ALL_ASTROLOGERS } from './astrologersData.js';
import { useLiveAstrologers, withLive } from '../../utils/liveAstrologers.js';
import { useLang } from '../BhaktiPage/lang.js';
import AstrologerCard from './AstrologerCard.jsx';
import { DIR_COPY, EXPERTISE_HI } from './directoryCopy.js';
import { LANGUAGE_HI } from '../HomePage/homeCopy.js';
import { LeafBranch, PlantCluster } from '../HomePage/HomeArt.jsx';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';

// Every language some astrologer speaks, Hindi and English first, then A to Z.
const languages = [...new Set(ALL_ASTROLOGERS.flatMap((a) => a.languages || []))]
  .sort((x, y) => (['Hindi', 'English'].indexOf(y) - ['Hindi', 'English'].indexOf(x)) || x.localeCompare(y));
const expertise = ['Vedic Astrology', 'Kundli', 'Marriage', 'Career', 'Finance', 'Health', 'Vastu', 'Tarot', 'Numerology', 'Remedies'];
const RATINGS = ['3', '4', '4.5', '4.8'];
const maxExperience = Math.max(...ALL_ASTROLOGERS.map((a) => Number(a.experience_years) || 0));
const feeRange = [Math.floor(Math.min(...ALL_ASTROLOGERS.map((a) => Number(a.price_per_minute) || 20))), Math.ceil(Math.max(...ALL_ASTROLOGERS.map((a) => Number(a.price_per_minute) || 20)))];

const container = 'mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8';
const enter = 'motion-safe:animate-[heroIn_0.9s_cubic-bezier(0.22,1,0.36,1)_both]';

export default function DirectoryPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { currentUser, openAuthModal } = useAuth();
  const lang = useLang();
  const c = DIR_COPY[lang] || DIR_COPY.en;

  const [query, setQuery] = useState(params.get('search') || '');
  const [specialty, setSpecialty] = useState(params.get('specialty') || params.get('concern') || '');
  const [language, setLanguage] = useState(params.get('language') || '');
  const [experience, setExperience] = useState('');
  const [price, setPrice] = useState('');
  const [rating, setRating] = useState('');
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [bookmarks, setBookmarks] = useState(() => { try { return JSON.parse(localStorage.getItem('astro_bookmarks') || '[]'); } catch { return []; } });
  const pageSize = 9;
  const live = useLiveAstrologers();
  // Every astrologer is shown as online here.
  const all = useMemo(() => ALL_ASTROLOGERS.map((a) => ({ ...withLive(a, live), availability: 'online' })), [live]);
  const resultsRef = useRef(null);

  useEffect(() => {
    setQuery(params.get('search') || '');
    setSpecialty(params.get('specialty') || params.get('concern') || '');
    setLanguage(params.get('language') || '');
    setPage(1);
  }, [params]);

  // The filter sheet (phones) holds the page still and closes on Escape.
  useEffect(() => {
    if (!filtersOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') setFiltersOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [filtersOpen]);

  const filtered = useMemo(() => all.filter((a) => {
    const hay = [a.name, a.title, ...(a.specialties || []), ...(a.languages || [])].join(' ').toLowerCase();
    const q = query.trim().toLowerCase();
    if (q && !hay.includes(q)) return false;
    if (specialty && !(a.specialties || []).some((x) => x.toLowerCase().includes(specialty.toLowerCase()))) return false;
    if (language && !(a.languages || []).some((x) => x.toLowerCase() === language.toLowerCase())) return false;
    if (experience && Number(a.experience_years) < Number(experience)) return false;
    if (price && Number(a.price_per_minute) > Number(price)) return false;
    if (rating && Number(a.rating) < Number(rating)) return false;
    return true;
  }), [all, query, specialty, language, experience, price, rating]);

  const expertiseCounts = useMemo(() => Object.fromEntries(expertise.map((x) => [x, ALL_ASTROLOGERS.filter((a) => (a.specialties || []).some((s) => s.toLowerCase().includes(x.toLowerCase()))).length])), []);
  const minPrice = Math.round(Math.min(...ALL_ASTROLOGERS.map((a) => Number(a.price_per_minute) || 20)));

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const expertiseLabel = (x) => (lang === 'hi' ? EXPERTISE_HI[x] || x : x);
  const languageLabel = (x) => (lang === 'hi' ? LANGUAGE_HI[x] || x : x);

  const active = [
    specialty && [c.expertise, expertiseLabel(specialty), () => setSpecialty('')],
    language && [c.language, languageLabel(language), () => setLanguage('')],
    experience && [c.experience, c.years(experience), () => setExperience('')],
    price && [c.fee, c.feeUpTo(price), () => setPrice('')],
    rating && [c.rating, c.ratingOptions[rating], () => setRating('')],
  ].filter(Boolean);

  const clear = () => { setQuery(''); setSpecialty(''); setLanguage(''); setExperience(''); setPrice(''); setRating(''); setPage(1); setParams({}); };
  const toggleBookmark = (id) => setBookmarks((prev) => {
    const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
    localStorage.setItem('astro_bookmarks', JSON.stringify(next));
    return next;
  });
  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (query.trim()) next.search = query.trim();
    if (specialty) next.specialty = specialty;
    if (language) next.language = language;
    setParams(next);
    setPage(1);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  // Chat and call need an account; signed-out visitors get the sign-in dialog first.
  const onAction = (path) => {
    if (!currentUser && !localStorage.getItem('astro_access_token')) {
      if (typeof openAuthModal === 'function') openAuthModal('login');
      else navigate('/login');
    } else navigate(path);
  };
  const goTo = (n) => {
    setPage(n);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  // Any filter change starts again from the first page.
  const withReset = (set) => (v) => { set(v); setPage(1); };

  const filterProps = {
    c, lang, expertiseCounts, expertiseLabel, languageLabel,
    specialty, setSpecialty: withReset(setSpecialty),
    language, setLanguage: withReset(setLanguage),
    experience, setExperience: withReset(setExperience),
    price, setPrice: withReset(setPrice),
    rating, setRating: withReset(setRating),
  };

  return (
    // ui-v2: headings here are styled by their own classes, not the old global heading rules.
    <div className="ui-v2 overflow-x-clip bg-cream" lang={lang}>
      {/* ---------- hero ---------- */}
      <section className="relative isolate overflow-hidden bg-[linear-gradient(105deg,#FCFAF1_0%,#FBF7EA_42%,#F8F1DE_100%)]">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <PlantCluster className="absolute left-0 top-0 h-32 w-32 rotate-[135deg] opacity-40 sm:h-40 sm:w-40" />
          <LeafBranch className="absolute -bottom-6 left-[38%] hidden h-48 w-48 -scale-x-100 text-leaf-500 opacity-30 lg:block" />
          <div className="absolute -right-24 -top-24 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,#FFFDF3_0%,rgba(255,253,243,0)_70%)]" />
        </div>

        <div className={`${container} grid items-center gap-10 pb-6 pt-6 sm:pb-12 sm:pt-10 lg:grid-cols-[1.08fr_1fr] lg:gap-12 lg:pb-16 lg:pt-14`}>
          <div className="text-center lg:text-left">
            <p className={`m-0 hidden items-center gap-2 rounded-full border border-honey-200 bg-honey-100/80 px-3.5 sm:inline-flex py-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-leaf-800 [&:lang(hi)]:tracking-normal sm:text-[13px] ${enter}`}>
              <Icon name="shield" className="h-3.5 w-3.5 text-leaf-600" strokeWidth={2} />
              {c.kicker}
            </p>
            <h1 className={`mb-0 mt-0 font-serif text-[28px] sm:mt-5 font-bold leading-[1.15] tracking-[-0.015em] text-leaf-900 sm:text-[46px] lg:text-[52px] [animation-delay:80ms] ${enter}`}>
              {c.titleLead}{' '}
              <span className="italic text-honey-600">{c.titleHighlight}</span>
            </h1>
            <p className={`mx-auto mb-0 mt-3 max-w-[540px] text-[15px] leading-relaxed text-stone-700 sm:mt-4 sm:text-[17.5px] lg:mx-0 [animation-delay:160ms] ${enter}`}>
              <span className="sm:hidden">{c.subShort}</span>
              <span className="hidden sm:inline">{c.sub}</span>
            </p>

            <form
              role="search"
              onSubmit={submit}
              className={`mx-auto mt-5 flex max-w-[560px] items-center gap-2 rounded-full border border-leaf-200 bg-white p-1.5 pl-5 shadow-[0_12px_30px_-18px_rgba(24,62,17,0.4)] transition focus-within:border-leaf-400 focus-within:shadow-[0_14px_34px_-14px_rgba(76,128,8,0.45)] lg:mx-0 [animation-delay:240ms] ${enter}`}
            >
              <Icon name="search" className="h-5 w-5 text-leaf-600" strokeWidth={2} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={c.search}
                aria-label={c.search}
                className="min-w-0 flex-1 border-0 bg-transparent py-2.5 text-[15.5px] text-stone-800 outline-none placeholder:text-stone-500 focus-visible:!outline-none"
              />
              <Button type="submit" size="md" icon="search" className="shrink-0 !px-4 sm:!px-6">
                <span className="hidden min-[380px]:inline">{c.searchBtn}</span>
              </Button>
            </form>

          </div>

          {/* group photo in an arched gold frame, with the starting fee; hidden on phones so the astrologer list comes first */}
          <div className={`relative mx-auto hidden w-full sm:block max-w-[600px] [animation-delay:200ms] ${enter}`}>
            <ZodiacChakra className="pointer-events-none absolute -right-16 -top-16 -z-10 h-72 w-72 text-honey-400/30 motion-safe:animate-[spin_160s_linear_infinite] sm:h-96 sm:w-96" />
            <div className="relative overflow-hidden rounded-[28px] rounded-t-[160px] bg-leaf-900 shadow-[0_40px_80px_-40px_rgba(24,62,17,0.7)] outline outline-2 outline-offset-[6px] outline-honey-300/80 sm:rounded-t-[220px]">
              <img
                src="/assets/img/astrologer-directory-premium-v2.webp"
                alt="Verified Vedic astrologers of Astro Jyotish"
                width="1600"
                height="900"
                fetchPriority="high"
                decoding="async"
                className="aspect-[4/3] w-full object-cover object-[60%_center]"
              />
              <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-leaf-900/50 to-transparent" aria-hidden="true" />
            </div>
            <span className="absolute -right-2 bottom-[12%] flex items-center gap-2 rounded-2xl bg-gradient-to-r from-honey-200 to-honey-300 px-3.5 py-2 text-[13.5px] font-bold text-leaf-900 shadow-[0_14px_30px_-14px_rgba(185,139,39,0.9)] motion-safe:animate-[floatY_7s_ease-in-out_1.2s_infinite] sm:-right-5">
              <Icon name="chat" className="h-4 w-4" strokeWidth={2} />
              {c.fromPrice(minPrice)}
            </span>
          </div>
        </div>
      </section>

      {/* ---------- results ---------- */}
      <section ref={resultsRef} className={`${container} scroll-mt-24 pb-16 pt-6 lg:grid lg:grid-cols-[288px_minmax(0,1fr)] lg:items-start lg:gap-8 lg:pb-20`}>
        <aside className="sticky top-24 hidden max-h-[calc(100vh-7rem)] overflow-y-auto rounded-[24px] border border-cream-line bg-white p-5 shadow-[0_16px_36px_-28px_rgba(24,62,17,0.55)] [scrollbar-width:thin] lg:block">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="m-0 flex items-center gap-2 font-serif text-[22px] font-bold text-leaf-900">
              <Icon name="menu" className="h-5 w-5 text-honey-600" strokeWidth={2} />
              {c.filters}
            </h2>
            {active.length > 0 && <button type="button" onClick={clear} className="text-[13.5px] font-semibold text-honey-700 underline-offset-4 hover:text-leaf-700 hover:underline">{c.reset}</button>}
          </div>
          <FilterPanel {...filterProps} />
        </aside>

        <div className="min-w-0">
          <header className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="m-0 font-serif text-[26px] font-bold text-leaf-900 sm:text-[30px]">{c.resultsTitle}</h2>
              <p className="m-0 mt-1 text-[14.5px] text-stone-600" aria-live="polite">{c.found(filtered.length)}</p>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto lg:hidden">
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className="relative flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-white px-4 text-[15px] font-semibold text-leaf-800 ring-1 ring-inset ring-cream-line transition hover:ring-leaf-300 sm:flex-none lg:hidden"
              >
                <Icon name="menu" className="h-[18px] w-[18px]" strokeWidth={2} />
                {c.filters}
                {active.length > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-leaf-600 px-1.5 text-[12px] font-bold text-white">{active.length}</span>}
              </button>
            </div>
          </header>

          {active.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {active.map(([k, v, remove]) => (
                <button key={k} type="button" onClick={() => { remove(); setPage(1); }} className="group flex items-center gap-1.5 rounded-full bg-leaf-50 py-1.5 pl-3 pr-2 text-[13.5px] font-medium text-leaf-800 ring-1 ring-inset ring-leaf-200 transition hover:bg-leaf-100">
                  <span className="text-stone-500">{k}:</span> {v}
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-leaf-700 transition group-hover:bg-leaf-600 group-hover:text-white">
                    <Icon name="close" className="h-3 w-3" strokeWidth={2.4} />
                  </span>
                </button>
              ))}
              <button type="button" onClick={clear} className="px-2 text-[13.5px] font-semibold text-honey-700 underline-offset-4 hover:text-leaf-700 hover:underline">{c.clearAll}</button>
            </div>
          )}

          {visible.length ? (
            <div key={page} className="mt-6 grid grid-cols-1 gap-5 min-[560px]:grid-cols-2 xl:grid-cols-3">
              {visible.map((a, i) => (
                <AstrologerCard
                  key={a.id}
                  a={a}
                  c={c}
                  lang={lang}
                  index={i}
                  saved={bookmarks.includes(a.id)}
                  onToggleSave={() => toggleBookmark(a.id)}
                  onAction={onAction}
                />
              ))}
            </div>
          ) : (
            <div className="mt-6 flex flex-col items-center rounded-[24px] border border-dashed border-honey-300 bg-white px-6 py-14 text-center">
              <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-honey-100 text-honey-700">
                <ZodiacChakra className="absolute inset-0 h-full w-full text-honey-400/40 motion-safe:animate-[spin_40s_linear_infinite]" />
                <Icon name="search" className="relative h-8 w-8" strokeWidth={1.8} />
              </span>
              <h3 className="m-0 mt-5 font-serif text-[22px] font-bold text-leaf-900">{c.emptyTitle}</h3>
              <p className="m-0 mt-2 max-w-sm text-[15px] text-stone-600">{c.emptySub}</p>
              <Button onClick={clear} variant="outline" className="mt-6">{c.clearFilters}</Button>
            </div>
          )}

          {pages > 1 && (
            <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
              <PageArrow dir="left" disabled={page === 1} onClick={() => goTo(page - 1)} label={c.prev} />
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => goTo(n)}
                  aria-label={c.page(n)}
                  aria-current={page === n ? 'page' : undefined}
                  className={`h-11 w-11 rounded-full text-[15px] font-semibold transition duration-300 ${page === n ? 'bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white shadow-[0_10px_22px_-10px_rgba(76,128,8,0.85)]' : 'bg-white text-leaf-800 ring-1 ring-inset ring-cream-line hover:-translate-y-0.5 hover:ring-leaf-300'}`}
                >
                  {n}
                </button>
              ))}
              <PageArrow dir="right" disabled={page === pages} onClick={() => goTo(page + 1)} label={c.next} />
            </nav>
          )}
        </div>
      </section>

      {/* ---------- filter sheet (phones and tablets) ---------- */}
      {filtersOpen && (
        <div className="fixed inset-0 z-[1200] flex items-end justify-center bg-leaf-900/55 motion-safe:animate-[fadeIn_0.25s_ease-out] sm:items-center sm:p-6 lg:hidden" onClick={(e) => { if (e.target === e.currentTarget) setFiltersOpen(false); }} role="dialog" aria-modal="true" aria-label={c.filters}>
          <div className="flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-[28px] bg-white shadow-[0_-20px_60px_-20px_rgba(0,0,0,0.4)] motion-safe:animate-[sheetUp_0.4s_cubic-bezier(0.22,1,0.36,1)_both] sm:max-w-lg sm:rounded-[28px]">
            <div className="flex items-center justify-between border-b border-cream-line px-5 py-4">
              <h2 className="m-0 font-serif text-[22px] font-bold text-leaf-900">{c.filters}</h2>
              <button type="button" onClick={() => setFiltersOpen(false)} aria-label={c.close} className="flex h-10 w-10 items-center justify-center rounded-full bg-cream text-stone-600 ring-1 ring-cream-line transition hover:rotate-90 hover:bg-leaf-700 hover:text-white">
                <Icon name="close" className="h-[18px] w-[18px]" strokeWidth={2} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-4">
              <FilterPanel {...filterProps} />
            </div>
            <div className="grid grid-cols-[auto_1fr] gap-3 border-t border-cream-line bg-white px-5 py-4">
              <Button variant="outline" onClick={clear}>{c.reset}</Button>
              <Button onClick={() => { setFiltersOpen(false); resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>{c.showResults(filtered.length)}</Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

function PageArrow({ dir, disabled, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-leaf-800 ring-1 ring-inset ring-cream-line transition duration-300 hover:bg-[linear-gradient(180deg,#6DB032,#4C8008)] hover:text-white hover:ring-leaf-600 disabled:pointer-events-none disabled:opacity-40"
    >
      <Icon name={dir === 'left' ? 'chevronLeft' : 'chevronRight'} className="h-5 w-5" strokeWidth={2.2} />
    </button>
  );
}

// One filter group: a heading and a set of chips. Picking the chosen chip again clears it.
function ChipGroup({ title, value, onChange, options, anyLabel }) {
  return (
    <fieldset className="m-0 border-0 border-t border-dashed border-cream-line p-0 pt-4">
      <legend className="float-left mb-3 w-full p-0 text-[13px] font-bold uppercase tracking-[0.08em] text-honey-700 [&:lang(hi)]:tracking-normal">{title}</legend>
      <div className="clear-both flex flex-wrap gap-2">
        {anyLabel && <Chip on={!value} onClick={() => onChange('')}>{anyLabel}</Chip>}
        {options.map(([v, label, count]) => (
          <Chip key={v} on={value === v} onClick={() => onChange(value === v ? '' : v)} muted={count === 0}>
            {label}
            {count !== undefined && <span className={`ml-1 text-[12px] ${value === v ? 'text-white/80' : 'text-stone-400'}`}>{count}</span>}
          </Chip>
        ))}
      </div>
    </fieldset>
  );
}

function Chip({ on, onClick, muted, children }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-[13.5px] font-medium transition duration-200 ${on ? 'bg-leaf-600 text-white shadow-[0_6px_14px_-8px_rgba(76,128,8,0.9)]' : `bg-cream text-stone-700 ring-1 ring-inset ring-cream-line hover:bg-white hover:text-leaf-800 hover:ring-leaf-300 ${muted ? 'opacity-60' : ''}`}`}
    >
      {children}
    </button>
  );
}

// Dropdown filter.
function FilterSelect({ id, icon, title, value, onChange, options, anyLabel }) {
  return (
    <div className="border-t border-dashed border-cream-line pt-4">
      <label htmlFor={id} className="mb-2.5 block text-[13px] font-bold uppercase tracking-[0.08em] text-honey-700 [&:lang(hi)]:tracking-normal">{title}</label>
      <div className={`relative flex h-12 items-center rounded-2xl bg-cream ring-1 ring-inset transition focus-within:bg-white focus-within:ring-2 focus-within:ring-leaf-400 hover:ring-leaf-300 ${value ? 'ring-leaf-300' : 'ring-cream-line'}`}>
        <span className={`pointer-events-none absolute left-2 flex h-8 w-8 items-center justify-center rounded-xl transition ${value ? 'bg-leaf-600 text-white' : 'bg-honey-100 text-honey-700'}`}>
          <Icon name={icon} className="h-4 w-4" strokeWidth={1.9} />
        </span>
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-full w-full cursor-pointer appearance-none rounded-2xl border-0 bg-transparent pl-12 pr-10 text-[14.5px] font-semibold text-leaf-900 outline-none focus-visible:!outline-none"
        >
          <option value="">{anyLabel}</option>
          {options.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
        </select>
        <Icon name="chevron" className="pointer-events-none absolute right-3.5 h-4 w-4 text-leaf-700" strokeWidth={2.2} />
      </div>
    </div>
  );
}

// Slider filter: the current value sits in a pill next to the heading, the scale ends under the track.
function FilterSlider({ id, title, min, max, value, onChange, display, ends }) {
  const fill = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return (
    <div className="border-t border-dashed border-cream-line pt-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-[13px] font-bold uppercase tracking-[0.08em] text-honey-700 [&:lang(hi)]:tracking-normal">{title}</label>
        <output htmlFor={id} className="rounded-full bg-leaf-50 px-2.5 py-1 text-[13px] font-bold text-leaf-800 ring-1 ring-inset ring-leaf-100" translate="no">{display}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={display}
        className="range-leaf block focus-visible:!outline-none"
        style={{ '--fill': `${fill}%` }}
      />
      <div className="mt-2 flex justify-between text-[12px] font-medium text-stone-400">
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </div>
    </div>
  );
}

function FilterPanel({ c, expertiseCounts, expertiseLabel, languageLabel, specialty, setSpecialty, language, setLanguage, experience, setExperience, price, setPrice, rating, setRating }) {
  return (
    <div className="space-y-4 pt-2 [&>*:first-child]:border-t-0 [&>*:first-child]:pt-0">
      <ChipGroup title={c.expertise} value={specialty} onChange={setSpecialty} options={expertise.map((x) => [x, expertiseLabel(x), expertiseCounts[x] || 0])} />
      <FilterSelect id="filter-language" icon="language" title={c.language} value={language} onChange={setLanguage} anyLabel={c.anyLanguage} options={languages.map((x) => [x, languageLabel(x)])} />
      <FilterSlider
        id="filter-experience"
        title={c.experience}
        min={0}
        max={maxExperience}
        value={experience ? Number(experience) : 0}
        onChange={(n) => setExperience(n > 0 ? String(n) : '')}
        display={experience ? c.years(experience) : c.anyExperience}
        ends={[c.anyExperience, c.years(maxExperience)]}
      />
      <FilterSlider
        id="filter-fee"
        title={c.fee}
        min={feeRange[0]}
        max={feeRange[1]}
        value={price ? Number(price) : feeRange[1]}
        onChange={(n) => setPrice(n < feeRange[1] ? String(n) : '')}
        display={price ? c.feeUpTo(price) : c.anyFee}
        ends={[`₹${feeRange[0]}`, `₹${feeRange[1]}`]}
      />
      <FilterSelect id="filter-rating" icon="star" title={c.rating} value={rating} onChange={setRating} anyLabel={c.anyRating} options={RATINGS.map((x) => [x, c.ratingOptions[x]])} />
    </div>
  );
}
