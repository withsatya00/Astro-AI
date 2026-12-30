import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../../components/ui/Icon.jsx';
import ZodiacChakra from '../../../components/ui/ZodiacChakra.jsx';
import { PlantCluster } from '../../HomePage/HomeArt.jsx';

// Shared pieces for the Janam Kundli, Kundali Milan and Palmistry pages, in the home-page look.

export const container = 'mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8';
export const enter = 'motion-safe:animate-[heroIn_0.8s_cubic-bezier(0.22,1,0.36,1)_both]';
export const fieldCls = 'h-[52px] w-full rounded-2xl border border-cream-line bg-cream/50 px-4 text-[16px] font-medium text-stone-800 outline-none transition placeholder:text-stone-400 hover:border-leaf-200 focus:border-leaf-400 focus:bg-white focus:ring-4 focus:ring-leaf-100 focus-visible:!outline-none';
export const labelCls = 'mb-1.5 flex items-center gap-1.5 text-[14.5px] font-bold text-leaf-900';
export const cardCls = 'rounded-[26px] border border-cream-line bg-white shadow-[0_22px_50px_-36px_rgba(24,62,17,0.6)]';

// Light hero: back link, kicker, serif title with a gold highlight, a line of copy and an optional side slot (the form).
export function ToolHero({ isHi, kicker, lead, highlight, sub, points = [], children, aside }) {
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(105deg,#FCFAF1_0%,#FBF7EA_42%,#F8F1DE_100%)]">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <PlantCluster className="absolute left-0 top-0 h-32 w-32 rotate-[135deg] opacity-40 sm:h-40 sm:w-40" />
        <ZodiacChakra className="absolute -right-32 -top-32 h-[30rem] w-[30rem] text-honey-300/40 motion-safe:animate-[spin_200s_linear_infinite]" />
      </div>
      <div className={`${container} grid gap-8 pb-12 pt-6 sm:pt-8 lg:items-start lg:gap-12 lg:pb-16 lg:pt-10 ${aside ? 'lg:grid-cols-[1fr_minmax(0,520px)]' : 'pb-14 lg:pb-20'}`}>
        <div className={`text-center ${aside ? 'lg:pt-6 lg:text-left' : 'mx-auto max-w-[760px]'}`}>
          <Link to="/calculators" className={`inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-1.5 text-[14px] font-semibold text-leaf-800 ring-1 ring-inset ring-cream-line transition hover:bg-white hover:ring-leaf-300 ${enter}`}>
            <Icon name="chevronLeft" className="h-4 w-4" strokeWidth={2.2} />{isHi ? 'सभी वैदिक टूल्स' : 'All Vedic tools'}
          </Link>
          <p className={`m-0 mt-5 flex items-center justify-center gap-2 text-[13px] font-bold uppercase tracking-[0.12em] text-honey-700 ${aside ? 'lg:justify-start' : ''} [&:lang(hi)]:tracking-normal ${enter}`}>
            <Icon name="sparkle" className="h-3.5 w-3.5" strokeWidth={2} />{kicker}
          </p>
          <h1 className={`!m-0 !mt-2 font-serif !text-[34px] !font-bold !leading-[1.1] !tracking-[-0.01em] !text-leaf-900 sm:!text-[46px] lg:!text-[54px] [animation-delay:80ms] ${enter}`}>
            {lead} <span className="italic text-honey-600">{highlight}</span>
          </h1>
          <p className={`mx-auto m-0 mt-4 max-w-[540px] text-[16px] leading-relaxed text-stone-700 sm:text-[17.5px] ${aside ? 'lg:mx-0' : ''} [animation-delay:140ms] ${enter}`}>{sub}</p>
          {points.length > 0 && (
            <ul className={`m-0 mt-6 hidden list-none flex-col gap-3 p-0 sm:flex [animation-delay:200ms] ${enter}`}>
              {points.map(([icon, text]) => (
                <li key={text} className="flex items-center justify-center gap-3 text-[15.5px] font-medium text-stone-700 lg:justify-start">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] text-honey-700 ring-1 ring-honey-200"><Icon name={icon} className="h-[18px] w-[18px]" strokeWidth={1.9} /></span>
                  {text}
                </li>
              ))}
            </ul>
          )}
          {children}
        </div>
        {aside && <div className={`[animation-delay:160ms] ${enter}`}>{aside}</div>}
      </div>
    </section>
  );
}

// Two-option pill switch with a sliding thumb (gender, hand, chart type...).
export function Segmented({ value, onChange, options, label, size = 'md' }) {
  const idx = Math.max(0, options.findIndex(([v]) => v === value));
  return (
    <div role="radiogroup" aria-label={label} className={`relative grid rounded-full bg-cream p-1 ring-1 ring-inset ring-cream-line ${size === 'sm' ? 'h-10' : 'h-[52px]'}`} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      <span aria-hidden="true" className="absolute bottom-1 top-1 rounded-full bg-[linear-gradient(180deg,#6DB032,#4C8008)] shadow-[0_8px_16px_-8px_rgba(76,128,8,0.9)] transition-[left] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" style={{ width: `calc((100% - 8px) / ${options.length})`, left: `calc(4px + ${idx} * (100% - 8px) / ${options.length})` }} />
      {options.map(([v, text, icon]) => (
        <button key={v} type="button" role="radio" aria-checked={v === value} onClick={() => onChange(v)}
          className={`relative z-10 flex cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 bg-transparent px-2 font-semibold transition-colors ${size === 'sm' ? 'text-[13.5px]' : 'text-[15px]'} ${v === value ? 'text-white' : 'text-stone-600 hover:text-leaf-800'}`}>
          {icon && <Icon name={icon} className="h-4 w-4" strokeWidth={2} />}{text}
        </button>
      ))}
    </div>
  );
}

// Name / gender / date / time / place, the birth details every tool needs. v and set are { name, gender, dob, tob, place }.
export function BirthFields({ idp, isHi, v, set, errors = {}, showGender = true, compact = false, namePlaceholder }) {
  const err = (k) => errors[k] && <p role="alert" className="m-0 mt-1.5 flex items-center gap-1.5 text-[13.5px] font-medium text-rose-700"><Icon name="alert" className="h-4 w-4 shrink-0" strokeWidth={2} />{errors[k]}</p>;
  return (
    <div className="space-y-4">
      <div>
        <label htmlFor={`${idp}-name`} className={labelCls}><Icon name="user" className="h-4 w-4 text-leaf-600" strokeWidth={2} />{isHi ? 'पूरा नाम' : 'Full name'}</label>
        <input id={`${idp}-name`} className={fieldCls} value={v.name} onChange={(e) => set.name(e.target.value)} placeholder={namePlaceholder || (isHi ? 'उदा. राहुल शर्मा' : 'e.g. Rahul Sharma')} autoComplete="name" />
        {err('name')}
      </div>
      {showGender && (
        <div>
          <span className={labelCls}><Icon name="users" className="h-4 w-4 text-leaf-600" strokeWidth={2} />{isHi ? 'लिंग' : 'Gender'}</span>
          <Segmented value={v.gender} onChange={set.gender} label={isHi ? 'लिंग' : 'Gender'} options={[['Male', isHi ? 'पुरुष' : 'Male'], ['Female', isHi ? 'स्त्री' : 'Female']]} />
        </div>
      )}
      <div className={`grid gap-4 ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2'}`}>
        <div>
          <label htmlFor={`${idp}-dob`} className={labelCls}><Icon name="calendar" className="h-4 w-4 text-leaf-600" strokeWidth={2} />{isHi ? 'जन्म तिथि' : 'Date of birth'}</label>
          <input id={`${idp}-dob`} type="date" max={new Date().toISOString().slice(0, 10)} className={`${fieldCls} cursor-pointer`} value={v.dob} onChange={(e) => set.dob(e.target.value)} />
          {err('dob')}
        </div>
        <div>
          <label htmlFor={`${idp}-tob`} className={labelCls}><Icon name="sun" className="h-4 w-4 text-leaf-600" strokeWidth={2} />{isHi ? 'जन्म समय' : 'Time of birth'}</label>
          <input id={`${idp}-tob`} type="time" className={`${fieldCls} cursor-pointer`} value={v.tob} onChange={(e) => set.tob(e.target.value)} />
          {err('tob')}
        </div>
      </div>
      <div>
        <label htmlFor={`${idp}-place`} className={labelCls}><Icon name="globe" className="h-4 w-4 text-leaf-600" strokeWidth={2} />{isHi ? 'जन्म स्थान (शहर)' : 'Place of birth (city)'}</label>
        <input id={`${idp}-place`} className={fieldCls} value={v.place} onChange={(e) => set.place(e.target.value)} placeholder={isHi ? 'उदा. दिल्ली, वाराणसी' : 'e.g. Delhi, Varanasi'} autoComplete="address-level2" />
        {err('place')}
      </div>
    </div>
  );
}

export function validateBirth(v, isHi) {
  const e = {};
  if (v.name.trim().length < 2) e.name = isHi ? 'कृपया पूरा नाम लिखें।' : 'Please enter the full name.';
  if (!v.dob) e.dob = isHi ? 'जन्म तिथि चुनें।' : 'Choose the date of birth.';
  if (!v.tob) e.tob = isHi ? 'जन्म समय चुनें।' : 'Choose the time of birth.';
  if (v.place.trim().length < 2) e.place = isHi ? 'जन्म स्थान लिखें।' : 'Enter the place of birth.';
  return e;
}

// Big green submit button with a spinner while busy.
export function SubmitButton({ busy, children, icon = 'sparkle', disabled }) {
  return (
    <button type="submit" disabled={busy || disabled}
      className="group relative flex h-[58px] w-full cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-full border-0 bg-[linear-gradient(180deg,#6DB032_0%,#5E9F19_45%,#4C8008_100%)] text-[17px] font-bold text-white shadow-[0_18px_34px_-16px_rgba(76,128,8,0.9),inset_0_1px_0_rgba(255,255,255,0.28)] transition hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0">
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-[60%] w-[45%] -skew-x-[20deg] bg-gradient-to-r from-transparent via-white/40 to-transparent transition-[left] duration-700 group-hover:left-[120%]" />
      {busy ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" /> : <Icon name={icon} className="h-5 w-5" strokeWidth={2} />}
      <span className="relative">{children}</span>
    </button>
  );
}

// "Download PDF" button that shows progress while the PDF is being built.
export function PdfButton({ isHi, onDownload, className = '' }) {
  const [state, setState] = useState('idle');
  const run = async () => {
    if (state === 'busy') return;
    setState('busy');
    try { await onDownload(); setState('done'); setTimeout(() => setState('idle'), 2500); }
    catch (e) { setState('error'); setTimeout(() => setState('idle'), 3500); }
  };
  const text = state === 'busy' ? (isHi ? 'PDF बन रही है…' : 'Preparing PDF…')
    : state === 'done' ? (isHi ? 'डाउनलोड हो गई' : 'Downloaded')
    : state === 'error' ? (isHi ? 'फिर से कोशिश करें' : 'Try again')
    : (isHi ? 'PDF डाउनलोड करें' : 'Download PDF');
  return (
    <button type="button" onClick={run} disabled={state === 'busy'}
      className={`group relative inline-flex h-12 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full border-0 bg-[linear-gradient(180deg,#F3D27A,#D9A441)] px-6 text-[15.5px] font-bold text-leaf-900 shadow-[0_14px_28px_-14px_rgba(185,139,39,0.9),inset_0_1px_0_rgba(255,255,255,0.6)] transition hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.98] disabled:cursor-wait ${className}`}>
      {state === 'busy' ? <span className="h-[18px] w-[18px] animate-spin rounded-full border-2 border-leaf-900/30 border-t-leaf-900" aria-hidden="true" />
        : <Icon name={state === 'done' ? 'check' : state === 'error' ? 'alert' : 'arrow'} className={`h-[18px] w-[18px] ${state === 'idle' ? 'rotate-90' : ''}`} strokeWidth={2.4} />}
      {text}
    </button>
  );
}

// Pill tabs with a sliding indicator, scrollable on phones.
export function ResultTabs({ tabs, active, onChange }) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
      <div role="tablist" className="mx-auto flex w-max gap-1 rounded-full bg-white p-1.5 shadow-[0_12px_30px_-24px_rgba(24,62,17,0.6)] ring-1 ring-inset ring-cream-line">
        {tabs.map(([id, text, icon]) => (
          <button key={id} type="button" role="tab" aria-selected={active === id} onClick={() => onChange(id)}
            className={`flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border-0 px-4 py-2.5 text-[14.5px] font-semibold transition duration-300 sm:px-5 sm:text-[15px] ${active === id ? 'bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white shadow-[0_10px_22px_-12px_rgba(76,128,8,0.9)]' : 'bg-transparent text-stone-600 hover:bg-cream hover:text-leaf-800'}`}>
            {icon && <Icon name={icon} className="h-[18px] w-[18px]" strokeWidth={1.9} />}{text}
          </button>
        ))}
      </div>
    </div>
  );
}

// White section card with an icon tile and serif title.
export function Panel({ icon, title, sub, aside, children, className = '' }) {
  return (
    <section className={`${cardCls} p-5 sm:p-7 ${className}`}>
      {(title || aside) && (
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {icon && <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] text-honey-700 ring-1 ring-honey-200"><Icon name={icon} className="h-5 w-5" strokeWidth={1.9} /></span>}
            <div className="min-w-0">
              <h2 className="!m-0 font-serif !text-[22px] !font-bold !leading-tight !text-leaf-900 sm:!text-[25px]">{title}</h2>
              {sub && <p className="m-0 mt-0.5 text-[14.5px] text-stone-500">{sub}</p>}
            </div>
          </div>
          {aside}
        </header>
      )}
      {children}
    </section>
  );
}

// Consult banner at the end of every tool page.
export function ConsultBanner({ isHi }) {
  return (
    <div className="relative isolate overflow-hidden rounded-[26px] bg-[radial-gradient(120%_140%_at_0%_0%,#3E7A1E_0%,#1F4A12_55%,#173A0E_100%)] p-6 text-white shadow-[0_30px_60px_-34px_rgba(24,62,17,0.9)] sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8">
      <ZodiacChakra className="pointer-events-none absolute -right-20 -top-24 -z-10 h-72 w-72 text-honey-300/20 motion-safe:animate-[spin_140s_linear_infinite]" />
      <div>
        <p className="m-0 font-serif text-[23px] font-bold leading-snug !text-white sm:text-[27px]">{isHi ? 'अपनी रिपोर्ट किसी ज्योतिषी से समझें' : 'Have an astrologer walk you through it'}</p>
        <p className="m-0 mt-1.5 text-[15.5px] text-white/75">{isHi ? 'सत्यापित वैदिक ज्योतिषी से चैट या कॉल पर बात करें।' : 'Chat or call a verified Vedic astrologer about your report.'}</p>
      </div>
      <Link to="/astrologers" className="group mt-5 inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-honey-300 px-6 text-[15.5px] font-bold text-leaf-900 transition hover:bg-white sm:mt-0">
        <Icon name="chat" className="h-[18px] w-[18px]" strokeWidth={2} />{isHi ? 'ज्योतिषी से बात करें' : 'Talk to an astrologer'}
        <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-1" strokeWidth={2.4} />
      </Link>
    </div>
  );
}

// Small "sample" note for results that are not calculated live yet.
export function DemoNote({ isHi }) {
  return (
    <p className="m-0 inline-flex items-center gap-2 rounded-full bg-honey-100 px-3.5 py-1.5 text-[13.5px] font-semibold text-honey-700 ring-1 ring-inset ring-honey-200">
      <Icon name="eye" className="h-4 w-4" strokeWidth={2} />{isHi ? 'नमूना परिणाम: लाइव गणना जल्द जुड़ेगी' : 'Sample result: live calculation coming soon'}
    </p>
  );
}

export const scrollToId = (id) => setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
