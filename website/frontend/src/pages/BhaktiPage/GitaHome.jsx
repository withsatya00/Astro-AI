import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from './bhaktiApi.js';
import { useSignedIn } from './useJaap.js';
import { useLang, pick } from './lang.js';
import { Skel } from './Skeleton.jsx';
import Icon from '../../components/ui/Icon.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import { BhaktiHero, cardCls, h2Cls } from './BhaktiUI.jsx';

export default function GitaHome() {
  const signedIn = useSignedIn();
  const lang = useLang();
  const hi = lang === 'hi';
  const [chapters, setChapters] = useState(null);
  const [daily, setDaily] = useState(null);
  const [q, setQ] = useState('');
  const [hits, setHits] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api('/gita/chapters').then(setChapters).catch((e) => setErr(e.message || (lang === 'hi' ? 'गीता अध्याय लोड नहीं हो सके' : 'Could not load the Gita')));
    api('/gita/daily').then((d) => setDaily(d.verse)).catch(() => {});
  }, [signedIn, lang]);

  useEffect(() => {
    if (q.trim().length < 2) { setHits(null); return undefined; }
    const t = setTimeout(() => api(`/gita/search?q=${encodeURIComponent(q.trim())}`).then(setHits).catch(() => setHits([])), 300);
    return () => clearTimeout(t);
  }, [q]);

  const available = chapters ? chapters.reduce((n, c) => n + c.available, 0) : 0;
  const stats = [
    ['18', hi ? 'अध्याय' : 'Chapters'],
    ['700', hi ? 'श्लोक' : 'Verses'],
    [chapters ? String(available) : '…', hi ? 'प्रकाशित' : 'Published'],
  ];

  return (
    <div className="ui-v2 pb-6 pt-4 sm:pt-6">
      <BhaktiHero
        eyebrow={hi ? 'भक्ति · गीता' : 'Bhakti · श्रीमद्भगवद्गीता'}
        title={hi ? 'श्रीमद्' : 'Bhagavad'}
        accent={hi ? 'भगवद्गीता' : 'Gita'}
        sub={hi ? 'श्रीकृष्ण का अर्जुन को दिया उपदेश: संस्कृत श्लोक, लिप्यंतरण और सरल भावार्थ के साथ।' : 'Krishna’s counsel to Arjuna, verse by verse: the Sanskrit, its transliteration and a plain meaning.'}
        aside={(
          <dl className="m-0 grid grid-cols-3 gap-2.5 sm:gap-3">
            {stats.map(([n, l]) => (
              <div key={l} className="min-w-[92px] rounded-2xl bg-white/80 px-4 py-3 text-center ring-1 ring-inset ring-cream-line">
                <dd className="m-0 font-serif text-[28px] font-bold leading-none text-leaf-900">{n}</dd>
                <dt className="mt-1 text-[13px] font-semibold text-stone-500">{l}</dt>
              </div>
            ))}
          </dl>
        )}
      />

      {/* ---------- daily shloka + search ---------- */}
      <div className="mt-5 grid grid-cols-1 gap-5 sm:mt-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {daily ? (
          <section className="relative isolate overflow-hidden rounded-[24px] bg-[radial-gradient(120%_140%_at_10%_0%,#2F6B1A,#123009)] p-6 text-white shadow-[0_24px_50px_-30px_rgba(18,48,9,0.8)] sm:rounded-[28px] sm:p-8">
            <ZodiacChakra className="pointer-events-none absolute -bottom-24 -right-20 -z-10 h-72 w-72 text-honey-300/15 motion-safe:animate-[spin_120s_linear_infinite]" />
            <p className="m-0 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[13px] font-bold uppercase tracking-[0.1em] text-honey-200 ring-1 ring-inset ring-white/15 [&:lang(hi)]:tracking-normal">
              <Icon name="sun" className="h-4 w-4" strokeWidth={2} />{hi ? 'आज का पावन श्लोक' : 'Daily shloka'} · {daily.chapter}.{daily.verse}
            </p>
            <p className="m-0 mt-5 whitespace-pre-line font-serif text-[22px] leading-[1.7] text-honey-100 sm:text-[25px]" lang="sa" translate="no">{daily.text_sa}</p>
            <p className="m-0 mt-4 max-w-[640px] text-[16px] leading-relaxed !text-white/85" translate="no">{pick(lang, daily.meaning_en, daily.meaning_hi)}</p>
            <Link to={`/bhakti/bhagavad-gita/${daily.chapter}#v${daily.verse}`}
              className="group mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-honey-300 px-5 text-[15px] font-bold text-leaf-900 transition hover:-translate-y-0.5 hover:bg-honey-200">
              {hi ? `अध्याय ${daily.chapter} में पढ़ें` : `Read in chapter ${daily.chapter}`}
              <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={2.4} />
            </Link>
          </section>
        ) : (
          <div className={`${cardCls} p-6 sm:p-8`} aria-hidden="true"><Skel h={14} w="40%" /><div className="mt-5 grid gap-3"><Skel h={22} /><Skel h={22} w="80%" /><Skel h={14} w="70%" /></div></div>
        )}

        <section className={`${cardCls} flex flex-col p-5 sm:p-7`}>
          <h2 className={h2Cls}>{hi ? 'श्लोक खोजें' : 'Search the verses'}</h2>
          <p className="m-0 mt-1 text-[14.5px] text-stone-500">{hi ? 'संस्कृत, हिंदी या भावार्थ में खोजें' : 'Search in Sanskrit, English or the meaning'}</p>
          <label className="mt-4 flex h-12 items-center gap-2.5 rounded-xl bg-cream/70 pl-4 pr-1.5 ring-1 ring-inset ring-cream-line transition focus-within:bg-white focus-within:ring-2 focus-within:ring-leaf-400">
            <Icon name="search" className="h-5 w-5 shrink-0 text-leaf-600" strokeWidth={2} />
            <span className="sr-only">{hi ? 'श्लोक खोजें' : 'Search verses'}</span>
            <input type="search" value={q} maxLength={80} onChange={(e) => setQ(e.target.value)} placeholder={hi ? 'उदा. कर्म, आत्मा, धर्म…' : 'e.g. karma, soul, refuge…'}
              className="min-w-0 flex-1 border-0 bg-transparent text-[15.5px] text-stone-800 outline-none placeholder:text-stone-400 focus-visible:!outline-none [&::-webkit-search-cancel-button]:appearance-none" />
            {q && <button type="button" onClick={() => setQ('')} aria-label={hi ? 'खोज साफ़ करें' : 'Clear search'} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-stone-400 hover:bg-white hover:text-leaf-800"><Icon name="close" className="h-4 w-4" strokeWidth={2} /></button>}
          </label>
          <div className="mt-3 min-h-0 flex-1">
            {!hits && (
              <div className="flex flex-wrap gap-2">
                {(hi ? ['कर्म', 'आत्मा', 'धर्म', 'योग'] : ['karma', 'soul', 'duty', 'yoga']).map((w) => (
                  <button key={w} type="button" onClick={() => setQ(w)} className="cursor-pointer rounded-full border-0 bg-white px-3.5 py-1.5 text-[14px] font-semibold text-leaf-800 ring-1 ring-inset ring-cream-line transition hover:ring-leaf-300">{w}</button>
                ))}
              </div>
            )}
            {hits && hits.length === 0 && <p className="m-0 py-2 text-[15px] text-stone-500">{hi ? 'कोई श्लोक नहीं मिला।' : 'No verse matches yet.'}</p>}
            {hits && hits.length > 0 && (
              <ul className="m-0 max-h-[260px] list-none space-y-1.5 overflow-y-auto p-0 [scrollbar-width:thin]" translate="no">
                {hits.map((v) => (
                  <li key={v.id}>
                    <Link to={`/bhakti/bhagavad-gita/${v.chapter}#v${v.verse}`} className="group flex items-start gap-3 rounded-xl px-2.5 py-2 transition hover:bg-cream">
                      <span className="mt-0.5 shrink-0 rounded-full bg-honey-100 px-2 py-0.5 text-[13px] font-bold text-honey-700">{v.chapter}.{v.verse}</span>
                      <span className="line-clamp-2 text-[14.5px] leading-snug text-stone-700 group-hover:text-leaf-900">{pick(lang, v.meaning_en, v.meaning_hi)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="m-0 mt-4 flex items-start gap-2 border-t border-dashed border-cream-line pt-4 text-[14px] leading-relaxed text-stone-500">
            <Icon name="heart" className="mt-0.5 h-4 w-4 shrink-0 text-honey-600" strokeWidth={2} />
            {signedIn ? (hi ? 'किसी भी श्लोक को सहेजें या पढ़ा हुआ चिन्हित करें; आपकी प्रगति अध्याय सूची में दिखेगी।' : 'Save any verse or mark it read; your progress shows on each chapter below.') : (hi ? 'साइन इन करके श्लोक सहेजें और पढ़ने की प्रगति रखें।' : 'Sign in to save verses and keep track of what you have read.')}
          </p>
        </section>
      </div>

      {/* ---------- chapters ---------- */}
      <section className="mt-8 sm:mt-10" aria-labelledby="gita-ch-h">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="m-0 text-[12.5px] font-bold uppercase tracking-[0.14em] text-honey-600 [&:lang(hi)]:tracking-normal">{hi ? '१८ अध्याय' : 'All 18 chapters'}</p>
            <h2 id="gita-ch-h" className={`${h2Cls} mt-1`}>{hi ? 'अध्याय चुनें' : 'Choose a chapter'}</h2>
          </div>
          {chapters && <p className="m-0 max-w-[460px] text-[14px] text-stone-500">{hi ? `700 में से ${available} श्लोक प्रकाशित हैं; प्रामाणिक स्रोतों से जाँच कर नए श्लोक जोड़े जा रहे हैं।` : `${available} of 700 verses are published so far; more are added as each is verified.`}</p>}
        </div>
        {err && <div className="mt-4 rounded-2xl bg-rose-50 p-4 text-[15px] text-rose-800 ring-1 ring-inset ring-rose-200" role="alert">{err}</div>}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          {!chapters && !err && Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex items-center gap-4 rounded-[20px] border border-cream-line bg-white p-4" aria-hidden="true"><Skel w={52} h={52} r={999} /><div className="grid flex-1 gap-2"><Skel h={15} /><Skel h={11} w="50%" /></div></div>
          ))}
          {(chapters || []).map((c, i) => {
            const pct = c.verse_count ? Math.round((c.available / c.verse_count) * 100) : 0;
            return (
              <Link key={c.number} to={`/bhakti/bhagavad-gita/${c.number}`}
                className="group flex items-center gap-4 rounded-[20px] border border-cream-line bg-white p-4 shadow-[0_12px_26px_-24px_rgba(24,62,17,0.5)] transition duration-300 hover:-translate-y-0.5 hover:border-honey-300 hover:shadow-[0_18px_34px_-22px_rgba(24,62,17,0.45),0_8px_20px_-12px_rgba(214,170,70,0.45)] motion-safe:animate-[riseIn_0.5s_cubic-bezier(0.22,1,0.36,1)_backwards]"
                style={{ animationDelay: `${Math.min(i, 12) * 35}ms` }}>
                <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-[linear-gradient(150deg,#F3D68A,#C9963A)] font-serif text-[21px] font-bold text-leaf-900 shadow-[inset_0_-3px_6px_rgba(0,0,0,0.12)] ring-4 ring-honey-50 transition group-hover:scale-105">{c.number}</span>
                <span className="min-w-0 flex-1" translate="no">
                  <b className="block truncate font-serif text-[17px] font-bold leading-snug text-leaf-900 group-hover:text-leaf-700">{pick(lang, c.name_en, c.name_hi)}</b>
                  <span className="block truncate text-[14px] text-stone-500">{c.name_sa}</span>
                  <span className="mt-2 flex items-center gap-2">
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-cream-line" aria-hidden="true"><i className="block h-full rounded-full bg-[linear-gradient(90deg,#6DB032,#D5AA51)]" style={{ width: `${Math.max(pct, c.available ? 4 : 0)}%` }} /></span>
                    <span className="shrink-0 text-[12.5px] font-semibold text-stone-500">{c.available}/{c.verse_count}{signedIn && c.read ? ` · ${c.read} ${hi ? 'पढ़े' : 'read'}` : ''}</span>
                  </span>
                </span>
                <Icon name="chevronRight" className="h-5 w-5 shrink-0 text-leaf-600 transition-transform group-hover:translate-x-1" strokeWidth={2.2} />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
