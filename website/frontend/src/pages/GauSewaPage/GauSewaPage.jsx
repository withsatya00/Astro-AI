import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { announceBalance } from '../../components/WalletModal/walletApi.js';
import WalletModal from '../../components/WalletModal/WalletModal.jsx';
import { useLang } from '../BhaktiPage/lang.js';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import PageHero, { TrustStrip } from '../../components/ui/PageHero.jsx';

// Gau Sewa: a one-time donation to a gaushala, paid from the Astro Jyotish wallet. Everything shown here comes from the
// backend (/api/v1/gau-sewa): the recipient, the amount rules, the published updates and the receipt.
const API = '/api/v1/gau-sewa';

// Photos for the three kinds of seva. (cow-calf.webp is not used: the picture has text printed on it.)
const PURPOSES = [
  { id: 'chaara', title: 'Daily Green Fodder Seva', desc: 'Nutritious fresh green grass, jaggery and bran for the cows.', photo: '/assets/img/gausewa/cow-feeding-art.webp' },
  { id: 'chikitsa', title: 'Medical Care & Rehabilitation', desc: 'Medicines, bandages and veterinary treatment for injured and aged cows.', photo: '/assets/img/gausewa/gaushala-shelter-real.webp' },
  { id: 'general', title: 'General Gau Seva', desc: 'Where it is needed most: food, shelter and care for the cows.', photo: '/assets/img/gausewa/cow-mother-calf.webp' },
];
const PURPOSE_NAME = { chaara: 'Daily Green Fodder Seva', chikitsa: 'Medical Care & Rehabilitation', general: 'General Gau Seva' };
const DEFAULT_RULES = { presets: [101, 501, 1100], min_amount: 11, max_amount: 100000 };
const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

async function getJson(path, init = {}) {
  const token = localStorage.getItem('astro_access_token');
  const headers = {
    ...(init.headers || {}),
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
  const res = await fetch(`${API}${path}`, { ...init, headers });
  let data = null;
  try { data = await res.json(); } catch (e) { /* not json */ }
  if (!res.ok) {
    const d = data && data.detail;
    const err = new Error(typeof d === 'string' ? d : Array.isArray(d) ? d.map((x) => String(x.msg || '').replace(/^Value error, /, '')).join('; ') : 'Something went wrong. Please try again.');
    err.status = res.status;
    throw err;
  }
  return data;
}

const dateText = (iso) => {
  const d = iso ? new Date(iso) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
};

const container = 'mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8';
const hover = 'transition duration-300 hover:-translate-y-1 hover:border-honey-300 hover:shadow-[0_20px_40px_-24px_rgba(24,62,17,0.45),0_10px_26px_-14px_rgba(214,170,70,0.4)]';
const scrollTo = (id) => (e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); };

function Eyebrow({ children, light = false }) {
  return (
    <p className={`m-0 flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-[0.14em] ${light ? 'text-honey-200' : 'text-honey-600'}`}>
      <span className={`h-px w-6 ${light ? 'bg-honey-300' : 'bg-honey-400'}`} />{children}
    </p>
  );
}

function Dialog({ label, onClose, children }) {
  const box = useRef(null);
  useEffect(() => {
    const before = document.activeElement;
    const onKey = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab' || !box.current) return;
      const items = box.current.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])');
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    const close = box.current && box.current.querySelector('[data-close]');
    if (close) close.focus();
    return () => { document.removeEventListener('keydown', onKey); if (before && before.focus) before.focus(); };
  }, [onClose]);
  return (
    <div className="ui-v2 fixed inset-0 z-[1200] flex items-end justify-center bg-leaf-900/55 motion-safe:animate-[fadeIn_0.25s_ease-out] sm:items-center sm:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} role="dialog" aria-modal="true" aria-label={label} className="relative max-h-[92vh] w-full overflow-y-auto overscroll-contain rounded-t-[28px] bg-white shadow-[0_40px_100px_-30px_rgba(0,0,0,0.55)] motion-safe:animate-[sheetUp_0.45s_cubic-bezier(0.22,1,0.36,1)_both] sm:max-w-md sm:rounded-[28px]">
        <button
          type="button"
          data-close
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25 transition duration-300 hover:rotate-90 hover:bg-white hover:text-leaf-900"
        >
          <Icon name="close" className="h-[18px] w-[18px]" strokeWidth={2} />
        </button>
        {children}
      </div>
    </div>
  );
}

function ReceiptHeader({ title, sub }) {
  return (
    <div className="relative overflow-hidden bg-[radial-gradient(120%_140%_at_10%_0%,#2F6B1A,#123009)] px-6 pb-6 pt-7 text-center text-white">
      <ZodiacChakra className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 text-honey-300/20 motion-safe:animate-[spin_120s_linear_infinite]" />
      <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-honey-300 text-leaf-900 shadow-[0_10px_24px_-8px_rgba(214,170,70,0.9)] motion-safe:animate-[popIn_0.5s_0.15s_cubic-bezier(0.22,1,0.36,1)_both]">
        <Icon name="check" className="h-7 w-7" strokeWidth={3} />
      </span>
      <p className="relative m-0 mt-3 text-[12.5px] font-bold uppercase tracking-[0.14em] text-honey-200">Gau Seva Dana</p>
      <h2 className="relative m-0 mt-1 font-serif text-[24px] font-bold text-white">{title}</h2>
      {sub && <p className="relative m-0 mt-1 text-[14px] text-white/75">{sub}</p>}
    </div>
  );
}

function ReceiptCard({ info }) {
  const rows = [
    ['Reference', info.reference],
    ['Date', dateText(info.paid_at || info.created_at)],
    ['Donor', info.donor_name],
    ['Seva', PURPOSE_NAME[info.purpose] || info.purpose],
    ['Given to', info.recipient_name],
  ].filter((r) => r[1]);
  return (
    <div className="rounded-2xl border border-dashed border-honey-300 bg-honey-50/60 p-4 text-[14px]" translate="no">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-3 border-b border-honey-200/70 py-2 first:pt-0">
          <span className="text-stone-500" translate="yes">{k}</span><strong className="text-right font-semibold text-leaf-900">{v}</strong>
        </div>
      ))}
      <div className="flex items-center justify-between pt-3">
        <span className="font-bold text-stone-700" translate="yes">Amount given</span>
        <strong className="font-serif text-[24px] font-bold text-leaf-900">{money(info.amount)}</strong>
      </div>
    </div>
  );
}

const downloadHref = (token) => `${API}/donations/receipt/${encodeURIComponent(token)}/download`;

export function GauSewaReceiptPage() {
  const { token } = useParams();
  const [state, setState] = useState({ loading: true });
  useEffect(() => {
    window.scrollTo({ top: 0 });
    let on = true;
    getJson(`/donations/receipt/${encodeURIComponent(token)}`)
      .then((info) => on && setState({ info }))
      .catch((e) => on && setState({ error: e.status === 404 ? 'We could not find this receipt.' : e.message }));
    return () => { on = false; };
  }, [token]);
  return (
    <div className="ui-v2 min-h-[70vh] w-full bg-cream px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-md overflow-hidden rounded-[28px] border border-cream-line bg-white shadow-[0_30px_60px_-36px_rgba(24,62,17,0.6)]">
        <ReceiptHeader title="Donation receipt" sub={state.info ? 'Thank you for your contribution.' : null} />
        <div className="p-6">
          {state.loading && <p role="status" className="m-0 text-center text-[14px] text-stone-500">Loading your receipt…</p>}
          {state.error && <p role="alert" className="m-0 rounded-xl bg-rose-50 p-3 text-[14px] text-rose-700 ring-1 ring-rose-200">{state.error}</p>}
          {state.info && (
            <>
              <ReceiptCard info={state.info} />
              {state.info.receipt_available ? (
                <Button href={downloadHref(token)} download icon="text" size="lg" className="mt-5 w-full">Download receipt</Button>
              ) : <p className="m-0 mt-4 text-[14px] text-stone-500">A receipt is available once the payment is confirmed.</p>}
            </>
          )}
          <Link to="/gau-sewa" className="mt-5 flex items-center justify-center gap-1.5 text-[14.5px] font-semibold text-leaf-700 hover:text-leaf-900">
            <Icon name="chevronLeft" className="h-4 w-4" strokeWidth={2.2} />Back to Gau Seva
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function GauSewaPage() {
  const { currentUser, openAuthModal } = useAuth();
  const [config, setConfig] = useState(null);
  const [gaushala, setGaushala] = useState(undefined); // undefined while loading, null if none accepts donations
  const [updates, setUpdates] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);

  const [purpose, setPurpose] = useState('chaara');
  const [preset, setPreset] = useState(501);
  const [custom, setCustom] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [hideName, setHideName] = useState(false);
  const [errors, setErrors] = useState({});
  const [formMessage, setFormMessage] = useState(null); // { text, needsFunds }
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [walletOpen, setWalletOpen] = useState(false);

  useEffect(() => { window.scrollTo({ top: 0 }); }, []);

  const load = useCallback(() => {
    setLoadFailed(false);
    getJson('/config').then(setConfig).catch(() => setConfig(DEFAULT_RULES));
    getJson('/gaushalas')
      .then((d) => setGaushala((d.gaushalas || []).find((g) => g.accepting_donations) || null))
      .catch(() => { setGaushala(null); setLoadFailed(true); });
    getJson('/updates?limit=6').then((d) => setUpdates(d.updates || [])).catch(() => setUpdates([]));
  }, []);
  useEffect(load, [load]);

  useEffect(() => { if (currentUser && !name) setName(currentUser.full_name || currentUser.name || ''); }, [currentUser]); // eslint-disable-line react-hooks/exhaustive-deps

  const rules = { ...DEFAULT_RULES, ...(config || {}) };
  const customText = custom.trim();
  const amount = customText ? Number(customText) : preset;
  const amountOk = Number.isInteger(amount) && amount >= rules.min_amount && amount <= rules.max_amount;
  const accepting = !!gaushala;
  const lang = useLang();
  const hindi = lang === 'hi';

  const validate = () => {
    const e = {};
    if (!amountOk) e.amount = `Enter a whole amount between ${money(rules.min_amount)} and ${money(rules.max_amount)}.`;
    const n = name.replace(/\s+/g, ' ').trim();
    if (n.length < 2 || n.length > 120) e.name = 'Enter the donor name (2 to 120 characters).';
    if (email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) e.email = 'Enter a valid email address or leave it blank.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (busy) return;
    setFormMessage(null);
    if (!validate()) return;
    if (!currentUser) {
      setFormMessage({ text: 'Please sign in to give from your Astro Jyotish wallet.' });
      openAuthModal('login');
      return;
    }
    setBusy(true);
    try {
      const out = await getJson('/donations/wallet', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount, purpose, donor_name: name.replace(/\s+/g, ' ').trim(), donor_email: email.trim() || null,
          hide_name_public: hideName, gaushala_id: gaushala.id,
        }),
      });
      if (typeof out.new_balance === 'number') announceBalance(out.new_balance);
      let info = { reference: out.reference, donor_name: out.donor_name, purpose: out.purpose, amount: out.amount, recipient_name: out.recipient_name, paid_at: new Date().toISOString() };
      try { info = { ...info, ...(await getJson(`/donations/receipt/${encodeURIComponent(out.receipt_token)}`)) }; } catch (e) { /* the response above is enough */ }
      setReceipt({ info, token: out.receipt_token });
      setCustom('');
    } catch (e) {
      if (e.status === 401) { setFormMessage({ text: 'Please sign in to give from your Astro Jyotish wallet.' }); openAuthModal('login'); }
      else setFormMessage({ text: e.message, needsFunds: e.status === 402 });
    }
    setBusy(false);
  };

  const field = (bad) => `block h-12 w-full rounded-2xl border bg-cream/60 px-4 text-[15px] text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-leaf-400 focus:bg-white focus:ring-4 focus:ring-leaf-200/50 focus-visible:!outline-none ${bad ? 'border-rose-300' : 'border-cream-line'}`;
  const label = 'mb-1.5 block text-[14px] font-semibold text-leaf-900';
  const err = (key) => errors[key] && <p role="alert" id={`gs-err-${key}`} className="m-0 mt-1.5 flex items-center gap-1.5 text-[13px] text-rose-700"><Icon name="alert" className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />{errors[key]}</p>;
  const closeReceipt = useCallback(() => setReceipt(null), []);
  const chosen = PURPOSES.find((p) => p.id === purpose);

  const trust = [
    ['shield', 'Published Updates', 'Posted by the gaushala'],
    ['user', 'Named Recipient', 'Shown before you give'],
    ['text', 'Receipt at once', 'Right after you give'],
  ];

  return (
    <div className="ui-v2 w-full min-w-0 overflow-x-hidden bg-cream pb-16 sm:pb-20">
      {/* ---------- hero + trust strip, in the style of the home page ---------- */}
      <PageHero
        id="gau-title"
        image="/assets/img/gau-sewa-hero-v2.webp?v=hero_v4"
        imageAlt="Sacred Gau Seva Gomata and Calf"
        imagePosition="object-[75%_center]"
        caption="Illustrative image"
        kicker="Gau Seva · Sacred cow protection"
        lead="A little kindness,"
        highlight="a lifetime of care"
        sub="Bring Gau Seva into your life. Your contribution supports the daily food, medical care and shelter of cows at the gaushala named below."
      >
        <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
          <Button href="#gs-donation-form" onClick={scrollTo('gs-donation-form')} size="lg" icon="heart" arrow className="w-full sm:w-auto">Donate now</Button>
          <Button href="#gs-updates-section" onClick={scrollTo('gs-updates-section')} variant="gold" size="lg" icon="calendar" className="w-full sm:w-auto [&_svg:first-of-type]:text-honey-500">Gaushala updates</Button>
        </div>
        <ul className="m-0 mt-6 flex list-none flex-wrap justify-center gap-2 p-0 lg:justify-start">
          {['Green fodder', 'Medical care', 'Shelter'].map((label) => (
            <li key={label} className="flex items-center gap-2 rounded-full border border-leaf-100 bg-white/90 py-1.5 pl-1.5 pr-3.5 text-[14px] font-medium text-stone-700 shadow-[0_4px_12px_-8px_rgba(24,62,17,0.35)]">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-leaf-600 text-white"><Icon name="check" className="h-3 w-3" strokeWidth={3} /></span>
              {label}
            </li>
          ))}
        </ul>
      </PageHero>
      <TrustStrip items={trust} />

      {/* ---------- choose seva + donate ---------- */}
      <div className={`${container} mt-12 grid items-start gap-8 sm:mt-16 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-10`}>
        <div className="order-1 min-w-0 space-y-8 lg:order-none">
          <div>
            <Eyebrow>An offering for the selfless</Eyebrow>
            <h2 className="m-0 mt-2 font-serif text-[28px] font-bold leading-tight text-leaf-900 sm:text-[34px]">Your kindness, their everyday care</h2>
            <p className="m-0 mt-2 max-w-[620px] text-[16px] leading-relaxed text-stone-600">Choose a Gau Seva option that resonates with your devotion. Each contribution supports fresh green fodder, veterinary care and clean shelter.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3" role="radiogroup" aria-label="Seva purpose">
            {PURPOSES.map((p) => {
              const on = purpose === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setPurpose(p.id)}
                  className={`group relative flex overflow-hidden rounded-[22px] border bg-white text-left transition duration-300 sm:flex-col ${on ? 'border-leaf-500 shadow-[0_20px_40px_-24px_rgba(76,128,8,0.7)] ring-2 ring-leaf-500' : `border-cream-line ${hover}`}`}
                >
                  <span className="relative block w-28 shrink-0 overflow-hidden sm:aspect-[4/3] sm:w-full">
                    <img src={p.photo} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  </span>
                  <span className="block flex-1 p-4">
                    <span className="block pr-6 text-[16px] font-bold leading-snug text-leaf-900">{p.title}</span>
                    <span className="mt-1 block text-[13.5px] leading-snug text-stone-500">{p.desc}</span>
                  </span>
                  <span aria-hidden="true" className={`absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full ring-2 transition ${on ? 'bg-leaf-600 text-white ring-white' : 'bg-white/90 text-transparent ring-cream-line'}`}>
                    <Icon name="check" className="h-4 w-4" strokeWidth={3} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="order-3 min-w-0 space-y-8 lg:order-none lg:col-start-1">
          {gaushala && (
            <div className="relative overflow-hidden rounded-[24px] border border-honey-200 bg-[linear-gradient(135deg,#FFFDF3,#FBF3DA)] p-5 sm:p-7" translate="no">
              <ZodiacChakra className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 text-honey-300/40" />
              <div className="relative flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-leaf-600 text-white shadow-[0_10px_22px_-12px_rgba(76,128,8,0.9)]"><Icon name="temple" className="h-6 w-6" strokeWidth={1.8} /></span>
                <div className="min-w-0">
                  <p className="m-0 text-[12.5px] font-bold uppercase tracking-[0.12em] text-honey-700" translate="yes">Your contribution goes to</p>
                  <h3 className="m-0 mt-1 font-serif text-[22px] font-bold leading-snug text-leaf-900">{gaushala.beneficiary_name || gaushala.name}</h3>
                  <p className="m-0 mt-1 flex items-center gap-1.5 text-[14px] text-stone-500"><Icon name="home" className="h-4 w-4 shrink-0 text-leaf-600" strokeWidth={1.9} />{[gaushala.name, gaushala.location].filter(Boolean).join(' · ')}</p>
                </div>
              </div>
              {(gaushala.introduction || gaushala.beneficiary_details) && (
                <div className="relative mt-4 space-y-2 border-t border-dashed border-honey-300 pt-4 text-[15px] leading-relaxed text-stone-700">
                  {gaushala.introduction && <p className="m-0">{gaushala.introduction}</p>}
                  {gaushala.beneficiary_details && <p className="m-0">{gaushala.beneficiary_details}</p>}
                </div>
              )}
            </div>
          )}

        </div>

        {/* donation card */}
        <div id="gs-donation-form" className="order-2 scroll-mt-28 lg:order-none lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="overflow-hidden rounded-[28px] border border-cream-line bg-white shadow-[0_30px_60px_-36px_rgba(24,62,17,0.6)]">
            <div className="relative overflow-hidden bg-[radial-gradient(120%_140%_at_10%_0%,#2F6B1A,#123009)] px-6 py-6 text-white sm:px-7">
              <ZodiacChakra className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 text-honey-300/20 motion-safe:animate-[spin_120s_linear_infinite]" />
              <Eyebrow light>Gau Seva Dana</Eyebrow>
              <h3 className="relative m-0 mt-2 font-serif text-[26px] font-bold text-white">Sacred donation</h3>
              <p className="relative m-0 mt-1.5 text-[14px] leading-relaxed text-white/75">Your donation is paid from your Astro Jyotish wallet and a receipt is issued straight away.</p>
            </div>

            <div className="p-5 sm:p-7">
              {gaushala === undefined && (
                <div role="status" className="flex items-center gap-3 text-[14px] text-stone-500">
                  <ZodiacChakra className="h-6 w-6 text-honey-500 motion-safe:animate-[spin_6s_linear_infinite]" />Loading…
                </div>
              )}
              {gaushala === null && (
                <div role="status" className="rounded-2xl bg-honey-50 p-4 text-[14px] text-honey-700 ring-1 ring-inset ring-honey-200">
                  {loadFailed ? 'We could not load the donation details. ' : 'Donations are not open yet. The gaushala details are still being set up.'}
                  {loadFailed && <button type="button" onClick={load} className="font-bold underline underline-offset-2">Try again</button>}
                </div>
              )}

              {accepting && (
                <form onSubmit={submit} className="space-y-5" noValidate>
                  <fieldset className="m-0 border-0 p-0">
                    <legend className={label}>Select amount</legend>
                    <div className="grid grid-cols-3 gap-2.5">
                      {rules.presets.map((amt) => {
                        const on = preset === amt && !customText;
                        return (
                          <button
                            key={amt}
                            type="button"
                            aria-pressed={on}
                            onClick={() => { setPreset(amt); setCustom(''); setErrors((x) => ({ ...x, amount: undefined })); }}
                            className={`h-12 rounded-2xl text-[16px] font-bold transition duration-300 active:scale-95 ${on ? 'bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white shadow-[0_10px_22px_-10px_rgba(76,128,8,0.9)]' : 'bg-cream text-leaf-900 ring-1 ring-inset ring-cream-line hover:-translate-y-0.5 hover:ring-honey-300'}`}
                          >
                            {money(amt)}
                          </button>
                        );
                      })}
                    </div>
                    <div className="relative mt-2.5">
                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[16px] font-bold text-leaf-700">₹</span>
                      <input
                        aria-label="Custom contribution amount"
                        type="number"
                        inputMode="numeric"
                        min={rules.min_amount}
                        max={rules.max_amount}
                        step="1"
                        placeholder="Or enter your own amount"
                        value={custom}
                        onChange={(e) => setCustom(e.target.value)}
                        aria-invalid={!!errors.amount}
                        aria-describedby={errors.amount ? 'gs-err-amount' : undefined}
                        className={`${field(errors.amount)} pl-9 ${customText ? '!border-leaf-400 !bg-white' : ''}`}
                      />
                    </div>
                    {err('amount')}
                  </fieldset>

                  <div>
                    <label htmlFor="gs-name" className={label}>Devotee (Yajman) name <span className="text-rose-500">*</span></label>
                    <input id="gs-name" type="text" autoComplete="name" placeholder="e.g. Suresh Kumar" value={name} onChange={(e) => setName(e.target.value)}
                      aria-invalid={!!errors.name} aria-describedby={errors.name ? 'gs-err-name' : undefined} className={field(errors.name)} />
                    {err('name')}
                  </div>

                  <div>
                    <label htmlFor="gs-email" className={label}>Email <span className="font-normal text-stone-400">(optional)</span></label>
                    <input id="gs-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)}
                      aria-invalid={!!errors.email} aria-describedby={errors.email ? 'gs-err-email' : undefined} className={field(errors.email)} />
                    {err('email')}
                  </div>

                  <label className="flex cursor-pointer items-center gap-3 text-[14px] text-stone-600">
                    <input type="checkbox" checked={hideName} onChange={(e) => setHideName(e.target.checked)} className="peer sr-only" />
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white text-transparent ring-2 ring-inset ring-cream-line transition peer-checked:bg-leaf-600 peer-checked:text-white peer-checked:ring-leaf-600 peer-focus-visible:ring-leaf-400">
                      <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    Do not show my name in public lists
                  </label>

                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3 ring-1 ring-inset ring-cream-line">
                    <span className="min-w-0 text-[13.5px] text-stone-500">Seva<b className="block truncate text-[14.5px] text-leaf-900">{chosen ? chosen.title : ''}</b></span>
                    <span className="shrink-0 text-right text-[13.5px] text-stone-500">Amount<b className="block font-serif text-[22px] leading-tight text-leaf-900">{amountOk ? money(amount) : '—'}</b></span>
                  </div>

                  {formMessage && (
                    <div role="alert" className="rounded-2xl bg-rose-50 p-4 text-[14px] text-rose-800 ring-1 ring-inset ring-rose-200">
                      {formMessage.text}
                      {formMessage.needsFunds && (
                        <Button size="sm" icon="wallet" onClick={() => setWalletOpen(true)} className="mt-3">Add money to wallet</Button>
                      )}
                    </div>
                  )}

                  <Button type="submit" size="lg" icon="heart" disabled={busy} className="w-full !bg-[linear-gradient(180deg,#F3D67E,#D6A93C)] !text-leaf-900 disabled:opacity-60">
                    {busy ? 'Giving…' : amountOk ? (hindi ? `${money(amount)} वॉलेट से दान करें` : `Give ${money(amount)} from wallet`) : 'Give from wallet'}
                  </Button>
                  {!currentUser && <p className="m-0 text-center text-[13.5px] text-stone-500">You will be asked to sign in first.</p>}
                  <p className="m-0 flex items-center justify-center gap-1.5 text-[13px] text-stone-400"><Icon name="lock" className="h-3.5 w-3.5" strokeWidth={2} />Paid securely from your wallet</p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ---------- updates ---------- */}
      <section className={`${container} mt-14 scroll-mt-24 sm:mt-20`} id="gs-updates-section">
        <div className="mx-auto max-w-2xl text-center">
          <p className="m-0 flex items-center justify-center gap-2 text-[12.5px] font-bold uppercase tracking-[0.14em] text-honey-600"><span className="h-px w-6 bg-honey-400" />From the gaushala<span className="h-px w-6 bg-honey-400" /></p>
          <h2 className="m-0 mt-2 font-serif text-[28px] font-bold text-leaf-900 sm:text-[34px]">Recent care &amp; seva updates</h2>
        </div>
        {updates === null && <p role="status" className="m-0 mt-6 text-center text-[14px] text-stone-500">Loading updates…</p>}
        {updates && updates.length === 0 && (
          <p className="mx-auto mt-6 max-w-md text-center text-[15px] text-stone-500">No updates have been posted yet. Seva updates from the gaushala will appear here.</p>
        )}
        {updates && updates.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" translate="no">
            {updates.map((u) => (
              <article key={u.id} className={`group overflow-hidden rounded-[24px] border border-cream-line bg-white ${hover}`}>
                {u.photos && u.photos[0] && (
                  <div className="aspect-[16/10] overflow-hidden bg-cream"><img src={u.photos[0]} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" /></div>
                )}
                <div className="p-5">
                  <time dateTime={u.published_at} className="inline-flex items-center gap-1.5 rounded-full bg-honey-100 px-2.5 py-1 text-[12.5px] font-bold text-honey-700">
                    <Icon name="calendar" className="h-3.5 w-3.5" strokeWidth={2} />{dateText(u.published_at)}
                  </time>
                  <h3 className="m-0 mt-3 text-[17px] font-bold leading-snug text-leaf-900">{u.title}</h3>
                  <p className="m-0 mt-1.5 text-[14.5px] leading-relaxed text-stone-600">{u.body}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {receipt && (
        <Dialog label="Donation receipt" onClose={closeReceipt}>
          <ReceiptHeader title="Donation receipt" sub="Thank you for your sacred contribution!" />
          <div className="p-6">
            <ReceiptCard info={receipt.info} />
            <Button href={downloadHref(receipt.token)} download icon="text" size="lg" className="mt-5 w-full">Download receipt</Button>
            <Link to={`/gau-sewa/receipt/${receipt.token}`} onClick={closeReceipt} className="mt-4 block text-center text-[14.5px] font-semibold text-leaf-700 hover:text-leaf-900">Open receipt page</Link>
          </div>
        </Dialog>
      )}

      <WalletModal isOpen={walletOpen} onClose={() => setWalletOpen(false)} />
    </div>
  );
}
