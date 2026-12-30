import React, { useEffect, useState } from 'react';
import Icon from '../../components/ui/Icon.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import { PlantCluster } from '../HomePage/HomeArt.jsx';
import { PURPOSES } from './mandirApi.js';

// Shared pieces for the temple page, the puja / chadhava event page and the booking dialog,
// in the home-page look: cream background, white cards, leaf green actions and honey accents.

export const container = 'mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8';
export const enter = 'motion-safe:animate-[heroIn_0.9s_cubic-bezier(0.22,1,0.36,1)_both]';
export const fieldCls = 'w-full rounded-2xl border border-cream-line bg-cream/40 px-4 py-3.5 text-[16px] font-medium text-stone-800 outline-none transition placeholder:text-stone-400 hover:border-leaf-200 focus:border-leaf-400 focus:bg-white focus:ring-4 focus:ring-leaf-100 focus-visible:!outline-none disabled:cursor-not-allowed disabled:opacity-55';
export const labelCls = 'mb-1.5 block text-[15px] font-bold text-leaf-900';

// true once the element has scrolled into view (stays true), for entrance animations.
export function useInView(options = { threshold: 0.18 }) {
  // a callback ref, so it also works for elements that appear after a loading state
  const [node, setNode] = useState(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!node || seen) return undefined;
    if (typeof IntersectionObserver === 'undefined') { setSeen(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, options);
    io.observe(node);
    return () => io.disconnect();
  }, [node, seen]); // eslint-disable-line react-hooks/exhaustive-deps
  return [setNode, seen];
}

// Light hero with the temple photo: a framed photo on the right on desktop, a rounded banner on top on phones.
export function DetailHero({ image, fallback, alt, chip, title, meta = [], desc, badges, children }) {
  const onError = (e) => { if (fallback && e.currentTarget.src.indexOf(fallback) === -1) e.currentTarget.src = fallback; };
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(105deg,#FCFAF1_0%,#FBF7EA_42%,#F8F1DE_100%)]">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <PlantCluster className="absolute left-0 top-0 h-32 w-32 rotate-[135deg] opacity-40 sm:h-40 sm:w-40" />
        <div className="absolute -right-24 -top-24 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,#FFFDF3_0%,rgba(255,253,243,0)_70%)]" />
      </div>
      <div className={`${container} grid items-center gap-6 pb-10 pt-5 sm:pt-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:pb-16 lg:pt-12`}>
        <div className={`relative lg:order-2 [animation-delay:150ms] ${enter}`}>
          <ZodiacChakra className="pointer-events-none absolute -right-16 -top-16 -z-10 hidden h-96 w-96 text-honey-400/30 motion-safe:animate-[spin_160s_linear_infinite] lg:block" />
          <div className="group relative overflow-hidden rounded-[24px] bg-leaf-900 shadow-[0_30px_60px_-34px_rgba(24,62,17,0.7)] outline outline-2 outline-offset-[5px] outline-honey-300/80 lg:rounded-[28px] lg:rounded-t-[200px]">
            <img
              src={image}
              alt={alt}
              fetchPriority="high"
              decoding="async"
              onError={onError}
              className="aspect-[16/9] w-full object-cover transition duration-[1.2s] ease-out group-hover:scale-105 lg:aspect-[5/4]"
            />
            <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-leaf-900/55 to-transparent" aria-hidden="true" />
          </div>
        </div>

        <div className="relative z-10 text-center lg:order-1 lg:text-left">
          {chip && (
            <p className={`m-0 inline-flex items-center gap-2 rounded-full border border-honey-200 bg-honey-100/80 px-3.5 py-1.5 text-[13px] font-bold text-leaf-800 ${enter}`} translate="no">
              <Icon name="sparkle" className="h-3.5 w-3.5 text-leaf-600" strokeWidth={2} />{chip}
            </p>
          )}
          <h1 className={`!m-0 !mt-4 font-serif !text-[30px] !font-bold !leading-[1.12] !tracking-[-0.01em] !text-leaf-900 sm:!text-[42px] lg:!text-[50px] [animation-delay:80ms] ${enter}`} translate="no">{title}</h1>
          {meta.length > 0 && (
            <ul className={`m-0 mt-4 flex list-none flex-wrap justify-center gap-2 p-0 lg:justify-start [animation-delay:140ms] ${enter}`}>
              {meta.filter(([, text]) => text).map(([icon, text, tone]) => (
                <li key={text} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[14px] font-semibold ring-1 ring-inset ${tone === 'good' ? 'bg-leaf-50 text-leaf-800 ring-leaf-200' : tone === 'bad' ? 'bg-rose-50 text-rose-800 ring-rose-200' : 'bg-white/90 text-stone-700 ring-cream-line'}`} translate="no">
                  <Icon name={icon} className="h-4 w-4 shrink-0" strokeWidth={2} />{text}
                </li>
              ))}
            </ul>
          )}
          {desc && <p className={`mx-auto mb-0 mt-4 line-clamp-3 max-w-[580px] text-[15.5px] leading-relaxed text-stone-700 sm:line-clamp-none sm:text-[17px] lg:mx-0 [animation-delay:200ms] ${enter}`} translate="no">{desc}</p>}
          {children && <div className={`mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start [animation-delay:260ms] ${enter}`}>{children}</div>}
          {badges && (
            <ul className={`m-0 mt-6 grid list-none grid-cols-3 gap-2 p-0 sm:gap-3 [animation-delay:320ms] ${enter}`}>
              {badges.map(([icon, t, sub]) => (
                <li key={t} className="group flex flex-col items-center rounded-2xl border border-cream-line bg-white/85 px-2 py-3.5 text-center shadow-[0_10px_24px_-20px_rgba(24,62,17,0.5)] transition duration-300 hover:-translate-y-0.5 hover:border-honey-300 sm:px-3 sm:py-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] text-honey-700 ring-1 ring-honey-200 transition group-hover:scale-110"><Icon name={icon} className="h-[18px] w-[18px]" strokeWidth={1.9} /></span>
                  <b className="mt-2 block text-[13.5px] font-bold leading-tight text-leaf-900 sm:text-[14.5px]">{t}</b>
                  <span className="mt-0.5 hidden text-[13px] leading-snug text-stone-500 sm:block">{sub}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

// White section card with a kicker, a serif title and an optional line under it.
export function SectionCard({ kicker, title, sub, aside, children, className = '', ...rest }) {
  return (
    <section className={`rounded-[26px] border border-cream-line bg-white p-4 shadow-[0_18px_40px_-32px_rgba(24,62,17,0.55)] sm:p-7 ${className}`} translate="no" {...rest}>
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          {kicker && <p className="m-0 mb-1 flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.08em] text-honey-700 [&:lang(hi)]:tracking-normal"><Icon name="sparkle" className="h-3.5 w-3.5" strokeWidth={2} />{kicker}</p>}
          <h2 className="!m-0 font-serif !text-[23px] !font-bold !leading-tight !text-leaf-900 sm:!text-[27px]">{title}</h2>
          {sub && <p className="m-0 mt-1.5 max-w-[640px] text-[15px] leading-relaxed text-stone-600">{sub}</p>}
        </div>
        {aside}
      </header>
      {children}
    </section>
  );
}

// "Add" pill that turns into a − 2 + control once something is picked.
export function QtyStepper({ q, onChange, label, isHi }) {
  if (!q) {
    return (
      <button type="button" onClick={() => onChange(1)} aria-label={`Add ${label || ''}`.trim()} className="group/add flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 bg-white text-[15px] font-bold text-leaf-700 ring-2 ring-inset ring-leaf-200 transition hover:bg-leaf-600 hover:text-white hover:ring-leaf-600 active:scale-95 sm:w-auto sm:px-5">
        <Icon name="plus" className="h-4 w-4 transition group-hover/add:rotate-90" strokeWidth={2.6} />{isHi ? 'जोड़ें' : 'Add'}
      </button>
    );
  }
  const btn = 'flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-0 text-white transition hover:bg-white/20 active:scale-90';
  return (
    <div className="flex h-10 w-full items-center justify-between rounded-full bg-[linear-gradient(180deg,#6DB032,#4C8008)] px-1 shadow-[0_8px_18px_-8px_rgba(76,128,8,0.8)] motion-safe:animate-[popIn_0.25s_ease-out] sm:w-[120px]" role="group" aria-label={label}>
      <button type="button" aria-label="Fewer" onClick={() => onChange(q - 1)} className={btn}>
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14" /></svg>
      </button>
      <span className="text-[16px] font-bold tabular-nums text-white" aria-live="polite">{q}</span>
      <button type="button" aria-label="More" onClick={() => onChange(q + 1)} className={btn}>
        <Icon name="plus" className="h-4 w-4" strokeWidth={2.6} />
      </button>
    </div>
  );
}

// A selectable offering card: a soft art panel with the emoji, the name, the price and an Add / − n + control.
// index staggers the entrance when shown is set by the parent (scrolled into view).
export function OfferingTile({ emoji, title, tag, desc, price, q, onChange, isHi, index = 0, shown = true }) {
  return (
    <article
      style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}
      className={`group relative isolate flex flex-col rounded-[22px] border bg-white p-2.5 transition-[transform,box-shadow,border-color] duration-300 sm:p-3 ${shown ? 'motion-safe:animate-[riseIn_0.7s_cubic-bezier(0.22,1,0.36,1)_backwards]' : 'opacity-0'} ${q ? 'border-leaf-400 shadow-[0_18px_34px_-22px_rgba(76,128,8,0.85)] ring-2 ring-leaf-200' : 'border-cream-line shadow-[0_12px_28px_-24px_rgba(24,62,17,0.5)] hover:-translate-y-1.5 hover:border-honey-300 hover:shadow-[0_26px_40px_-26px_rgba(185,139,39,0.9)]'}`}
    >
      {/* art panel */}
      <div className={`relative flex h-[92px] items-center justify-center overflow-hidden rounded-[16px] transition-colors duration-300 sm:h-[110px] ${q ? 'bg-[radial-gradient(circle_at_50%_60%,#E3F1D2_0%,#F2F8EA_60%,#F7FBF1_100%)]' : 'bg-[radial-gradient(circle_at_50%_60%,#FBEFC9_0%,#FDF6E2_55%,#FFFBF0_100%)]'}`}>
        <svg viewBox="0 0 100 100" className={`pointer-events-none absolute h-[150%] w-auto opacity-40 transition duration-700 group-hover:opacity-70 motion-safe:group-hover:animate-[spinSlow_14s_linear_infinite] ${q ? 'text-leaf-300' : 'text-honey-300'}`} fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="50" cy="50" r="30" strokeWidth="0.8" />
          <circle cx="50" cy="50" r="40" strokeWidth="0.6" strokeDasharray="2 3" />
          {Array.from({ length: 12 }, (_, i) => <path key={i} d="M50 14v6" strokeWidth="1" transform={`rotate(${i * 30} 50 50)`} />)}
        </svg>
        <span className="relative text-[42px] drop-shadow-[0_8px_10px_rgba(120,80,20,0.25)] transition duration-500 group-hover:-translate-y-1 group-hover:scale-110 sm:text-[48px]" aria-hidden="true">{emoji || '🪔'}</span>
        {tag && <span className="absolute left-2 top-2 hidden max-w-[calc(100%-3.5rem)] truncate sm:block rounded-full bg-white/90 px-2 py-0.5 text-[11.5px] font-semibold text-honey-700 shadow-sm backdrop-blur">{tag}</span>}
        {q > 0 && (
          <span className="absolute right-2 top-2 flex h-7 min-w-7 items-center justify-center gap-0.5 rounded-full bg-leaf-600 px-1.5 text-[12.5px] font-bold text-white shadow ring-2 ring-white motion-safe:animate-[popIn_0.3s_ease-out]">
            <Icon name="check" className="h-3 w-3" strokeWidth={3.2} />{q}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
        <h3 className="!m-0 line-clamp-2 min-h-[2.6em] font-serif !text-[15.5px] !font-bold !leading-[1.3] !text-leaf-900 sm:!text-[16.5px]" translate="no">{title}</h3>
        {desc && <p className="m-0 mt-1 hidden text-[13.5px] leading-snug text-stone-500 sm:line-clamp-2" translate="no">{desc}</p>}
        <span className="min-h-3 flex-1" aria-hidden="true" />
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-serif text-[21px] font-bold leading-none text-leaf-800">{price}</span>
          <QtyStepper q={q} onChange={onChange} label={title} isHi={isHi} />
        </div>
      </div>
    </article>
  );
}

// Name, WhatsApp number, gotra, purpose and family names: the sankalp details both booking forms ask for.
export function SankalpFields({ idp, isHi, v, set, errors, familyLabel, twoCol = false }) {
  const err = (k) => errors[k] && <p role="alert" id={`${idp}-err-${k}`} className="m-0 mt-1.5 flex items-center gap-1.5 text-[14px] font-medium text-rose-700"><Icon name="alert" className="h-4 w-4 shrink-0" strokeWidth={2} />{errors[k]}</p>;
  return (
    <>
      <div>
        <label htmlFor={`${idp}-name`} className={labelCls}>{isHi ? 'यजमान का पूरा नाम' : 'Devotee full name'} <span className="text-rose-600">*</span></label>
        <input id={`${idp}-name`} className={fieldCls} value={v.name} onChange={(e) => set.name(e.target.value)} placeholder={isHi ? 'उदा. रमेश कुमार शर्मा' : 'e.g. Ramesh Kumar Sharma'} autoComplete="name" aria-invalid={!!errors.name} />
        {err('name')}
      </div>
      <div className={twoCol ? 'grid gap-4 sm:grid-cols-2' : 'contents'}>
        <div>
          <label htmlFor={`${idp}-phone`} className={labelCls}>{isHi ? 'WhatsApp नंबर' : 'WhatsApp number'} <span className="text-rose-600">*</span></label>
          <div className="relative">
            <Icon name="phone" className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-leaf-600" strokeWidth={2} />
            <input id={`${idp}-phone`} type="tel" inputMode="tel" className={`${fieldCls} pl-11`} value={v.phone} onChange={(e) => set.phone(e.target.value)} placeholder="98765 43210" autoComplete="tel" aria-invalid={!!errors.phone} />
          </div>
          <p className="m-0 mt-1.5 text-[13.5px] text-stone-500">{isHi ? 'संकल्प का वीडियो इसी नंबर पर भेजा जाएगा।' : 'Your sankalp video is sent to this number.'}</p>
          {err('phone')}
        </div>
        <div>
          <label htmlFor={`${idp}-gotra`} className={labelCls}>{isHi ? 'गोत्र' : 'Gotra'}</label>
          <input id={`${idp}-gotra`} className={fieldCls} value={v.gotra} disabled={v.gotraUnknown} onChange={(e) => set.gotra(e.target.value)} placeholder={isHi ? 'उदा. भारद्वाज / कश्यप' : 'e.g. Bharadwaj / Kashyap'} aria-invalid={!!errors.gotra} />
          {err('gotra')}
          <label className="mt-2 flex cursor-pointer items-start gap-2.5 text-[14px] font-medium text-stone-700">
            <input type="checkbox" checked={v.gotraUnknown} onChange={(e) => set.gotraUnknown(e.target.checked)} className="mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer accent-leaf-600" />
            <span>{isHi ? 'गोत्र ज्ञात नहीं है (कश्यप गोत्र से संकल्प होगा)' : "I don't know my gotra (Kashyap gotra will be used)"}</span>
          </label>
        </div>
      </div>
      <div>
        <label htmlFor={`${idp}-purpose`} className={labelCls}>{isHi ? 'संकल्प का उद्देश्य' : 'Purpose of sankalp'}</label>
        <select id={`${idp}-purpose`} className={`${fieldCls} cursor-pointer`} value={v.purpose} onChange={(e) => set.purpose(e.target.value)}>
          {PURPOSES.map(([hi, en]) => <option key={hi} value={hi}>{isHi ? hi : en}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`${idp}-family`} className={labelCls}>{familyLabel || (isHi ? 'परिवार के अन्य सदस्य (वैकल्पिक)' : 'Other family members (optional)')}</label>
        <textarea id={`${idp}-family`} rows={2} maxLength={500} className={`${fieldCls} resize-none`} value={v.family} onChange={(e) => set.family(e.target.value)} placeholder={isHi ? 'प्रति पंक्ति एक नाम' : 'One name per line'} />
      </div>
    </>
  );
}

// Wallet balance strip with an add-funds action when it is short.
export function WalletStrip({ isHi, signedIn, balance, needed, onAddFunds, onSignIn, money }) {
  if (!signedIn) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-honey-200 bg-honey-50 p-3.5">
        <span className="flex items-center gap-2.5 text-[14.5px] font-medium text-stone-700"><Icon name="wallet" className="h-5 w-5 text-honey-700" strokeWidth={2} />{isHi ? 'वॉलेट से भुगतान हेतु साइन-इन करें' : 'Sign in to pay from your wallet'}</span>
        <button type="button" onClick={onSignIn} className="shrink-0 cursor-pointer rounded-full border-0 bg-leaf-600 px-4 py-2 text-[14px] font-bold text-white transition hover:bg-leaf-700">{isHi ? 'साइन-इन' : 'Sign in'}</button>
      </div>
    );
  }
  const short = needed > 0 && balance < needed;
  return (
    <div className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 ${short ? 'border-honey-300 bg-honey-50' : 'border-leaf-200 bg-leaf-50/70'}`}>
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${short ? 'bg-honey-100 text-honey-700' : 'bg-white text-leaf-700'} ring-1 ring-inset ring-cream-line`}><Icon name="wallet" className="h-5 w-5" strokeWidth={2} /></span>
        <div>
          <span className="block text-[13px] text-stone-500">{isHi ? 'आपका वॉलेट' : 'Your wallet'}</span>
          <b className="text-[16px] font-bold text-leaf-900">{money(balance || 0)}</b>
          {short && <span className="ml-1.5 text-[13px] font-semibold text-rose-700">({isHi ? `₹${(needed - balance).toFixed(0)} कम` : `₹${(needed - balance).toFixed(0)} short`})</span>}
        </div>
      </div>
      {short ? (
        <button type="button" onClick={onAddFunds} className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-leaf-600 px-4 py-2 text-[14px] font-bold text-white transition hover:bg-leaf-700"><Icon name="plus" className="h-4 w-4" strokeWidth={2.4} />{isHi ? 'राशि जोड़ें' : 'Add funds'}</button>
      ) : (
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1 text-[13px] font-bold text-leaf-700 ring-1 ring-inset ring-leaf-200"><Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} />{isHi ? 'तैयार' : 'Ready'}</span>
      )}
    </div>
  );
}

// Error / insufficient-funds note under a booking form.
export function FormMessage({ message, isHi, onAddFunds }) {
  if (!message) return null;
  return (
    <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-[14.5px] text-rose-800">
      <p className="m-0 flex items-start gap-2 font-medium"><Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />{message.text}</p>
      {message.needsFunds && (
        <button type="button" onClick={onAddFunds} className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-leaf-600 py-2.5 text-[15px] font-bold text-white transition hover:bg-leaf-700">
          <Icon name="wallet" className="h-4 w-4" strokeWidth={2} />{isHi ? 'वॉलेट में राशि जोड़ें' : 'Add funds to wallet'}
        </button>
      )}
    </div>
  );
}

// The big gold pay button.
export function PayButton({ children, disabled, busy }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="group relative flex h-[56px] w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full border-0 bg-[linear-gradient(180deg,#6DB032_0%,#5E9F19_45%,#4C8008_100%)] text-[17px] font-bold text-white shadow-[0_16px_30px_-14px_rgba(76,128,8,0.85),inset_0_1px_0_rgba(255,255,255,0.28)] transition hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0"
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-[60%] w-[45%] -skew-x-[20deg] bg-gradient-to-r from-transparent via-white/40 to-transparent transition-[left] duration-700 group-hover:left-[120%]" />
      {busy ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" /> : <Icon name="lock" className="h-[18px] w-[18px]" strokeWidth={2.2} />}
      <span className="relative">{children}</span>
    </button>
  );
}

export const openWallet = () => {
  if (window.App && typeof window.App.openWalletModal === 'function') window.App.openWalletModal();
  else window.location.href = '/wallet';
};

// Centered status block (loading, not found, error).
export function StateBlock({ icon = 'temple', title, text, children, loading }) {
  return (
    <div className="ui-v2 flex min-h-[60vh] items-center justify-center bg-cream px-4 py-16 text-center" role={loading ? 'status' : undefined}>
      <div className="max-w-md">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] text-honey-700 ring-1 ring-honey-200">
          {loading ? <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-honey-200 border-t-leaf-600" aria-hidden="true" /> : <Icon name={icon} className="h-7 w-7" strokeWidth={1.8} />}
        </span>
        {title && <h1 className="!m-0 !mt-5 font-serif !text-[26px] !font-bold !text-leaf-900">{title}</h1>}
        {text && <p className="m-0 mt-2 text-[16px] text-stone-600">{text}</p>}
        {children && <div className="mt-6 flex justify-center">{children}</div>}
      </div>
    </div>
  );
}
