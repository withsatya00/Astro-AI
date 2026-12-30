import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from './bhaktiApi.js';
import { useJaap, useSignedIn, openLogin } from './useJaap.js';
import { useLang, pick } from './lang.js';
import { countRepetitions, eventIdFor, speechRecognitionCtor } from './jaapVoice.mjs';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import { DeityArt } from './AartiLibrary.jsx';
import { BhaktiHero, Glyph, cardCls, h2Cls } from './BhaktiUI.jsx';

const MALA = 108;
const MODES = [
  ['manual', 'Manual', 'Tap to count', 'plus'],
  ['voice', 'Voice', 'Chant aloud', 'mic'],
  ['mala', 'Digital Mala', '108 beads', 'lotus'],
];

function vibrate(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* unsupported */ } }

function playDevotionalChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime); // 528Hz Solfeggio frequency
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.75);
  } catch (e) { /* audio playback prevented */ }
}

function MalaRing({ count, onTap, disabled, celebrate }) {
  const inMala = count === 0 ? 0 : ((count - 1) % MALA) + 1;
  const beads = useMemo(() => Array.from({ length: MALA }, (_, i) => {
    const a = (i / MALA) * Math.PI * 2 - Math.PI / 2;
    return { i, x: 170 + 142 * Math.cos(a), y: 170 + 142 * Math.sin(a) };
  }), []);
  return (
    <div className={`bh-mala ${celebrate ? 'bh-bead-done' : ''}`}>
      <svg viewBox="0 0 340 340" role="img" aria-label={`Mala bead ${inMala} of ${MALA}`}>
        <circle cx="170" cy="170" r="142" fill="none" stroke="#e8d7ba" strokeWidth="2" />
        {beads.map((b) => {
          const done = b.i < inMala;
          const active = b.i === inMala - 1;
          return <circle key={b.i} cx={b.x} cy={b.y} r={active ? 6.5 : 4.6} fill={done ? '#D5AA51' : '#8a4b2f'} stroke={active ? '#2F6B1A' : '#5b2f1c'} strokeWidth={active ? 2 : 0.8} />;
        })}
        <ellipse cx="170" cy="22" rx="7" ry="9" fill="#2F6B1A" stroke="#D5AA51" strokeWidth="2" />
        <path d="M170 31 v10" stroke="#D5AA51" strokeWidth="2" />
      </svg>
      <div className="bh-mala-mid"><div><b className="!font-serif !text-leaf-900">{inMala}</b><span className="text-[14px] font-semibold text-stone-500">of {MALA}</span></div></div>
      <button type="button" className="bh-bead-btn" onClick={onTap} disabled={disabled} aria-label="Advance one bead" />
    </div>
  );
}

function VoicePanel({ jaap, mantra }) {
  const Ctor = speechRecognitionCtor();
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [note, setNote] = useState('');
  const rec = useRef(null);
  const restartTimer = useRef(null);
  const want = useRef(false);
  const run = useRef(0);
  const done = useRef(0); // result slots already counted in this recogniser run
  const finalSpeech = useRef('');
  const countedSpeech = useRef(0);
  const jaapRef = useRef(jaap);
  jaapRef.current = jaap;

  const stop = useCallback(() => {
    want.current = false;
    clearTimeout(restartTimer.current);
    setListening(false);
    const current = rec.current;
    rec.current = null;
    try { current && current.abort(); } catch (e) { /* already stopped */ }
  }, []);
  useEffect(() => stop, [stop]); // never keep listening after leaving the page

  const begin = useCallback(() => {
    if (!Ctor || !mantra || rec.current) return;
    clearTimeout(restartTimer.current);
    const r = new Ctor();
    r.lang = 'hi-IN';
    r.continuous = true;
    r.interimResults = true;
    r.maxAlternatives = 5;
    run.current += 1;
    done.current = 0;
    finalSpeech.current = '';
    countedSpeech.current = 0;
    const runId = `${Date.now().toString(36)}${run.current}`;
    r.onresult = (ev) => {
      for (let i = Math.max(ev.resultIndex, done.current); i < ev.results.length; i += 1) {
        const res = ev.results[i];
        if (!res.isFinal) { setHeard(res[0].transcript); continue; } // interim text is shown, never counted
        done.current = i + 1;
        let chosen = res[0].transcript;
        let total = 0;
        const phrases = (mantra?.match_phrases && mantra.match_phrases.length)
          ? mantra.match_phrases
          : [mantra?.text_roman, mantra?.text_hi, mantra?.text_devanagari, mantra?.text].filter(Boolean);
        for (let a = 0; a < res.length; a += 1) {
          const candidateTotal = countRepetitions(`${finalSpeech.current} ${res[a].transcript}`, phrases, 1000000);
          if (candidateTotal > total) { total = candidateTotal; chosen = res[a].transcript; }
        }
        finalSpeech.current = `${finalSpeech.current} ${chosen}`.trim();
        setHeard(chosen);
        const n = Math.max(0, total - countedSpeech.current);
        countedSpeech.current = Math.max(countedSpeech.current, total);
        for (let k = 0; k < n; k += 1) {
          const s = jaapRef.current.session;
          if (!s || !jaapRef.current.add(1, 'voice', eventIdFor(s.id, runId, i, k))) break;
        }
        if (n > 0) {
          vibrate(15);
          playDevotionalChime();
        }
      }
    };
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { want.current = false; setListening(false); setNote('Microphone permission was denied. Allow it in your browser settings, or use the manual counter.'); }
      else if (e.error === 'network') { want.current = false; setListening(false); setNote('Speech recognition needs an internet connection. You can switch to the manual counter.'); }
      else if (e.error === 'audio-capture') { want.current = false; setListening(false); setNote('No microphone was found. Connect or enable a microphone, then try again.'); }
      else if (e.error !== 'no-speech' && e.error !== 'aborted') setNote('Voice recognition stopped. Tap Pause, then start listening again.');
    };
    r.onend = () => {
      if (rec.current === r) rec.current = null;
      if (want.current) restartTimer.current = setTimeout(begin, 300);
      else setListening(false);
    };
    rec.current = r;
    want.current = true;
    try { r.start(); setListening(true); setNote(''); }
    catch (e) { rec.current = null; want.current = false; setListening(false); setNote('Could not start the microphone.'); }
  }, [Ctor, mantra, stop]);

  const s = jaap.session;
  useEffect(() => { if (s && s.status !== 'active' && want.current) stop(); }, [s, stop]);

  if (!Ctor) return <Note>Voice counting is not supported in this browser (try Chrome or Edge). Please use the manual counter or Digital Mala.</Note>;
  return (
    <div className="mx-auto mt-6 max-w-xl text-center">
      <p className="m-0 text-[14.5px] leading-relaxed text-stone-500">Say “<b className="text-leaf-900">{mantra ? mantra.text_roman : '…'}</b>” aloud. Only the number of completed phrases is sent; your voice is never recorded or uploaded.</p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {listening
          ? <>
              <span className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-4 py-2 text-[15px] font-bold text-rose-700 ring-1 ring-inset ring-rose-200" role="status">
                <span className="relative flex h-3 w-3"><span className="absolute inset-0 animate-ping rounded-full bg-rose-400 opacity-70 motion-reduce:hidden" /><span className="relative h-3 w-3 rounded-full bg-rose-600" /></span>Listening…
              </span>
              <PillButton onClick={stop}><Glyph name="pause" className="h-4 w-4" />Pause</PillButton>
            </>
          : <button type="button" onClick={begin} disabled={!s || s.status !== 'active'}
              className="inline-flex h-14 cursor-pointer items-center gap-2.5 rounded-full border-0 bg-[linear-gradient(180deg,#6DB032,#4C8008)] px-8 text-[16.5px] font-bold text-white shadow-[0_16px_30px_-14px_rgba(76,128,8,0.9)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50">
              <Glyph name="mic" className="h-5 w-5" />Start listening
            </button>}
      </div>
      {heard && <p className="m-0 mt-4 text-[14.5px] text-stone-600" aria-live="polite">Heard: <span className="font-semibold text-leaf-900">{heard}</span></p>}
      {note && <div className="mt-4"><Note>{note}</Note></div>}
    </div>
  );
}

function Note({ ok, children, role }) {
  return (
    <div role={role} className={`flex items-start gap-2.5 rounded-2xl px-4 py-3 text-left text-[15px] leading-relaxed ring-1 ring-inset ${ok ? 'bg-leaf-50 text-leaf-900 ring-leaf-100' : 'bg-honey-50 text-stone-700 ring-honey-200'}`}>
      <Icon name={ok ? 'check' : 'alert'} className={`mt-0.5 h-[18px] w-[18px] shrink-0 ${ok ? 'text-leaf-600' : 'text-honey-700'}`} strokeWidth={2} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function PillButton({ onClick, disabled, children, tone = 'plain' }) {
  const tones = {
    plain: 'bg-white text-leaf-800 ring-cream-line hover:ring-leaf-300 hover:bg-leaf-50',
    gold: 'bg-[linear-gradient(180deg,#F3D68A,#DDAE4C)] text-leaf-900 ring-honey-300 hover:brightness-105',
  };
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className={`inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border-0 px-5 text-[15px] font-semibold ring-1 ring-inset transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 ${tones[tone]}`}>
      {children}
    </button>
  );
}

// Count inside a circular progress ring (manual and voice modes).
function ProgressRing({ count, target, paused }) {
  const r = 108;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, target ? count / target : 0);
  return (
    <div className="relative mx-auto h-[240px] w-[240px] sm:h-[270px] sm:w-[270px]">
      <svg viewBox="0 0 240 240" className="h-full w-full -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="jaapRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#6DB032" /><stop offset="100%" stopColor="#D5AA51" /></linearGradient>
        </defs>
        <circle cx="120" cy="120" r={r} fill="none" stroke="#EFE6CF" strokeWidth="12" />
        <circle cx="120" cy="120" r={r} fill="none" stroke="url(#jaapRing)" strokeWidth="12" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)} className="transition-[stroke-dashoffset] duration-500 ease-out" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" aria-live="polite">
        <span className="font-serif text-[64px] font-bold leading-none text-leaf-900 sm:text-[72px]">{count}</span>
        <span className="mt-1 text-[14px] font-semibold text-stone-500">of {target}{paused ? ' · paused' : ''}</span>
      </div>
    </div>
  );
}

// Decorative 108-bead mala for the signed-out page.
function MalaPreview() {
  const beads = Array.from({ length: MALA }, (_, i) => {
    const a = (i / MALA) * Math.PI * 2 - Math.PI / 2;
    return { i, x: 150 + 122 * Math.cos(a), y: 150 + 122 * Math.sin(a) };
  });
  return (
    <svg viewBox="0 0 300 300" className="h-full w-full" aria-hidden="true">
      <circle cx="150" cy="150" r="122" fill="none" stroke="rgba(243,214,138,0.35)" strokeWidth="1.5" />
      {beads.map((b) => <circle key={b.i} cx={b.x} cy={b.y} r={b.i < 27 ? 4.6 : 4} fill={b.i < 27 ? '#F3D68A' : 'rgba(255,255,255,0.28)'} />)}
      <ellipse cx="150" cy="22" rx="7" ry="9" fill="#F3D68A" />
    </svg>
  );
}

export default function NaamJaap() {
  const lang = useLang();
  const signedIn = useSignedIn();
  const jaap = useJaap(signedIn);
  const { session: s } = jaap;
  const [mantras, setMantras] = useState([]);
  const [mantraId, setMantraId] = useState('');
  const [target, setTarget] = useState(MALA);
  const [mode, setMode] = useState('manual');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [celebrate, setCelebrate] = useState(false);
  const [customText, setCustomText] = useState('');

  const [mantraStatus, setMantraStatus] = useState('loading'); // loading | ready | error
  const loadMantras = useCallback(() => {
    setMantraStatus('loading');
    return api('/mantras')
      .then((m) => { setMantras(m); setMantraId((cur) => cur || (m[0] && m[0].id) || ''); setMantraStatus('ready'); })
      .catch(() => setMantraStatus('error'));
  }, []);
  useEffect(() => { loadMantras(); }, [loadMantras, signedIn]);
  useEffect(() => { if (s) { setMode(s.mode); setMantraId(s.mantra_id); } }, [s && s.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const mantra = mantras.find((m) => m.id === (s ? s.mantra_id : mantraId));
  const count = s ? s.count : 0;
  const finished = s && s.status === 'completed';

  useEffect(() => {
    if (count > 0 && count % MALA === 0) { setCelebrate(true); vibrate([30, 40, 30, 40, 80]); const t = setTimeout(() => setCelebrate(false), 1000); return () => clearTimeout(t); }
    return undefined;
  }, [count]);

  const begin = async () => {
    setBusy(true); setErr('');
    try { await jaap.start(mantraId, mode, Math.max(1, Math.min(1000000, Number(target) || MALA))); }
    catch (e) { setErr(e.message || 'Could not start the session'); }
    setBusy(false);
  };
  const reset = async () => {
    if (!window.confirm('Reset this session? What you have counted so far stays in your history.')) return;
    await jaap.finish();
  };
  const addCustom = async () => {
    if (!customText.trim()) return;
    try { const m = await api('/mantras/custom', { method: 'POST', body: { text: customText.trim() } }); setCustomText(''); await loadMantras(); setMantraId(m.id); }
    catch (e) { setErr(e.message); }
  };
  const tap = () => { if (jaap.add(1, mode === 'mala' ? 'mala' : 'manual')) vibrate(10); };

  const hero = (
    <BhaktiHero
      eyebrow="Bhakti · नाम जप"
      title="Naam"
      accent="Jaap"
      sub="Chant the divine name with a counter that keeps pace with you: tap, chant aloud, or turn a 108-bead digital mala."
    />
  );

  if (!signedIn) {
    const features = [
      ['grid', 'Three ways to count', 'Tap the button, chant aloud with voice counting, or move a 108-bead digital mala.'],
      ['calendar', 'Your history is kept', 'Every session is saved to your account, mala by mala.'],
      ['globe', 'Continue on any device', 'Start on your phone and carry on from your laptop.'],
      ['lock', 'Your voice stays private', 'Voice counting never records or uploads your voice.'],
    ];
    return (
      <div className="ui-v2 pb-6 pt-4 sm:pt-6">
        {hero}
        <div className={`${cardCls} mt-5 overflow-hidden sm:mt-6`}>
          <div className="grid lg:grid-cols-[minmax(0,1fr)_400px]">
            <div className="p-6 sm:p-10">
              <h2 className={h2Cls}>Sign in to begin your jaap</h2>
              <p className="m-0 mt-2 max-w-[560px] text-[16px] leading-relaxed text-stone-600">Your count is saved as you chant, so nothing is lost if you close the page.</p>
              <ul className="m-0 mt-6 grid list-none gap-3 p-0 sm:grid-cols-2">
                {features.map(([icon, t, d], i) => (
                  <li key={t} className="flex gap-3 rounded-2xl bg-cream/70 p-4 ring-1 ring-inset ring-cream-line motion-safe:animate-[riseIn_0.5s_cubic-bezier(0.22,1,0.36,1)_backwards]" style={{ animationDelay: `${120 + i * 70}ms` }}>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-honey-700 ring-1 ring-honey-200"><Icon name={icon} className="h-5 w-5" strokeWidth={1.8} /></span>
                    <span className="min-w-0"><b className="block text-[15.5px] text-leaf-900">{t}</b><span className="mt-0.5 block text-[14px] leading-snug text-stone-500">{d}</span></span>
                  </li>
                ))}
              </ul>
              <Button size="lg" icon="user" arrow onClick={openLogin} className="mt-7 w-full sm:w-auto">Sign in to start</Button>
            </div>
            <div className="relative hidden items-center justify-center overflow-hidden bg-[radial-gradient(120%_120%_at_30%_10%,#2F6B1A,#123009)] p-10 lg:flex">
              <div className="relative h-[300px] w-[300px] motion-safe:animate-[spinSlow_90s_linear_infinite]"><MalaPreview /></div>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-serif text-[56px] font-bold leading-none text-honey-200">108</span>
                <span className="mt-1 text-[14px] font-semibold uppercase tracking-[0.16em] text-white/70">beads · one mala</span>
              </div>
            </div>
          </div>
          {mantras.length > 0 && (
            <div className="border-t border-cream-line bg-[linear-gradient(180deg,#FBF8EF,#FFFDF8)] px-6 py-5 sm:px-10">
              <p className="m-0 text-[13px] font-bold uppercase tracking-[0.1em] text-honey-700">Mantras you can chant</p>
              <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0" translate="no">
                {mantras.filter((m) => !m.is_custom).map((m) => (
                  <li key={m.id} className="rounded-full bg-white px-3.5 py-1.5 text-[14.5px] text-leaf-900 ring-1 ring-inset ring-cream-line"><b className="font-semibold">{m.text_hi}</b><span className="ml-1.5 text-stone-500">{m.text_roman}</span></li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  }

  const modeTabs = (
    <div className="grid grid-cols-3 gap-2 border-b border-cream-line p-3 sm:gap-3 sm:p-4" role="tablist" aria-label="Jaap mode">
      {MODES.map(([k, label, hint, icon]) => {
        const on = mode === k;
        return (
          <button key={k} role="tab" type="button" aria-selected={on} disabled={!!s && !finished} onClick={() => setMode(k)}
            className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-0 px-2 py-3 text-center transition sm:flex-row sm:gap-3 sm:px-4 sm:text-left disabled:cursor-not-allowed ${on ? 'bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white shadow-[0_12px_24px_-14px_rgba(76,128,8,0.9)]' : 'bg-cream/70 text-leaf-900 ring-1 ring-inset ring-cream-line hover:bg-leaf-50 disabled:opacity-50'}`}>
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${on ? 'bg-white/20' : 'bg-white text-honey-700 ring-1 ring-honey-200'}`}>
              {icon === 'mic' ? <Glyph name="mic" className="h-[18px] w-[18px]" /> : <Icon name={icon} className="h-[18px] w-[18px]" strokeWidth={2} />}
            </span>
            <span className="min-w-0"><b className="block text-[14.5px] sm:text-[15.5px]">{label}</b><span className={`hidden text-[13px] sm:block ${on ? 'text-white/80' : 'text-stone-500'}`}>{hint}</span></span>
          </button>
        );
      })}
    </div>
  );

  const stepTitle = (n, t) => <p className="m-0 flex items-center gap-2.5 text-[15.5px] font-bold text-leaf-900"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-honey-100 text-[13.5px] font-bold text-honey-700">{n}</span>{t}</p>;

  return (
    <div className="ui-v2 pb-6 pt-4 sm:pt-6">
      {hero}
      <div className={`${cardCls} mt-5 overflow-hidden sm:mt-6`}>
        {modeTabs}
        <div className="p-4 sm:p-8">
          {(!s || finished) ? (
            <>
              {finished && <div className="mb-6"><Note ok>🙏 Session complete: <b>{count}</b> jaap, <b>{Math.floor(count / MALA)}</b> mala. Start another below.</Note></div>}

              {stepTitle(1, 'Choose a mantra')}
              <div className="mt-3" translate="no">
                {mantras.length === 0 ? (
                  mantraStatus === 'error'
                    ? <Note role="alert"><span className="flex flex-wrap items-center justify-between gap-2">Mantras could not be loaded.<PillButton onClick={loadMantras}>Retry</PillButton></span></Note>
                    : <p className="m-0 text-[15px] text-stone-500">{mantraStatus === 'loading' ? 'Loading mantras…' : 'No mantras yet.'}</p>
                ) : (
                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Mantra">
                    {mantras.map((m) => {
                      const on = m.id === mantraId;
                      return (
                        <button key={m.id} type="button" role="radio" aria-checked={on} onClick={() => setMantraId(m.id)}
                          className={`group flex cursor-pointer items-center gap-3 rounded-2xl border-0 p-3 text-left transition ${on ? 'bg-leaf-50 ring-2 ring-inset ring-leaf-500' : 'bg-white ring-1 ring-inset ring-cream-line hover:-translate-y-0.5 hover:ring-honey-300'}`}>
                          {m.deity && m.deity.slug
                            ? <DeityArt slug={m.deity.slug} round className="h-11 w-11 shrink-0 rounded-full ring-2 ring-honey-200" />
                            : <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-honey-100 text-honey-700"><Icon name="sparkle" className="h-5 w-5" strokeWidth={1.8} /></span>}
                          <span className="min-w-0 flex-1">
                            <b className="block truncate text-[17px] font-semibold text-leaf-900">{m.text_hi}</b>
                            <span className="block truncate text-[13.5px] text-stone-500">{m.text_roman}{m.is_custom ? ' · mine' : ''}</span>
                          </span>
                          <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition ${on ? 'bg-leaf-600 text-white' : 'ring-1 ring-inset ring-cream-line'}`}>{on && <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} />}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              {mantra && mantra.meaning_en && (
                <div className="mt-4" role="note">
                  <Note ok><b>Meaning:</b> {pick(lang, mantra.meaning_en, mantra.meaning_hi)}{mantra.meaning_note && <span className="mt-1 block text-[13.5px] text-stone-500">{mantra.meaning_note}</span>}</Note>
                </div>
              )}

              <div className="mt-7 grid gap-6 lg:grid-cols-2">
                <div>
                  {stepTitle(2, mode === 'mala' ? 'Set your target (108 jaap = one mala)' : 'Set your target')}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <label className="sr-only" htmlFor="jaap-target">Target (jaap)</label>
                    <input id="jaap-target" type="number" min="1" max="1000000" value={target} onChange={(e) => setTarget(e.target.value)}
                      className="h-11 w-28 rounded-xl border-0 bg-cream/70 px-4 text-[16px] font-semibold text-leaf-900 outline-none ring-1 ring-inset ring-cream-line focus:bg-white focus:ring-2 focus:ring-leaf-400" />
                    <span className="flex flex-wrap gap-1.5" aria-label="Common jaap targets">
                      {[11, 21, 51, 108, 1008].map((n) => {
                        const on = Number(target) === n;
                        return <button key={n} type="button" aria-pressed={on} onClick={() => setTarget(n)}
                          className={`h-9 cursor-pointer rounded-full border-0 px-3.5 text-[14.5px] font-semibold transition ${on ? 'bg-leaf-700 text-white' : 'bg-white text-leaf-800 ring-1 ring-inset ring-cream-line hover:ring-leaf-300'}`}>{n}</button>;
                      })}
                    </span>
                  </div>
                </div>
                <div>
                  {stepTitle(3, 'Add your own mantra (optional)')}
                  <div className="mt-3 flex gap-2">
                    <label className="sr-only" htmlFor="jaap-custom">Add your own mantra</label>
                    <input id="jaap-custom" value={customText} maxLength={120} onChange={(e) => setCustomText(e.target.value)} placeholder="e.g. Jai Shri Shyam"
                      className="h-11 min-w-0 flex-1 rounded-xl border-0 bg-cream/70 px-4 text-[15.5px] text-stone-800 outline-none ring-1 ring-inset ring-cream-line placeholder:text-stone-400 focus:bg-white focus:ring-2 focus:ring-leaf-400" />
                    <PillButton onClick={addCustom} disabled={!customText.trim()}><Icon name="plus" className="h-4 w-4" strokeWidth={2.4} />Add</PillButton>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-center border-t border-dashed border-cream-line pt-6 sm:justify-start">
                <Button size="lg" icon="diya" arrow onClick={begin} disabled={busy || !mantraId} className="w-full disabled:opacity-60 sm:w-auto">{busy ? 'Starting…' : 'Start jaap'}</Button>
              </div>
            </>
          ) : (
            <div className="text-center">
              <div translate="no">
                <p className="m-0 font-serif text-[30px] font-bold leading-tight text-leaf-900 sm:text-[38px]">{mantra ? mantra.text_hi : ''}</p>
                <p className="m-0 mt-1 text-[15.5px] text-stone-500">{mantra ? mantra.text_roman : ''}</p>
              </div>
              <p className="m-0 mt-3 inline-flex flex-wrap items-center justify-center gap-2 text-[14px] font-semibold text-stone-500">
                <span className="rounded-full bg-cream px-3 py-1 ring-1 ring-inset ring-cream-line">Target {s.target}</span>
                <span className="rounded-full bg-cream px-3 py-1 ring-1 ring-inset ring-cream-line">{Math.floor(count / MALA)} mala complete</span>
                {s.status === 'paused' && <span className="rounded-full bg-honey-100 px-3 py-1 text-honey-700">Paused</span>}
              </p>

              <div className="mt-6">
                {mode === 'mala'
                  ? <MalaRing count={count} onTap={tap} disabled={s.status !== 'active'} celebrate={celebrate} />
                  : <ProgressRing count={count} target={s.target} paused={s.status === 'paused'} />}
              </div>
              {mode === 'mala' && (
                <div className="mx-auto mt-4 h-2 max-w-[420px] overflow-hidden rounded-full bg-cream-line" aria-hidden="true">
                  <i className="block h-full rounded-full bg-[linear-gradient(90deg,#6DB032,#D5AA51)] transition-[width] duration-500" style={{ width: `${Math.min(100, (count / s.target) * 100)}%` }} />
                </div>
              )}
              <p className="m-0 mt-3 text-[14.5px] text-stone-500">Today’s session: <b className="text-leaf-900">{count} / {s.target}</b>{mode === 'mala' ? ' · tap the mala to move one bead' : ''}</p>

              {mode === 'voice' && <VoicePanel jaap={jaap} mantra={mantra} />}
              {mode === 'manual' && (
                <button type="button" onClick={tap} disabled={s.status !== 'active'}
                  className="mx-auto mt-6 flex h-36 w-36 cursor-pointer select-none flex-col items-center justify-center rounded-full border-0 bg-[radial-gradient(circle_at_30%_25%,#8BC34A,#4C8008_70%)] text-white shadow-[0_22px_40px_-18px_rgba(76,128,8,0.95),inset_0_-6px_14px_rgba(0,0,0,0.18)] ring-8 ring-leaf-50 transition [-webkit-tap-highlight-color:transparent] [touch-action:manipulation] hover:brightness-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:h-40 sm:w-40">
                  <span className="text-[22px] font-bold" translate="no">जप करें</span>
                  <span className="mt-0.5 text-[26px] font-extrabold leading-none">+1</span>
                </button>
              )}

              <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5 border-t border-dashed border-cream-line pt-6">
                {mode === 'manual' && <PillButton onClick={() => jaap.add(-1)} disabled={count === 0 || s.status !== 'active'}><Glyph name="minus" className="h-4 w-4" />1</PillButton>}
                <PillButton onClick={() => jaap.setStatus(s.status === 'paused' ? 'active' : 'paused')}>
                  {s.status === 'paused' ? <><Icon name="play" className="h-4 w-4" strokeWidth={2.2} />Resume</> : <><Glyph name="pause" className="h-4 w-4" />Pause</>}
                </PillButton>
                <PillButton onClick={reset}><Glyph name="reset" className="h-4 w-4" />Reset</PillButton>
                <PillButton tone="gold" onClick={jaap.finish}><Icon name="check" className="h-4 w-4" strokeWidth={2.4} />Finish</PillButton>
              </div>
            </div>
          )}
          {(jaap.pending > 0 || jaap.error || err) && (
            <div className="mt-6 space-y-2">
              {jaap.pending > 0 && <Note role="status">{jaap.pending} count(s) waiting to sync.</Note>}
              {(jaap.error || err) && <Note role="alert">{jaap.error || err}</Note>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
