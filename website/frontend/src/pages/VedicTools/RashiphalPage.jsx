import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import PageHero from '../../components/ui/PageHero.jsx';

// Daily Rashifal for the 12 signs, read from /api/v1/horoscope/{sign}.
const SIGNS = [
  ['aries', 'Aries', 'Mesh', '♈\uFE0E'], ['taurus', 'Taurus', 'Vrishabh', '♉\uFE0E'], ['gemini', 'Gemini', 'Mithun', '♊\uFE0E'],
  ['cancer', 'Cancer', 'Kark', '♋\uFE0E'], ['leo', 'Leo', 'Simha', '♌\uFE0E'], ['virgo', 'Virgo', 'Kanya', '♍\uFE0E'],
  ['libra', 'Libra', 'Tula', '♎\uFE0E'], ['scorpio', 'Scorpio', 'Vrishchik', '♏\uFE0E'], ['sagittarius', 'Sagittarius', 'Dhanu', '♐\uFE0E'],
  ['capricorn', 'Capricorn', 'Makar', '♑\uFE0E'], ['aquarius', 'Aquarius', 'Kumbh', '♒\uFE0E'], ['pisces', 'Pisces', 'Meen', '♓\uFE0E'],
];
const TIMEFRAMES = [['daily', 'Today'], ['tomorrow', 'Tomorrow'], ['weekly', 'This week'], ['monthly', 'This month'], ['yearly', 'This year']];
const AREAS = [
  ['career', 'Career', 'briefcase', 'from-[#F1F7E4] to-white ring-leaf-100', 'bg-leaf-600 text-white'],
  ['love', 'Love & relationships', 'heart', 'from-[#FFF1F1] to-white ring-rose-100', 'bg-rose-500 text-white'],
  ['finance', 'Money', 'coins', 'from-[#FFF7E1] to-white ring-honey-200', 'bg-honey-500 text-white'],
  ['health', 'Health', 'lotus', 'from-[#EAF6F2] to-white ring-[#CFE8DF]', 'bg-[#2E8B6F] text-white'],
];
const container = 'mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8';
const PERIOD = { daily: 'today', tomorrow: 'tomorrow', weekly: 'this week', monthly: 'this month', yearly: 'this year' };
const PERIOD_TITLE = { daily: 'Today’s rashifal', tomorrow: 'Tomorrow’s rashifal', weekly: 'Weekly rashifal', monthly: 'Monthly rashifal', yearly: 'Yearly rashifal' };
// Beej mantra of each ruling planet, written out properly (the feed joins English names with Sanskrit endings).
const MANTRA = {
  Sun: ['ॐ सूर्याय नमः', 'Om Suryaya Namah'], Moon: ['ॐ सोमाय नमः', 'Om Somaya Namah'], Mars: ['ॐ भौमाय नमः', 'Om Bhaumaya Namah'],
  Mercury: ['ॐ बुधाय नमः', 'Om Budhaya Namah'], Jupiter: ['ॐ गुरवे नमः', 'Om Gurave Namah'], Venus: ['ॐ शुक्राय नमः', 'Om Shukraya Namah'],
  Saturn: ['ॐ शनैश्चराय नमः', 'Om Shanaishcharaya Namah'],
};
// The feed's overview always says "today"; match it to the chosen time frame and tidy the wording.
const tidyOverview = (text, tf) => String(text || '')
  .replace(/\btoday\b/g, PERIOD[tf] || 'today')
  .replace(/Elemental (\w+) resonance supports harmonious execution across career and personal life\./, 'Your $1 nature helps you move forward steadily at work and at home.');

// Segmented control whose green pill slides to the chosen time frame.
function TimeframeSlider({ value, onChange }) {
  const track = useRef(null);
  const [pill, setPill] = useState(null);
  useEffect(() => {
    const place = () => {
      const box = track.current;
      const el = box && box.querySelector('[aria-selected="true"]');
      if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [value]);
  return (
    <div className="-mx-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0">
      <div ref={track} className="relative flex w-max rounded-full bg-white p-1.5 ring-1 ring-inset ring-cream-line" role="tablist" aria-label="Time frame">
        {pill && (
          <span
            aria-hidden="true"
            className="absolute bottom-1.5 top-1.5 rounded-full bg-[linear-gradient(180deg,#6DB032,#4C8008)] shadow-[0_8px_18px_-10px_rgba(76,128,8,0.9)] transition-[left,width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ left: pill.left, width: pill.width }}
          />
        )}
        {TIMEFRAMES.map(([id, label]) => {
          const on = value === id;
          return (
            <button key={id} type="button" role="tab" aria-selected={on} onClick={() => onChange(id)}
              className={`relative z-10 whitespace-nowrap rounded-full px-4 py-2 text-[14px] font-semibold transition-colors duration-300 ${on ? 'text-white' : 'text-stone-600 hover:text-leaf-800'}`}>
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function RashiphalPage() {
  const [params, setParams] = useSearchParams();
  const sign = SIGNS.some((s) => s[0] === params.get('sign')) ? params.get('sign') : 'aries';
  const [timeframe, setTimeframe] = useState('daily');
  const [state, setState] = useState({ loading: true });
  const [copied, setCopied] = useState(false);
  const [reload, setReload] = useState(0);
  const belt = useRef(null);

  // Keep the chosen sign visible in the belt when it scrolls sideways (phones).
  useEffect(() => {
    const box = belt.current;
    const el = box && box.querySelector('[aria-pressed="true"]');
    if (!el || box.scrollWidth <= box.clientWidth) return;
    box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });
  }, [sign]);

  useEffect(() => { window.scrollTo({ top: 0 }); }, []);
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fetch(`/api/v1/horoscope/${sign}?timeframe=${timeframe}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => alive && setState({ data }))
      .catch(() => alive && setState({ error: true }));
    return () => { alive = false; };
  }, [sign, timeframe, reload]);

  const pickSign = (id) => {
    setParams({ sign: id }, { replace: true });
    document.getElementById('rashi-reading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const current = SIGNS.find((s) => s[0] === sign);
  const d = state.data;

  const share = async () => {
    if (!d) return;
    try {
      if (navigator.share) await navigator.share({ title: `Rashifal – ${current[1]}`, text: d.share_summary });
      else { await navigator.clipboard.writeText(d.share_summary); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    } catch (e) { /* cancelled */ }
  };

  return (
    <div className="ui-v2 w-full min-w-0 overflow-x-hidden bg-cream pb-16 sm:pb-20">
      <PageHero
        id="rashi-title"
        image="/assets/img/calculators-banner.webp"
        kicker="Dainik Rashifal · दैनिक राशिफल"
        lead="Your stars for"
        highlight="today"
        sub="Daily guidance on career, love, money and health for all 12 rashis, with your lucky number, colour and time."
      >
        <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
          <Button href="#rashi-signs" onClick={(e) => { e.preventDefault(); document.getElementById('rashi-signs')?.scrollIntoView({ behavior: 'smooth' }); }} size="lg" icon="star" arrow className="w-full sm:w-auto">Choose your rashi</Button>
          <Button to="/astrologers" variant="gold" size="lg" icon="user" className="w-full sm:w-auto [&_svg:first-of-type]:text-honey-500">Ask an astrologer</Button>
        </div>
      </PageHero>

      {/* ---------- sign picker: one compact zodiac belt ---------- */}
      <section id="rashi-signs" className={`${container} relative z-10 -mt-14 scroll-mt-24 sm:-mt-16`}>
        <div className="rounded-[26px] border border-cream-line bg-white/95 px-4 py-3 shadow-[0_24px_50px_-30px_rgba(24,62,17,0.5)] backdrop-blur sm:px-5">
          <div ref={belt} aria-label="Choose your moon sign" role="group" className="-mx-4 overflow-x-auto px-4 pb-1 pt-1 [scrollbar-width:none] sm:-mx-5 sm:px-5 lg:mx-0 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
            <div className="flex w-max gap-1 lg:grid lg:w-full lg:grid-cols-12">
              {SIGNS.map(([id, en, hi, glyph]) => {
                const on = id === sign;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => pickSign(id)}
                    className={`group relative flex w-[74px] flex-col items-center rounded-2xl px-1 pb-2 pt-1.5 text-center transition duration-300 lg:w-auto ${on ? 'bg-leaf-50' : 'hover:bg-cream'}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-12 w-12 items-center justify-center rounded-full text-[22px] leading-none transition duration-300 ${on ? 'scale-105 bg-[radial-gradient(circle_at_30%_30%,#FBE7A8,#D6A93C)] text-leaf-900 shadow-[0_10px_22px_-8px_rgba(214,170,70,0.9)] ring-[3px] ring-white' : 'bg-[linear-gradient(160deg,#F4F9E8,#FFFBEF)] text-leaf-700 ring-1 ring-leaf-100 group-hover:-translate-y-0.5 group-hover:ring-honey-300'}`}
                    >
                      {glyph}
                    </span>
                    <span className={`mt-1.5 text-[13px] font-bold ${on ? 'text-leaf-800' : 'text-leaf-900'}`}>{en}</span>
                    <span className="text-[11.5px] text-stone-500">{hi}</span>
                    {on && <span className="absolute -bottom-0.5 left-1/2 h-1 w-6 -translate-x-1/2 rounded-full bg-leaf-600" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- reading ---------- */}
      <section id="rashi-reading" className={`${container} mt-8 scroll-mt-24 sm:mt-10`}>
        <div className="grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-8">
          {/* sign profile */}
          <aside className="relative isolate overflow-hidden rounded-[28px] bg-[radial-gradient(120%_120%_at_0%_0%,#2F6B1A,#123009)] p-6 text-white shadow-[0_30px_60px_-36px_rgba(24,62,17,0.8)] lg:sticky lg:top-24">
            <ZodiacChakra className="pointer-events-none absolute -right-20 -top-20 -z-10 h-72 w-72 text-honey-300/15 motion-safe:animate-[spin_160s_linear_infinite]" />
            <div className="flex items-center gap-4 lg:flex-col lg:items-start">
              <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_30%,#FBE7A8,#D6A93C)] text-[40px] leading-none text-leaf-900 shadow-[0_14px_30px_-10px_rgba(214,170,70,0.9)] ring-4 ring-white/10" aria-hidden="true">{current[3]}</span>
              <div>
                <p className="m-0 text-[12.5px] font-bold uppercase tracking-[0.14em] text-honey-200">Your rashi</p>
                <h2 className="m-0 mt-1 font-serif text-[30px] font-bold leading-tight text-white">{current[1]}</h2>
                <p className="m-0 mt-0.5 text-[16px] text-white/75">{d && d.sanskrit ? d.sanskrit : current[2]}</p>
              </div>
            </div>
            <dl className="m-0 mt-6 grid grid-cols-2 gap-2.5">
              {[['Ruling planet', d && d.lord], ['Element', d && d.element], ['Symbol', d && d.symbol && d.symbol.replace(/[\u2648-\u2653]/g, '').trim()], ['Date', d && d.date && d.date.split(',').slice(1).join(',').trim()]].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-white/[0.07] px-3.5 py-3 ring-1 ring-inset ring-white/10">
                  <dt className="text-[12px] text-white/60">{k}</dt>
                  <dd className="m-0 mt-0.5 text-[14.5px] font-semibold leading-snug text-white">{v || '—'}</dd>
                </div>
              ))}
            </dl>
            {d && (
              <div className="mt-5 rounded-2xl bg-honey-300/15 p-4 ring-1 ring-inset ring-honey-300/30">
                <p className="m-0 text-[12px] font-bold uppercase tracking-[0.12em] text-honey-200">Mantra of the day</p>
                {(() => {
                  const m = MANTRA[String(d.lord || '').split(' ')[0]];
                  return m ? (
                    <>
                      <p className="m-0 mt-1.5 font-['Noto_Serif_Devanagari',Georgia,serif] text-[22px] text-white">{m[0]}</p>
                      <p className="m-0 mt-0.5 text-[13.5px] text-white/65">{m[1]} · chant 21 times</p>
                    </>
                  ) : <p className="m-0 mt-1.5 text-[15px] text-white">{d.vedic_mantra}</p>;
                })()}
              </div>
            )}
          </aside>

          {/* reading */}
          <div className="min-w-0 overflow-hidden rounded-[28px] border border-cream-line bg-white shadow-[0_30px_60px_-44px_rgba(24,62,17,0.6)]">
            <div className="flex flex-col gap-4 border-b border-cream-line bg-cream/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <h3 className="m-0 font-serif text-[22px] font-bold text-leaf-900 sm:text-[24px]">{PERIOD_TITLE[timeframe]}</h3>
              <TimeframeSlider value={timeframe} onChange={setTimeframe} />
            </div>

            <div className="px-5 py-6 sm:px-8 sm:py-8" aria-live="polite">
              {state.error ? (
                <div className="py-10 text-center">
                  <p className="m-0 text-[15.5px] text-stone-600">We could not load this rashifal right now.</p>
                  <Button variant="outline" className="mt-4" onClick={() => setReload((n) => n + 1)}>Try again</Button>
                </div>
              ) : !d || state.loading ? (
                <div className="flex flex-col items-center gap-3 py-16 text-[15px] text-stone-500" role="status">
                  <ZodiacChakra className="h-12 w-12 text-honey-500 motion-safe:animate-[spin_8s_linear_infinite]" />Reading the stars…
                </div>
              ) : (
                <article key={`${sign}-${timeframe}`} className="motion-safe:animate-[popIn_0.45s_cubic-bezier(0.22,1,0.36,1)_both]">
                  <p className="m-0 border-l-[3px] border-honey-400 pl-4 font-serif text-[19px] leading-[1.6] text-leaf-900 sm:text-[21px]">{tidyOverview(d.overview, timeframe)}</p>

                  <div className="mt-7 grid gap-3 sm:grid-cols-2">
                    {AREAS.map(([key, label, icon, tint, chip]) => d[key] && (
                      <section key={key} className={`rounded-[20px] bg-gradient-to-br p-4 ring-1 ring-inset transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-24px_rgba(24,62,17,0.5)] sm:p-5 ${tint}`}>
                        <div className="flex items-center gap-3">
                          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm ${chip}`}><Icon name={icon} className="h-5 w-5" strokeWidth={1.9} /></span>
                          <h4 className="!m-0 !font-sans !text-[16.5px] !font-bold !text-leaf-900">{label}</h4>
                        </div>
                        <p className="m-0 mt-3 text-[15.5px] leading-relaxed text-stone-700">{d[key]}</p>
                      </section>
                    ))}
                  </div>

                  <div className="mt-4 grid gap-3 rounded-[22px] bg-[linear-gradient(120deg,#F4F9E8,#FFFBEF)] p-4 ring-1 ring-inset ring-leaf-100 sm:grid-cols-3 sm:p-5">
                    {[['hash', 'Lucky number', d.lucky_number], ['sparkle', 'Lucky colour', d.lucky_color], ['sun', 'Lucky time', d.lucky_time]].map(([icon, label, value]) => value != null && (
                      <div key={label} className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-leaf-700 ring-1 ring-leaf-100"><Icon name={icon} className="h-[18px] w-[18px]" strokeWidth={1.9} /></span>
                        <div className="min-w-0">
                          <p className="m-0 text-[12.5px] text-stone-500">{label}</p>
                          <p className="m-0 text-[15.5px] font-bold leading-snug text-leaf-900">{value}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Button to="/astrologers" icon="user" arrow>Get a personal reading</Button>
                    <Button icon="chat" onClick={share} variant="outline">{copied ? 'Copied' : 'Share this rashifal'}</Button>
                  </div>
                </article>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
