import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, ApiError } from './bhaktiApi.js';
import { useSignedIn, openLogin } from './useJaap.js';
import { markRitual, MALL_FOR_DEITY } from './dailyRitual.js';
import { SkelPage } from './Skeleton.jsx';
import { track as trackEvent } from '../../analytics.jsx';
import { usePageMeta } from './usePageMeta.js';
import { useLang, pick } from './lang.js';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import { DeityArt } from './AartiLibrary.jsx';

const PREF_KEY = 'bhakti_reader_prefs_v1';
const loadPrefs = () => { try { return { size: 22, diya: false, ...(JSON.parse(localStorage.getItem(PREF_KEY) || '{}')) }; } catch (e) { return { size: 22, diya: false }; } };

const tool = 'flex h-10 items-center justify-center gap-1.5 rounded-full px-3.5 text-[14px] font-semibold ring-1 ring-inset transition duration-300';
const toolOff = 'bg-white text-leaf-800 ring-cream-line hover:ring-leaf-300';
const toolOn = 'bg-leaf-600 text-white ring-leaf-600';

function DevotionalAudioEmbed({ embed: e, lang }) {
  const [showVideo, setShowVideo] = useState(false);
  const isHi = lang === 'hi';
  return (
    <div className="rounded-[22px] border border-cream-line bg-white p-4 shadow-[0_16px_36px_-30px_rgba(24,62,17,0.55)] sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(160deg,#2F6B1A,#123009)] text-honey-200 ring-2 ring-honey-300"><Icon name="waves" className="h-5 w-5" strokeWidth={1.9} /></span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <strong className="text-[15.5px] text-leaf-900">{e.title}</strong>
              <span className="rounded-full bg-honey-100 px-2 py-0.5 text-[12px] font-bold text-honey-700">{isHi ? 'भक्ति ऑडियो' : 'Audio mode'}</span>
            </div>
            <p className="m-0 mt-0.5 text-[13.5px] text-stone-500">{e.channel} · {isHi ? 'पाठ के साथ शांतिपूर्वक श्रवण करें' : 'Listen peacefully while you read'}</p>
          </div>
        </div>
        <button type="button" onClick={() => setShowVideo(!showVideo)} aria-pressed={showVideo} className={`${tool} ${toolOff}`}>
          <Icon name={showVideo ? 'waves' : 'play'} className="h-4 w-4" strokeWidth={2} />
          {showVideo ? (isHi ? 'केवल ऑडियो' : 'Audio only') : (isHi ? 'वीडियो दिखाएं' : 'Show video')}
        </button>
      </div>
      <div className={showVideo ? 'mt-4' : 'mt-3 h-[70px] overflow-hidden rounded-xl ring-1 ring-cream-line'}>
        <div className={showVideo ? 'bh-embed' : 'h-full'}>
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${e.youtube_id}?rel=0&playsinline=1`}
            title={e.title}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            style={showVideo ? {} : { width: '100%', height: '100%', border: 'none' }}
            allowFullScreen={showVideo}
          />
        </div>
      </div>
    </div>
  );
}

export default function AartiDetail() {
  const { slug } = useParams();
  const lang = useLang();
  const signedIn = useSignedIn();
  const [c, setC] = useState(null);
  const [err, setErr] = useState('');
  const [tab, setTab] = useState('hi');
  const [prefs, setPrefs] = useState(loadPrefs);
  const [fav, setFav] = useState(false);
  const [note, setNote] = useState('');
  const [progress, setProgress] = useState(0);
  const [track, setTrack] = useState(0);
  const [repeat, setRepeat] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audio = useRef(null);
  const body = useRef(null);

  useEffect(() => {
    setC(null); setErr('');
    api(`/content/${slug}`).then((d) => { setC(d); setFav(d.is_favourite); setTab('hi'); setTrack(0); markRitual('aarti'); trackEvent('bhakti_text_open', { kind: d.kind, slug: d.slug }); })
      .catch((e) => setErr(e instanceof ApiError && e.status === 404 ? 'This text is not available.' : (e.message || 'Could not load')));
  }, [slug, signedIn]);

  useEffect(() => { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) { /* ignore */ } }, [prefs]);

  // Reading progress follows how far the text has scrolled past the top of the viewport.
  useEffect(() => {
    const onScroll = () => {
      const el = body.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = Math.max(1, r.height - window.innerHeight * 0.5);
      setProgress(Math.min(100, Math.max(0, Math.round(((window.innerHeight * 0.3 - r.top) / total) * 100))));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [c, tab]);

  useEffect(() => () => { if (audio.current) audio.current.pause(); }, []);

  const toggleFav = async () => {
    if (!signedIn) { openLogin(); return; }
    try { await api(`/favourites/${c.id}`, { method: fav ? 'DELETE' : 'PUT' }); setFav(!fav); }
    catch (e) { setNote(e.message || 'Could not update favourite'); }
  };
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: c.title_en, url });
      else { await navigator.clipboard.writeText(url); setNote('Link copied'); }
    } catch (e) { /* user cancelled */ }
  };
  const playPause = () => { const a = audio.current; if (!a) return; if (a.paused) a.play().catch(() => setNote('Could not play this audio')); else a.pause(); };

  usePageMeta(c && pick(lang, c.title_en, c.title_hi), c && (c.meaning_en || c.body_hi || '').replace(/^Summary[^:]*:\s*/i, ''));
  if (err) {
    return (
      <div className="ui-v2 py-10">
        <div className="mx-auto max-w-xl rounded-[24px] border border-cream-line bg-white p-8 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-honey-100 text-honey-700 ring-8 ring-honey-50"><Icon name="diya" className="h-7 w-7" strokeWidth={1.7} /></span>
          <p className="m-0 mt-5 font-serif text-[22px] font-bold text-leaf-900">{err}</p>
          <Button to="/bhakti/aarti-chalisa" icon="chevronLeft" className="mt-6">{lang === 'hi' ? 'पुस्तकालय पर वापस जाएं' : 'Back to library'}</Button>
        </div>
      </div>
    );
  }
  if (!c) return <SkelPage label={lang === 'hi' ? 'सामग्री लोड हो रही है' : 'Loading text'} />;

  const tabs = [['hi', 'हिन्दी', c.body_hi], ['roman', pick(lang, 'English / Roman', 'रोमन'), c.body_roman], ['mhi', pick(lang, 'Meaning (Hindi)', 'अर्थ (हिन्दी)'), c.meaning_hi], ['men', pick(lang, 'Meaning (English)', 'अर्थ (अंग्रेज़ी)'), c.meaning_en]].filter((t) => t[2]);
  const current = (tabs.find((t) => t[0] === tab) || tabs[0] || [0, 0, '']);
  const text = current[2];
  const tr = c.audio[track];
  const hi = lang === 'hi';
  const kindLabel = hi ? (c.kind === 'aarti' ? 'आरती' : c.kind === 'chalisa' ? 'चालीसा' : 'स्तोत्र') : (c.kind === 'aarti' ? 'Aarti' : c.kind === 'chalisa' ? 'Chalisa' : 'Stotra');

  return (
    <div className="ui-v2 space-y-5 pb-6 pt-4 sm:pt-6">
      <div className="sticky top-0 z-20 h-1.5 overflow-hidden rounded-full bg-cream-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label="Reading progress">
        <i className="block h-full rounded-full bg-[linear-gradient(90deg,#68A32C,#D6A93C)] transition-[width] duration-200" style={{ width: `${progress}%` }} />
      </div>

      {/* ---------- header ---------- */}
      <section className="relative isolate overflow-hidden rounded-[28px] border border-cream-line bg-[linear-gradient(105deg,#FCFAF1_0%,#FBF7EA_45%,#F8F1DE_100%)] p-5 shadow-[0_24px_50px_-40px_rgba(24,62,17,0.55)] sm:rounded-[32px] sm:p-8">
        <ZodiacChakra className="pointer-events-none absolute -right-20 -top-24 -z-10 h-80 w-80 text-honey-400/25 motion-safe:animate-[spin_160s_linear_infinite]" />
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <DeityArt slug={c.deity && c.deity.slug} className="h-[140px] w-[116px] shrink-0 rounded-[18px] rounded-t-[60px] shadow-[0_20px_40px_-24px_rgba(24,62,17,0.7)] outline outline-2 outline-offset-4 outline-honey-300 sm:h-[160px] sm:w-[132px]" />
          <div className="min-w-0 flex-1" translate="no">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-honey-200 bg-honey-100/80 px-3 py-1 text-[12.5px] font-bold uppercase tracking-[0.08em] text-leaf-800 [&:lang(hi)]:tracking-normal">
              <Icon name="diya" className="h-3.5 w-3.5 text-honey-600" strokeWidth={2} />{kindLabel}
            </span>
            <h1 className="!m-0 !mt-3 !font-serif !text-[32px] !font-bold !leading-[1.12] !text-leaf-900 sm:!text-[42px]">{pick(lang, c.title_en, c.title_hi)}</h1>
            <p className="m-0 mt-1.5 text-[16px] text-stone-600">{c.deity ? pick(lang, c.deity.name_en, c.deity.name_hi) : kindLabel}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5 sm:justify-start">
              <button type="button" onClick={toggleFav} aria-pressed={fav} className={`${tool} h-11 px-4 ${fav ? 'bg-rose-50 text-rose-600 ring-rose-200' : toolOff}`}>
                <Icon name="heart" className={`h-[18px] w-[18px] ${fav ? 'fill-current' : ''}`} strokeWidth={1.9} />
                {fav ? (hi ? 'सहेजा गया' : 'Saved') : (hi ? 'सहेजें' : 'Save')}
              </button>
              <button type="button" onClick={share} className={`${tool} h-11 px-4 ${toolOff}`}>
                <Icon name="arrow" className="h-[18px] w-[18px] -rotate-45" strokeWidth={2} />{hi ? 'साझा करें' : 'Share'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {note && <div className="rounded-2xl bg-leaf-50 px-4 py-3 text-[14.5px] text-leaf-800 ring-1 ring-inset ring-leaf-200" role="status">{note}</div>}
      {!c.is_verified && (
        <div className="flex items-start gap-2.5 rounded-2xl bg-honey-50 px-4 py-3 text-[14px] text-honey-700 ring-1 ring-inset ring-honey-200" role="note">
          <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
          {hi ? 'यह पाठ अभी हमारे संपादकों द्वारा मूल स्रोत से जाँचा जा रहा है।' : 'This text has not yet been checked against its source by our editors.'}
        </div>
      )}

      {c.audio.length > 0 && (
        <div className="rounded-[22px] border border-cream-line bg-white p-4 shadow-[0_16px_36px_-30px_rgba(24,62,17,0.55)] sm:p-5">
          <audio ref={audio} key={tr.url} src={tr.url} preload="none" loop={repeat} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
          <div className="flex flex-wrap items-center gap-2.5">
            <Button icon={playing ? 'waves' : 'play'} onClick={playPause} aria-label={playing ? 'Pause audio' : 'Play audio'}>{playing ? (hi ? 'रोकें' : 'Pause') : (hi ? 'सुनें' : 'Play')}</Button>
            <button type="button" onClick={() => setRepeat(!repeat)} aria-pressed={repeat} className={`${tool} h-11 ${repeat ? toolOn : toolOff}`}>{hi ? `दोहराव ${repeat ? 'चालू' : 'बंद'}` : `Repeat ${repeat ? 'on' : 'off'}`}</button>
            {c.audio.length > 1 && (
              <select aria-label="Choose recording" value={track} onChange={(e) => { setTrack(Number(e.target.value)); setPlaying(false); }}
                className="h-11 cursor-pointer rounded-full border-0 bg-cream px-4 text-[14px] font-semibold text-leaf-900 ring-1 ring-inset ring-cream-line">
                {c.audio.map((a, i) => <option key={a.id} value={i}>{a.title}</option>)}
              </select>
            )}
          </div>
          <p className="m-0 mt-3 text-[13px] text-stone-500"><span translate="no">{tr.title}</span> · {hi ? 'स्रोत' : 'Source'}: <span translate="no">{tr.source}</span> · {hi ? 'लाइसेंस' : 'Licence'}: <span translate="no">{tr.license}</span></p>
        </div>
      )}

      {(c.embeds || []).map((e) => <DevotionalAudioEmbed key={e.id} embed={e} lang={lang} />)}

      {/* ---------- reader ---------- */}
      <div className="overflow-hidden rounded-[26px] border border-cream-line bg-white shadow-[0_20px_44px_-34px_rgba(24,62,17,0.6)]">
        <div className="flex flex-col gap-3 border-b border-cream-line bg-cream/60 p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex gap-1 overflow-x-auto rounded-full bg-white p-1.5 ring-1 ring-inset ring-cream-line [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Language">
            {tabs.map(([k, l]) => {
              const on = current[0] === k;
              return (
                <button key={k} role="tab" type="button" aria-selected={on} onClick={() => setTab(k)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-[14px] font-semibold transition duration-300 ${on ? 'bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white shadow-[0_8px_18px_-10px_rgba(76,128,8,0.9)]' : 'text-stone-600 hover:bg-cream hover:text-leaf-800'}`}>
                  {l}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Reading tools">
            <button type="button" onClick={() => setPrefs({ ...prefs, size: Math.max(14, prefs.size - 2) })} aria-label="Smaller text" className={`${tool} w-10 px-0 ${toolOff}`}>A−</button>
            <button type="button" onClick={() => setPrefs({ ...prefs, size: Math.min(40, prefs.size + 2) })} aria-label="Larger text" className={`${tool} w-10 px-0 ${toolOff}`}>A+</button>
            <button type="button" onClick={() => setPrefs({ ...prefs, diya: !prefs.diya })} aria-pressed={prefs.diya} aria-label="Diya (dark) reading mode" className={`${tool} ${prefs.diya ? 'bg-leaf-900 text-honey-200 ring-leaf-900' : toolOff}`}>
              <Icon name="diya" className="h-4 w-4" strokeWidth={2} />{prefs.diya ? pick(lang, 'Diya on', 'दीया चालू') : pick(lang, 'Diya', 'दीया')}
            </button>
          </div>
        </div>
        <div className={`relative px-5 py-6 transition-colors duration-500 sm:px-10 sm:py-9 ${prefs.diya ? 'bg-[radial-gradient(120%_100%_at_50%_0%,#1F4A12,#0E2207)]' : 'bg-[linear-gradient(180deg,#FFFEF9,#FFFBEF)]'}`}>
          <ZodiacChakra className={`pointer-events-none absolute -right-24 top-6 h-72 w-72 ${prefs.diya ? 'text-honey-300/10' : 'text-honey-300/25'}`} />
          <div
            ref={body}
            translate="no"
            lang={tab === 'hi' || tab === 'mhi' ? 'hi' : 'en'}
            style={{ fontSize: prefs.size }}
            className={`relative whitespace-pre-wrap font-['Noto_Serif_Devanagari',Georgia,serif] leading-[1.95] [overflow-wrap:anywhere] ${prefs.diya ? 'text-honey-200' : 'text-leaf-900'}`}
          >
            {text}
          </div>
          <p className={`relative m-0 mt-6 border-t border-dashed pt-4 text-[13px] leading-relaxed ${prefs.diya ? 'border-white/15 text-white/55' : 'border-cream-line text-stone-500'}`}>
            {hi ? 'स्रोत' : 'Source'}: <span translate="no">{c.source || '—'}</span> · {hi ? 'लाइसेंस' : 'Licence'}: <span translate="no">{c.license || '—'}</span>{c.is_verified ? (hi ? ' · प्रमाणित' : ' · Verified') : ''}
          </p>
        </div>
      </div>

      {/* ---------- seva ---------- */}
      <div className="relative isolate overflow-hidden rounded-[1.75rem] border border-leaf-200 bg-gradient-to-r from-[#E4EEC2] via-[#EEF5D8] to-[#E7F0CB] px-5 py-6 sm:px-8 md:flex md:items-center md:gap-6">
        <ZodiacChakra className="pointer-events-none absolute -right-16 -top-20 -z-10 h-64 w-64 text-leaf-500/15" />
        <span className="mb-4 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-leaf-700 shadow-[0_10px_24px_-14px_rgba(24,62,17,0.6)] md:mb-0"><Icon name="temple" className="h-7 w-7" strokeWidth={1.7} /></span>
        <div className="min-w-0 flex-1">
          <p className="m-0 font-serif text-[22px] font-bold leading-snug text-leaf-900">{c.deity ? (hi ? `${c.deity.name_hi} के लिए सेवा` : `Seva for ${c.deity.name_en}`) : (hi ? 'सेवा और सामग्री' : 'Seva and pooja essentials')}</p>
          <p className="m-0 mt-1 text-[15px] text-stone-600">{hi ? 'मंदिर में पूजा करवाएं या पवित्र पूजा सामग्री मँगवाएं।' : 'Book a sacred puja or order authentic spiritual essentials.'}</p>
        </div>
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row md:mt-0 md:shrink-0">
          <Button to="/mandir-seva/puja" icon="flame" data-track="aarti_puja_book">{hi ? 'पूजा बुक करें' : 'Book pooja'}</Button>
          <Button variant="gold" icon="bag" data-track="aarti_mall" to={`/astro-mall?category=${(c.deity && MALL_FOR_DEITY[c.deity.slug]) || 'mala'}`}>{hi ? 'माला व सामग्री' : 'Mala & items'}</Button>
        </div>
      </div>
    </div>
  );
}
