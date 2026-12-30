import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useWallet, recharge, MIN_RECHARGE, MAX_RECHARGE } from './walletApi.js';
import Icon from '../ui/Icon.jsx';
import ZodiacChakra from '../ui/ZodiacChakra.jsx';

const PACKS = [100, 250, 500, 1000, 2100];
const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// Transaction rows are shared with the wallet page.
export function TransactionList({ rows, empty, roomy }) {
  if (!rows.length) {
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-honey-100 text-honey-700 ring-8 ring-honey-50"><Icon name="wallet" className="h-5 w-5" strokeWidth={1.8} /></span>
        <p className="m-0 mt-4 text-[14.5px] text-stone-500">{empty}</p>
      </div>
    );
  }
  return rows.map((tx) => {
    const credit = tx.type === 'credit';
    return (
      <div key={tx.id} className={`flex items-center gap-3 border border-cream-line bg-white ${roomy ? 'rounded-2xl p-3.5' : 'rounded-2xl p-3'} transition hover:border-honey-300`}>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${credit ? 'bg-leaf-50 text-leaf-700 ring-1 ring-leaf-100' : 'bg-rose-50 text-rose-600 ring-1 ring-rose-100'}`} aria-hidden="true">
          <Icon name={credit ? 'plus' : 'arrow'} className={`h-4 w-4 ${credit ? '' : '-rotate-45'}`} strokeWidth={2.4} />
        </span>
        <span className="min-w-0 flex-1">
          <strong className="block text-[14px] font-semibold leading-snug text-leaf-900">{tx.title}</strong>
          <small className="mt-0.5 block truncate text-[12.5px] text-stone-500">{tx.date} · {tx.ref}</small>
        </span>
        <span className={`shrink-0 text-[15px] font-extrabold ${credit ? 'text-leaf-700' : 'text-rose-600'}`}>
          {credit ? '+' : '−'}₹{tx.amount}
        </span>
      </div>
    );
  });
}

export default function WalletModal({ isOpen, onClose }) {
  const { currentUser, openAuthModal } = useAuth();
  const wallet = useWallet(isOpen);
  const [selectedPack, setSelectedPack] = useState(250);
  const [customAmount, setCustomAmount] = useState('');
  const [activeTab, setActiveTab] = useState('recharge');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { ok, text }

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const amount = customAmount ? Number(customAmount) : selectedPack;
  const invalid = !Number.isFinite(amount) || amount < MIN_RECHARGE || amount > MAX_RECHARGE;

  const signIn = () => { onClose(); openAuthModal('login'); };

  const handleRecharge = async (e) => {
    e.preventDefault();
    setMsg(null);
    if (invalid) { setMsg({ ok: false, text: `Enter an amount between ₹${MIN_RECHARGE} and ₹${MAX_RECHARGE.toLocaleString('en-IN')}.` }); return; }
    setBusy(true);
    try {
      const r = await recharge(amount, currentUser);
      setMsg({ ok: true, text: `₹${r.amount_added ?? amount} added to your wallet.` });
      setCustomAmount('');
      await wallet.refresh();
    } catch (err) {
      setMsg({ ok: false, text: err.message });
      if (err.status === 401) wallet.refresh();
    } finally { setBusy(false); }
  };

  return (
    <div style={{ zIndex: 9999 }} className="ui-v2 fixed inset-0 flex items-end justify-center bg-leaf-900/55 p-0 backdrop-blur-[6px] motion-safe:animate-[fadeIn_0.2s_ease-out] sm:items-center sm:p-4"
      role="dialog" aria-modal="true" aria-label="Astro Wallet" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="relative max-h-[94vh] w-full max-w-[460px] overflow-y-auto rounded-t-[28px] bg-[#FFFCF3] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.6)] ring-1 ring-[#EBD9A6] motion-safe:animate-[sheetUp_0.35s_cubic-bezier(0.22,1,0.36,1)] sm:rounded-[28px] sm:motion-safe:animate-[popIn_0.3s_cubic-bezier(0.22,1,0.36,1)] [scrollbar-width:thin]">
        {/* header */}
        <div className="flex items-center justify-between gap-3 px-6 pb-3 pt-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(160deg,#F7E2A4,#E0B354)] text-leaf-900 shadow-[0_8px_18px_-10px_rgba(201,150,58,0.9)]" aria-hidden="true">
              <Icon name="wallet" className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <h3 className="!m-0 !font-serif !text-[21px] !font-bold !leading-tight !text-leaf-900">Astro Wallet</h3>
              <small className="text-[13.5px] text-stone-500">Consultations, sevas and Astro Mall</small>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-white text-leaf-900 shadow-[inset_0_0_0_1px_#E7DFC9] transition duration-300 hover:rotate-90 hover:bg-leaf-50">
            <Icon name="close" className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>
        </div>

        <div className="px-6 pb-6">
          {/* balance */}
          <div className="relative isolate overflow-hidden rounded-[22px] bg-[radial-gradient(120%_140%_at_10%_0%,#2F6B1A,#123009)] p-5 text-white shadow-[0_22px_40px_-24px_rgba(18,48,9,0.9)]">
            <ZodiacChakra className="pointer-events-none absolute -right-16 -top-20 -z-10 h-56 w-56 text-honey-300/15 motion-safe:animate-[spin_120s_linear_infinite]" />
            <span className="block text-[12.5px] font-bold uppercase tracking-[0.14em] text-honey-200">Available balance</span>
            <div className="mt-1.5 font-serif text-[38px] font-bold leading-none text-white" aria-live="polite">
              {wallet.loading ? '…' : money(wallet.balance)}
            </div>
            <p className="m-0 mt-2.5 text-[13.5px] leading-snug !text-white/75">Use it for astrologer chat and calls, temple sevas and Astro Mall orders.</p>
            {wallet.signedIn && wallet.testMode && (
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-honey-300/20 px-2.5 py-1 text-[12.5px] font-semibold text-honey-100 ring-1 ring-inset ring-honey-200/40">
                <Icon name="alert" className="h-3.5 w-3.5" strokeWidth={2} />Test mode · no real money is charged
              </span>
            )}
          </div>

          {!wallet.signedIn ? (
            <div className="py-6 text-center">
              <p className="m-0 text-[15px] text-stone-600">Sign in to see your balance and add money.</p>
              <button type="button" onClick={signIn}
                className="mt-4 inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border-0 bg-[linear-gradient(180deg,#4F9A1E,#2F6B1A)] px-7 text-[15px] font-bold text-white shadow-[0_12px_24px_-14px_rgba(47,107,26,0.95)] transition hover:-translate-y-0.5">
                <Icon name="user" className="h-4 w-4" strokeWidth={2.2} />Sign in
              </button>
            </div>
          ) : (
            <>
              {wallet.error && <p role="alert" className="m-0 mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-[14px] text-rose-800 ring-1 ring-inset ring-rose-200">{wallet.error}</p>}

              {/* tabs */}
              <div className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-[#F4EEDC] p-1 ring-1 ring-inset ring-[#E7DFC9]" role="tablist">
                {[['recharge', 'Add money', 'plus'], ['history', 'History', 'calendar']].map(([id, label, icon]) => {
                  const on = activeTab === id;
                  return (
                    <button key={id} type="button" role="tab" aria-selected={on} onClick={() => setActiveTab(id)}
                      className={`flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border-0 text-[14.5px] font-bold transition ${on ? 'bg-white text-leaf-900 shadow-[0_6px_16px_-10px_rgba(24,62,17,0.6)]' : 'bg-transparent text-stone-500 hover:text-leaf-800'}`}>
                      <Icon name={icon} className={`h-4 w-4 ${on ? 'text-leaf-600' : ''}`} strokeWidth={2.2} />{label}
                    </button>
                  );
                })}
              </div>

              {activeTab === 'recharge' ? (
                <form onSubmit={handleRecharge} className="mt-5">
                  <fieldset className="m-0 border-0 p-0">
                    <legend className="mb-2.5 block p-0 text-[14.5px] font-bold text-leaf-900">Choose an amount</legend>
                    <div className="grid grid-cols-3 gap-2.5">
                      {PACKS.map((p) => {
                        const on = amount === p && !customAmount;
                        return (
                          <button key={p} type="button" aria-pressed={on} onClick={() => { setSelectedPack(p); setCustomAmount(''); }}
                            className={`relative flex h-14 cursor-pointer items-center justify-center rounded-2xl border-0 text-[17px] font-bold transition ${on ? 'bg-leaf-50 text-leaf-800 ring-2 ring-inset ring-leaf-500' : 'bg-white text-leaf-900 ring-1 ring-inset ring-[#E7DFC9] hover:-translate-y-0.5 hover:ring-honey-300'}`}>
                            ₹{p.toLocaleString('en-IN')}
                            {on && <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-leaf-600 text-white ring-2 ring-[#FFFCF3]"><Icon name="check" className="h-3 w-3" strokeWidth={3} /></span>}
                          </button>
                        );
                      })}
                    </div>
                    <label className="mt-3 flex h-12 items-center gap-2 rounded-2xl bg-white pl-4 pr-2 ring-1 ring-inset ring-[#E7DFC9] transition focus-within:ring-2 focus-within:ring-leaf-400">
                      <span className="text-[16px] font-bold text-stone-400">₹</span>
                      <span className="sr-only">Custom amount</span>
                      <input type="number" inputMode="numeric" placeholder={`Another amount (min ₹${MIN_RECHARGE})`} value={customAmount}
                        onChange={(e) => setCustomAmount(e.target.value)} min={MIN_RECHARGE} max={MAX_RECHARGE}
                        className="h-full min-w-0 flex-1 border-0 bg-transparent text-[15.5px] text-leaf-900 outline-none placeholder:text-stone-400 focus-visible:!outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
                    </label>
                  </fieldset>

                  {!wallet.available && <p role="alert" className="m-0 mt-3 text-[14px] text-rose-700">Online payments are not available right now. Please try again later.</p>}
                  {msg && (
                    <p role={msg.ok ? 'status' : 'alert'} className={`m-0 mt-3 flex items-center gap-2 rounded-2xl px-4 py-3 text-[14px] font-medium ring-1 ring-inset ${msg.ok ? 'bg-leaf-50 text-leaf-800 ring-leaf-100' : 'bg-rose-50 text-rose-700 ring-rose-200'}`}>
                      <Icon name={msg.ok ? 'check' : 'alert'} className="h-4 w-4 shrink-0" strokeWidth={2.4} />{msg.text}
                    </p>
                  )}

                  <button type="submit" disabled={busy || invalid || !wallet.available}
                    className="group mt-4 flex h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[linear-gradient(180deg,#4F9A1E,#2F6B1A)] text-[16px] font-bold text-white shadow-[0_14px_26px_-14px_rgba(47,107,26,0.95)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0">
                    {busy ? 'Processing…' : <>Add ₹{Number.isFinite(amount) ? amount.toLocaleString('en-IN') : 0}<Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={2.4} /></>}
                  </button>
                  <p className="m-0 mt-3 flex items-start justify-center gap-1.5 text-center text-[13px] leading-snug text-stone-500">
                    <Icon name="shield" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-leaf-600" strokeWidth={2} />
                    Payments are handled by Razorpay (UPI, cards, net banking). Your wallet is credited only after the payment is confirmed.
                  </p>
                </form>
              ) : (
                <div className="mt-4 max-h-[340px] space-y-2 overflow-y-auto pr-1 [scrollbar-width:thin]">
                  <TransactionList rows={wallet.rows} empty="No transactions yet." />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
