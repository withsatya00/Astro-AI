import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { copy, timeLabel, dayKey, dayLabel } from './consultCopy.js';
import { speakVedicText, stopVedicSpeech } from './voiceAcharya.js';
import Icon from '../../components/ui/Icon.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';

// Small strokes for the consultation room that the shared Icon set does not have.
export function CrGlyph({ name, className = 'cr-ic' }) {
  const p = { className, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  if (name === 'clock') return <svg {...p}><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 1.5M9 2h6" /></svg>;
  if (name === 'mic') return <svg {...p}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>;
  if (name === 'send') return <svg {...p}><path d="M4 12 20 4l-6 16-3-7z" /><path d="m11 13 9-9" /></svg>;
  if (name === 'speaker') return <svg {...p}><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16.5 8.5a5 5 0 0 1 0 7" /></svg>;
  if (name === 'stop') return <svg {...p}><rect x="6" y="6" width="12" height="12" rx="2" /></svg>;
  if (name === 'power') return <svg {...p}><path d="M12 3v8" /><path d="M6.4 6.6a8 8 0 1 0 11.2 0" /></svg>;
  if (name === 'hourglass') return <svg {...p}><path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9" /></svg>;
  if (name === 'clock2') return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
  if (name === 'pin') return <svg {...p}><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>;
  if (name === 'award') return <svg {...p}><circle cx="12" cy="9" r="5.5" /><path d="M8.6 13.6 7 21.5l5-2.6 5 2.6-1.6-7.9" /></svg>;
  if (name === 'layers') return <svg {...p}><path d="m12 3 9 5-9 5-9-5z" /><path d="m3 13 9 5 9-5" /></svg>;
  if (name === 'laurel') return <svg {...p} strokeWidth={1.4}><path d="M16 22C10 18.5 8 11 10.5 2.5" /><path d="M10.3 6.5c-2.4.2-3.7-1-3.9-3.4 2.4-.2 3.7 1 3.9 3.4zM9.6 10.6c-2.4.6-4-.3-4.8-2.6 2.4-.6 4 .3 4.8 2.6zM10.1 14.8c-2.3 1-4 .3-5.2-1.8 2.3-1 4-.3 5.2 1.8zM12 18.6c-2 1.3-3.8 1-5.3-.9 2-1.3 3.8-1 5.3.9z" /></svg>;
  if (name === 'retry') return <svg {...p}><path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4" /></svg>;
  return null;
}

const SHARE = { en: ['Birth date', 'Birth time (AM/PM)', 'Birth city'], hi: ['जन्म तिथि', 'जन्म समय (AM/PM)', 'जन्म शहर'] };

// A chat history that works like a messaging app: it opens at the newest message, and scrolling up loads earlier
// messages in place without the view jumping. Day separators group the history, and a button appears to jump back
// to the latest message when new ones arrive while the reader is further up.
export default function ChatThread({ lang, astro, name, messages, hasMore, loadingOlder, historyError, onLoadOlder, onRetry, typing, intro }) {
  const c = copy(lang);
  const box = useRef(null);
  const prev = useRef({ firstId: null, lastId: null, count: 0 });
  const restore = useRef(null); // scroll position taken just before older messages are requested
  const stick = useRef(true);   // true while the reader is at (or near) the bottom
  const [atBottom, setAtBottom] = useState(true);
  const [unseen, setUnseen] = useState(0);
  const [playingId, setPlayingId] = useState(null);

  const toBottom = (smooth) => {
    const el = box.current; if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  };

  const requestOlder = () => {
    const el = box.current;
    if (!el || !hasMore || loadingOlder || historyError) return;
    restore.current = { h: el.scrollHeight, t: el.scrollTop };
    onLoadOlder();
  };

  const onScroll = () => {
    const el = box.current; if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    stick.current = near;
    setAtBottom(near);
    if (near) setUnseen(0);
    if (el.scrollTop < 160) requestOlder();
  };

  useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const first = messages.length ? messages[0].id : null;
    const last = messages.length ? messages[messages.length - 1].id : null;
    const p = prev.current;
    if (restore.current && p.firstId !== null && first !== p.firstId) {
      // Earlier messages were added above: keep the same message under the reader's eyes.
      el.scrollTop = el.scrollHeight - restore.current.h + restore.current.t;
      restore.current = null;
    } else if (last !== p.lastId) {
      const mine = messages.length && messages[messages.length - 1].role === 'user';
      if (p.lastId === null || stick.current || mine) {
        toBottom(p.lastId !== null);
        setUnseen(0);
      } else {
        setUnseen((u) => u + Math.max(1, messages.length - p.count));
      }
    } else if (p.firstId !== null && first !== p.firstId && stick.current) {
      toBottom(false); // a short history filled in from above: stay on the newest message
    }
    prev.current = { firstId: first, lastId: last, count: messages.length };
  }, [messages]);

  useEffect(() => { if (!loadingOlder) restore.current = null; }, [loadingOlder]);
  useEffect(() => { if (typing && stick.current) toBottom(true); }, [typing]);

  // A short history may not fill the screen, so there is nothing to scroll: load more until it does.
  useEffect(() => {
    const el = box.current;
    if (el && hasMore && !loadingOlder && !historyError && el.scrollHeight <= el.clientHeight + 40) onLoadOlder();
  }, [messages, hasMore, loadingOlder, historyError]); // eslint-disable-line react-hooks/exhaustive-deps

  const rows = [];
  let lastDay = null; let lastSession = null; let lastRole = null;
  messages.forEach((m, i) => {
    const dk = dayKey(m.created_at);
    if (dk !== lastDay) { rows.push(<div key={`d-${m.id}`} className="cr-day" role="separator"><span>{dayLabel(m.created_at, lang)}</span></div>); lastDay = dk; lastRole = null; }
    if (lastSession && m.consultation_id && m.consultation_id !== lastSession) {
      rows.push(<div key={`s-${m.id}`} className="cr-session" role="separator"><span>{c.consultationStarted}</span></div>); lastRole = null;
    }
    lastSession = m.consultation_id || lastSession;
    const mine = m.role === 'user';
    const showAvatar = !mine && lastRole !== 'assistant';
    lastRole = m.role;
    const failed = m.status === 'failed';
    rows.push(
      <div key={m.id} className={`cr-row ${mine ? 'is-user' : ''} ${m.local ? 'is-new' : ''}`}>
        {!mine && (showAvatar ? <img className="cr-row-avatar" src={astro.avatar} alt="" width="36" height="36" /> : <span className="cr-row-avatar-gap" aria-hidden="true" />)}
        <div className={`cr-bubble ${mine ? 'mine' : ''} ${failed ? 'failed' : ''}`}>
          {!mine && showAvatar && <strong className="cr-bubble-name">{name}</strong>}
          <p>{m.content}</p>
          <div className="cr-bubble-foot">
            {!mine && (
              <button
                type="button"
                className={`cr-listen ${playingId === m.id ? 'on' : ''}`}
                onClick={() => {
                  if (playingId === m.id) {
                    stopVedicSpeech();
                    setPlayingId(null);
                  } else {
                    setPlayingId(m.id);
                    speakVedicText(m.content, {
                      lang: lang === 'hi' ? 'hi' : 'en',
                      onEnd: () => setPlayingId(null),
                      onError: () => setPlayingId(null)
                    });
                  }
                }}
                title={lang === 'hi' ? 'आचार्य जी की आवाज़ में सुनें' : 'Listen to Acharya voice'}
              >
                <CrGlyph name={playingId === m.id ? 'stop' : 'speaker'} className="cr-ic-xs" />
                <span>{playingId === m.id ? (lang === 'hi' ? 'रोकें' : 'Stop') : (lang === 'hi' ? 'वैदिक वाणी सुनें' : 'Listen')}</span>
              </button>
            )}
            <span className="cr-meta">
              {m.is_demo_mode && <em className="cr-demo" title={c.demoReply}>{c.demoReply}</em>}
              <time dateTime={m.created_at}>{timeLabel(m.created_at, lang)}</time>
              {mine && <i className={`cr-tick ${m.status || 'sent'}`} aria-label={m.status === 'sending' ? c.sending : failed ? c.failed : c.sent}>{m.status === 'sending' ? '◷' : failed ? '!' : '✓'}</i>}
            </span>
          </div>
          {failed && (
            <div className="cr-failed-note">
              <span>{m.error || c.failed}</span>
              <button type="button" className="cr-retry" onClick={() => onRetry(m)}><CrGlyph name="retry" className="cr-ic-xs" />{c.retry}</button>
            </div>
          )}
        </div>
      </div>
    );
    if (m.systemNote) rows.push(<div key={`n-${m.id}`} className="cr-system"><span>{m.systemNote}</span></div>);
  });

  return (
    <div className="cr-thread-wrap">
      <div className="cr-sky" aria-hidden="true">
        <ZodiacChakra className="cr-thread-chakra" />
        {[[8, 14, 1], [16, 72, 0], [30, 90, 1], [44, 6, 0], [62, 94, 1], [74, 18, 1], [86, 80, 0], [22, 40, 0], [52, 60, 0]].map(([t, l, big], i) => (
          <span key={i} className={`cr-star ${big ? 'is-big' : ''}`} style={{ top: `${t}%`, left: `${l}%`, animationDelay: `${i * 0.45}s` }} />
        ))}
      </div>
      <div className="cr-thread" ref={box} onScroll={onScroll} role="log" aria-live="polite" aria-relevant="additions" aria-label={name}>
        {loadingOlder && <div className="cr-older" role="status">{c.loadingOlder}</div>}
        {historyError && !loadingOlder && <div className="cr-older"><button type="button" className="cr-linkbtn" onClick={() => onLoadOlder(true)}>{c.olderFailed}</button></div>}
        {!hasMore && !loadingOlder && !historyError && (
          <div className="cr-intro">
            <span className="cr-intro-photo"><img src={astro.avatar} alt="" width="72" height="72" onError={(e) => { e.currentTarget.src = '/assets/portraits/default-avatar.svg'; }} /></span>
            <small className="cr-intro-kicker"><i aria-hidden="true" />{c.startOfChat}<i aria-hidden="true" /></small>
            <b className="cr-intro-name"><CrGlyph name="laurel" className="cr-laurel" />{name}<CrGlyph name="laurel" className="cr-laurel is-flip" /></b>
            {intro && <p>{intro}</p>}
            <ul className="cr-intro-share" aria-label={lang === 'hi' ? 'साझा करें' : 'Please share'}>
              {(SHARE[lang === 'hi' ? 'hi' : 'en']).map((t, i) => (
                <li key={t}>{i === 0 ? <Icon name="calendar" className="cr-ic" strokeWidth={2} /> : <CrGlyph name={i === 1 ? 'clock2' : 'pin'} />}{t}</li>
              ))}
            </ul>
          </div>
        )}
        {rows}
        {typing && (
          <div className="cr-typing" role="status">
            <img className="cr-row-avatar" src={astro.avatar} alt="" width="36" height="36" />
            <span className="cr-typing-bubble"><span className="cr-dots" aria-hidden="true"><i /><i /><i /></span><span>{name} {c.typing}</span></span>
          </div>
        )}
      </div>
      {!atBottom && (
        <button type="button" className="cr-jump" onClick={() => { toBottom(true); setUnseen(0); }} aria-label={c.jumpLatest}>
          <Icon name="chevron" className="cr-ic" strokeWidth={2.4} />{unseen > 0 && <b>{unseen} {c.newMessages}</b>}
        </button>
      )}
    </div>
  );
}
