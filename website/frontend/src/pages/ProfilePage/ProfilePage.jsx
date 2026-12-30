import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { ALL_ASTROLOGERS } from '../DirectoryPage/astrologersData.js';
import { useWallet } from '../../components/WalletModal/walletApi.js';
import { refreshLive } from '../../utils/liveAstrologers.js';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import { LeafBranch, PlantCluster } from '../HomePage/HomeArt.jsx';

// One source of truth: the same astrologer dataset the directory uses, overlaid with the live record
// from the backend (real bio, reviews, price) whenever it is reachable.
const API = '/api/v1/astrologers';

const container = 'mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8';
const enter = 'motion-safe:animate-[heroIn_0.8s_cubic-bezier(0.22,1,0.36,1)_both]';

const readLang = () => {
  try { return localStorage.getItem('astro_preferred_lang') === 'hi' ? 'hi' : 'en'; } catch (e) { return 'en'; }
};

const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const ago = (iso) => {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return '';
  const days = Math.floor((Date.now() - t) / 86400000);
  if (days < 1) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${days >= 14 ? 's' : ''} ago`;
  if (days < 365) return `${Math.floor(days / 30)} month${days >= 60 ? 's' : ''} ago`;
  return new Date(iso).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
};

function statusLabelFor(availability) {
  const a = String(availability).toLowerCase();
  const soon = a.match(/^available_(\d+)$/);
  if (soon) return `Available in ${soon[1]} min`;
  if (a === 'online') return 'Online';
  if (a === 'busy') return 'Busy right now';
  return 'Currently offline';
}

function mergeProfile(local, remote) {
  if (!local && !remote) return null;
  const p = { ...(local || {}) };
  if (remote) {
    for (const [k, v] of Object.entries(remote)) {
      if (v === null || v === undefined || v === '') continue;
      if (k === 'avatar' && local) continue; // keep the portrait the directory shows
      if (k === 'price_per_minute' && !(Number(v) > 0)) continue;
      p[k] = v;
    }
    // The live availability wins, so the directory's old label must not outlive it.
    if (remote.availability) p.statusLabel = statusLabelFor(remote.availability);
  }
  return p;
}

// Portrait: the cut-out studio photo when there is one, then the directory photo, then the drawn avatar.
function Portrait({ p, className }) {
  return (
    <img
      className={className}
      src={`/assets/portraits/individual/${p.slug || p.id}.webp`}
      alt={p.name}
      width="320"
      height="320"
      decoding="async"
      onError={(e) => {
        const img = e.currentTarget;
        const step = Number(img.dataset.fallback || 0);
        const next = [p.avatar, p.fallbackAvatar || '/assets/portraits/default-avatar.svg', '/assets/portraits/default-avatar.svg'][step];
        if (next) { img.dataset.fallback = String(step + 1); img.src = next; } else img.onerror = null;
      }}
    />
  );
}

function Stars({ value, className = 'h-4 w-4' }) {
  const full = Math.max(0, Math.min(5, Math.round(Number(value) || 0)));
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => <Icon key={n} name="star" className={`${className} ${n <= full ? 'text-honey-500' : 'text-stone-300'}`} />)}
    </span>
  );
}

function ReviewForm({ astrologerId, name, onDone }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (comment.trim().length < 3) { setMsg({ ok: false, text: 'Please write a few words about your experience.' }); return; }
    setBusy(true); setMsg(null);
    try {
      const r = await fetch(`${API}/${encodeURIComponent(astrologerId)}/reviews`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rating, comment: comment.trim() }),
      });
      if (r.ok) { setComment(''); setMsg({ ok: true, text: 'Thank you! Your review has been added.' }); onDone && onDone(); }
      else {
        const known = { 401: 'Please sign in to write a review.', 403: 'You can write a review after you have consulted ' + name + '.', 409: 'You have already reviewed this astrologer.', 422: 'Please write a few words about your experience.' };
        let detail = ''; try { const j = await r.json(); detail = typeof j.detail === 'string' ? j.detail : ''; } catch (err) { /* ignore */ }
        setMsg({ ok: false, text: known[r.status] || detail || 'Could not save your review. Please try again.' });
      }
    } catch (err) { setMsg({ ok: false, text: 'Could not reach the server. Please try again.' }); }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="mt-6 rounded-[20px] border border-cream-line bg-cream/60 p-4 sm:p-5">
      <h3 className="m-0 font-serif text-[19px] font-bold text-leaf-900">Write a review</h3>
      <fieldset className="m-0 mt-3 flex items-center gap-1 border-0 p-0">
        <legend className="mb-1.5 p-0 text-[13.5px] font-semibold text-stone-600">Your rating</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            key={n}
            aria-label={`${n} out of 5`}
            aria-pressed={n === rating}
            onClick={() => setRating(n)}
            className="rounded-lg p-1 transition hover:scale-110 active:scale-95"
          >
            <Icon name="star" className={`h-7 w-7 transition-colors ${n <= rating ? 'text-honey-500' : 'text-stone-300'}`} />
          </button>
        ))}
      </fieldset>
      <label htmlFor="apf-review-text" className="mt-3 block text-[13.5px] font-semibold text-stone-600">Your experience</label>
      <textarea
        id="apf-review-text"
        rows={3}
        maxLength={1000}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="How was your consultation?"
        className="mt-1.5 block w-full resize-y rounded-2xl border border-cream-line bg-white px-4 py-3 text-[15px] text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-leaf-400 focus:ring-4 focus:ring-leaf-200/50 focus-visible:!outline-none"
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button type="submit" size="md" icon="star" disabled={busy} className="disabled:opacity-70">{busy ? 'Saving…' : 'Submit review'}</Button>
        {msg && <p role="status" className={`m-0 text-[14px] font-medium ${msg.ok ? 'text-leaf-700' : 'text-rose-600'}`}>{msg.text}</p>}
      </div>
    </form>
  );
}

// Fills the column height on desktop so it lines up with the booking card; the trust strip sits at the bottom.
function SectionCard({ title, children }) {
  return (
    <div className="flex h-full flex-col rounded-[24px] border border-cream-line bg-white p-5 shadow-[0_16px_36px_-30px_rgba(24,62,17,0.55)] sm:p-7">
      {title && <h2 className="m-0 font-serif text-[23px] font-bold text-leaf-900 sm:text-[26px]">{title}</h2>}
      {children}
      <ul className="m-0 mt-auto grid list-none gap-2 p-0 pt-6 sm:grid-cols-3">
        {[['shield', 'Verified Vedic astrologer'], ['lock', 'Private & confidential'], ['wallet', 'Pay only per minute']].map(([icon, text]) => (
          <li key={text} className="flex items-center gap-2 rounded-full bg-cream px-3.5 py-2 text-[13.5px] font-medium text-stone-600 ring-1 ring-inset ring-cream-line sm:justify-center">
            <Icon name={icon} className="h-4 w-4 shrink-0 text-leaf-600" strokeWidth={1.9} />{text}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ProfilePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { currentUser, openAuthModal } = useAuth();
  const local = useMemo(() => ALL_ASTROLOGERS.find((a) => a.slug === slug || a.id === slug) || null, [slug]);
  const [remote, setRemote] = useState(null);
  const [loading, setLoading] = useState(!local);
  const [tab, setTab] = useState('about');
  const [lang, setLang] = useState(readLang);
  const wallet = useWallet(true);

  useEffect(() => {
    const onLang = (e) => setLang(e.detail?.language === 'hi' ? 'hi' : 'en');
    window.addEventListener('astro:languagechange', onLang);
    return () => window.removeEventListener('astro:languagechange', onLang);
  }, []);

  const [reloadKey, setReloadKey] = useState(0);
  const reloadRemote = () => { refreshLive(); setReloadKey((k) => k + 1); };
  useEffect(() => {
    window.scrollTo({ top: 0 });
    setTab('about');
    setRemote(null);
    setLoading(!local);
  }, [slug, local]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => { setRemote(data); setLoading(false); })
      .catch(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [slug, reloadKey]);

  const p = useMemo(() => mergeProfile(local, remote), [local, remote]);

  // Per-profile page title and description (restored when leaving the page).
  useEffect(() => {
    const prevTitle = document.title;
    const meta = document.querySelector('meta[name="description"]');
    const prevDesc = meta ? meta.getAttribute('content') : null;
    if (p) {
      document.title = `${p.name} – ${p.title || 'Vedic Astrologer'} | Astro Jyotish`;
      if (meta) {
        meta.setAttribute('content', `Consult ${p.name}, ${p.title || 'Vedic astrologer'}. ${p.experience_years}+ years of experience, ${(p.languages || []).join(', ')}. Chat or call at ${money(p.price_per_minute)}/min.`);
      }
    } else if (!loading) {
      document.title = 'Astrologer not found | Astro Jyotish';
    }
    return () => {
      document.title = prevTitle;
      if (meta && prevDesc !== null) meta.setAttribute('content', prevDesc);
    };
  }, [p, loading]);

  const similar = useMemo(() => {
    if (!p) return [];
    const mine = new Set((p.specialties || []).map((s) => s.toLowerCase()));
    return ALL_ASTROLOGERS
      .filter((a) => a.slug !== p.slug)
      .map((a) => ({ a, score: (a.specialties || []).filter((s) => mine.has(s.toLowerCase())).length }))
      .filter((x) => x.score > 0)
      .sort((x, y) => y.score - x.score || y.a.rating - x.a.rating)
      .slice(0, 3)
      .map((x) => x.a);
  }, [p]);

  if (!p) {
    return (
      <div className="ui-v2 bg-cream">
        <div className={`${container} flex min-h-[60vh] flex-col items-center justify-center py-20 text-center`} role="status">
          {loading ? (
            <>
              <ZodiacChakra className="h-20 w-20 text-honey-500 motion-safe:animate-[spin_8s_linear_infinite]" />
              <p className="m-0 mt-5 text-[16px] text-stone-600">Loading astrologer profile…</p>
            </>
          ) : (
            <>
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-honey-100 text-honey-700"><Icon name="search" className="h-7 w-7" strokeWidth={1.8} /></span>
              <h1 className="m-0 mt-5 font-serif text-[30px] font-bold text-leaf-900">Astrologer not found</h1>
              <p className="m-0 mt-2 max-w-md text-[16px] text-stone-600">We couldn&apos;t find an astrologer at this link. They may have moved or the link may be incorrect.</p>
              <Button to="/astrologers" arrow className="mt-6">Browse all astrologers</Button>
            </>
          )}
        </div>
      </div>
    );
  }

  const target = p.slug || p.id;
  const hi = lang === 'hi';
  const name = (hi && p.name_hi) || p.name;
  const title = (hi && p.title_hi) || p.title;
  const online = String(p.availability).toLowerCase() === 'online';
  const statusText = online ? 'Online now · available for chat & call' : (p.statusLabel || 'Currently offline');
  const languages = p.languages || [];
  const specialties = p.specialties || [];
  const hasReviews = Number(p.review_count) > 0;
  const reviews = Array.isArray(p.reviews) ? [...p.reviews].sort((x, y) => new Date(y.created_at) - new Date(x.created_at)) : [];
  const bio = (hi && p.bio_hi) || p.bio
    || `${name} offers guidance in ${specialties.slice(0, 4).join(', ') || 'Vedic astrology'} with ${p.experience_years}+ years of experience, and consults in ${languages.join(', ')}.`;
  const why = [
    ['badge', `${p.experience_years}+ years of experience in ${specialties.slice(0, 3).join(', ') || 'Vedic astrology'}`],
    ['language', `Consults in ${languages.join(', ')}`],
    ['star', hasReviews ? `Rated ${Number(p.rating).toFixed(1)} out of 5 from ${Number(p.review_count).toLocaleString('en-IN')} ${Number(p.review_count) === 1 ? 'rating' : 'ratings'}` : 'New on Astro Jyotish · no reviews yet'],
    ['lock', 'Private and confidential consultation'],
    ['wallet', `Pay per minute (${money(p.price_per_minute)}/min) from your wallet — you decide how long to talk`],
  ];

  const needSignIn = () => {
    if (!wallet.signedIn && !currentUser) {
      if (typeof openAuthModal === 'function') openAuthModal('login');
      else navigate('/login');
      return true;
    }
    return false;
  };
  const startChat = () => {
    if (needSignIn()) return;
    if (window.App && typeof window.App.startConsultationWith === 'function') window.App.startConsultationWith(target);
    else navigate(`/consultation/${target}`);
  };
  const startCall = () => {
    if (needSignIn()) return;
    if (window.App && typeof window.App.startCallWith === 'function') window.App.startCallWith(target);
    else navigate(`/consultation/${target}?call=true`);
  };
  const recharge = () => {
    if (needSignIn()) return;
    if (window.App && typeof window.App.openWalletModal === 'function') window.App.openWalletModal();
    else navigate('/wallet');
  };

  const walletText = !wallet.signedIn ? null : wallet.loading ? '…' : wallet.error ? 'Unavailable' : `₹${Number(wallet.balance || 0).toFixed(2)}`;
  const tabs = [
    ['about', 'About'],
    ['why', 'Why consult'],
    ['reviews', `Reviews (${Number(p.review_count || reviews.length).toLocaleString('en-IN')})`],
  ];
  const stats = [
    ['badge', 'Experience', `${p.experience_years}+ yrs`],
    ['language', 'Languages', languages.length || '—'],
    ['star', 'Rating', hasReviews ? `${Number(p.rating).toFixed(1)} (${Number(p.review_count).toLocaleString('en-IN')})` : 'New'],
    p.consultations_count > 0 ? ['chat', 'Consultations', `${Number(p.consultations_count).toLocaleString('en-IN')}+`] : ['wallet', 'Fee', `${money(p.price_per_minute)}/min`],
  ];

  return (
    <div className="ui-v2 bg-cream pb-24 lg:pb-0" lang={lang}>
      {/* ---------- profile header ---------- */}
      <section className="relative isolate overflow-hidden bg-[linear-gradient(105deg,#FCFAF1_0%,#FBF7EA_42%,#F8F1DE_100%)]">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <PlantCluster className="absolute left-0 top-0 h-28 w-28 rotate-[135deg] opacity-40 sm:h-36 sm:w-36" />
          <LeafBranch className="absolute -bottom-8 right-[6%] hidden h-48 w-48 text-leaf-500 opacity-25 lg:block" />
          <ZodiacChakra className="absolute -right-28 -top-28 h-[26rem] w-[26rem] text-honey-400/25 motion-safe:animate-[spin_160s_linear_infinite]" />
        </div>

        <div className={`${container} pb-10 pt-8 sm:pt-12 lg:pb-14`}>
          <div className="flex flex-col items-center gap-7 text-center md:flex-row md:items-center md:gap-10 md:text-left">
            {/* portrait in a gold arch */}
            <div className={`relative shrink-0 ${enter}`}>
              <div className="relative h-[180px] w-[180px] overflow-hidden rounded-full bg-[linear-gradient(160deg,#EAF3D3,#FBEFC9)] shadow-[0_30px_60px_-30px_rgba(24,62,17,0.7)] outline outline-2 outline-offset-[6px] outline-honey-300 ring-[6px] ring-white sm:h-[210px] sm:w-[210px] lg:h-[230px] lg:w-[230px]">
                <Portrait p={p} className="h-full w-full object-cover" />
              </div>
              <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-leaf-600 text-white shadow-md ring-4 ring-white" title="Verified astrologer" aria-label="Verified astrologer">
                <Icon name="check" className="h-5 w-5" strokeWidth={3} />
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <p className={`m-0 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold ring-1 ${online ? 'bg-white text-leaf-700 ring-leaf-100' : 'bg-white text-stone-600 ring-cream-line'} ${enter}`}>
                <span className="relative flex h-2.5 w-2.5">
                  {online && <span className="absolute inset-0 animate-ping rounded-full bg-leaf-400 opacity-60 motion-reduce:hidden" />}
                  <span className={`relative h-2.5 w-2.5 rounded-full ${online ? 'bg-leaf-500' : 'bg-stone-400'}`} />
                </span>
                {statusText}
              </p>
              <h1 id="apf-name" className={`m-0 mt-4 font-serif text-[32px] font-bold leading-[1.12] text-leaf-900 sm:text-[40px] lg:text-[46px] [animation-delay:80ms] ${enter}`}>{name}</h1>
              <p className={`m-0 mt-2 text-[16px] text-stone-600 sm:text-[18px] [animation-delay:140ms] ${enter}`}>{title}</p>

              {specialties.length > 0 && (
                <ul className={`m-0 mt-4 flex list-none flex-wrap justify-center gap-2 p-0 md:justify-start [animation-delay:200ms] ${enter}`} aria-label="Specialties">
                  {specialties.map((s) => (
                    <li key={s} className="rounded-full bg-white px-3 py-1.5 text-[13.5px] font-medium text-leaf-800 ring-1 ring-inset ring-leaf-100">{s}</li>
                  ))}
                </ul>
              )}

              <p className={`m-0 mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[15px] text-stone-600 md:justify-start [animation-delay:240ms] ${enter}`}>
                <Icon name="language" className="h-[18px] w-[18px] text-leaf-600" strokeWidth={1.9} />
                <span className="font-semibold text-leaf-900">{languages.join(', ')}</span>
              </p>
            </div>
          </div>

          {/* stats */}
          <dl className={`m-0 mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 [animation-delay:300ms] ${enter}`}>
            {stats.map(([icon, label, value]) => (
              <div key={label} className="flex items-center gap-3 rounded-2xl border border-cream-line bg-white/85 p-3.5 shadow-[0_12px_30px_-26px_rgba(24,62,17,0.6)] sm:p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-honey-100 text-honey-700"><Icon name={icon} className="h-5 w-5" strokeWidth={1.8} /></span>
                <div className="min-w-0">
                  <dt className="text-[12.5px] font-medium text-stone-500">{label}</dt>
                  <dd className="m-0 truncate text-[16px] font-bold text-leaf-900 sm:text-[17px]">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------- details + booking ---------- */}
      <div className={`${container} grid gap-6 py-8 lg:grid-cols-[minmax(0,1fr)_370px] lg:gap-8 lg:py-12`}>
        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex gap-1 overflow-x-auto rounded-full bg-white p-1.5 shadow-[0_12px_30px_-26px_rgba(24,62,17,0.6)] ring-1 ring-inset ring-cream-line [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Profile sections">
            {tabs.map(([id, label]) => {
              const on = tab === id;
              return (
                <button
                  key={id}
                  id={`apf-tab-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls={`apf-panel-${id}`}
                  onClick={() => setTab(id)}
                  className={`flex-1 whitespace-nowrap rounded-full px-4 py-2.5 text-[14.5px] font-semibold transition duration-300 sm:text-[15.5px] ${on ? 'bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white shadow-[0_10px_22px_-12px_rgba(76,128,8,0.9)]' : 'text-stone-600 hover:bg-cream hover:text-leaf-800'}`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div key={tab} role="tabpanel" id={`apf-panel-${tab}`} aria-labelledby={`apf-tab-${tab}`} className="flex-1 motion-safe:animate-[popIn_0.45s_cubic-bezier(0.22,1,0.36,1)_both]">
            {tab === 'about' && (
              <SectionCard title={`About ${name}`}>
                <p className="m-0 mt-3 whitespace-pre-line text-[16px] leading-[1.75] text-stone-700">{bio}</p>
                {specialties.length > 0 && (
                  <>
                    <h3 className="m-0 mt-6 font-sans text-[13px] font-bold uppercase tracking-[0.08em] text-honey-700">Areas of expertise</h3>
                    <ul className="m-0 mt-3 grid list-none gap-2.5 p-0 sm:grid-cols-2">
                      {specialties.map((s) => (
                        <li key={s} className="flex items-center gap-3 rounded-2xl bg-cream px-3.5 py-3 text-[15px] font-medium text-leaf-900 ring-1 ring-inset ring-cream-line">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-honey-600 ring-1 ring-honey-200"><Icon name="sparkle" className="h-4 w-4" strokeWidth={1.9} /></span>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </SectionCard>
            )}

            {tab === 'why' && (
              <SectionCard title={`Why consult ${name}?`}>
                <ul className="m-0 mt-4 grid list-none gap-3 p-0 md:grid-cols-2">
                  {why.map(([icon, w], i) => (
                    <li key={w} className={`flex items-start gap-3 rounded-2xl bg-cream px-4 py-3.5 text-[15.5px] leading-snug text-stone-700 ring-1 ring-inset ring-cream-line ${i === why.length - 1 && why.length % 2 ? 'md:col-span-2' : ''}`}>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-leaf-600 text-white"><Icon name={icon} className="h-[18px] w-[18px]" strokeWidth={1.9} /></span>
                      <span className="pt-1.5">{w}</span>
                    </li>
                  ))}
                </ul>
              </SectionCard>
            )}

            {tab === 'reviews' && (
              <SectionCard title="Reviews & ratings">
                <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-gradient-to-r from-honey-50 to-white px-4 py-3.5 ring-1 ring-inset ring-honey-200">
                  {hasReviews ? (
                    <>
                      <span className="font-serif text-[34px] font-bold leading-none text-leaf-900">{Number(p.rating).toFixed(1)}</span>
                      <div>
                        <Stars value={p.rating} className="h-[18px] w-[18px]" />
                        <p className="m-0 mt-0.5 text-[13.5px] text-stone-500">{Number(p.review_count).toLocaleString('en-IN')} {Number(p.review_count) === 1 ? 'rating' : 'ratings'}</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-honey-100 px-3 py-1 text-[13.5px] font-bold text-honey-700"><Icon name="sparkle" className="h-3.5 w-3.5" strokeWidth={2} />New</span>
                      <span className="text-[14.5px] text-stone-600">No ratings yet</span>
                    </>
                  )}
                </div>

                {p.id && <ReviewForm astrologerId={p.id} name={name} onDone={reloadRemote} />}

                {reviews.length ? (
                  <ul className="m-0 mt-6 list-none space-y-3 p-0">
                    {reviews.map((r) => (
                      <li key={r.id} className="rounded-2xl border border-cream-line bg-white p-4">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-leaf-50 font-bold text-leaf-700">{(r.user_name || 'S').charAt(0).toUpperCase()}</span>
                          <strong className="text-[15px] text-leaf-900">{r.user_name || 'Seeker'}</strong>
                          {r.is_verified && <em className="rounded-full bg-leaf-50 px-2 py-0.5 text-[12px] font-semibold not-italic text-leaf-700">Verified consultation</em>}
                          <time dateTime={r.created_at} className="ml-auto text-[13px] text-stone-400">{ago(r.created_at)}</time>
                        </div>
                        <div className="mt-2" role="img" aria-label={`${r.rating} out of 5`}><Stars value={r.rating} /></div>
                        <p className="m-0 mt-1.5 text-[15px] leading-relaxed text-stone-700">{r.comment}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="m-0 mt-5 text-center text-[14.5px] text-stone-500">No reviews yet. Reviews can be written by people who have consulted this astrologer.</p>
                )}
              </SectionCard>
            )}
          </div>
        </div>

        {/* ---------- booking card: the wrapper stretches with the row, the card sticks inside it ---------- */}
        <div className="min-w-0">
          <aside aria-label="Book a consultation" className="overflow-hidden rounded-[26px] border border-cream-line bg-white shadow-[0_24px_50px_-30px_rgba(24,62,17,0.55)] lg:sticky lg:top-24">
            <div className="relative overflow-hidden bg-[radial-gradient(120%_140%_at_10%_0%,#2F6B1A,#123009)] px-6 py-5 text-white">
              <ZodiacChakra className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 text-honey-300/20 motion-safe:animate-[spin_120s_linear_infinite]" />
              <p className="relative m-0 text-[13.5px] font-medium text-white/75">Consultation fee</p>
              <p className="relative m-0 mt-1 font-serif text-[38px] font-bold leading-none text-honey-200" translate="no">
                {money(p.price_per_minute)}<span className="ml-1 font-sans text-[15px] font-medium text-white/75">/minute</span>
              </p>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div>
                <p className="m-0 text-[13px] font-bold uppercase tracking-[0.08em] text-honey-700">Estimated session cost</p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[15, 30, 60].map((m) => (
                    <div key={m} className="rounded-2xl bg-cream px-2 py-3 text-center ring-1 ring-inset ring-cream-line">
                      <p className="m-0 text-[12.5px] text-stone-500">{m} mins</p>
                      <p className="m-0 mt-0.5 text-[16px] font-bold text-leaf-900">{money(p.price_per_minute * m)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-dashed border-honey-300 bg-honey-50/60 px-3.5 py-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-honey-700 ring-1 ring-honey-200"><Icon name="wallet" className="h-5 w-5" strokeWidth={1.8} /></span>
                <div className="min-w-0 flex-1">
                  <p className="m-0 truncate text-[12.5px] text-stone-500">Wallet balance</p>
                  {walletText === null
                    ? <Link to="/wallet" className="block truncate text-[14.5px] font-semibold text-leaf-700 hover:text-leaf-900">Sign in to view</Link>
                    : <p className="m-0 truncate text-[17px] font-bold text-leaf-900">{walletText}</p>}
                </div>
                <button type="button" onClick={recharge} className="flex shrink-0 cursor-pointer items-center gap-1 rounded-full border-0 bg-white px-3.5 py-2 text-[14px] font-semibold text-leaf-700 ring-1 ring-inset ring-leaf-200 transition hover:bg-leaf-600 hover:text-white hover:ring-leaf-600">
                  <Icon name="plus" className="h-4 w-4" strokeWidth={2.2} />Recharge
                </button>
              </div>

              <div className="space-y-3">
                <Button size="lg" icon="chat" onClick={startChat} className="w-full">Start chat</Button>
                <Button size="lg" variant="outline" icon="phone" onClick={startCall} className="w-full">Schedule audio call</Button>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* ---------- similar astrologers, full width under the details ---------- */}
      {similar.length > 0 && (
        <section aria-labelledby="apf-similar-h" className={`${container} pb-10 lg:pb-16`}>
          <div className="flex items-end justify-between gap-4">
            <h2 id="apf-similar-h" className="m-0 font-serif text-[23px] font-bold text-leaf-900 sm:text-[28px]">Similar astrologers</h2>
            <Link to="/astrologers" className="inline-flex shrink-0 items-center gap-1 text-[14.5px] font-semibold text-leaf-700 hover:text-leaf-900">
              View all<Icon name="chevronRight" className="h-4 w-4" strokeWidth={2.2} />
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {similar.map((a) => (
              <Link
                key={a.slug}
                to={`/astrologers/${a.slug}`}
                className="group flex cursor-pointer items-center gap-4 rounded-[22px] border border-cream-line bg-white p-4 shadow-[0_14px_32px_-28px_rgba(24,62,17,0.6)] transition duration-300 hover:-translate-y-1 hover:border-honey-300 hover:shadow-[0_20px_40px_-24px_rgba(24,62,17,0.45),0_10px_26px_-14px_rgba(214,170,70,0.4)] sm:p-5"
              >
                <span className="block h-16 w-16 shrink-0 overflow-hidden rounded-full bg-cream outline outline-2 outline-offset-2 outline-honey-300 sm:h-[72px] sm:w-[72px]">
                  <Portrait p={a} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block truncate text-[16px] text-leaf-900">{a.name}</strong>
                  <span className="block truncate text-[13.5px] text-stone-500">{(a.specialties || []).slice(0, 2).join(' · ')}</span>
                  <span className="mt-1 block text-[14px] font-bold text-honey-700">{Number(a.review_count) > 0 ? `★ ${Number(a.rating).toFixed(1)} · ` : ''}{money(a.price_per_minute)}/min</span>
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream text-leaf-700 transition duration-300 group-hover:translate-x-0.5 group-hover:bg-leaf-600 group-hover:text-white">
                  <Icon name="chevronRight" className="h-[18px] w-[18px]" strokeWidth={2.2} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ---------- quick booking bar on phones and tablets ---------- */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-cream-line bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 shadow-[0_-14px_30px_-20px_rgba(24,62,17,0.45)] backdrop-blur lg:hidden" role="region" aria-label="Quick booking">
        <div className="mx-auto flex max-w-[720px] items-center gap-2.5">
          <div className="mr-auto leading-tight">
            <p className="m-0 text-[19px] font-extrabold text-leaf-900" translate="no">{money(p.price_per_minute)}<span className="text-[13px] font-medium text-stone-500">/min</span></p>
            <p className={`m-0 flex items-center gap-1.5 text-[12.5px] font-semibold ${online ? 'text-leaf-700' : 'text-stone-500'}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${online ? 'bg-leaf-500' : 'bg-stone-400'}`} />
              {online ? 'Online now' : (p.statusLabel || 'Offline')}
            </p>
          </div>
          <Button variant="outline" icon="phone" onClick={startCall} className="!h-11 !px-4">Call</Button>
          <Button icon="chat" onClick={startChat} className="!h-11 !px-5">Chat</Button>
        </div>
      </div>
    </div>
  );
}
