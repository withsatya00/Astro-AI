import React, { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from './bhaktiApi.js';
import { useSignedIn, openLogin } from './useJaap.js';
import { useRadio } from './RadioContext.jsx';
import Icon from '../../components/ui/Icon.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import { DeityArt, DEITY_ART } from './AartiLibrary.jsx';
import { BhaktiHero, Glyph, cardCls } from './BhaktiUI.jsx';

const CAT_ICON = { morning: 'sun', 'evening-aarti': 'diya', meditation: 'lotus', favourites: 'heart', recent: 'calendar', all: 'grid' };

// YouTube serves a 120px grey placeholder for videos without a thumbnail; those get our own artwork instead.
function TrackArt({ track, label }) {
  const [ok, setOk] = useState(true);
  if (ok) {
    return (
      <img src={`https://i.ytimg.com/vi/${track.youtube_id}/mqdefault.jpg`} alt="" loading="lazy"
        onLoad={(e) => { if (e.currentTarget.naturalWidth <= 120) setOk(false); }} onError={() => setOk(false)}
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
    );
  }
  if (DEITY_ART[track.category]) return <DeityArt slug={track.category} className="h-full w-full" />;
  return (
    <span className="relative flex h-full w-full overflow-hidden bg-[radial-gradient(120%_120%_at_30%_10%,#2F6B1A,#123009)]">
      <ZodiacChakra className="absolute -right-10 -top-10 h-44 w-44 text-honey-300/20" />
      {label && (
        <span className="absolute bottom-3 left-3 z-[1] hidden items-center sm:inline-flex gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[12.5px] font-semibold text-honey-100 ring-1 ring-inset ring-white/20 backdrop-blur-sm">
          {track.category === 'instrumental' ? <Glyph name="music" className="h-3.5 w-3.5" /> : <Icon name={CAT_ICON[track.category] || 'lotus'} className="h-3.5 w-3.5" strokeWidth={2} />}
          {label}
        </span>
      )}
    </span>
  );
}

function Equalizer() {
  return (
    <span className="inline-flex h-3.5 items-end gap-[2px]" aria-hidden="true">
      {[0, 1, 2].map((i) => <i key={i} className="w-[3px] origin-bottom rounded-full bg-current motion-safe:animate-[eq_0.9s_ease-in-out_infinite]" style={{ height: '100%', animationDelay: `${i * 0.18}s` }} />)}
    </span>
  );
}

function AdminAdd({ categories, onAdded }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ url: '', title: '', category: 'krishna', channel: '', rights_note: '' });
  const [msg, setMsg] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setMsg('');
    try { const r = await api('/radio/admin/tracks', { method: 'PUT', body: f }); setMsg(r.embed_checked ? 'Added. YouTube confirmed embedding is allowed.' : 'Added, but YouTube could not be reached to confirm embedding.'); setF({ ...f, url: '', title: '' }); onAdded(); }
    catch (err) { setMsg(err.message || 'Could not add'); }
  };
  return (
    <div className="bh-panel" style={{ marginTop: 16 }}>
      <button type="button" className="bh-btn bh-btn-ghost" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Close' : '＋ Add a bhajan (admin)'}</button>
      {open && (
        <form className="bh-form" style={{ marginTop: 12 }} onSubmit={submit}>
          <label>YouTube link<input required value={f.url} onChange={set('url')} placeholder="https://www.youtube.com/watch?v=…" /></label>
          <label>Title<input required maxLength={200} value={f.title} onChange={set('title')} /></label>
          <label>Category<select value={f.category} onChange={set('category')}>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}</select></label>
          <label>Channel / artist<input required maxLength={200} value={f.channel} onChange={set('channel')} /></label>
          <label>Why we may show it<input required minLength={3} maxLength={300} value={f.rights_note} onChange={set('rights_note')} placeholder="e.g. Our own channel; embedding enabled" /></label>
          <div style={{ display: 'flex', alignItems: 'end' }}><button className="bh-btn bh-btn-maroon" type="submit">Add bhajan</button></div>
          {msg && <div className="bh-msg" role="status" style={{ gridColumn: '1 / -1' }}>{msg}</div>}
        </form>
      )}
    </div>
  );
}

export default function BhajanRadio() {
  const signedIn = useSignedIn();
  const radio = useRadio();
  const [cats, setCats] = useState([]);
  const [cat, setCat] = useState('all');
  const [view, setView] = useState('browse'); // browse | favourites | recent
  const tab = view === 'browse' ? cat : view;
  const [q, setQ] = useState('');
  const [tracks, setTracks] = useState(null);
  const [err, setErr] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => { api('/radio/categories').then(setCats).catch(() => {}); }, []);
  useEffect(() => {
    if (!signedIn) { setIsAdmin(false); return; }
    try {
      const u = JSON.parse(localStorage.getItem('astro_user') || '{}');
      if (u.role === 'admin' || u.is_admin) {
        api('/radio/admin/tracks').then(() => setIsAdmin(true)).catch(() => setIsAdmin(false));
      } else {
        setIsAdmin(false);
      }
    } catch {
      setIsAdmin(false);
    }
  }, [signedIn]);

  const load = useCallback(() => {
    setErr('');
    if (tab === 'recent') { setTracks(radio.recent); return Promise.resolve(); }
    if (tab === 'favourites') {
      if (!signedIn) { setTracks([]); return Promise.resolve(); }
      return api('/radio/favourites').then(setTracks).catch((e) => setErr(e.message));
    }
    const qs = new URLSearchParams();
    if (tab !== 'all') qs.set('category', tab);
    if (q.trim()) qs.set('q', q.trim());
    return api(`/radio/tracks?${qs}`).then(setTracks).catch((e) => setErr(e.message || 'Could not load bhajans'));
  }, [tab, q, signedIn, radio.recent]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const toggleFav = async (t) => {
    if (!signedIn) { openLogin(); return; }
    try {
      await api(`/radio/favourites/${t.id}`, { method: t.is_favourite ? 'DELETE' : 'PUT' });
      setTracks((cur) => (tab === 'favourites' ? cur.filter((x) => x.id !== t.id) : cur.map((x) => (x.id === t.id ? { ...x, is_favourite: !t.is_favourite } : x))));
    } catch (e) { setErr(e.message); }
  };

  const catLabel = Object.fromEntries(cats.map((c) => [c.slug, c.label]));
  // Browsing searches on the server; the two saved lists are filtered here.
  const needle = q.trim().toLowerCase();
  const shown = tracks && view !== 'browse' && needle ? tracks.filter((t) => (t.title || '').toLowerCase().includes(needle)) : tracks;
  const listName = view === 'favourites' ? 'Favourites' : view === 'recent' ? 'Recently played' : (catLabel[cat] || 'All bhajans');
  const cur = radio.current;

  const nowPlaying = cur && (
    <div className="flex w-full items-center gap-3 rounded-2xl bg-white/85 p-2.5 pr-3 ring-1 ring-inset ring-cream-line lg:w-[360px]">
      <span className="group relative block h-14 w-24 shrink-0 overflow-hidden rounded-xl bg-leaf-900"><TrackArt track={cur} /></span>
      <span className="min-w-0 flex-1" translate="no">
        <span className="flex items-center gap-1.5 text-[12.5px] font-bold uppercase tracking-[0.08em] text-leaf-600">{radio.playing ? <Equalizer /> : null}{radio.playing ? 'Now playing' : 'Paused'}</span>
        <b className="block truncate text-[15px] text-leaf-900">{cur.title}</b>
      </span>
      <button type="button" onClick={radio.toggle} aria-label={radio.playing ? 'Pause' : 'Play'}
        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white shadow-[0_10px_20px_-10px_rgba(76,128,8,0.9)] transition hover:scale-105">
        {radio.playing ? <Glyph name="pause" className="h-5 w-5" /> : <Icon name="play" className="h-5 w-5" strokeWidth={2.2} />}
      </button>
    </div>
  );

  return (
    <div className="ui-v2 pb-6 pt-4 sm:pt-6">
      <BhaktiHero
        eyebrow="Bhakti · भजन रेडियो"
        title="Bhajan"
        accent="Radio"
        sub="Devotional bhajans, aartis and mantra chants in one place. Pick a category, press play and let it keep going while you browse."
        aside={nowPlaying}
      />

      <div className={`${cardCls} mt-5 overflow-hidden sm:mt-6`}>
        {/* ---------- search, category and the two saved lists ---------- */}
        <div className="flex flex-col gap-3 border-b border-cream-line p-3 sm:flex-row sm:items-center sm:p-4">
          <label className="flex h-12 items-center gap-2.5 rounded-xl bg-cream/70 pl-4 pr-1.5 ring-1 ring-inset ring-cream-line transition focus-within:bg-white focus-within:ring-2 focus-within:ring-leaf-400 sm:flex-1">
            <Icon name="search" className="h-5 w-5 shrink-0 text-leaf-600" strokeWidth={2} />
            <span className="sr-only">Search</span>
            <input type="search" value={q} maxLength={80} onChange={(e) => setQ(e.target.value)}
              placeholder={view === 'browse' ? 'Search a bhajan by title…' : `Search in ${view === 'favourites' ? 'favourites' : 'recently played'}…`}
              className="min-w-0 flex-1 border-0 bg-transparent text-[15.5px] text-stone-800 outline-none placeholder:text-stone-400 focus-visible:!outline-none [&::-webkit-search-cancel-button]:appearance-none" />
            {q && <button type="button" onClick={() => setQ('')} aria-label="Clear search" className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-stone-400 hover:bg-white hover:text-leaf-800"><Icon name="close" className="h-4 w-4" strokeWidth={2} /></button>}
          </label>
          <div className="flex gap-2 sm:gap-3">
            <label className={`relative flex h-12 min-w-0 flex-1 cursor-pointer items-center rounded-xl bg-cream/70 ring-1 ring-inset ring-cream-line transition focus-within:bg-white focus-within:ring-2 focus-within:ring-leaf-400 hover:ring-leaf-300 sm:w-60 sm:flex-none ${view === 'browse' ? '' : 'opacity-60'}`}>
              <span className="pointer-events-none absolute left-2">
                {DEITY_ART[cat]
                  ? <DeityArt key={cat} slug={cat} round className="h-8 w-8 rounded-full ring-2 ring-white" />
                  : <span className="flex h-8 w-8 items-center justify-center rounded-full bg-honey-100 text-honey-700">{cat === 'instrumental' ? <Glyph name="music" className="h-4 w-4" /> : <Icon name={CAT_ICON[cat] || 'lotus'} className="h-4 w-4" strokeWidth={2} />}</span>}
              </span>
              <span className="sr-only">Category</span>
              <select value={cat} onChange={(e) => { setCat(e.target.value); setView('browse'); }}
                className="h-full w-full min-w-0 cursor-pointer appearance-none truncate rounded-xl border-0 bg-transparent pl-12 pr-9 text-[15px] font-semibold text-leaf-900 outline-none focus-visible:!outline-none">
                <option value="all">All bhajans</option>
                {cats.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
              </select>
              <Icon name="chevron" className="pointer-events-none absolute right-3 h-4 w-4 text-leaf-700" strokeWidth={2.2} />
            </label>
            {[['favourites', 'Favourites', <Icon key="i" name="heart" className="h-[18px] w-[18px]" strokeWidth={2} />], ['recent', 'Recently played', <Glyph key="i" name="clock" className="h-[18px] w-[18px]" />]].map(([k, label, icon]) => {
              const on = view === k;
              return (
                <button key={k} type="button" aria-pressed={on} title={label} aria-label={label} onClick={() => setView(on ? 'browse' : k)}
                  className={`flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border-0 px-3.5 text-[15px] font-semibold transition lg:px-4 ${on ? 'bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white shadow-[0_10px_20px_-12px_rgba(76,128,8,0.9)]' : 'bg-cream/70 text-leaf-800 ring-1 ring-inset ring-cream-line hover:bg-leaf-50 hover:ring-leaf-300'} ${k === 'favourites' && !on ? 'hover:text-rose-600' : ''}`}>
                  {icon}<span className="hidden whitespace-nowrap lg:inline">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ---------- tracks ---------- */}
        <div className="min-h-[360px] bg-[linear-gradient(180deg,#FBF8EF,#FFFDF8)] p-3 sm:p-5">
          {err && <div className="mb-4 rounded-2xl bg-rose-50 p-4 text-[15px] text-rose-800 ring-1 ring-inset ring-rose-200" role="alert">{err}</div>}
          {shown && shown.length > 0 && <p className="m-0 mb-3 px-1 text-[14px] font-semibold text-stone-500"><span className="text-leaf-900">{listName}</span> · {shown.length} {shown.length === 1 ? 'bhajan' : 'bhajans'}</p>}
          {!tracks && !err && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-[230px] animate-pulse rounded-[20px] bg-white ring-1 ring-inset ring-cream-line" />)}
            </div>
          )}
          {shown && shown.length === 0 && (
            <div className="flex min-h-[320px] flex-col items-center justify-center px-4 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-honey-100 text-honey-700 ring-8 ring-honey-50"><Glyph name="music" className="h-6 w-6" /></span>
              <p className="m-0 mt-5 font-serif text-[21px] font-bold text-leaf-900">{tracks.length > 0 ? 'No bhajans match your search' : tab === 'favourites' ? (signedIn ? 'No favourites yet' : 'Sign in to see favourites') : tab === 'recent' ? 'Nothing played yet' : 'No bhajans here yet'}</p>
              <p className="m-0 mt-1.5 max-w-md text-[15px] text-stone-500">{tracks.length > 0 ? 'Try another word, or clear the search.' : tab === 'all' || cats.some((c) => c.slug === tab) ? 'Bhajans appear here once they are added with their source.' : tab === 'favourites' ? 'Tap the heart on any bhajan to keep it here.' : 'Play a bhajan and it will show up here.'}</p>
              {tab === 'favourites' && !signedIn && <button type="button" onClick={openLogin} className="mt-5 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border-0 bg-[linear-gradient(180deg,#6DB032,#4C8008)] px-6 text-[15px] font-bold text-white">Sign in</button>}
            </div>
          )}
          {shown && shown.length > 0 && (
            <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
              {shown.map((t, i) => {
                const active = cur && cur.youtube_id === t.youtube_id;
                const onPlay = () => (active ? radio.toggle() : radio.play(shown, i));
                return (
                  <li key={t.youtube_id}
                    className={`group relative flex items-center overflow-hidden rounded-[20px] bg-white transition sm:block duration-300 hover:-translate-y-1 motion-safe:animate-[riseIn_0.5s_cubic-bezier(0.22,1,0.36,1)_backwards] ${active ? 'shadow-[0_18px_36px_-20px_rgba(76,128,8,0.6)] ring-2 ring-leaf-500' : 'shadow-[0_12px_26px_-24px_rgba(24,62,17,0.5)] ring-1 ring-cream-line hover:shadow-[0_20px_40px_-24px_rgba(24,62,17,0.45),0_10px_26px_-14px_rgba(214,170,70,0.4)] hover:ring-honey-300'}`}
                    style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}>
                    <button type="button" onClick={onPlay} aria-label={`${active && radio.playing ? 'Pause' : 'Play'} ${t.title}`}
                      className="relative block aspect-video w-[128px] shrink-0 cursor-pointer self-stretch overflow-hidden border-0 bg-leaf-900 p-0 sm:w-full sm:self-auto">
                      <TrackArt track={t} label={catLabel[t.category]} />
                      <span className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                      <span className={`absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 sm:h-14 sm:w-14 text-leaf-700 shadow-lg transition duration-300 group-hover:scale-110 ${active ? '' : 'opacity-90 group-hover:opacity-100'}`}>
                        {active && radio.playing ? <Glyph name="pause" className="h-5 w-5 sm:h-6 sm:w-6" /> : <Icon name="play" className="ml-0.5 h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.2} />}
                      </span>
                      {active && (
                        <span className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-leaf-600 px-2 py-0.5 text-[12px] font-bold text-white sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[12.5px]">
                          {radio.playing && <Equalizer />}{radio.playing ? 'Playing' : 'Paused'}
                        </span>
                      )}
                    </button>
                    <div className="flex min-w-0 flex-1 items-start gap-2 p-3 sm:p-4">
                      <div className="min-w-0 flex-1" translate="no">
                        <b className="line-clamp-2 text-[15.5px] leading-snug text-leaf-900">{t.title}</b>
                        <span className="mt-1 block truncate text-[13.5px] text-stone-500">{t.channel}{catLabel[t.category] ? ` · ${catLabel[t.category]}` : ''}</span>
                      </div>
                      {tab !== 'recent' && (
                        <button type="button" aria-pressed={!!t.is_favourite} onClick={() => toggleFav(t)} aria-label={t.is_favourite ? 'Remove favourite' : 'Add favourite'}
                          className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 transition hover:scale-110 ${t.is_favourite ? 'bg-rose-50 text-rose-600' : 'bg-cream text-stone-400 hover:text-rose-500'}`}>
                          <Icon name="heart" className={`h-[18px] w-[18px] ${t.is_favourite ? 'fill-current' : ''}`} strokeWidth={2} />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
      <p className="m-0 mt-4 flex items-start gap-2 px-1 text-[13.5px] leading-relaxed text-stone-500">
        <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0 text-leaf-600" strokeWidth={1.9} />
        Bhajans play in YouTube’s own player and remain the property of their publishers. This page only links to videos whose publishers allow embedding.
      </p>
      {isAdmin && <AdminAdd categories={cats} onAdded={load} />}
    </div>
  );
}
