import React, { useEffect, useState } from 'react';
import { markRitual } from './dailyRitual.js';
import { usePageMeta } from './usePageMeta.js';
import { SkelPage } from './Skeleton.jsx';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api, ApiError } from './bhaktiApi.js';
import { useSignedIn, openLogin } from './useJaap.js';
import { useLang, pick } from './lang.js';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import { PlantCluster } from '../HomePage/HomeArt.jsx';
import { cardCls, eyebrowCls, h1Cls } from './BhaktiUI.jsx';

const PREF_KEY = 'bhakti_reader_prefs_v1';
const loadSize = () => { try { return JSON.parse(localStorage.getItem(PREF_KEY) || '{}').size || 22; } catch (e) { return 22; } };

const chip = 'inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border-0 px-4 text-[14.5px] font-semibold ring-1 ring-inset transition disabled:cursor-not-allowed disabled:opacity-40';

export default function GitaChapter() {
  const { chapter } = useParams();
  const n = Number(chapter);
  const nav = useNavigate();
  const { hash } = useLocation();
  const signedIn = useSignedIn();
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [size, setSize] = useState(loadSize);
  const site = useLang();
  const [lang, setLang] = useState(site); // the meaning language starts as the site language
  useEffect(() => { setLang(site); }, [site]);
  const [note, setNote] = useState('');
  const hi = site === 'hi';

  useEffect(() => {
    setData(null); setErr('');
    if (!Number.isInteger(n) || n < 1 || n > 18) { setErr('There are 18 chapters. Please choose one from 1 to 18.'); return; }
    api(`/gita/chapters/${n}`).then((d) => { setData(d); markRitual('gita'); }).catch((e) => setErr(e instanceof ApiError && e.status === 404 ? 'Chapter not found.' : (e.message || 'Could not load')));
  }, [n, signedIn]);

  useEffect(() => {
    if (!data || !hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView({ block: 'center' });
  }, [data, hash]);

  const resize = (d) => { const s = Math.max(14, Math.min(40, size + d)); setSize(s); try { localStorage.setItem(PREF_KEY, JSON.stringify({ ...JSON.parse(localStorage.getItem(PREF_KEY) || '{}'), size: s })); } catch (e) { /* ignore */ } };

  const toggle = async (v, kind) => {
    if (!signedIn) { openLogin(); return; }
    const on = kind === 'bookmark' ? v.bookmarked : v.read;
    try {
      await api(`/gita/${kind === 'bookmark' ? 'bookmarks' : 'read'}/${v.id}`, { method: on ? 'DELETE' : 'PUT' });
      setData((d) => ({ ...d, verses: d.verses.map((x) => (x.id === v.id ? { ...x, [kind === 'bookmark' ? 'bookmarked' : 'read']: !on } : x)) }));
    } catch (e) { setNote(e.message || 'Could not save'); }
  };

  usePageMeta(data && `Bhagavad Gita Chapter ${data.number}: ${data.name_en}`, data && data.summary_en);
  if (err) {
    return (
      <div className="ui-v2 pb-6 pt-4 sm:pt-6">
        <div className={`${cardCls} flex flex-col items-center px-6 py-14 text-center`}>
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-honey-100 text-honey-700 ring-8 ring-honey-50"><Icon name="search" className="h-6 w-6" strokeWidth={1.8} /></span>
          <h1 className="!m-0 !mt-5 !font-serif !text-[26px] !font-bold !text-leaf-900">{err}</h1>
          <Button to="/bhakti/bhagavad-gita" icon="grid" className="mt-6">{hi ? 'सभी अध्याय' : 'All chapters'}</Button>
        </div>
      </div>
    );
  }
  if (!data) return <SkelPage label={hi ? 'अध्याय लोड हो रहा है' : 'Loading chapter'} />;

  const readCount = data.verses.filter((v) => v.read).length;
  return (
    <div className="ui-v2 pb-6 pt-4 sm:pt-6">
      {/* ---------- chapter header ---------- */}
      <section className="relative isolate overflow-hidden rounded-[28px] border border-cream-line bg-[linear-gradient(105deg,#FCFAF1_0%,#FBF7EA_45%,#F8F1DE_100%)] px-5 py-6 shadow-[0_24px_50px_-40px_rgba(24,62,17,0.55)] sm:rounded-[32px] sm:px-10 sm:py-8">
        <PlantCluster className="pointer-events-none absolute -left-8 -top-8 -z-10 h-24 w-24 rotate-[135deg] opacity-30 sm:h-28 sm:w-28" />
        <ZodiacChakra className="pointer-events-none absolute -right-20 -top-24 -z-10 h-80 w-80 text-honey-400/25 motion-safe:animate-[spin_160s_linear_infinite]" />
        <Link to="/bhakti/bhagavad-gita" className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-[14px] font-semibold text-leaf-700 ring-1 ring-inset ring-cream-line transition hover:text-leaf-900 hover:ring-leaf-300">
          <Icon name="chevronLeft" className="h-4 w-4" strokeWidth={2.2} />{hi ? 'सभी अध्याय' : 'All chapters'}
        </Link>
        <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 items-start gap-4 sm:gap-5 motion-safe:animate-[heroIn_0.7s_cubic-bezier(0.22,1,0.36,1)_both]" translate="no">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(150deg,#F3D68A,#C9963A)] font-serif text-[28px] font-bold text-leaf-900 shadow-[inset_0_-4px_8px_rgba(0,0,0,0.12)] ring-[6px] ring-white sm:h-20 sm:w-20 sm:text-[34px]">{data.number}</span>
            <div className="min-w-0">
              <p className={eyebrowCls}>{hi ? `अध्याय ${data.number}` : `Chapter ${data.number}`}{data.name_sa ? ` · ${data.name_sa}` : ''}</p>
              <h1 className={`${h1Cls} mt-1.5 !text-[30px] sm:!text-[40px]`}>{pick(site, data.name_en, data.name_hi)}</h1>
              <p className="m-0 mt-2 max-w-[640px] text-[16px] leading-relaxed text-stone-600">{pick(site, data.summary_en, data.summary_hi)}</p>
              <p className="m-0 mt-2 text-[14px] font-semibold text-stone-500">{hi ? `${data.verse_count} में से ${data.verses.length} श्लोक प्रकाशित` : `${data.verses.length} of ${data.verse_count} verses published`}</p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <div className="flex rounded-full bg-white p-1 ring-1 ring-inset ring-cream-line" role="tablist" aria-label="Meaning language">
              {[['en', 'English'], ['hi', 'हिन्दी']].map(([k, l]) => (
                <button key={k} role="tab" type="button" aria-selected={lang === k} onClick={() => setLang(k)}
                  className={`h-9 cursor-pointer rounded-full border-0 px-4 text-[14.5px] font-semibold transition ${lang === k ? 'bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white shadow-[0_8px_18px_-10px_rgba(76,128,8,0.9)]' : 'bg-transparent text-stone-600 hover:text-leaf-800'}`}>{l}</button>
              ))}
            </div>
            <div className="flex rounded-full bg-white p-1 ring-1 ring-inset ring-cream-line" aria-label="Text size">
              <button type="button" onClick={() => resize(-2)} aria-label="Smaller text" className="h-9 w-10 cursor-pointer rounded-full border-0 bg-transparent text-[14px] font-bold text-leaf-800 transition hover:bg-cream">A−</button>
              <button type="button" onClick={() => resize(2)} aria-label="Larger text" className="h-9 w-10 cursor-pointer rounded-full border-0 bg-transparent text-[17px] font-bold text-leaf-800 transition hover:bg-cream">A+</button>
            </div>
          </div>
        </div>
        {signedIn && data.verses.length > 0 && (
          <div className="mt-6 flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white ring-1 ring-inset ring-cream-line" aria-hidden="true"><i className="block h-full rounded-full bg-[linear-gradient(90deg,#6DB032,#D5AA51)] transition-[width] duration-500" style={{ width: `${(readCount / data.verses.length) * 100}%` }} /></div>
            <p className="m-0 shrink-0 text-[14px] font-semibold text-stone-600">{hi ? `${data.verses.length} में से ${readCount} पढ़े` : `${readCount} of ${data.verses.length} read`}</p>
          </div>
        )}
      </section>

      {note && <div className="mt-4 rounded-2xl bg-rose-50 p-4 text-[15px] text-rose-800 ring-1 ring-inset ring-rose-200" role="alert">{note}</div>}

      {/* ---------- verses ---------- */}
      <div className="mt-5 space-y-4 sm:mt-6 sm:space-y-5">
        {data.verses.length === 0 && (
          <div className={`${cardCls} px-6 py-12 text-center`}>
            <p className="m-0 text-[16px] text-stone-600">{hi ? 'इस अध्याय के कोई श्लोक अभी प्रकाशित नहीं हैं।' : 'No verses from this chapter are published yet.'}</p>
          </div>
        )}
        {data.verses.map((v, i) => (
          <article key={v.id} id={`v${v.verse}`} className={`${cardCls} scroll-mt-28 overflow-hidden motion-safe:animate-[riseIn_0.5s_cubic-bezier(0.22,1,0.36,1)_backwards]`} style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-line px-5 py-3.5 sm:px-7">
              <span className="inline-flex items-center gap-2 font-serif text-[18px] font-bold text-leaf-900">
                <span className="rounded-full bg-honey-100 px-3 py-0.5 text-[15px] text-honey-700">{v.chapter}.{v.verse}</span>
                {hi ? 'श्लोक' : 'Verse'}
              </span>
              <div className="flex flex-wrap gap-2">
                <button type="button" aria-pressed={!!v.bookmarked} onClick={() => toggle(v, 'bookmark')}
                  className={`${chip} ${v.bookmarked ? 'bg-rose-50 text-rose-700 ring-rose-200' : 'bg-white text-leaf-800 ring-cream-line hover:ring-leaf-300'}`}>
                  <Icon name="heart" className={`h-4 w-4 ${v.bookmarked ? 'fill-current' : ''}`} strokeWidth={2} />{v.bookmarked ? (hi ? 'सहेजा गया' : 'Saved') : (hi ? 'सहेजें' : 'Save')}
                </button>
                <button type="button" aria-pressed={!!v.read} onClick={() => toggle(v, 'read')}
                  className={`${chip} ${v.read ? 'bg-leaf-50 text-leaf-800 ring-leaf-200' : 'bg-white text-leaf-800 ring-cream-line hover:ring-leaf-300'}`}>
                  <Icon name="check" className="h-4 w-4" strokeWidth={2.4} />{v.read ? (hi ? 'पढ़ा गया' : 'Read') : (hi ? 'पढ़ा हुआ चिन्हित करें' : 'Mark read')}
                </button>
              </div>
            </div>
            <div className="px-5 py-6 sm:px-7 sm:py-7">
              <div className="rounded-2xl bg-[linear-gradient(180deg,#FCF7E8,#FBF3DC)] px-4 py-6 text-center ring-1 ring-inset ring-honey-200/70 sm:px-8">
                <p className="m-0 whitespace-pre-line font-serif leading-[1.75] text-leaf-900" lang="sa" translate="no" style={{ fontSize: size }}>{v.text_sa}</p>
                {v.transliteration && <p className="m-0 mt-3 whitespace-pre-line text-[15px] italic leading-relaxed text-stone-500" translate="no">{v.transliteration}</p>}
              </div>
              <p className="m-0 mt-5 text-stone-700" lang={lang === 'hi' ? 'hi' : 'en'} translate="no" style={{ fontSize: Math.max(15, size - 5), lineHeight: 1.75 }}>{lang === 'hi' ? v.meaning_hi : v.meaning_en}</p>
              <p className="m-0 mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-dashed border-cream-line pt-3 text-[13px] leading-relaxed text-stone-500">
                <span className={`rounded-full px-2 py-0.5 font-semibold ${v.is_verified ? 'bg-leaf-50 text-leaf-700' : 'bg-honey-50 text-honey-700'}`}>{v.is_verified ? (hi ? 'प्रमाणित' : 'Verified') : (hi ? 'समीक्षाधीन' : 'Under review')}</span>
                <span>{hi ? 'स्रोत' : 'Source'}: <span translate="no">{v.source}</span></span>
                <span>· {hi ? 'लाइसेंस' : 'Licence'}: <span translate="no">{v.license}</span></span>
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* ---------- chapter navigation ---------- */}
      <nav className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3" aria-label="Chapters">
        <button type="button" disabled={n <= 1} onClick={() => nav(`/bhakti/bhagavad-gita/${n - 1}`)}
          className="group flex cursor-pointer items-center gap-3 rounded-[20px] border border-cream-line bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-honey-300 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0">
          <Icon name="chevronLeft" className="h-5 w-5 shrink-0 text-leaf-600 transition-transform group-hover:-translate-x-1" strokeWidth={2.2} />
          <span><span className="block text-[13px] text-stone-500">{hi ? 'पिछला' : 'Previous'}</span><b className="text-[15.5px] text-leaf-900">{n > 1 ? (hi ? `अध्याय ${n - 1}` : `Chapter ${n - 1}`) : '—'}</b></span>
        </button>
        <Link to="/bhakti/bhagavad-gita" className="order-last col-span-2 flex items-center justify-center gap-2 rounded-[20px] border border-cream-line bg-cream/70 p-4 text-[15.5px] font-bold text-leaf-800 transition hover:border-honey-300 hover:bg-white sm:order-none sm:col-span-1">
          <Icon name="grid" className="h-[18px] w-[18px]" strokeWidth={2} />{hi ? 'सभी अध्याय' : 'All chapters'}
        </Link>
        <button type="button" disabled={n >= 18} onClick={() => nav(`/bhakti/bhagavad-gita/${n + 1}`)}
          className="group flex cursor-pointer items-center justify-end gap-3 rounded-[20px] border border-cream-line bg-white p-4 text-right transition hover:-translate-y-0.5 hover:border-honey-300 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0">
          <span><span className="block text-[13px] text-stone-500">{hi ? 'अगला' : 'Next'}</span><b className="text-[15.5px] text-leaf-900">{n < 18 ? (hi ? `अध्याय ${n + 1}` : `Chapter ${n + 1}`) : '—'}</b></span>
          <Icon name="chevronRight" className="h-5 w-5 shrink-0 text-leaf-600 transition-transform group-hover:translate-x-1" strokeWidth={2.2} />
        </button>
      </nav>
    </div>
  );
}
