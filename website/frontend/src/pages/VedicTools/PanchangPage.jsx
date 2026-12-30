import React, { useEffect, useState } from 'react';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import PageHero, { TrustStrip } from '../../components/ui/PageHero.jsx';

// Aaj ka Panchang, read from /api/v1/charts/panchang (calculated for New Delhi, as the API does by default).
const container = 'mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8';
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const shift = (s, days) => { const d = new Date(`${s}T12:00:00`); d.setDate(d.getDate() + days); return iso(d); };
const card = 'rounded-[22px] border border-cream-line bg-white p-5 shadow-[0_16px_36px_-30px_rgba(24,62,17,0.55)] sm:p-6';

function Heading({ eyebrow, title }) {
  return (
    <div>
      <p className="m-0 flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-[0.14em] text-honey-600"><span className="h-px w-6 bg-honey-400" />{eyebrow}</p>
      <h2 className="m-0 mt-1.5 font-serif text-[24px] font-bold text-leaf-900 sm:text-[28px]">{title}</h2>
    </div>
  );
}

function Meter({ value }) {
  const v = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className="mt-3">
      <div className="h-1.5 overflow-hidden rounded-full bg-cream-line"><i className="block h-full rounded-full bg-[linear-gradient(90deg,#68A32C,#D6A93C)]" style={{ width: `${v}%` }} /></div>
      <p className="m-0 mt-1.5 text-[12.5px] text-stone-500">{v.toFixed(0)}% remaining</p>
    </div>
  );
}

export default function PanchangPage() {
  const today = iso(new Date());
  const [date, setDate] = useState(today);
  const [state, setState] = useState({ loading: true });
  const [reload, setReload] = useState(0);

  useEffect(() => { window.scrollTo({ top: 0 }); }, []);
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fetch(`/api/v1/charts/panchang?date=${date}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => alive && setState({ data }))
      .catch(() => alive && setState({ error: true }));
    return () => { alive = false; };
  }, [date, reload]);

  const p = state.data;
  const core = p ? [
    ['planet', 'Tithi', p.tithi && p.tithi.name, p.tithi && p.tithi.paksha, p.tithi && p.tithi.percentage_remaining],
    ['star', 'Nakshatra', p.nakshatra && p.nakshatra.name, p.nakshatra && [p.nakshatra.pada && `Pada ${p.nakshatra.pada}`, p.nakshatra.lord && `Lord ${p.nakshatra.lord}`].filter(Boolean).join(' · '), p.nakshatra && p.nakshatra.percentage_remaining],
    ['orbit', 'Yog', p.yog && p.yog.name, p.yog && (p.yog.is_auspicious ? 'Auspicious' : 'Not auspicious')],
    ['grid', 'Karan', p.karan && p.karan.name, p.karan && p.karan.alert],
    ['sun', 'Vaar', p.vaar, [p.sun_sign && `Sun in ${p.sun_sign}`, p.moon_sign && `Moon in ${p.moon_sign}`].filter(Boolean).join(' · ')],
  ] : [];
  const t = (p && p.timings) || {};

  return (
    <div className="ui-v2 w-full min-w-0 overflow-x-hidden bg-cream pb-16 sm:pb-20">
      <PageHero
        id="panchang-title"
        image="/assets/img/panchang-banner.webp"
        kicker="Aaj ka Panchang · आज का पंचांग"
        lead="Today’s Vedic"
        highlight="panchang"
        sub="Tithi, nakshatra, yog, karan, sunrise and sunset, Rahu Kaal, choghadiya and shubh muhurat for the day."
      >
        <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
          <Button href="#panchang-day" onClick={(e) => { e.preventDefault(); document.getElementById('panchang-day')?.scrollIntoView({ behavior: 'smooth' }); }} size="lg" icon="calendar" arrow className="w-full sm:w-auto">See today’s panchang</Button>
          <Button to="/bhakti/festivals" variant="gold" size="lg" icon="diya" className="w-full sm:w-auto [&_svg:first-of-type]:text-honey-500">Festivals & vrat</Button>
        </div>
      </PageHero>
      <TrustStrip items={[['planet', 'Tithi & nakshatra', 'With time remaining'], ['sun', 'Rahu Kaal & muhurat', 'Good and bad times'], ['calendar', 'Any date', 'Move day by day']]} />

      {/* ---------- date bar ---------- */}
      <section id="panchang-day" className={`${container} mt-12 scroll-mt-24 sm:mt-16`}>
        <div className="relative isolate flex flex-col items-center gap-4 overflow-hidden rounded-[24px] bg-[radial-gradient(120%_140%_at_10%_0%,#2F6B1A,#123009)] px-5 py-5 text-white sm:flex-row sm:justify-between sm:px-7">
          <ZodiacChakra className="pointer-events-none absolute -right-14 -top-16 -z-10 h-56 w-56 text-honey-300/20 motion-safe:animate-[spin_160s_linear_infinite]" />
          <div className="text-center sm:text-left">
            <p className="m-0 text-[13px] font-semibold uppercase tracking-[0.12em] text-honey-200">{date === today ? 'Today' : 'Selected date'}</p>
            <p className="m-0 mt-1 font-serif text-[24px] font-bold text-white sm:text-[28px]">{p ? p.formatted_date : ' '}</p>
            <p className="m-0 mt-0.5 flex items-center justify-center gap-1.5 text-[13.5px] text-white/65 sm:justify-start"><Icon name="home" className="h-3.5 w-3.5" strokeWidth={2} />Calculated for New Delhi</p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setDate(shift(date, -1))} aria-label="Previous day" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20 transition hover:bg-white hover:text-leaf-900"><Icon name="chevronLeft" className="h-5 w-5" strokeWidth={2.2} /></button>
            <label className="relative">
              <span className="sr-only">Choose a date</span>
              <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)}
                className="h-11 cursor-pointer rounded-full border-0 bg-white px-4 text-[15px] font-semibold text-leaf-900 outline-none focus-visible:!outline-none" />
            </label>
            <button type="button" onClick={() => setDate(shift(date, 1))} aria-label="Next day" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20 transition hover:bg-white hover:text-leaf-900"><Icon name="chevronRight" className="h-5 w-5" strokeWidth={2.2} /></button>
            {date !== today && <button type="button" onClick={() => setDate(today)} className="rounded-full bg-honey-300 px-4 py-2.5 text-[14px] font-bold text-leaf-900 transition hover:bg-white">Today</button>}
          </div>
        </div>
      </section>

      <div className={`${container} mt-6`} aria-live="polite">
        {state.error ? (
          <div className={`${card} py-10 text-center`}>
            <p className="m-0 text-[15.5px] text-stone-600">We could not load the panchang right now.</p>
            <Button variant="outline" className="mt-4" onClick={() => setReload((n) => n + 1)}>Try again</Button>
          </div>
        ) : !p || state.loading ? (
          <div className="flex flex-col items-center gap-3 py-16 text-[15px] text-stone-500" role="status">
            <ZodiacChakra className="h-12 w-12 text-honey-500 motion-safe:animate-[spin_8s_linear_infinite]" />Calculating the panchang…
          </div>
        ) : (
          <div key={date} className="space-y-10 motion-safe:animate-[popIn_0.45s_cubic-bezier(0.22,1,0.36,1)_both]">
            {p.vrat_and_parv && (
              <div className="flex items-center gap-3 rounded-2xl bg-[linear-gradient(120deg,#FFFDF3,#FBEFC9)] px-4 py-3.5 ring-1 ring-inset ring-honey-200">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-honey-700 ring-1 ring-honey-200"><Icon name="diya" className="h-5 w-5" strokeWidth={1.9} /></span>
                <p className="m-0 text-[15.5px] font-semibold text-leaf-900">{String(p.vrat_and_parv).replace(/^[^A-Za-zऀ-ॿ]+/, '')}</p>
              </div>
            )}

            {/* five limbs */}
            <section>
              <Heading eyebrow="Pancha anga" title="The five limbs of the day" />
              <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
                {core.map(([icon, label, value, sub, remaining]) => (
                  <div key={label} className={`${card} !p-4 sm:!p-5 ${label === 'Vaar' ? 'col-span-2 lg:col-span-1' : ''}`}>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] text-honey-700 ring-1 ring-honey-200"><Icon name={icon} className="h-5 w-5" strokeWidth={1.8} /></span>
                    <p className="m-0 mt-3 text-[12.5px] font-bold uppercase tracking-[0.1em] text-honey-700">{label}</p>
                    <p className="m-0 mt-1 text-[16.5px] font-bold leading-snug text-leaf-900">{value || '—'}</p>
                    {sub && <p className="m-0 mt-1 text-[13px] leading-snug text-stone-500">{sub}</p>}
                    {remaining != null && <Meter value={remaining} />}
                  </div>
                ))}
              </div>
            </section>

            {/* timings */}
            <section>
              <Heading eyebrow="Timings" title="Sun, shubh and ashubh times" />
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ['sun', 'Sunrise', t.sunrise, null, 'leaf'],
                  ['sun', 'Sunset', t.sunset, null, 'leaf'],
                  ['check', 'Abhijit Muhurat', t.abhijit_muhurat && `${t.abhijit_muhurat.start} – ${t.abhijit_muhurat.end}`, 'Most auspicious time of the day', 'good'],
                  ['alert', 'Rahu Kaal', t.rahu_kaal && `${t.rahu_kaal.start} – ${t.rahu_kaal.end}`, 'Avoid starting new work', 'bad'],
                ].map(([icon, label, value, hint, tone]) => (
                  <div key={label} className={`flex items-center gap-3.5 rounded-[20px] p-4 ring-1 ring-inset ${tone === 'good' ? 'bg-leaf-50 ring-leaf-200' : tone === 'bad' ? 'bg-rose-50 ring-rose-200' : 'bg-white ring-cream-line'}`}>
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone === 'good' ? 'bg-leaf-600 text-white' : tone === 'bad' ? 'bg-rose-500 text-white' : 'bg-honey-100 text-honey-700'}`}><Icon name={icon} className="h-5 w-5" strokeWidth={1.9} /></span>
                    <div className="min-w-0">
                      <p className="m-0 text-[13px] font-semibold text-stone-500">{label}</p>
                      <p className="m-0 text-[17px] font-bold text-leaf-900">{value || '—'}</p>
                      {hint && <p className="m-0 text-[12.5px] text-stone-500">{hint}</p>}
                    </div>
                  </div>
                ))}
              </div>
              {t.yamaganda && <p className="m-0 mt-3 text-[14px] text-stone-500">Yamaganda: <b className="text-leaf-900">{t.yamaganda.start} – {t.yamaganda.end}</b></p>}
            </section>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* choghadiya */}
              {Array.isArray(p.choghadiya_day) && p.choghadiya_day.length > 0 && (
                <section className={card}>
                  <Heading eyebrow="Choghadiya" title="Day choghadiya" />
                  <ul className="m-0 mt-4 list-none divide-y divide-cream-line p-0">
                    {p.choghadiya_day.map((c) => {
                      const good = /shubh|amrit|labh/i.test(`${c.type} ${c.name}`);
                      const bad = /ashubh|rog|kaal|udveg/i.test(`${c.type} ${c.name}`);
                      return (
                        <li key={c.slot} className="flex items-center justify-between gap-3 py-3">
                          <span className="min-w-0">
                            <span className="block text-[15px] font-bold text-leaf-900">{c.name}</span>
                            <span className="block truncate text-[13px] text-stone-500">{c.quality}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-2">
                            <span className="text-[13.5px] font-semibold text-stone-600">{c.slot}</span>
                            <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-bold ${good && !bad ? 'bg-leaf-50 text-leaf-700 ring-1 ring-inset ring-leaf-200' : bad ? 'bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-200' : 'bg-honey-50 text-honey-700 ring-1 ring-inset ring-honey-200'}`}>{c.type}</span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}

              {/* shubh muhurat */}
              {Array.isArray(p.shubh_muhurats) && p.shubh_muhurats.length > 0 && (
                <section className={card}>
                  <Heading eyebrow="Shubh muhurat" title="Good times for important work" />
                  <ul className="m-0 mt-4 list-none space-y-3 p-0">
                    {p.shubh_muhurats.map((m) => (
                      <li key={m.category} className="rounded-2xl bg-cream/70 p-4 ring-1 ring-inset ring-cream-line">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[15px] font-bold text-leaf-900">{m.category}</span>
                          <span className="rounded-full bg-leaf-50 px-2.5 py-0.5 text-[12px] font-bold text-leaf-700 ring-1 ring-inset ring-leaf-200">{m.status}</span>
                        </div>
                        <p className="m-0 mt-1.5 flex items-center gap-1.5 text-[14px] font-semibold text-honey-700"><Icon name="sun" className="h-4 w-4" strokeWidth={2} />{m.ideal_timing}</p>
                        {m.guideline && <p className="m-0 mt-1 text-[13.5px] leading-snug text-stone-500">{m.guideline}</p>}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            {/* hora */}
            {Array.isArray(p.horas) && p.horas.length > 0 && (
              <section>
                <Heading eyebrow="Hora" title="Planetary hours" />
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  {p.horas.map((h) => (
                    <div key={h.hora} className={`rounded-2xl p-3.5 text-center ring-1 ring-inset ${h.is_benefic ? 'bg-white ring-leaf-200' : 'bg-white ring-cream-line'}`}>
                      <p className="m-0 text-[12.5px] text-stone-500">{h.hora}</p>
                      <p className="m-0 mt-1 text-[15px] font-bold text-leaf-900">{h.lord}</p>
                      <span className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[11.5px] font-bold ${h.is_benefic ? 'bg-leaf-50 text-leaf-700' : 'bg-stone-100 text-stone-500'}`}>{h.is_benefic ? 'Benefic' : 'Neutral'}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
