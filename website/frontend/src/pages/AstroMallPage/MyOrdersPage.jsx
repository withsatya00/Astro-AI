import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { fetchMyOrders, fetchTracking, cancelOrder, requestReturn, isSignedIn } from './mallApi.js';
import { fetchWallet } from '../../components/WalletModal/walletApi.js';
import SimpleDialog from '../../components/SimpleDialog/SimpleDialog.jsx';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';

const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const STATUS = {
  PLACED: 'Order placed', PAID: 'Paid', ENERGIZING: 'Being energized', DISPATCHED: 'Dispatched', DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled', RETURN_REQUESTED: 'Return requested',
};
const BADGE = {
  PLACED: 'bg-honey-100 text-honey-700 ring-honey-200',
  PAID: 'bg-leaf-50 text-leaf-800 ring-leaf-200',
  ENERGIZING: 'bg-honey-100 text-honey-700 ring-honey-200',
  DISPATCHED: 'bg-sky-50 text-sky-800 ring-sky-200',
  DELIVERED: 'bg-leaf-600 text-white ring-leaf-600',
  CANCELLED: 'bg-rose-50 text-rose-700 ring-rose-200',
  RETURN_REQUESTED: 'bg-amber-50 text-amber-800 ring-amber-200',
};
// The journey every order follows; the card shows how far along it is.
const JOURNEY = [['PLACED', 'Placed'], ['PAID', 'Paid'], ['ENERGIZING', 'Energized'], ['DISPATCHED', 'Dispatched'], ['DELIVERED', 'Delivered']];
const FILTERS = [
  ['all', 'All', () => true],
  ['active', 'In progress', (o) => ['PLACED', 'PAID', 'ENERGIZING', 'DISPATCHED'].includes(o.status)],
  ['delivered', 'Delivered', (o) => o.status === 'DELIVERED' || o.status === 'RETURN_REQUESTED'],
  ['cancelled', 'Cancelled', (o) => o.status === 'CANCELLED'],
];
const PAY = { COD: ['Cash on delivery', 'coins'], WALLET: ['Paid from wallet', 'wallet'] };
const when = (iso) => {
  if (!iso) return '';
  const d = new Date(iso.replace(' ', 'T'));
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
};
const day = (iso) => {
  if (!iso) return '';
  const d = new Date(iso.replace(' ', 'T'));
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const ghostBtn = 'inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-white px-5 text-[15px] font-semibold text-leaf-800 ring-1 ring-inset ring-cream-line transition hover:bg-leaf-50 hover:ring-leaf-300 disabled:cursor-not-allowed disabled:opacity-50';
const dangerBtn = 'inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-white px-5 text-[15px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50';

function Progress({ status }) {
  const reached = JOURNEY.findIndex(([s]) => s === (status === 'RETURN_REQUESTED' ? 'DELIVERED' : status));
  const next = JOURNEY[reached + 1];
  return (
    <div className="mt-5">
    {/* phones: one line in place of the five labels, which would collide */}
    <p className="m-0 mb-3 flex flex-wrap items-baseline gap-x-2 text-[14.5px] sm:hidden">
      <span className="font-bold text-leaf-800">Step {reached + 1} of {JOURNEY.length} · {JOURNEY[reached]?.[1]}</span>
      {next && <span className="text-stone-500">Next: {next[1]}</span>}
    </p>
    <ol className="m-0 grid list-none grid-cols-5 p-0" aria-label="Order progress">
      {JOURNEY.map(([s, label], i) => {
        const done = i <= reached;
        return (
          <li key={s} className="relative flex flex-col items-center text-center" aria-current={i === reached ? 'step' : undefined}>
            {i > 0 && <span className={`absolute right-1/2 top-[13px] h-[3px] w-full -translate-y-1/2 rounded-full ${i <= reached ? 'bg-leaf-500' : 'bg-cream-line'}`} aria-hidden="true" />}
            <span className={`relative z-[1] flex h-[26px] w-[26px] items-center justify-center rounded-full ring-4 ring-white ${done ? 'bg-leaf-600 text-white' : 'bg-[#EFE8D6] text-stone-400'} ${i === reached ? 'shadow-[0_0_0_6px_rgba(109,176,50,0.18)]' : ''}`}>
              {done ? <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} /> : <span className="h-2 w-2 rounded-full bg-current" />}
            </span>
            <span className={`mt-2 hidden text-[13.5px] font-semibold leading-tight sm:block ${done ? 'text-leaf-800' : 'text-stone-400'}`}>{label}</span>
          </li>
        );
      })}
    </ol>
    </div>
  );
}

function Timeline({ data }) {
  return (
    <div className="mt-5 rounded-2xl bg-cream/70 p-4 ring-1 ring-inset ring-cream-line sm:p-5">
      <p className="m-0 text-[13px] font-bold uppercase tracking-[0.12em] text-honey-700">Tracking history</p>
      {data.steps.length === 0 ? (
        <p className="m-0 mt-2 text-[15px] text-stone-500">No updates yet. We will add them here as your order moves.</p>
      ) : (
        <ol className="m-0 mt-3 list-none space-y-0 p-0">
          {data.steps.map((s, i) => {
            const last = i === data.steps.length - 1;
            return (
              <li key={i} className="relative flex gap-3 pb-4 last:pb-0">
                {!last && <span className="absolute left-[9px] top-5 h-[calc(100%-12px)] w-0.5 bg-leaf-200" aria-hidden="true" />}
                <span className={`relative mt-1 h-[20px] w-[20px] shrink-0 rounded-full ring-4 ${last ? 'bg-leaf-600 ring-leaf-100' : 'bg-white ring-leaf-200'} ${last ? '' : 'border-2 border-leaf-500'}`} />
                <div className="min-w-0">
                  <p className="m-0 text-[15.5px] font-bold !text-leaf-900">{s.label_en}</p>
                  {s.note ? <p className="m-0 mt-0.5 text-[14.5px] text-stone-600">{s.note}</p> : null}
                  {s.time ? <p className="m-0 mt-0.5 text-[13.5px] text-stone-500">{when(s.time)}</p> : null}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {data.tracking_id && (
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-dashed border-cream-line pt-3 text-[14.5px] text-stone-600">
          <span>{data.provider ? `${data.provider} · ` : ''}Tracking number <b className="font-mono text-leaf-900">{data.tracking_id}</b></span>
          {data.external_url ? (
            <a href={data.external_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-leaf-700 underline-offset-4 hover:underline">
              Track on the courier site<Icon name="arrow" className="h-4 w-4 -rotate-45" strokeWidth={2.2} />
            </a>
          ) : null}
        </div>
      )}
      {data.courier_scans.length > 0 && (
        <ul className="m-0 mt-3 list-none space-y-2 p-0">
          {data.courier_scans.map((c, i) => (
            <li key={i} className="rounded-xl bg-white px-3 py-2 text-[14.5px] ring-1 ring-inset ring-cream-line">
              <b className="text-leaf-900">{c.status}</b>{c.location ? <span className="text-stone-600"> · {c.location}</span> : null}
              <span className="block text-[13px] text-stone-500">{c.time}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function OrderCard({ o, onChanged }) {
  const [open, setOpen] = useState(false);
  const [track, setTrack] = useState(null);
  const [trackErr, setTrackErr] = useState('');
  const [returning, setReturning] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [confirming, setConfirming] = useState(false);

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next && !track) {
      setTrackErr('');
      try { setTrack(await fetchTracking(o.id)); } catch (e) { setTrackErr(e.message); }
    }
  };

  const act = async (fn, okMsg) => {
    setBusy(true); setMsg('');
    try { await fn(); setMsg(okMsg); setTrack(null); setReturning(false); await onChanged(); } catch (e) { setMsg(e.message); } finally { setBusy(false); }
  };
  const cancel = () => {
    setConfirming(false);
    act(() => cancelOrder(o.id).then(() => fetchWallet().catch(() => {})), 'Order cancelled.');
  };

  const canCancel = o.status === 'PLACED' || o.status === 'PAID';
  const canReturn = o.status === 'DELIVERED';
  const [payLabel, payIcon] = PAY[o.payment_method] || [o.payment_method, 'wallet'];
  return (
    <li className="overflow-hidden rounded-[24px] border border-cream-line bg-white shadow-[0_18px_40px_-32px_rgba(24,62,17,0.55)] transition hover:border-honey-200 hover:shadow-[0_24px_46px_-30px_rgba(24,62,17,0.5)]">
      {/* order number strip */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-b border-cream-line bg-cream/60 px-4 py-3 sm:px-6">
        <p className="m-0 text-[14px] text-stone-600">Order <b className="font-semibold text-leaf-900">{o.order_number}</b><span className="mx-2 text-stone-300">·</span>{day(o.created_at)}</p>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13.5px] font-bold ring-1 ring-inset ${BADGE[o.status] || BADGE.PLACED}`}>
          {o.status === 'DELIVERED' && <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} />}
          {STATUS[o.status] || o.status}
        </span>
      </div>

      <div className="p-4 sm:p-6">
        <div className="flex gap-4">
          <Link to={`/mall/product/${o.product_id}`} className="shrink-0 cursor-pointer self-start">
            <img src={o.product_image} alt="" loading="lazy" className="!h-20 !w-20 !max-w-none rounded-2xl bg-honey-50 object-cover ring-1 ring-cream-line sm:!h-24 sm:!w-24" />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <Link to={`/mall/product/${o.product_id}`} className="line-clamp-2 cursor-pointer font-serif text-[18px] font-bold leading-snug text-leaf-900 hover:text-leaf-700 sm:text-[19px]">{o.product_title}</Link>
              <p className="m-0 shrink-0 font-serif text-[19px] font-bold !text-leaf-900 sm:text-[21px]">{money(o.total_price)}</p>
            </div>
            {o.options_label ? <p className="m-0 mt-1 text-[14.5px] text-stone-600">{o.options_label}</p> : null}
            <div className="mt-2.5 flex flex-wrap gap-2 text-[13.5px] font-semibold text-stone-600">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-2.5 py-1 ring-1 ring-inset ring-cream-line">Qty {o.quantity}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-2.5 py-1 ring-1 ring-inset ring-cream-line">
                <Icon name={payIcon} className="h-3.5 w-3.5 text-honey-600" strokeWidth={2} />{payLabel}
              </span>
            </div>
          </div>
        </div>

        {o.status === 'CANCELLED' ? (
          <p className="m-0 mt-5 flex items-center gap-2 rounded-2xl bg-rose-50/70 px-4 py-3 text-[14.5px] text-rose-800 ring-1 ring-inset ring-rose-100">
            <Icon name="close" className="h-4 w-4 shrink-0" strokeWidth={2.4} />This order was cancelled.{o.payment_method === 'WALLET' ? ' The amount went back to your wallet.' : ''}
          </p>
        ) : (
          <Progress status={o.status} />
        )}
        {o.status === 'RETURN_REQUESTED' && (
          <p className="m-0 mt-4 flex items-center gap-2 rounded-2xl bg-amber-50 px-4 py-3 text-[14.5px] text-amber-900 ring-1 ring-inset ring-amber-200">
            <Icon name="alert" className="h-4 w-4 shrink-0" strokeWidth={2.2} />Return requested. We will contact you about it.
          </p>
        )}

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          <button type="button" onClick={toggle} aria-expanded={open}
            className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border-0 px-5 text-[15px] font-semibold transition ${open ? 'bg-leaf-700 text-white hover:bg-leaf-800' : 'bg-leaf-50 text-leaf-800 ring-1 ring-inset ring-leaf-200 hover:bg-leaf-100'}`}>
            <TruckGlyph className="h-[18px] w-[18px]" />{open ? 'Hide tracking' : 'Track order'}
            <Icon name="chevron" className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} strokeWidth={2.2} />
          </button>
          {canCancel && <button type="button" className={dangerBtn} onClick={() => setConfirming(true)} disabled={busy}><Icon name="close" className="h-4 w-4" strokeWidth={2.4} />Cancel order</button>}
          {canReturn && !returning && <button type="button" className={ghostBtn} onClick={() => setReturning(true)}><Icon name="arrow" className="h-4 w-4 rotate-180" strokeWidth={2.2} />Request return</button>}
        </div>

        {returning && (
          <form className="mt-4 rounded-2xl bg-cream/70 p-4 ring-1 ring-inset ring-cream-line" onSubmit={(e) => { e.preventDefault(); act(() => requestReturn(o.id, reason.trim()), 'Return requested. We will contact you.'); }}>
            <label htmlFor={`ret-${o.id}`} className="block text-[15px] font-bold text-leaf-900">Why do you want to return it?</label>
            <textarea id={`ret-${o.id}`} value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={300} required minLength={5} placeholder="e.g. damaged in transit, wrong item"
              className="mt-2 w-full resize-y rounded-2xl border-0 bg-white px-4 py-3 text-[15.5px] text-stone-800 outline-none ring-1 ring-inset ring-cream-line placeholder:text-stone-400 focus:ring-2 focus:ring-leaf-400" />
            <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
              <Button type="submit" disabled={busy || reason.trim().length < 5} className="disabled:cursor-not-allowed disabled:opacity-50">Send return request</Button>
              <button type="button" className={ghostBtn} onClick={() => setReturning(false)}>Not now</button>
            </div>
          </form>
        )}
        {msg && <p className="m-0 mt-4 rounded-2xl bg-leaf-50 px-4 py-3 text-[14.5px] font-semibold text-leaf-800 ring-1 ring-inset ring-leaf-200" role="status">{msg}</p>}
        {open && (track ? <Timeline data={track} />
          : trackErr ? <p className="m-0 mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-[14.5px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200" role="alert">{trackErr}</p>
          : <div className="mt-5 h-28 animate-pulse rounded-2xl bg-[#EFE8D6]" aria-hidden="true" />)}
      </div>

      {confirming && (
        <SimpleDialog label="Cancel order" onClose={() => setConfirming(false)}>
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100"><Icon name="alert" className="h-6 w-6" strokeWidth={2} /></span>
          <h3 className="!m-0 !mt-4 pr-10 font-serif !text-[22px] font-bold !text-leaf-900">Cancel this order?</h3>
          <p className="m-0 mt-2 text-[15px] leading-relaxed text-stone-600">{o.product_title} · {o.order_number}.{o.payment_method === 'WALLET' ? ' The amount will be refunded to your wallet.' : ''}</p>
          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button type="button" className={ghostBtn} onClick={() => setConfirming(false)}>Keep order</button>
            <button type="button" onClick={cancel} disabled={busy} className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border-0 bg-rose-600 px-5 text-[15px] font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50">Yes, cancel order</button>
          </div>
        </SimpleDialog>
      )}
    </li>
  );
}

function TruckGlyph({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3 6h11v9H3zM14 9h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" />
    </svg>
  );
}

// Centered message card used for signed-out, empty and error states.
function StateCard({ icon, title, text, children }) {
  return (
    <section className="relative mx-auto max-w-[560px] overflow-hidden rounded-[28px] border border-cream-line bg-white px-6 py-10 text-center shadow-[0_24px_60px_-40px_rgba(24,62,17,0.55)] sm:px-10 sm:py-12">
      <ZodiacChakra className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 text-honey-400/[0.12]" />
      <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[linear-gradient(160deg,#F7E2A4,#D9A441)] text-leaf-900 shadow-[0_14px_28px_-14px_rgba(217,164,65,0.9)]">
        <Icon name={icon} className="h-8 w-8" strokeWidth={1.8} />
      </span>
      <h2 className="relative !m-0 !mt-5 font-serif !text-[24px] font-bold !text-leaf-900 sm:!text-[26px]">{title}</h2>
      <p className="relative m-0 mx-auto mt-2 max-w-[400px] text-[15.5px] leading-relaxed text-stone-600">{text}</p>
      <div className="relative mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">{children}</div>
    </section>
  );
}

export default function MyOrdersPage() {
  const { openAuthModal } = useAuth();
  const signedIn = isSignedIn();
  const [orders, setOrders] = useState(null);
  const [err, setErr] = useState('');
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    if (!isSignedIn()) { setOrders([]); return; }
    try { setOrders((await fetchMyOrders()).orders); setErr(''); } catch (e) { setErr(e.status === 401 ? 'Please sign in again to see your orders.' : e.message); setOrders([]); }
  }, []);
  useEffect(() => { window.scrollTo({ top: 0 }); load(); }, [load]);

  const list = orders || [];
  const shown = list.filter((FILTERS.find(([id]) => id === filter) || FILTERS[0])[2]);

  return (
    <main className="ui-v2 w-full min-w-0 overflow-x-hidden bg-cream pb-16 sm:pb-20">
      {/* header */}
      <header className="relative isolate overflow-hidden border-b border-cream-line bg-[radial-gradient(70%_120%_at_0%_0%,#F4EFDB,transparent_70%),radial-gradient(60%_120%_at_100%_100%,#E8EFDA,transparent_70%)]">
        <ZodiacChakra className="pointer-events-none absolute -right-24 -top-28 -z-10 h-[360px] w-[360px] text-honey-400/[0.14] motion-safe:animate-[spin_180s_linear_infinite] sm:h-[440px] sm:w-[440px]" />
        <div className="mx-auto flex max-w-[1000px] flex-col gap-5 px-4 py-8 sm:px-6 sm:py-10 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <p className="m-0 inline-flex items-center gap-2 text-[13.5px] font-bold uppercase tracking-[0.16em] text-honey-700">
              <Icon name="bag" className="h-4 w-4" strokeWidth={2} />Astro Mall
            </p>
            <h1 className="!m-0 !mt-2 font-serif !text-[34px] font-bold leading-tight !text-leaf-900 sm:!text-[40px]">My orders</h1>
            <p className="m-0 mt-2 max-w-[520px] text-[16px] leading-relaxed text-stone-600">Follow each order from energization to your doorstep, cancel before it is energized, or ask for a return.</p>
          </div>
          <Button to="/astro-mall" variant="gold" size="lg" icon="bag" className="w-full shrink-0 md:w-auto">Continue shopping</Button>
        </div>
      </header>

      <div className="mx-auto max-w-[1000px] px-4 pt-8 sm:px-6 sm:pt-10">
        {!signedIn ? (
          <StateCard icon="lock" title="Sign in to see your orders" text="Your orders, tracking and returns are saved to your account.">
            <Button size="lg" icon="user" onClick={() => openAuthModal('login')}>Sign in</Button>
            <Button to="/astro-mall" variant="outline" size="lg" icon="bag">Browse Astro Mall</Button>
          </StateCard>
        ) : orders === null ? (
          <div className="space-y-4" role="status" aria-label="Loading orders">
            {[0, 1].map((i) => <div key={i} className="h-[230px] animate-pulse rounded-[24px] bg-[#EFE8D6]" />)}
          </div>
        ) : (
          <>
            {err && (
              <p className="m-0 mb-5 flex items-center gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-[15px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200" role="alert">
                <Icon name="alert" className="h-4 w-4 shrink-0" strokeWidth={2.2} />{err}
              </p>
            )}
            {list.length === 0 && !err ? (
              <StateCard icon="gift" title="No orders yet" text="When you order from the Astro Mall, you can follow it here.">
                <Button to="/astro-mall" size="lg" icon="bag" arrow>Browse Astro Mall</Button>
              </StateCard>
            ) : list.length > 0 && (
              <>
                <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Filter orders">
                  {FILTERS.map(([id, label, test]) => {
                    const count = list.filter(test).length;
                    const on = filter === id;
                    return (
                      <button key={id} type="button" role="tab" aria-selected={on} onClick={() => setFilter(id)}
                        className={`inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border-0 px-4 text-[15px] font-semibold transition ${on ? 'bg-leaf-700 text-white shadow-[0_10px_20px_-12px_rgba(47,107,26,0.9)]' : 'bg-white text-stone-600 ring-1 ring-inset ring-cream-line hover:text-leaf-800 hover:ring-leaf-300'}`}>
                        {label}
                        <span className={`min-w-[24px] rounded-full px-1.5 py-0.5 text-center text-[13px] font-bold ${on ? 'bg-white/20 text-white' : 'bg-cream text-stone-500'}`}>{count}</span>
                      </button>
                    );
                  })}
                </div>
                {shown.length === 0 ? (
                  <p className="m-0 rounded-[24px] border border-dashed border-cream-line bg-white px-6 py-10 text-center text-[15.5px] text-stone-500">No orders in this list.</p>
                ) : (
                  <ul className="m-0 grid list-none gap-5 p-0">{shown.map((o) => <OrderCard key={o.id} o={o} onChanged={load} />)}</ul>
                )}
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}
