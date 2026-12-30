import React, { useEffect, useRef, useState } from 'react';
import useLang from '../../utils/useLang.js';
import Icon from '../../components/ui/Icon.jsx';
import { ReportPage, ReportHeading, ReportHolder } from './tools/ReportPage.jsx';
import { downloadReportPdf, fileSafe } from './tools/pdf.js';
import { getMilanResult } from './tools/milanDemo.js';
import {
  container, cardCls, ToolHero, BirthFields, validateBirth, SubmitButton, PdfButton, Panel, ConsultBanner, DemoNote, scrollToId,
} from './tools/ToolUI.jsx';

// Kundali Milan (Ashtakoot, 36 gunas): the groom's and bride's birth details side by side, then the guna score,
// the eight kootas, both profiles, doshas and advice, with a 2-page PDF. Results come from getMilanResult().

const EMPTY = { name: '', gender: 'Male', dob: '', tob: '', place: '' };
const SAMPLE = {
  boy: { name: 'Rahul Sharma', gender: 'Male', dob: '1994-08-21', tob: '07:45', place: 'Jaipur' },
  girl: { name: 'Priya Verma', gender: 'Female', dob: '1996-02-11', tob: '18:20', place: 'Lucknow' },
};
const niceDate = (iso, isHi) => {
  const d = iso ? new Date(`${iso}T00:00:00`) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString(isHi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
};
const VERDICT_TONE = {
  excellent: 'bg-leaf-500 text-white', good: 'bg-honey-300 text-leaf-900', average: 'bg-honey-100 text-honey-700', low: 'bg-rose-100 text-rose-700',
};

function usePerson(initial) {
  const [v, setV] = useState(initial);
  const set = Object.fromEntries(Object.keys(initial).map((k) => [k, (val) => setV((f) => ({ ...f, [k]: val }))]));
  return [v, set, setV];
}

export default function KundaliMilanPage() {
  const lang = useLang();
  const isHi = lang === 'hi';
  const [boy, setBoy, replaceBoy] = usePerson({ ...EMPTY, gender: 'Male' });
  const [girl, setGirl, replaceGirl] = usePerson({ ...EMPTY, gender: 'Female' });
  const [errors, setErrors] = useState({ boy: {}, girl: {} });
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const reportRef = useRef(null);

  useEffect(() => { document.title = `${isHi ? 'कुण्डली मिलान' : 'Kundali Milan'} | Astro Jyotish`; }, [isHi]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, []);

  const submit = async (e) => {
    e.preventDefault();
    const eb = validateBirth(boy, isHi); const eg = validateBirth(girl, isHi);
    setErrors({ boy: eb, girl: eg });
    if (Object.keys(eb).length || Object.keys(eg).length) return;
    setBusy(true);
    try {
      const out = await getMilanResult({ ...boy, name: boy.name.trim() }, { ...girl, name: girl.name.trim() });
      setResult(out);
      scrollToId('milan-result');
    } finally { setBusy(false); }
  };

  const fillSample = () => { replaceBoy(SAMPLE.boy); replaceGirl(SAMPLE.girl); setErrors({ boy: {}, girl: {} }); };

  return (
    <div className="ui-v2 w-full overflow-x-clip bg-cream pb-16" lang={lang} translate="no">
      <ToolHero
        isHi={isHi}
        kicker={isHi ? 'अष्टकूट 36 गुण मिलान' : 'Ashtakoot 36 guna matching'}
        lead={isHi ? 'विवाह के लिए' : 'Kundali Milan for a'}
        highlight={isHi ? 'कुण्डली मिलान' : 'happy marriage'}
        sub={isHi ? 'वर और वधू का जन्म विवरण भरें। आठों कूट, गुण अंक, मांगलिक व नाड़ी दोष और सुझाव एक साथ देखें, और PDF डाउनलोड करें।' : "Enter the groom's and bride's birth details to see all eight kootas, the guna score, Manglik and Nadi dosha checks and advice, with a PDF to share."}
      />

      {/* ---------- the two people ---------- */}
      <section className={`${container} relative z-10 -mt-4 sm:-mt-6`}>
        <form onSubmit={submit} noValidate className={`${cardCls} relative overflow-hidden p-4 sm:p-7`}>
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-[linear-gradient(90deg,#6DB032,#D9A441,#E8798A)]" />
          <div className="grid gap-5 lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
            <PersonCard tone="groom" isHi={isHi} title={isHi ? 'वर (लड़के) का विवरण' : "Groom's details"} icon="user">
              <BirthFields idp="boy" isHi={isHi} v={boy} set={setBoy} errors={errors.boy} showGender={false} />
            </PersonCard>
            <div className="flex items-center justify-center lg:flex-col" aria-hidden="true">
              <span className="h-px flex-1 bg-cream-line lg:h-auto lg:w-px" />
              <span className="mx-3 flex h-14 w-14 items-center justify-center rounded-full bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] text-honey-700 shadow-[0_10px_24px_-12px_rgba(185,139,39,0.9)] ring-4 ring-white motion-safe:animate-[floatY_4s_ease-in-out_infinite] lg:my-3"><Icon name="rings" className="h-7 w-7" strokeWidth={1.8} /></span>
              <span className="h-px flex-1 bg-cream-line lg:h-auto lg:w-px" />
            </div>
            <PersonCard tone="bride" isHi={isHi} title={isHi ? 'वधू (लड़की) का विवरण' : "Bride's details"} icon="heart">
              <BirthFields idp="girl" isHi={isHi} v={girl} set={setGirl} errors={errors.girl} showGender={false} namePlaceholder={isHi ? 'उदा. प्रिया वर्मा' : 'e.g. Priya Verma'} />
            </PersonCard>
          </div>
          <div className="mx-auto mt-7 flex max-w-[560px] flex-col items-center gap-3">
            <SubmitButton busy={busy} icon="rings">{busy ? (isHi ? 'गुण मिलाए जा रहे हैं…' : 'Matching the gunas…') : (isHi ? 'कुण्डली मिलान करें' : 'Match kundlis')}</SubmitButton>
            <button type="button" onClick={fillSample} className="cursor-pointer border-0 bg-transparent p-1 text-[14.5px] font-semibold text-honey-700 underline-offset-4 hover:text-leaf-700 hover:underline">
              {isHi ? 'नमूना विवरण भरें' : 'Fill sample details'}
            </button>
          </div>
        </form>
      </section>

      {result && (
        <div id="milan-result" className={`${container} mt-10 scroll-mt-24 space-y-6 sm:mt-12`}>
          <ScoreHero r={result} isHi={isHi} onPdf={() => downloadReportPdf(reportRef.current, `Kundali-Milan-${fileSafe(result.people.boy.name)}-${fileSafe(result.people.girl.name)}.pdf`)} onReset={() => { setResult(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />

          <Panel icon="grid" title={isHi ? 'अष्टकूट गुण' : 'The eight kootas'} sub={isHi ? 'हर कूट विवाह के एक पहलू को दर्शाता है' : 'Each koota looks at one side of married life'}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {result.kootas.map((k, i) => <KootaCard key={k.id} k={k} i={i} isHi={isHi} />)}
            </div>
          </Panel>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <Panel icon="users" title={isHi ? 'दोनों की कुण्डली' : 'Both charts side by side'}>
              <CompareTable r={result} isHi={isHi} />
            </Panel>
            <Panel icon="shield" title={isHi ? 'दोष जाँच' : 'Dosha check'}>
              <div className="space-y-3">
                {result.doshas.map((d) => (
                  <article key={d.id} className={`flex gap-3.5 rounded-2xl p-4 ring-1 ring-inset ${d.present ? 'bg-rose-50/70 ring-rose-200' : 'bg-leaf-50/60 ring-leaf-200'}`}>
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${d.present ? 'bg-rose-500 text-white' : 'bg-leaf-600 text-white'}`}><Icon name={d.present ? 'alert' : 'check'} className="h-5 w-5" strokeWidth={2.2} /></span>
                    <div>
                      <h3 className="!m-0 font-serif !text-[17.5px] !font-bold !text-leaf-900">{isHi ? d.hi : d.en} <span className={`ml-1 font-sans text-[13px] font-bold ${d.present ? 'text-rose-700' : 'text-leaf-700'}`}>{d.present ? (isHi ? 'उपस्थित' : 'Present') : (isHi ? 'नहीं' : 'Not present')}</span></h3>
                      <p className="m-0 mt-1 text-[14.5px] leading-relaxed text-stone-700">{isHi ? d.note_hi : d.note_en}</p>
                    </div>
                  </article>
                ))}
              </div>
            </Panel>
          </div>

          <Panel icon="sparkle" title={isHi ? 'हमारी सलाह' : 'Our advice'}>
            <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-3">
              {result.advice.map((a, i) => (
                <li key={i} className="flex gap-3 rounded-2xl bg-[linear-gradient(180deg,#FFFFFF,#FBF7EA)] p-4 text-[15px] leading-relaxed text-stone-700 ring-1 ring-inset ring-cream-line">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-honey-100 font-serif text-[14px] font-bold text-honey-700">{i + 1}</span>{isHi ? a.hi : a.en}
                </li>
              ))}
            </ul>
          </Panel>

          <ConsultBanner isHi={isHi} />
          <ReportHolder innerRef={reportRef}><MilanReport r={result} isHi={isHi} /></ReportHolder>
        </div>
      )}
    </div>
  );
}

function PersonCard({ tone, title, icon, children }) {
  const groom = tone === 'groom';
  return (
    <div className={`rounded-[22px] p-4 ring-1 ring-inset sm:p-5 ${groom ? 'bg-[linear-gradient(180deg,#F3F8EA,#FFFFFF_45%)] ring-leaf-100' : 'bg-[linear-gradient(180deg,#FFF3F3,#FFFFFF_45%)] ring-rose-100'}`}>
      <h2 className="!m-0 !mb-4 flex items-center gap-2.5 font-serif !text-[20px] !font-bold !text-leaf-900">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm ${groom ? 'bg-[linear-gradient(180deg,#6DB032,#4C8008)]' : 'bg-[linear-gradient(180deg,#EF8A9A,#D65B71)]'}`}><Icon name={icon} className="h-5 w-5" strokeWidth={2} /></span>
        {title}
      </h2>
      {children}
    </div>
  );
}

// Animated guna gauge with both names and the verdict.
function ScoreHero({ r, isHi, onPdf, onReset }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    let raf; const start = performance.now(); const dur = 1400;
    const tick = (t) => { const p = Math.min(1, (t - start) / dur); setShown(r.total * (1 - (1 - p) ** 3)); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [r.total]);
  const R = 88; const C = 2 * Math.PI * R; const pct = shown / r.max;
  const { boy, girl } = r.people;
  return (
    <section className="relative isolate overflow-hidden rounded-[30px] bg-[radial-gradient(120%_140%_at_0%_0%,#3E7A1E_0%,#1F4A12_55%,#173A0E_100%)] p-6 text-white shadow-[0_30px_60px_-34px_rgba(24,62,17,0.9)] sm:p-9">
      <svg viewBox="0 0 100 100" className="pointer-events-none absolute -left-20 -top-20 -z-10 h-80 w-80 text-honey-300/15 motion-safe:animate-[spinSlow_120s_linear_infinite]" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="50" cy="50" r="32" strokeWidth="0.6" /><circle cx="50" cy="50" r="44" strokeWidth="0.5" strokeDasharray="2 3" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M50 6v10" strokeWidth="0.6" transform={`rotate(${i * 30} 50 50)`} />)}
      </svg>
      <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto_1fr]">
        <Person p={boy} isHi={isHi} label={isHi ? 'वर' : 'Groom'} align="lg:text-right" />
        <div className="relative mx-auto h-[220px] w-[220px]">
          <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90">
            <circle cx="110" cy="110" r={R} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="16" />
            <circle cx="110" cy="110" r={R} fill="none" stroke="url(#milan-g)" strokeWidth="16" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} />
            <defs><linearGradient id="milan-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F3D27A" /><stop offset="1" stopColor="#8BC34A" /></linearGradient></defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-serif text-[52px] font-bold leading-none text-white">{(Math.round(shown * 2) / 2).toString()}</span>
            <span className="mt-1 text-[15px] text-white/70">{isHi ? `36 में से गुण` : 'of 36 gunas'}</span>
          </div>
        </div>
        <Person p={girl} isHi={isHi} label={isHi ? 'वधू' : 'Bride'} align="lg:text-left" />
      </div>
      <div className="mt-7 text-center">
        <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[16px] font-bold ${VERDICT_TONE[r.verdict.level]}`}><Icon name="star" className="h-4 w-4" strokeWidth={2.2} />{isHi ? r.verdict.hi : r.verdict.en}</span>
        <p className="mx-auto m-0 mt-4 max-w-[680px] text-[16px] leading-relaxed text-white/85">{isHi ? r.summary.hi : r.summary.en}</p>
        {r.demo && <div className="mt-4"><DemoNote isHi={isHi} /></div>}
      </div>
      <div className="mt-7 flex flex-col justify-center gap-3 border-t border-white/15 pt-6 sm:flex-row">
        <PdfButton isHi={isHi} onDownload={onPdf} className="w-full sm:w-auto" />
        <button type="button" onClick={onReset} className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-white/10 px-6 text-[15.5px] font-semibold text-white ring-1 ring-inset ring-white/25 transition hover:bg-white hover:text-leaf-900">
          <Icon name="plus" className="h-[18px] w-[18px]" strokeWidth={2.2} />{isHi ? 'नया मिलान' : 'Match another pair'}
        </button>
      </div>
    </section>
  );
}

function Person({ p, isHi, label, align }) {
  return (
    <div className={`text-center ${align}`}>
      <p className="m-0 text-[13px] font-bold uppercase tracking-[0.12em] text-honey-200 [&:lang(hi)]:tracking-normal">{label}</p>
      <p className="m-0 mt-1 font-serif text-[26px] font-bold leading-tight !text-white sm:text-[30px]">{p.name}</p>
      <p className="m-0 mt-1 text-[14.5px] text-white/75">{niceDate(p.dob, isHi)} · {p.place}</p>
      <p className="m-0 mt-2 text-[14.5px] text-white/85">{isHi ? `${p.rashi_hi} राशि · ${p.nakshatra_hi}` : `${p.rashi_en} · ${p.nakshatra_en}`}</p>
    </div>
  );
}

function KootaCard({ k, i, isHi }) {
  const pct = (k.score / k.max) * 100;
  const full = k.score === k.max; const none = k.score === 0;
  return (
    <article style={{ animationDelay: `${i * 70}ms` }} className="group rounded-[20px] bg-[linear-gradient(180deg,#FFFFFF,#FBF7EA)] p-4 ring-1 ring-inset ring-cream-line transition hover:-translate-y-1 hover:shadow-[0_18px_34px_-26px_rgba(185,139,39,0.9)] hover:ring-honey-300 motion-safe:animate-[popIn_0.55s_ease-out_backwards]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="!m-0 font-serif !text-[18px] !font-bold !text-leaf-900">{isHi ? k.hi : k.en}</h3>
          <p className="m-0 text-[13px] text-stone-500">{isHi ? k.about_hi : k.about_en}</p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[15px] font-bold ${full ? 'bg-leaf-600 text-white' : none ? 'bg-rose-100 text-rose-700' : 'bg-honey-100 text-honey-700'}`}>{k.score}<span className="text-[12px] font-semibold opacity-75">/{k.max}</span></span>
      </div>
      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-cream ring-1 ring-inset ring-cream-line">
        <div className={`h-full rounded-full transition-[width] duration-1000 ${full ? 'bg-[linear-gradient(90deg,#6DB032,#4C8008)]' : none ? 'bg-rose-400' : 'bg-[linear-gradient(90deg,#F3D27A,#D9A441)]'}`} style={{ width: `${Math.max(pct, none ? 4 : 0)}%` }} />
      </div>
      <p className="m-0 mt-2.5 text-[14px] leading-snug text-stone-700">{isHi ? k.note_hi : k.note_en}</p>
    </article>
  );
}

const ROWS = [['rashi', 'Moon sign', 'राशि'], ['nakshatra', 'Nakshatra', 'नक्षत्र'], ['varna', 'Varna', 'वर्ण'], ['gana', 'Gana', 'गण'], ['nadi', 'Nadi', 'नाड़ी'], ['yoni', 'Yoni', 'योनि']];

function CompareTable({ r, isHi }) {
  const { boy, girl } = r.people;
  const cell = (p, key) => (isHi ? p[`${key}_hi`] : p[`${key}_en`]);
  return (
    <div className="overflow-hidden rounded-2xl ring-1 ring-inset ring-cream-line">
      <table className="w-full border-collapse text-left text-[15px]">
        <thead className="bg-cream text-[13.5px] text-stone-500">
          <tr><th className="px-4 py-3 font-bold" /><th className="px-4 py-3 font-bold text-leaf-800">{boy.name.split(' ')[0]}</th><th className="px-4 py-3 font-bold text-rose-700">{girl.name.split(' ')[0]}</th></tr>
        </thead>
        <tbody>
          {ROWS.map(([key, en, hi]) => {
            const same = cell(boy, key) === cell(girl, key);
            return (
              <tr key={key} className="border-t border-cream-line">
                <th className="px-4 py-3 font-semibold text-stone-500">{isHi ? hi : en}</th>
                <td className="px-4 py-3 font-semibold text-leaf-900">{cell(boy, key)}</td>
                <td className="px-4 py-3 font-semibold text-leaf-900">{cell(girl, key)}{same && key === 'nadi' && <span className="ml-1.5 rounded-full bg-rose-100 px-1.5 py-0.5 text-[11.5px] font-bold text-rose-700">{isHi ? 'समान' : 'same'}</span>}</td>
              </tr>
            );
          })}
          <tr className="border-t border-cream-line">
            <th className="px-4 py-3 font-semibold text-stone-500">{isHi ? 'मांगलिक' : 'Manglik'}</th>
            <td className="px-4 py-3 font-semibold text-leaf-900">{boy.manglik ? (isHi ? 'हाँ' : 'Yes') : (isHi ? 'नहीं' : 'No')}</td>
            <td className="px-4 py-3 font-semibold text-leaf-900">{girl.manglik ? (isHi ? 'हाँ' : 'Yes') : (isHi ? 'नहीं' : 'No')}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

// ---------- 2-page PDF ----------
function MilanReport({ r, isHi }) {
  const { boy, girl } = r.people;
  const T = isHi ? 'कुण्डली मिलान रिपोर्ट' : 'Kundali Milan report';
  const sub = `${boy.name} & ${girl.name}`;
  const pct = r.total / r.max; const R = 80; const C = 2 * Math.PI * R;
  const person = (p, label) => (
    <div className="flex-1 rounded-2xl bg-[#FBF5E3] p-4 ring-1 ring-inset ring-[#EADBB0]">
      <p className="m-0 text-[11.2px] font-bold uppercase text-[#A16207]">{label}</p>
      <p className="m-0 font-serif text-[20px] font-bold text-leaf-900">{p.name}</p>
      <p className="m-0 mt-0.5 text-[11.5px] text-stone-600">{niceDate(p.dob, isHi)} · {p.tob} · {p.place}</p>
      <p className="m-0 mt-1 text-[12px] text-stone-700">{isHi ? `${p.rashi_hi} · ${p.nakshatra_hi} · ${p.gana_hi} गण · ${p.nadi_hi} नाड़ी` : `${p.rashi_en} · ${p.nakshatra_en} · ${p.gana_en} gana · ${p.nadi_en} nadi`}</p>
    </div>
  );
  return (
    <>
      <ReportPage title={T} subtitle={sub} page={1} total={2}>
        <p className="m-0 text-center font-serif text-[15px] text-[#A16207]">॥ श्री गणेशाय नमः ॥</p>
        <h1 className="m-0 mt-2 text-center font-serif text-[32px] font-bold text-leaf-900">{T}</h1>
        {r.demo && <p className="m-0 mt-1 text-center text-[11.2px] font-semibold text-[#A16207]">{isHi ? 'नमूना परिणाम' : 'Sample result'}</p>}
        <div className="mt-5 flex gap-4">{person(boy, isHi ? 'वर' : 'Groom')}{person(girl, isHi ? 'वधू' : 'Bride')}</div>
        <div className="mt-6 flex items-center gap-8 rounded-2xl bg-[#2F5A16] p-6 text-white">
          <div className="relative h-[180px] w-[180px] shrink-0">
            <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
              <circle cx="100" cy="100" r={R} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="16" />
              <circle cx="100" cy="100" r={R} fill="none" stroke="#F3D27A" strokeWidth="16" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="font-serif text-[44px] font-bold leading-none">{r.total}</span><span className="text-[12px] text-white/70">/ 36</span></div>
          </div>
          <div>
            <p className="m-0 font-serif text-[26px] font-bold text-[#F3D27A]">{isHi ? r.verdict.hi : r.verdict.en}</p>
            <p className="m-0 mt-2 text-[13.5px] leading-relaxed text-white/90">{isHi ? r.summary.hi : r.summary.en}</p>
          </div>
        </div>
        <div className="mt-6"><ReportHeading>{isHi ? 'अष्टकूट गुण' : 'Ashtakoot gunas'}</ReportHeading></div>
        <table className="w-full border-collapse text-[12px]">
          <thead><tr className="bg-[#2F5A16] text-left text-white"><th className="px-3 py-1.5">{isHi ? 'कूट' : 'Koota'}</th><th className="px-3 py-1.5">{isHi ? 'विषय' : 'Looks at'}</th><th className="px-3 py-1.5 text-center">{isHi ? 'प्राप्त' : 'Score'}</th><th className="px-3 py-1.5">{isHi ? 'टिप्पणी' : 'Note'}</th></tr></thead>
          <tbody>
            {r.kootas.map((k, i) => (
              <tr key={k.id} className={i % 2 ? 'bg-[#FBF5E3]' : 'bg-white'}>
                <td className="px-3 py-1.5 font-bold text-leaf-900">{isHi ? k.hi : k.en}</td>
                <td className="px-3 py-1.5 text-stone-600">{isHi ? k.about_hi : k.about_en}</td>
                <td className="px-3 py-1.5 text-center font-bold">{k.score} / {k.max}</td>
                <td className="px-3 py-1.5 text-stone-700">{isHi ? k.note_hi : k.note_en}</td>
              </tr>
            ))}
            <tr className="bg-[#E6F2D6] font-bold"><td className="px-3 py-1.5" colSpan={2}>{isHi ? 'कुल' : 'Total'}</td><td className="px-3 py-1.5 text-center">{r.total} / 36</td><td /></tr>
          </tbody>
        </table>
      </ReportPage>
      <ReportPage title={T} subtitle={sub} page={2} total={2}>
        <ReportHeading>{isHi ? 'दोष जाँच' : 'Dosha check'}</ReportHeading>
        <div className="space-y-2.5">
          {r.doshas.map((d) => (
            <div key={d.id} className={`rounded-xl p-3 ring-1 ring-inset ${d.present ? 'bg-[#FFF3F1] ring-[#F3D3CC]' : 'bg-[#F3F8EA] ring-[#D7E8BF]'}`}>
              <b className="text-[13.5px] text-leaf-900">{isHi ? d.hi : d.en}: {d.present ? (isHi ? 'उपस्थित' : 'Present') : (isHi ? 'नहीं' : 'Not present')}</b>
              <p className="m-0 mt-0.5 text-[12px] text-stone-700">{isHi ? d.note_hi : d.note_en}</p>
            </div>
          ))}
        </div>
        <div className="mt-6"><ReportHeading>{isHi ? 'दोनों की कुण्डली' : 'Both charts'}</ReportHeading></div>
        <table className="w-full border-collapse text-[12.5px]">
          <thead><tr className="bg-[#2F5A16] text-left text-white"><th className="px-3 py-1.5" /><th className="px-3 py-1.5">{boy.name}</th><th className="px-3 py-1.5">{girl.name}</th></tr></thead>
          <tbody>
            {ROWS.map(([key, en, hi], i) => (
              <tr key={key} className={i % 2 ? 'bg-[#FBF5E3]' : 'bg-white'}><td className="px-3 py-1.5 font-semibold text-stone-600">{isHi ? hi : en}</td><td className="px-3 py-1.5">{isHi ? boy[`${key}_hi`] : boy[`${key}_en`]}</td><td className="px-3 py-1.5">{isHi ? girl[`${key}_hi`] : girl[`${key}_en`]}</td></tr>
            ))}
          </tbody>
        </table>
        <div className="mt-6"><ReportHeading>{isHi ? 'सलाह' : 'Advice'}</ReportHeading></div>
        <ol className="m-0 space-y-2 pl-5 text-[13px] leading-relaxed text-stone-700 [&_li]:text-[13px]">
          {r.advice.map((a, i) => <li key={i}>{isHi ? a.hi : a.en}</li>)}
        </ol>
        <p className="m-0 mt-8 rounded-xl bg-[#FBF5E3] p-3 text-[11.5px] text-stone-600 ring-1 ring-inset ring-[#EADBB0]">
          {isHi ? 'गुण मिलान विवाह निर्णय का एक भाग है। अंतिम निर्णय से पहले किसी अनुभवी ज्योतिषी से दोनों की पूर्ण कुण्डली दिखाएँ।' : 'Guna matching is one part of a marriage decision. Show both full charts to an experienced astrologer before deciding.'}
        </p>
      </ReportPage>
    </>
  );
}
