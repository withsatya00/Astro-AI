import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from './bhaktiApi.js';
import { Skel } from './Skeleton.jsx';
import { useLang, pick } from './lang.js';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import { PlantCluster } from '../HomePage/HomeArt.jsx';

const KINDS = [['', 'All', 'सभी', 'grid'], ['aarti', 'Aarti', 'आरती', 'diya'], ['chalisa', 'Chalisa', 'चालीसा', 'star'], ['stotra', 'Stotra', 'स्तोत्र', 'lotus']];
const KIND_LABEL = { aarti: ['Aarti', 'आरती'], chalisa: ['Chalisa', 'चालीसा'], stotra: ['Stotra', 'स्तोत्र'] };

// Artwork already used for the deity tiles on the Bhakti home page.
export const DEITY_ART = {
  ram: '/assets/img/seva-gallery/ram-verified-1.webp',
  shiva: '/assets/img/seva-gallery/ritual-shiva-1.webp',
  hanuman: '/assets/img/seva-gallery/ritual-hanuman-1.webp',
  ganesh: '/assets/img/seva-gallery/ritual-ganesh-1.webp',
  durga: '/assets/bhakti/deities/durga.webp',
  krishna: '/assets/bhakti/deities/krishna.webp',
};

// The Bhakti stylesheet styles every h1-h3 under .bh, so headings here carry important utilities.
const h1Cls = '!m-0 !font-serif !text-[34px] !font-bold !leading-[1.1] !text-leaf-900 sm:!text-[44px]';

export function DeityArt({ slug, className = '', round = false }) {
  const [ok, setOk] = useState(true);
  const src = DEITY_ART[slug];
  return (
    <span className={`relative block overflow-hidden bg-[linear-gradient(160deg,#2F6B1A,#123009)] ${className}`}>
      {src && ok
        ? <img src={src} alt="" loading="lazy" decoding="async" onError={() => setOk(false)} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
        : <span className="flex h-full w-full items-center justify-center text-honey-200"><Icon name="lotus" className={round ? 'h-1/2 w-1/2' : 'h-10 w-10'} strokeWidth={1.4} /></span>}
    </span>
  );
}

// On desktop the results scroll inside the card, sized so the whole page fits one screen.
function useFitHeight(ref) {
  const [h, setH] = useState(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      if (window.innerWidth < 1024) { setH(null); return; }
      const top = el.getBoundingClientRect().top + window.scrollY;
      setH(Math.max(240, Math.round(window.innerHeight - top - 28)));
    };
    measure();
    window.addEventListener('resize', measure);
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(document.body); // e.g. the offer bar above the header being closed
    return () => { window.removeEventListener('resize', measure); if (ro) ro.disconnect(); };
  }, [ref]);
  return h;
}

export default function AartiLibrary() {
  const lang = useLang();
  const hi = lang === 'hi';
  const [params, setParams] = useSearchParams();
  const kind = params.get('kind') || '';
  const deity = params.get('deity') || '';
  const [q, setQ] = useState(params.get('q') || '');
  const [deities, setDeities] = useState([]);
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [err, setErr] = useState('');
  const resultsRef = useRef(null);
  const fitH = useFitHeight(resultsRef);

  const set = (k, v) => { const n = new URLSearchParams(params); if (v) n.set(k, v); else n.delete(k); setParams(n, { replace: true }); setPage(1); };
  const clearAll = () => { setQ(''); setParams({}, { replace: true }); setPage(1); };

  useEffect(() => { api('/deities').then(setDeities).catch(() => {}); }, []);
  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => {
      const qs = new URLSearchParams({ page: String(page), page_size: '24' });
      if (kind) qs.set('kind', kind);
      if (deity) qs.set('deity', deity);
      if (q.trim()) qs.set('q', q.trim());
      api(`/content?${qs}`).then((d) => { if (alive) { setData(d); setErr(''); } }).catch((e) => alive && setErr(e.message || (hi ? 'पुस्तकालय लोड नहीं हो सका' : 'Could not load the library')));
    }, 250);
    return () => { alive = false; clearTimeout(t); };
  }, [kind, deity, q, page, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;
  const filtered = !!(q || kind || deity);
  const countText = data ? (hi ? `${data.total} पाठ` : `${data.total} ${data.total === 1 ? 'prayer' : 'prayers'}`) : '';

  return (
    <div className="ui-v2 pb-6 pt-4 sm:pt-6">
      {/* ---------- header ---------- */}
      <section className="relative isolate overflow-hidden rounded-[28px] border border-cream-line bg-[linear-gradient(105deg,#FCFAF1_0%,#FBF7EA_45%,#F8F1DE_100%)] px-5 py-6 shadow-[0_24px_50px_-40px_rgba(24,62,17,0.55)] sm:rounded-[32px] sm:px-10 sm:py-7">
        <PlantCluster className="pointer-events-none absolute -left-8 -top-8 -z-10 h-24 w-24 rotate-[135deg] opacity-30 sm:h-28 sm:w-28" />
        <ZodiacChakra className="pointer-events-none absolute -right-20 -top-24 -z-10 h-80 w-80 text-honey-400/25 motion-safe:animate-[spin_160s_linear_infinite]" />
        <div className="text-center sm:text-left motion-safe:animate-[heroIn_0.7s_cubic-bezier(0.22,1,0.36,1)_both]">
          <p className="m-0 flex items-center justify-center gap-2 text-[12.5px] font-bold uppercase tracking-[0.14em] text-honey-600 sm:justify-start [&:lang(hi)]:tracking-normal">
            <span className="h-px w-6 bg-honey-400" />{hi ? 'भक्ति पुस्तकालय' : 'Bhakti library'}
          </p>
          <h1 className={`${h1Cls} mt-2`}>
            {hi ? 'आरती व ' : 'Aarti & '}<span className="italic text-honey-600">{hi ? 'चालीसा' : 'Chalisa'}</span>
          </h1>
          <p className="m-0 mx-auto mt-3 max-w-[560px] text-[16px] leading-relaxed text-stone-600 sm:mx-0 sm:text-[17px]">
            {hi ? 'हर देवता की आरती, चालीसा और स्तोत्र, हिन्दी, रोमन और अर्थ सहित।' : 'Aarti, chalisa and stotra for every deity, in Hindi and Roman with meaning.'}
          </p>
        </div>
      </section>

      {/* ---------- one card: search, type tabs and the results ---------- */}
      <div className="relative z-10 mt-5 overflow-hidden rounded-[24px] border border-cream-line bg-white shadow-[0_24px_50px_-36px_rgba(24,62,17,0.55)] sm:mt-6 sm:rounded-[28px]">
        <div className="flex flex-col gap-3 p-3 sm:flex-row sm:p-4">
          <label className="flex h-12 items-center gap-2.5 rounded-xl bg-cream/70 sm:flex-1 pl-4 pr-1.5 ring-1 ring-inset ring-cream-line transition focus-within:bg-white focus-within:ring-2 focus-within:ring-leaf-400">
            <Icon name="search" className="h-5 w-5 shrink-0 text-leaf-600" strokeWidth={2} />
            <span className="sr-only">{hi ? 'खोजें' : 'Search'}</span>
            <input type="search" value={q} maxLength={80} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder={hi ? 'आरती, चालीसा या कोई पंक्ति खोजें…' : 'Search by title or a line…'}
              className="min-w-0 flex-1 border-0 bg-transparent text-[15.5px] text-stone-800 outline-none placeholder:text-stone-500 focus-visible:!outline-none [&::-webkit-search-cancel-button]:appearance-none" />
            {q && <button type="button" onClick={() => { setQ(''); setPage(1); }} aria-label={hi ? 'खोज साफ़ करें' : 'Clear search'} className="flex h-9 w-9 cursor-pointer border-0 bg-transparent items-center justify-center rounded-lg text-stone-400 hover:bg-white hover:text-leaf-800"><Icon name="close" className="h-4 w-4" strokeWidth={2} /></button>}
          </label>
          <label className="relative flex h-12 cursor-pointer items-center rounded-xl bg-cream/70 ring-1 ring-inset ring-cream-line transition focus-within:bg-white focus-within:ring-2 focus-within:ring-leaf-400 hover:ring-leaf-300 sm:w-64">
            <span className="pointer-events-none absolute left-2">
              {deity ? <DeityArt key={deity} slug={deity} round className="h-8 w-8 rounded-full ring-2 ring-white" /> : <span className="flex h-8 w-8 items-center justify-center rounded-full bg-honey-100 text-honey-700"><Icon name="lotus" className="h-4 w-4" strokeWidth={1.9} /></span>}
            </span>
            <span className="sr-only">{pick(lang, 'Deity', 'देवता')}</span>
            <select value={deity} onChange={(e) => set('deity', e.target.value)}
              className="h-full w-full cursor-pointer appearance-none rounded-xl border-0 bg-transparent pl-12 pr-10 text-[15px] font-semibold text-leaf-900 outline-none focus-visible:!outline-none">
              <option value="">{hi ? 'सभी देवता' : 'All deities'}</option>
              {deities.map((d) => <option key={d.slug} value={d.slug}>{pick(lang, d.name_en, d.name_hi)}</option>)}
            </select>
            <Icon name="chevron" className="pointer-events-none absolute right-3.5 h-4 w-4 text-leaf-700" strokeWidth={2.2} />
          </label>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-cream-line px-3 sm:px-4">
          <div className="flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label={hi ? 'प्रकार' : 'Type'}>
            {KINDS.map(([k, en, hin, icon]) => {
              const on = kind === k;
              return (
                <button key={k || 'all'} role="tab" type="button" aria-selected={on} onClick={() => set('kind', k)}
                  className={`relative flex cursor-pointer items-center gap-1.5 whitespace-nowrap border-0 bg-transparent px-3 py-3.5 text-[14.5px] font-semibold transition-colors duration-300 sm:px-4 ${on ? 'text-leaf-800' : 'text-stone-500 hover:text-leaf-800'}`}>
                  <Icon name={icon} className={`h-4 w-4 ${on ? 'text-honey-600' : ''}`} strokeWidth={1.9} />{pick(lang, en, hin)}
                  <span aria-hidden="true" className={`absolute inset-x-2 bottom-0 h-[3px] rounded-t-full bg-[linear-gradient(90deg,#68A32C,#4C8008)] transition-transform duration-300 ${on ? 'scale-x-100' : 'scale-x-0'}`} />
                </button>
              );
            })}
          </div>
          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            {data && <span className="text-[14px] font-semibold text-stone-500" aria-live="polite">{countText}</span>}
            {filtered && <button type="button" onClick={clearAll} className="cursor-pointer rounded-full border-0 bg-transparent px-3 py-1.5 text-[14px] font-semibold text-honey-700 transition hover:bg-honey-50">{hi ? 'सब हटाएँ' : 'Clear all'}</button>}
          </div>
        </div>

        {/* ---------- results: on desktop a fixed, screen-fitting height that scrolls inside ---------- */}
        <div ref={resultsRef} data-results style={fitH ? { height: fitH } : undefined}
          className="flex min-h-[420px] flex-col border-t border-cream-line lg:min-h-0 bg-[linear-gradient(180deg,#FBF8EF,#FFFDF8)]">
          {(data || filtered) && (
            <div className="flex items-center justify-between gap-3 px-3 pt-3 sm:hidden">
              {data && <span className="text-[14px] font-semibold text-stone-500">{countText}</span>}
              {filtered && <button type="button" onClick={clearAll} className="cursor-pointer rounded-full border-0 bg-transparent px-2 py-1 text-[14px] font-semibold text-honey-700">{hi ? 'सब हटाएँ' : 'Clear all'}</button>}
            </div>
          )}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-5 [scrollbar-color:#E3CD94_transparent] [scrollbar-width:thin]">
            {err && <div className="rounded-[18px] bg-rose-50 p-4 text-[15px] text-rose-800 ring-1 ring-inset ring-rose-200" role="alert">{err}</div>}
            {!data && !err && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label={hi ? 'सामग्री लोड हो रही है' : 'Loading library'}>
                {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="flex items-center gap-3.5 rounded-2xl border border-cream-line bg-white p-3" aria-hidden="true"><Skel w={56} h={56} r={999} /><div className="grid flex-1 gap-2"><Skel h={15} /><Skel h={11} w="55%" /></div></div>)}
              </div>
            )}
            {data && data.items.length === 0 && (
              <div className="flex h-full min-h-[300px] flex-col items-center justify-center px-4 text-center lg:min-h-0">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-honey-100 text-honey-700 ring-8 ring-honey-50"><Icon name={filtered ? 'search' : 'diya'} className="h-6 w-6" strokeWidth={1.7} /></span>
                <p className="m-0 mt-5 font-serif text-[21px] font-bold text-leaf-900">{filtered ? (hi ? 'कोई परिणाम नहीं मिला' : 'Nothing matches your filters') : (hi ? 'पुस्तकालय तैयार किया जा रहा है' : 'The library is being prepared')}</p>
                <p className="m-0 mt-1.5 text-[15px] text-stone-500">{filtered ? (hi ? 'खोज या फ़िल्टर साफ़ करके पुनः प्रयास करें।' : 'Try clearing the search or filters.') : (hi ? 'प्रामाणिक स्रोत और लाइसेंस के साथ सामग्री यहाँ प्रकाशित होगी।' : 'Texts appear here once they are published with their source and licence.')}</p>
                {filtered && <Button icon="diya" arrow onClick={clearAll} className="mt-5">{hi ? 'सभी आरती देखें' : 'View all prayers'}</Button>}
              </div>
            )}
            {data && data.items.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
                {data.items.map((c, i) => {
                  const kl = KIND_LABEL[c.kind] || KIND_LABEL.stotra;
                  return (
                    <Link
                      key={c.id}
                      to={`/bhakti/aarti-chalisa/${c.slug}`}
                      className="group relative flex cursor-pointer items-center gap-3.5 overflow-hidden rounded-2xl border border-cream-line bg-white py-3 pl-3 pr-4 shadow-[0_12px_26px_-24px_rgba(24,62,17,0.5)] transition lg:gap-4 lg:rounded-[22px] lg:py-5 lg:pl-5 lg:pr-5 duration-300 hover:-translate-y-0.5 hover:border-honey-300 hover:shadow-[0_16px_30px_-20px_rgba(24,62,17,0.45),0_8px_20px_-12px_rgba(214,170,70,0.45)] motion-safe:animate-[riseIn_0.5s_cubic-bezier(0.22,1,0.36,1)_backwards]"
                      style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}
                    >
                      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 origin-bottom scale-y-0 bg-[linear-gradient(180deg,#E7C36A,#4C8008)] transition-transform duration-300 group-hover:scale-y-100" />
                      <DeityArt slug={c.deity && c.deity.slug} round className="h-14 w-14 shrink-0 rounded-full ring-2 ring-honey-200 ring-offset-2 ring-offset-white lg:h-[76px] lg:w-[76px]" />
                      <span className="min-w-0 flex-1" translate="no">
                        <span className="block truncate font-serif text-[16.5px] font-bold leading-snug text-leaf-900 transition-colors group-hover:text-leaf-700 lg:line-clamp-2 lg:whitespace-normal lg:text-[19px] lg:leading-[1.25]">{pick(lang, c.title_en, c.title_hi)}</span>
                        {(hi ? c.title_en : c.title_hi) && <span className="mt-0.5 hidden truncate text-[15px] text-stone-500 lg:block">{hi ? c.title_en : c.title_hi}</span>}
                        <span className="mt-1 flex lg:mt-2.5 min-w-0 items-center gap-2 text-[13.5px] text-stone-500">
                          <span className="shrink-0 rounded-full bg-honey-100 px-2 py-px text-[12px] font-bold text-honey-700">{pick(lang, kl[0], kl[1])}</span>
                          <span className="truncate">{c.deity ? pick(lang, c.deity.name_en, c.deity.name_hi) : ''}</span>
                        </span>
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center text-leaf-600 transition duration-300 group-hover:translate-x-1 lg:h-10 lg:w-10 lg:rounded-full lg:bg-leaf-50 lg:ring-1 lg:ring-leaf-100 lg:group-hover:bg-[linear-gradient(180deg,#6DB032,#4C8008)] lg:group-hover:text-white lg:group-hover:ring-0">
                        <Icon name="arrow" className="h-[18px] w-[18px]" strokeWidth={2.2} />
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
            {totalPages > 1 && (
              <nav className="mt-5 flex items-center justify-center gap-3" aria-label="Pages">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)} className="disabled:opacity-40">{hi ? '← पिछला' : '← Prev'}</Button>
                <span className="text-[14.5px] text-stone-600">{hi ? `पृष्ठ ${page} / ${totalPages}` : `Page ${page} of ${totalPages}`}</span>
                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="disabled:opacity-40">{hi ? 'अगला →' : 'Next →'}</Button>
              </nav>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
