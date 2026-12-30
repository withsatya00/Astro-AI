import React, { useEffect, useRef, useState } from 'react';
import useLang from '../../utils/useLang.js';
import Icon from '../../components/ui/Icon.jsx';
import KundliChart, { planetLabel } from './tools/KundliChart.jsx';
import { ReportPage, ReportHeading, ReportHolder } from './tools/ReportPage.jsx';
import { downloadReportPdf, fileSafe } from './tools/pdf.js';
import {
  container, cardCls, ToolHero, BirthFields, validateBirth, SubmitButton, PdfButton, ResultTabs, Panel, ConsultBanner, Segmented, scrollToId,
} from './tools/ToolUI.jsx';

// Janam Kundli: birth details in, the full chart from /api/v1/calculators/full-kundli out,
// shown as a dashboard and downloadable as a 4-page PDF.

const PLANET_HI = { Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध', Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु' };
const planetName = (en, isHi) => (isHi ? PLANET_HI[en] || en : en);

const niceDate = (iso, isHi) => {
  const d = iso ? new Date(`${iso}T00:00:00`) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString(isHi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : iso || '';
};
const niceTime = (t) => {
  const [h, m] = String(t || '').split(':').map(Number);
  if (Number.isNaN(h)) return t || '';
  return `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
const yearsOf = (iso) => (iso ? new Date(iso).getFullYear() : '');

// Elapsed share of the running dasha, 0-100.
const dashaProgress = (d) => {
  const s = new Date(d?.start_date).getTime(); const e = new Date(d?.end_date).getTime();
  if (!s || !e || e <= s) return 0;
  return Math.min(100, Math.max(0, ((Date.now() - s) / (e - s)) * 100));
};

const tone = (dignity = '') => (/उच्च|स्वगृही|Exalted|Own/i.test(dignity) ? 'bg-leaf-50 text-leaf-800 ring-leaf-200'
  : /नीच|Debilitated/i.test(dignity) ? 'bg-rose-50 text-rose-700 ring-rose-200'
  : /वक्री|Retro/i.test(dignity) ? 'bg-sky-50 text-sky-800 ring-sky-200'
  : 'bg-honey-50 text-honey-700 ring-honey-200');

export default function JanamKundliPage() {
  const lang = useLang();
  const isHi = lang === 'hi';
  const [form, setForm] = useState({ name: '', gender: 'Male', dob: '', tob: '', place: '' });
  const set = Object.fromEntries(Object.keys(form).map((k) => [k, (val) => setForm((f) => ({ ...f, [k]: val }))]));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [apiError, setApiError] = useState('');
  const [data, setData] = useState(null);
  const [chart, setChart] = useState('d1');
  const [tab, setTab] = useState('planets');
  const reportRef = useRef(null);

  useEffect(() => { document.title = `${isHi ? 'जन्म कुण्डली' : 'Janam Kundli'} | Astro Jyotish`; }, [isHi]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, []);

  const submit = async (e) => {
    e.preventDefault();
    const errs = validateBirth(form, isHi);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true); setApiError('');
    try {
      const res = await fetch('/api/v1/calculators/full-kundli', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name.trim(), date_of_birth: form.dob, time_of_birth: form.tob, city: form.place.trim(), gender: form.gender }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(typeof out.detail === 'string' ? out.detail : (isHi ? 'कुण्डली नहीं बन सकी। कृपया विवरण जाँचें।' : 'Could not make the kundli. Please check the details.'));
      setData(out); setTab('planets'); setChart('d1');
      scrollToId('kundli-result');
    } catch (err) {
      setApiError(err.message || (isHi ? 'सर्वर से संपर्क नहीं हो सका।' : 'Could not reach the server.'));
    }
    setBusy(false);
  };

  const formCard = (
    <form onSubmit={submit} noValidate className={`${cardCls} relative overflow-hidden p-5 sm:p-7`}>
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-[linear-gradient(90deg,#6DB032,#D9A441,#6DB032)]" />
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white shadow-[0_10px_20px_-10px_rgba(76,128,8,0.9)]"><Icon name="kundli" className="h-6 w-6" strokeWidth={1.8} /></span>
        <div>
          <h2 className="!m-0 font-serif !text-[23px] !font-bold !text-leaf-900">{isHi ? 'जन्म विवरण भरें' : 'Enter birth details'}</h2>
          <p className="m-0 text-[14px] text-stone-500">{isHi ? 'सटीक समय से सटीक कुण्डली बनती है' : 'An exact time gives an exact chart'}</p>
        </div>
      </div>
      <BirthFields idp="jk" isHi={isHi} v={form} set={set} errors={errors} />
      {apiError && <p role="alert" className="m-0 mt-4 flex items-start gap-2 rounded-2xl bg-rose-50 p-3.5 text-[14.5px] font-medium text-rose-800 ring-1 ring-inset ring-rose-200"><Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />{apiError}</p>}
      <div className="mt-6"><SubmitButton busy={busy} icon="kundli">{busy ? (isHi ? 'कुण्डली बन रही है…' : 'Making your kundli…') : (isHi ? 'मेरी कुण्डली बनाएँ' : 'Make my kundli')}</SubmitButton></div>
      <p className="m-0 mt-3 flex items-center justify-center gap-1.5 text-[13px] text-stone-500"><Icon name="lock" className="h-3.5 w-3.5" strokeWidth={2} />{isHi ? 'आपका विवरण सुरक्षित है और कहीं साझा नहीं होता' : 'Your details stay private'}</p>
    </form>
  );

  return (
    <div className="ui-v2 w-full overflow-x-clip bg-cream pb-16" lang={lang} translate="no">
      <ToolHero
        isHi={isHi}
        kicker={isHi ? 'निःशुल्क वैदिक जन्म कुण्डली' : 'Free Vedic birth chart'}
        lead={isHi ? 'अपनी सम्पूर्ण' : 'Your complete'}
        highlight={isHi ? 'जन्म कुण्डली' : 'Janam Kundli'}
        sub={isHi ? 'लग्न व नवमांश चक्र, ग्रह स्थिति, बारह भाव, योग-दोष, विंशोत्तरी दशा और उपाय, सब एक जगह। PDF में डाउनलोड भी करें।' : 'Lagna and Navamsha charts, planet positions, the twelve houses, yogas and doshas, Vimshottari dasha and remedies, all in one place, with a PDF to keep.'}
        points={[
          ['kundli', isHi ? 'उत्तर भारतीय लग्न (D1) व नवमांश (D9) चक्र' : 'North Indian Lagna (D1) & Navamsha (D9) charts'],
          ['orbit', isHi ? '9 ग्रहों की राशि, अंश, नक्षत्र व अवस्था' : 'Sign, degree, nakshatra and state of 9 planets'],
          ['text', isHi ? 'सुंदर 4 पेज की PDF रिपोर्ट' : 'A clean 4-page PDF report'],
        ]}
        aside={formCard}
      />

      {data && (
        <div id="kundli-result" className={`${container} mt-10 scroll-mt-24 space-y-6 sm:mt-12`}>
          <ProfileBar data={data} isHi={isHi} onPdf={() => downloadReportPdf(reportRef.current, `Janam-Kundli-${fileSafe(data.devotee_name)}.pdf`)} onReset={() => { setData(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
            <Panel icon="kundli" title={isHi ? 'जन्म चक्र' : 'Birth chart'} sub={chart === 'd1' ? (isHi ? 'लग्न कुण्डली (D1)' : 'Lagna chart (D1)') : (isHi ? 'नवमांश कुण्डली (D9)' : 'Navamsha chart (D9)')}
              aside={<div className="w-[250px]"><Segmented size="sm" value={chart} onChange={setChart} label="Chart" options={[['d1', isHi ? 'लग्न D1' : 'Lagna D1'], ['d9', isHi ? 'नवमांश D9' : 'Navamsha D9']]} /></div>}>
              <div key={chart} className="mx-auto max-w-[440px] motion-safe:animate-[popIn_0.4s_ease-out]">
                <KundliChart houses={(chart === 'd1' ? data.charts?.d1_lagna : data.charts?.d9_navamsha)?.houses} isHi={isHi} />
              </div>
              <p className="m-0 mt-4 text-center text-[13.5px] text-stone-500">{isHi ? 'संख्या = राशि क्रमांक · R = वक्री ग्रह · हरा भाग = लग्न' : 'Numbers are sign numbers · R = retrograde · green house = Lagna'}</p>
            </Panel>

            <Panel icon="sun" title={isHi ? 'मुख्य बातें' : 'Key facts'} sub={isHi ? 'जन्म के समय का पंचांग' : 'Panchang at the time of birth'}>
              <dl className="m-0 grid grid-cols-2 gap-3">
                {keyFacts(data, isHi).map(([k, val, icon], i) => (
                  <div key={k} style={{ animationDelay: `${i * 50}ms` }} className="group rounded-2xl bg-[linear-gradient(180deg,#FFFFFF,#FBF7EA)] p-3.5 ring-1 ring-inset ring-cream-line transition hover:-translate-y-0.5 hover:ring-honey-300 motion-safe:animate-[popIn_0.5s_ease-out_backwards]">
                    <dt className="flex items-center gap-1.5 text-[12.5px] font-semibold uppercase tracking-[0.06em] text-stone-500 [&:lang(hi)]:tracking-normal"><Icon name={icon} className="h-3.5 w-3.5 text-honey-600" strokeWidth={2} />{k}</dt>
                    <dd className="m-0 mt-1 text-[15.5px] font-bold leading-snug text-leaf-900">{val || '—'}</dd>
                  </div>
                ))}
              </dl>
            </Panel>
          </div>

          <ResultTabs active={tab} onChange={setTab} tabs={[
            ['planets', isHi ? 'ग्रह स्थिति' : 'Planets', 'orbit'],
            ['houses', isHi ? '12 भाव' : '12 Houses', 'grid'],
            ['yogas', isHi ? 'योग व दोष' : 'Yogas & doshas', 'sparkle'],
            ['dasha', isHi ? 'दशा' : 'Dasha', 'calendar'],
            ['remedies', isHi ? 'उपाय' : 'Remedies', 'gem'],
          ]} />

          <div key={tab} className="motion-safe:animate-[popIn_0.4s_ease-out]">
            {tab === 'planets' && <PlanetsView data={data} isHi={isHi} />}
            {tab === 'houses' && <HousesView data={data} isHi={isHi} />}
            {tab === 'yogas' && <YogasView data={data} isHi={isHi} />}
            {tab === 'dasha' && <DashaView data={data} isHi={isHi} />}
            {tab === 'remedies' && <RemediesView data={data} isHi={isHi} />}
          </div>

          <ConsultBanner isHi={isHi} />
          <ReportHolder innerRef={reportRef}><KundliReport data={data} isHi={isHi} /></ReportHolder>
        </div>
      )}
    </div>
  );
}

function keyFacts(d, isHi) {
  const L = d.lagna_info || {}; const P = d.panchanga || {};
  return [
    [isHi ? 'लग्न' : 'Ascendant', isHi ? `${L.ascendant_sign} · ${L.ascendant_degree}` : `${L.ascendant_sign_en} · ${L.ascendant_degree}`, 'sun'],
    [isHi ? 'चंद्र राशि' : 'Moon sign', isHi ? L.moon_sign : L.moon_sign_en, 'planet'],
    [isHi ? 'नक्षत्र' : 'Nakshatra', P.nakshatra, 'star'],
    [isHi ? 'नक्षत्र स्वामी' : 'Nakshatra lord', planetName(P.nakshatra_lord, isHi), 'orbit'],
    [isHi ? 'नवमांश लग्न' : 'Navamsha lagna', isHi ? L.navamsha_lagna : L.navamsha_lagna_en, 'kundli'],
    [isHi ? 'तिथि' : 'Tithi', P.tithi, 'calendar'],
    [isHi ? 'पक्ष' : 'Paksha', P.paksha, 'waves'],
    [isHi ? 'योग' : 'Yoga', P.yoga, 'sparkle'],
    [isHi ? 'करण' : 'Karana', P.karana, 'hash'],
    [isHi ? 'सूर्योदय / सूर्यास्त' : 'Sunrise / sunset', `${niceTime(P.sunrise)} / ${niceTime(P.sunset)}`, 'sun'],
  ];
}

function ProfileBar({ data, isHi, onPdf, onReset }) {
  const L = data.lagna_info || {};
  return (
    <section className="relative isolate overflow-hidden rounded-[28px] bg-[radial-gradient(120%_140%_at_0%_0%,#3E7A1E_0%,#1F4A12_55%,#173A0E_100%)] p-5 text-white shadow-[0_30px_60px_-34px_rgba(24,62,17,0.9)] sm:p-7">
      <svg viewBox="0 0 100 100" className="pointer-events-none absolute -right-16 -top-16 -z-10 h-72 w-72 text-honey-300/20 motion-safe:animate-[spinSlow_90s_linear_infinite]" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="50" cy="50" r="30" strokeWidth="0.6" /><circle cx="50" cy="50" r="44" strokeWidth="0.5" strokeDasharray="2 3" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M50 6v10" strokeWidth="0.6" transform={`rotate(${i * 30} 50 50)`} />)}
      </svg>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(160deg,#F3D27A,#C9962F)] font-serif text-[28px] font-bold text-leaf-900 ring-4 ring-white/15">{(data.devotee_name || '?').trim().charAt(0).toUpperCase()}</span>
          <div className="min-w-0">
            <p className="m-0 text-[13px] font-bold uppercase tracking-[0.12em] text-honey-200 [&:lang(hi)]:tracking-normal">{isHi ? 'जन्म कुण्डली' : 'Janam Kundli of'}</p>
            <h2 className="!m-0 font-serif !text-[26px] !font-bold !leading-tight !text-white sm:!text-[32px]">{data.devotee_name}</h2>
            <p className="m-0 mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[14.5px] text-white/80">
              <span className="flex items-center gap-1.5"><Icon name="calendar" className="h-4 w-4 text-honey-200" strokeWidth={2} />{niceDate(data.date_of_birth, isHi)}</span>
              <span className="flex items-center gap-1.5"><Icon name="sun" className="h-4 w-4 text-honey-200" strokeWidth={2} />{niceTime(data.time_of_birth)}</span>
              <span className="flex items-center gap-1.5"><Icon name="globe" className="h-4 w-4 text-honey-200" strokeWidth={2} />{data.city}</span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {[[isHi ? 'लग्न' : 'Lagna', isHi ? L.ascendant_sign : L.ascendant_sign_en], [isHi ? 'राशि' : 'Rashi', isHi ? L.moon_sign : L.moon_sign_en], [isHi ? 'नक्षत्र' : 'Nakshatra', (data.panchanga?.nakshatra || '').split(' (')[0]]].map(([k, val]) => (
            <span key={k} className="rounded-2xl bg-white/10 px-4 py-2 ring-1 ring-inset ring-white/15">
              <span className="block text-[12px] text-honey-200">{k}</span><b className="text-[16px]">{val}</b>
            </span>
          ))}
        </div>
      </div>
      <div className="mt-6 flex flex-col gap-3 border-t border-white/15 pt-5 sm:flex-row">
        <PdfButton isHi={isHi} onDownload={onPdf} className="w-full sm:w-auto" />
        <button type="button" onClick={onReset} className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-white/10 px-6 text-[15.5px] font-semibold text-white ring-1 ring-inset ring-white/25 transition hover:bg-white hover:text-leaf-900">
          <Icon name="plus" className="h-[18px] w-[18px]" strokeWidth={2.2} />{isHi ? 'नई कुण्डली बनाएँ' : 'Make another kundli'}
        </button>
      </div>
    </section>
  );
}

function PlanetsView({ data, isHi }) {
  const rows = data.grahas_table || [];
  return (
    <Panel icon="orbit" title={isHi ? 'ग्रह स्पष्ट' : 'Planet positions'} sub={isHi ? 'जन्म के समय हर ग्रह कहाँ था' : 'Where each planet stood at birth'}>
      <div className="hidden overflow-hidden rounded-2xl ring-1 ring-inset ring-cream-line md:block">
        <table className="w-full border-collapse text-left text-[15px]">
          <thead className="bg-cream text-[13px] uppercase tracking-[0.06em] text-stone-500 [&:lang(hi)]:tracking-normal">
            <tr>{(isHi ? ['ग्रह', 'राशि', 'अंश', 'भाव', 'नक्षत्र', 'अवस्था'] : ['Planet', 'Sign', 'Degree', 'House', 'Nakshatra', 'State']).map((h) => <th key={h} className="px-4 py-3 font-bold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((g) => {
              const p = planetLabel(g.name, isHi);
              return (
                <tr key={g.name} className="border-t border-cream-line transition hover:bg-cream/50">
                  <td className="px-4 py-3"><span className="flex items-center gap-2.5 font-bold text-leaf-900"><span className="flex h-8 w-8 items-center justify-center rounded-full text-[12.5px] font-bold text-white" style={{ background: p.color }}>{p.text}</span>{isHi ? g.name.replace(/\s*\(.*\)/, '') : g.english}</span></td>
                  <td className="px-4 py-3 text-stone-700">{isHi ? g.sign : g.sign_en}</td>
                  <td className="px-4 py-3 font-mono text-[14px] text-stone-600">{g.degree}</td>
                  <td className="px-4 py-3"><span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-leaf-50 px-2 text-[13.5px] font-bold text-leaf-800 ring-1 ring-inset ring-leaf-100">{g.house}</span></td>
                  <td className="px-4 py-3 text-stone-700">{g.nakshatra} <span className="text-stone-400">· {g.pada}</span></td>
                  <td className="px-4 py-3"><span className={`inline-block rounded-full px-2.5 py-1 text-[13px] font-semibold ring-1 ring-inset ${tone(g.dignity)}`}>{g.dignity}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 md:hidden">
        {rows.map((g) => {
          const p = planetLabel(g.name, isHi);
          return (
            <article key={g.name} className="rounded-2xl bg-cream/50 p-4 ring-1 ring-inset ring-cream-line">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2.5 text-[16px] font-bold text-leaf-900"><span className="flex h-9 w-9 items-center justify-center rounded-full text-[13px] font-bold text-white" style={{ background: p.color }}>{p.text}</span>{isHi ? g.name.replace(/\s*\(.*\)/, '') : g.english}</span>
                <span className="rounded-full bg-white px-2.5 py-1 text-[13px] font-bold text-leaf-800 ring-1 ring-inset ring-cream-line">{isHi ? 'भाव' : 'House'} {g.house}</span>
              </div>
              <p className="m-0 mt-2.5 text-[14.5px] text-stone-700">{isHi ? g.sign : g.sign_en} · <span className="font-mono text-[13.5px]">{g.degree}</span></p>
              <p className="m-0 mt-0.5 text-[14px] text-stone-500">{g.nakshatra} · {isHi ? 'चरण' : 'pada'} {g.pada}</p>
              <span className={`mt-2.5 inline-block rounded-full px-2.5 py-1 text-[12.5px] font-semibold ring-1 ring-inset ${tone(g.dignity)}`}>{g.dignity}</span>
            </article>
          );
        })}
      </div>
    </Panel>
  );
}

function HousesView({ data, isHi }) {
  const [open, setOpen] = useState(null);
  return (
    <Panel icon="grid" title={isHi ? 'द्वादश भाव' : 'The twelve houses'} sub={isHi ? 'हर भाव जीवन के एक क्षेत्र को दर्शाता है' : 'Each house speaks for one area of life'}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(data.bhavas_reading || []).map((b, i) => {
          const isOpen = open === b.house_number;
          return (
            <article key={b.house_number} style={{ animationDelay: `${i * 40}ms` }} className="group flex flex-col rounded-[20px] bg-[linear-gradient(180deg,#FFFFFF,#FBF7EA)] p-4 ring-1 ring-inset ring-cream-line transition hover:-translate-y-1 hover:shadow-[0_18px_34px_-26px_rgba(185,139,39,0.9)] hover:ring-honey-300 motion-safe:animate-[popIn_0.5s_ease-out_backwards]">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#6DB032,#4C8008)] font-serif text-[18px] font-bold text-white shadow-[0_8px_16px_-8px_rgba(76,128,8,0.9)]">{b.house_number}</span>
                <div className="min-w-0">
                  <h3 className="!m-0 font-serif !text-[17px] !font-bold !leading-snug !text-leaf-900">{b.sanskrit_name}</h3>
                  <p className="m-0 mt-0.5 text-[13.5px] text-stone-500">{isHi ? b.sign : b.sign_en} · {isHi ? 'स्वामी' : 'lord'} {b.sign_lord}</p>
                </div>
              </div>
              <p className="m-0 mt-3 text-[13.5px] font-medium text-honey-700">{b.signifies}</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {(b.planets || []).length ? b.planets.map((p) => { const l = planetLabel(p, isHi); return <span key={p} className="rounded-full px-2.5 py-0.5 text-[12.5px] font-bold text-white" style={{ background: l.color }}>{p}</span>; })
                  : <span className="rounded-full bg-cream px-2.5 py-0.5 text-[12.5px] text-stone-500">{isHi ? 'कोई ग्रह नहीं' : 'No planet'}</span>}
              </div>
              <p className={`m-0 mt-3 text-[14.5px] leading-relaxed text-stone-700 ${isOpen ? '' : 'line-clamp-3'}`}>{b.phalit}</p>
              <button type="button" onClick={() => setOpen(isOpen ? null : b.house_number)} className="mt-1.5 flex w-fit cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-[14px] font-bold text-leaf-700 hover:text-leaf-900">
                {isOpen ? (isHi ? 'कम दिखाएं' : 'Show less') : (isHi ? 'पूरा पढ़ें' : 'Read more')}<Icon name="chevron" className={`h-4 w-4 transition ${isOpen ? 'rotate-180' : ''}`} strokeWidth={2.2} />
              </button>
            </article>
          );
        })}
      </div>
    </Panel>
  );
}

function YogasView({ data, isHi }) {
  const kuja = data.kuja_dosha || {}; const ss = data.sade_sati || {};
  const strengthTone = (s) => (/high/i.test(s) ? 'bg-leaf-600 text-white' : /medium|moderate/i.test(s) ? 'bg-honey-300 text-leaf-900' : 'bg-cream text-stone-600');
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <Panel icon="sparkle" title={isHi ? 'शुभ योग' : 'Yogas in your chart'} sub={isHi ? `${(data.yogas_detected || []).length} योग मिले` : `${(data.yogas_detected || []).length} yogas found`}>
        <div className="space-y-3">
          {(data.yogas_detected || []).map((y) => (
            <article key={y.yoga_name} className="flex gap-3.5 rounded-2xl bg-leaf-50/50 p-4 ring-1 ring-inset ring-leaf-100 transition hover:ring-leaf-300">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-leaf-700 ring-1 ring-leaf-200"><Icon name="star" className="h-5 w-5" strokeWidth={1.9} /></span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="!m-0 font-serif !text-[17.5px] !font-bold !text-leaf-900">{y.yoga_name}</h3>
                  {y.strength && <span className={`rounded-full px-2 py-0.5 text-[12px] font-bold ${strengthTone(y.strength)}`}>{y.strength}</span>}
                </div>
                <p className="m-0 mt-0.5 text-[13px] text-stone-500">{[y.category, y.planet, y.house ? `${isHi ? 'भाव' : 'House'} ${y.house}` : ''].filter(Boolean).join(' · ')}</p>
                <p className="m-0 mt-1.5 text-[14.5px] leading-relaxed text-stone-700">{y.description}</p>
              </div>
            </article>
          ))}
          {!(data.yogas_detected || []).length && <p className="m-0 text-[15px] text-stone-600">{isHi ? 'कोई विशेष योग नहीं मिला।' : 'No special yoga was found.'}</p>}
        </div>
      </Panel>
      <div className="space-y-6">
        <Panel icon="flame" title={isHi ? 'मांगलिक दोष' : 'Manglik dosha'}>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[14px] font-bold ring-1 ring-inset ${kuja.has_kuja_dosha ? 'bg-rose-50 text-rose-700 ring-rose-200' : 'bg-leaf-50 text-leaf-800 ring-leaf-200'}`}>
            <Icon name={kuja.has_kuja_dosha ? 'alert' : 'check'} className="h-4 w-4" strokeWidth={2.2} />{kuja.has_kuja_dosha ? (isHi ? 'मांगलिक' : 'Manglik') : (isHi ? 'मांगलिक नहीं' : 'Not Manglik')}
          </span>
          <p className="m-0 mt-3 text-[15px] leading-relaxed text-stone-700">
            {kuja.has_kuja_dosha
              ? (isHi ? `मंगल ${kuja.mars_house}वें भाव में है। विवाह से पहले कुण्डली मिलान अवश्य कराएँ।` : `Mars sits in house ${kuja.mars_house} (${kuja.mars_sign}). Have the charts matched before marriage.`)
              : (isHi ? 'मंगल दोष नहीं बनता।' : 'Mars does not form the dosha in this chart.')}
          </p>
          {(kuja.cancellations || []).length > 0 && <p className="m-0 mt-2 text-[14px] text-leaf-700">{kuja.cancellations.join(' · ')}</p>}
        </Panel>
        <Panel icon="planet" title={isHi ? 'शनि साढ़ेसाती' : 'Shani Sade Sati'}>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[14px] font-bold ring-1 ring-inset ${ss.is_active ? 'bg-honey-50 text-honey-700 ring-honey-200' : 'bg-leaf-50 text-leaf-800 ring-leaf-200'}`}>
            <Icon name={ss.is_active ? 'alert' : 'check'} className="h-4 w-4" strokeWidth={2.2} />{ss.phase}
          </span>
          <p className="m-0 mt-3 text-[15px] leading-relaxed text-stone-700">{ss.description}</p>
          <p className="m-0 mt-2 text-[13.5px] text-stone-500">{isHi ? 'शनि अभी' : 'Saturn now in'} {ss.current_saturn_sign} · {isHi ? 'जन्म चंद्र' : 'natal Moon in'} {ss.natal_moon_sign}</p>
        </Panel>
      </div>
    </div>
  );
}

function DashaView({ data, isHi }) {
  const cur = data.current_dasha || {};
  const pct = dashaProgress(cur);
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <section className="relative isolate overflow-hidden rounded-[26px] bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] p-6 ring-1 ring-inset ring-honey-200 sm:p-7">
        <p className="m-0 text-[13px] font-bold uppercase tracking-[0.1em] text-honey-700 [&:lang(hi)]:tracking-normal">{isHi ? 'अभी चल रही महादशा' : 'Running mahadasha'}</p>
        <p className="m-0 mt-2 font-serif text-[40px] font-bold leading-none text-leaf-900">{planetName(cur.active_planet, isHi)}</p>
        <p className="m-0 mt-2 text-[15px] text-stone-700">{niceDate(cur.start_date, isHi)} → {niceDate(cur.end_date, isHi)}</p>
        <div className="mt-6">
          <div className="flex justify-between text-[13.5px] font-semibold text-stone-600"><span>{isHi ? 'बीत चुका' : 'Elapsed'}</span><span>{Math.round(pct)}%</span></div>
          <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-white ring-1 ring-inset ring-honey-200">
            <div className="h-full rounded-full bg-[linear-gradient(90deg,#6DB032,#4C8008)] transition-[width] duration-1000" style={{ width: `${pct}%` }} />
          </div>
          <p className="m-0 mt-2 text-[14px] text-stone-600">{cur.duration_years} {isHi ? 'वर्ष की दशा' : 'year period'}</p>
        </div>
      </section>
      <Panel icon="calendar" title={isHi ? 'विंशोत्तरी दशा क्रम' : 'Vimshottari dasha sequence'}>
        <ol className="relative m-0 list-none space-y-2 p-0 before:absolute before:bottom-3 before:left-[19px] before:top-3 before:w-0.5 before:bg-cream-line">
          {(data.dashas_timeline || []).map((d) => {
            const now = d.planet === cur.active_planet && d.start_date === cur.start_date;
            const past = new Date(d.end_date).getTime() < Date.now();
            return (
              <li key={d.planet + d.start_date} className={`relative flex items-center gap-4 rounded-2xl p-2.5 pr-4 transition ${now ? 'bg-leaf-50 ring-1 ring-inset ring-leaf-200' : 'hover:bg-cream/60'}`}>
                <span className={`relative z-10 flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full ring-4 ring-white ${now ? 'bg-leaf-600 text-white' : past ? 'bg-stone-200 text-stone-500' : 'bg-honey-100 text-honey-700'}`}>
                  <Icon name={now ? 'sparkle' : past ? 'check' : 'orbit'} className="h-3.5 w-3.5" strokeWidth={2.4} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={`m-0 text-[15.5px] font-bold ${past ? 'text-stone-500' : 'text-leaf-900'}`}>{planetName(d.planet, isHi)} {isHi ? 'महादशा' : 'Mahadasha'}{now && <span className="ml-2 rounded-full bg-leaf-600 px-2 py-0.5 text-[11.5px] font-bold text-white">{isHi ? 'अभी' : 'Now'}</span>}</p>
                  <p className="m-0 text-[13.5px] text-stone-500">{yearsOf(d.start_date)} – {yearsOf(d.end_date)}</p>
                </div>
                <span className="shrink-0 text-[13.5px] font-semibold text-stone-500">{d.duration_years} {isHi ? 'वर्ष' : 'yrs'}</span>
              </li>
            );
          })}
        </ol>
      </Panel>
    </div>
  );
}

function RemediesView({ data, isHi }) {
  const r = data.remedies || {}; const g = r.gemstone || {};
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="relative isolate overflow-hidden rounded-[26px] bg-[radial-gradient(120%_140%_at_0%_0%,#3E7A1E_0%,#1F4A12_55%,#173A0E_100%)] p-6 text-white sm:p-7">
        <p className="m-0 flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.1em] text-honey-200 [&:lang(hi)]:tracking-normal"><Icon name="gem" className="h-4 w-4" strokeWidth={2} />{isHi ? 'अनुकूल रत्न' : 'Your gemstone'}</p>
        <p className="m-0 mt-2 font-serif text-[30px] font-bold leading-tight text-white">{g.stone}</p>
        <dl className="m-0 mt-5 grid grid-cols-3 gap-3">
          {[[isHi ? 'वज़न' : 'Weight', g.weight], [isHi ? 'धातु' : 'Metal', g.metal], [isHi ? 'अंगुली' : 'Finger', g.finger]].map(([k, val]) => (
            <div key={k} className="rounded-2xl bg-white/10 p-3 ring-1 ring-inset ring-white/15"><dt className="text-[12.5px] text-honey-200">{k}</dt><dd className="m-0 mt-0.5 text-[14.5px] font-semibold leading-snug">{val}</dd></div>
          ))}
        </dl>
        {g.mantra && <p className="m-0 mt-5 rounded-2xl bg-white/10 p-4 text-center font-serif text-[20px] text-honey-100 ring-1 ring-inset ring-white/15">{g.mantra}</p>}
      </section>
      <div className="grid gap-4">
        {[['lotus', isHi ? 'रुद्राक्ष' : 'Rudraksha', r.rudraksha], ['sun', isHi ? 'इष्ट मंत्र' : 'Ishta mantra', r.ishta_mantra], ['heart', isHi ? 'दान' : 'Charity', r.charity], ['sparkle', isHi ? 'शुभ रंग व अंक' : 'Lucky colour & numbers', `${r.lucky_color || ''}${r.lucky_number ? ` · ${r.lucky_number}` : ''}`]].filter(([, , v]) => v).map(([icon, k, v]) => (
          <article key={k} className={`${cardCls} flex items-start gap-4 p-5 transition hover:-translate-y-0.5`}>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] text-honey-700 ring-1 ring-honey-200"><Icon name={icon} className="h-5 w-5" strokeWidth={1.9} /></span>
            <div><h3 className="!m-0 font-serif !text-[18px] !font-bold !text-leaf-900">{k}</h3><p className="m-0 mt-1 text-[15px] leading-relaxed text-stone-700">{v}</p></div>
          </article>
        ))}
      </div>
    </div>
  );
}

// ---------- the 4-page PDF ----------
function KundliReport({ data, isHi }) {
  const L = data.lagna_info || {}; const P = data.panchanga || {}; const r = data.remedies || {}; const g = r.gemstone || {};
  const cur = data.current_dasha || {}; const kuja = data.kuja_dosha || {}; const ss = data.sade_sati || {};
  const T = isHi ? 'जन्म कुण्डली' : 'Janam Kundli';
  const sub = `${data.devotee_name} · ${niceDate(data.date_of_birth, isHi)}`;
  const total = 4;
  const fact = (k, v) => (
    <div className="rounded-xl bg-[#FBF5E3] px-3 py-2 ring-1 ring-inset ring-[#EADBB0]"><p className="m-0 text-[10.5px] font-semibold uppercase text-stone-500">{k}</p><p className="m-0 text-[13.5px] font-bold leading-snug text-leaf-900">{v || '—'}</p></div>
  );
  return (
    <>
      <ReportPage title={T} subtitle={sub} page={1} total={total}>
        <div className="text-center">
          <p className="m-0 font-serif text-[15px] text-[#A16207]">॥ श्री गणेशाय नमः ॥</p>
          <p className="m-0 mt-3 text-[12px] font-bold uppercase tracking-[0.25em] text-stone-500">{isHi ? 'वैदिक जन्म पत्रिका' : 'Vedic birth chart report'}</p>
          <h1 className="m-0 mt-1.5 font-serif text-[38px] font-bold leading-tight text-leaf-900">{data.devotee_name}</h1>
          <p className="m-0 mt-1 text-[14px] text-stone-600">{niceDate(data.date_of_birth, isHi)} · {niceTime(data.time_of_birth)} · {data.city} · {data.gender === 'Female' ? (isHi ? 'स्त्री' : 'Female') : (isHi ? 'पुरुष' : 'Male')}</p>
        </div>
        <div className="mx-auto mt-6 w-[430px]"><KundliChart houses={data.charts?.d1_lagna?.houses} isHi={isHi} /></div>
        <p className="m-0 mt-2 text-center text-[11.2px] text-stone-500">{isHi ? 'लग्न कुण्डली (D1)' : 'Lagna chart (D1)'}</p>
        <div className="mt-6 grid grid-cols-3 gap-2.5">
          {fact(isHi ? 'लग्न' : 'Ascendant', isHi ? `${L.ascendant_sign} ${L.ascendant_degree}` : `${L.ascendant_sign_en} ${L.ascendant_degree}`)}
          {fact(isHi ? 'चंद्र राशि' : 'Moon sign', isHi ? L.moon_sign : L.moon_sign_en)}
          {fact(isHi ? 'नक्षत्र' : 'Nakshatra', P.nakshatra)}
          {fact(isHi ? 'नवमांश लग्न' : 'Navamsha lagna', isHi ? L.navamsha_lagna : L.navamsha_lagna_en)}
          {fact(isHi ? 'तिथि' : 'Tithi', P.tithi)}
          {fact(isHi ? 'चल रही दशा' : 'Running dasha', `${planetName(cur.active_planet, isHi)} · ${yearsOf(cur.start_date)}–${yearsOf(cur.end_date)}`)}
        </div>
      </ReportPage>

      <ReportPage title={T} subtitle={sub} page={2} total={total}>
        <ReportHeading>{isHi ? 'जन्म चक्र' : 'Birth charts'}</ReportHeading>
        <div className="grid grid-cols-2 gap-6">
          <div><KundliChart houses={data.charts?.d1_lagna?.houses} isHi={isHi} /><p className="m-0 mt-1 text-center text-[11.5px] font-semibold text-stone-600">{isHi ? 'लग्न (D1)' : 'Lagna (D1)'}</p></div>
          <div><KundliChart houses={data.charts?.d9_navamsha?.houses} isHi={isHi} /><p className="m-0 mt-1 text-center text-[11.5px] font-semibold text-stone-600">{isHi ? 'नवमांश (D9)' : 'Navamsha (D9)'}</p></div>
        </div>
        <div className="mt-5"><ReportHeading>{isHi ? 'ग्रह स्पष्ट' : 'Planet positions'}</ReportHeading></div>
        <table className="w-full border-collapse text-left text-[12px]">
          <thead><tr className="bg-[#2F5A16] text-white">{(isHi ? ['ग्रह', 'राशि', 'अंश', 'भाव', 'नक्षत्र (चरण)', 'अवस्था'] : ['Planet', 'Sign', 'Degree', 'House', 'Nakshatra (pada)', 'State']).map((h) => <th key={h} className="px-2.5 py-1.5 font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {(data.grahas_table || []).map((gr, i) => (
              <tr key={gr.name} className={i % 2 ? 'bg-[#FBF5E3]' : 'bg-white'}>
                <td className="px-2.5 py-1.5 font-bold text-leaf-900">{isHi ? gr.name.replace(/\s*\(.*\)/, '') : gr.english}</td>
                <td className="px-2.5 py-1.5">{isHi ? gr.sign : gr.sign_en}</td>
                <td className="px-2.5 py-1.5 font-mono">{gr.degree}</td>
                <td className="px-2.5 py-1.5 text-center font-bold">{gr.house}</td>
                <td className="px-2.5 py-1.5">{gr.nakshatra} ({gr.pada})</td>
                <td className="px-2.5 py-1.5">{gr.dignity}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-5 grid grid-cols-4 gap-2">
          {fact(isHi ? 'पक्ष' : 'Paksha', P.paksha)}{fact(isHi ? 'योग' : 'Yoga', P.yoga)}{fact(isHi ? 'करण' : 'Karana', P.karana)}{fact(isHi ? 'सूर्योदय' : 'Sunrise', niceTime(P.sunrise))}
        </div>
        <p className="m-0 mt-2 text-[10.5px] text-stone-500">{isHi ? 'अयनांश' : 'Ayanamsa'}: {P.ayanamsa}</p>
      </ReportPage>

      <ReportPage title={T} subtitle={sub} page={3} total={total}>
        <ReportHeading sub={isHi ? 'हर भाव का संक्षिप्त फल' : 'A short reading of each house'}>{isHi ? 'द्वादश भाव फल' : 'The twelve houses'}</ReportHeading>
        <div className="grid grid-cols-2 gap-2.5">
          {(data.bhavas_reading || []).map((b) => (
            <div key={b.house_number} className="rounded-xl bg-[#FFFDF7] p-2.5 ring-1 ring-inset ring-[#EADBB0]">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#4C8008] text-[11.2px] font-bold text-white">{b.house_number}</span>
                <b className="text-[12.5px] text-leaf-900">{b.sanskrit_name}</b>
                <span className="ml-auto text-[10.5px] text-stone-500">{isHi ? b.sign : b.sign_en}{(b.planets || []).length ? ` · ${b.planets.join(', ')}` : ''}</span>
              </div>
              <p className="m-0 mt-1 text-[10.8px] leading-[1.45] text-stone-700">{b.phalit}</p>
            </div>
          ))}
        </div>
      </ReportPage>

      <ReportPage title={T} subtitle={sub} page={4} total={total}>
        <ReportHeading>{isHi ? 'योग' : 'Yogas'}</ReportHeading>
        <div className="grid grid-cols-2 gap-2">
          {(data.yogas_detected || []).map((y) => (
            <div key={y.yoga_name} className="rounded-xl bg-[#F3F8EA] p-2.5 ring-1 ring-inset ring-[#D7E8BF]"><b className="text-[12.5px] text-leaf-900">{y.yoga_name}</b><p className="m-0 mt-0.5 text-[10.8px] leading-snug text-stone-700">{y.description}</p></div>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-[#FFF6F4] p-3 ring-1 ring-inset ring-[#F3D3CC]"><b className="text-[12.5px] text-leaf-900">{isHi ? 'मांगलिक दोष' : 'Manglik dosha'}: {kuja.has_kuja_dosha ? (isHi ? 'हाँ' : 'Yes') : (isHi ? 'नहीं' : 'No')}</b><p className="m-0 mt-0.5 text-[10.8px] text-stone-700">{kuja.has_kuja_dosha ? (isHi ? `मंगल ${kuja.mars_house}वें भाव में।` : `Mars in house ${kuja.mars_house} (${kuja.mars_sign}).`) : (isHi ? 'दोष नहीं बनता।' : 'Not formed.')}</p></div>
          <div className="rounded-xl bg-[#FBF5E3] p-3 ring-1 ring-inset ring-[#EADBB0]"><b className="text-[12.5px] text-leaf-900">{isHi ? 'साढ़ेसाती' : 'Sade Sati'}: {ss.phase}</b><p className="m-0 mt-0.5 text-[10.8px] text-stone-700">{ss.description}</p></div>
        </div>
        <div className="mt-4"><ReportHeading>{isHi ? 'विंशोत्तरी महादशा' : 'Vimshottari mahadasha'}</ReportHeading></div>
        <table className="w-full border-collapse text-[11.5px]">
          <tbody>
            {(data.dashas_timeline || []).map((d, i) => {
              const now = d.planet === cur.active_planet && d.start_date === cur.start_date;
              return (
                <tr key={d.planet + d.start_date} className={now ? 'bg-[#E6F2D6] font-bold' : i % 2 ? 'bg-[#FBF5E3]' : 'bg-white'}>
                  <td className="px-2.5 py-1">{planetName(d.planet, isHi)}{now ? (isHi ? ' (अभी)' : ' (now)') : ''}</td>
                  <td className="px-2.5 py-1">{niceDate(d.start_date, isHi)}</td><td className="px-2.5 py-1">{niceDate(d.end_date, isHi)}</td>
                  <td className="px-2.5 py-1 text-right">{d.duration_years} {isHi ? 'वर्ष' : 'yrs'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="mt-4"><ReportHeading>{isHi ? 'उपाय' : 'Remedies'}</ReportHeading></div>
        <div className="grid grid-cols-2 gap-2.5 text-[11.5px]">
          <div className="rounded-xl bg-[#2F5A16] p-3 text-white"><p className="m-0 text-[10.5px] text-[#F3D27A]">{isHi ? 'रत्न' : 'Gemstone'}</p><b className="text-[14px] text-white">{g.stone}</b><p className="m-0 mt-1 text-[11.5px] text-white/85">{g.weight} · {g.metal} · {g.finger}</p><p className="m-0 mt-1 font-serif text-[13px] text-[#F3D27A]">{g.mantra}</p></div>
          <div className="space-y-1.5 rounded-xl bg-[#FBF5E3] p-3 ring-1 ring-inset ring-[#EADBB0] [&_p]:!text-[11.5px] [&_p]:!leading-snug">
            <p className="m-0"><b>{isHi ? 'रुद्राक्ष' : 'Rudraksha'}:</b> {r.rudraksha}</p>
            <p className="m-0"><b>{isHi ? 'मंत्र' : 'Mantra'}:</b> {r.ishta_mantra}</p>
            <p className="m-0"><b>{isHi ? 'दान' : 'Charity'}:</b> {r.charity}</p>
            <p className="m-0"><b>{isHi ? 'शुभ रंग / अंक' : 'Lucky colour / numbers'}:</b> {r.lucky_color} · {r.lucky_number}</p>
          </div>
        </div>
      </ReportPage>
    </>
  );
}

