import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { fetchProduct, fetchRelated, fetchReviews, postReview, reviewCount } from '../AstroMallPage/mallApi.js';
import { useCart, MAX_QTY } from '../AstroMallPage/cartStore.js';
import { openCart } from '../../components/CartDrawer/CartDrawer.jsx';
import useLang from '../../utils/useLang.js';
import { useAuth } from '../../context/AuthContext.jsx';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';

// One product. Everything on this page (photos, price, options, certificate, return policy, reviews) comes from the
// backend; nothing is shown for a product unless the catalogue says it is true for that product.

const container = 'mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8';
const card = 'rounded-[26px] border border-cream-line bg-white shadow-[0_22px_50px_-38px_rgba(24,62,17,0.6)]';
const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const day = (iso) => { const d = new Date(String(iso).replace(' ', 'T')); return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };

function Stars({ value, className = 'h-4 w-4' }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => <Icon key={n} name="star" className={`${className} ${n <= Math.round(value) ? 'fill-honey-400 text-honey-500' : 'text-stone-300'}`} strokeWidth={1.6} />)}
    </span>
  );
}

function ReviewForm({ productId, onSaved }) {
  const { currentUser, openAuthModal } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!currentUser) { setMsg({ text: 'Please sign in to write a review.' }); openAuthModal('login'); return; }
    setBusy(true); setMsg(null);
    try {
      await postReview(productId, rating, comment.trim());
      setMsg({ ok: true, text: 'Thank you! Your review has been saved.' });
      setComment('');
      onSaved();
    } catch (err) {
      setMsg({ text: err.status === 401 ? 'Please sign in to write a review.' : err.message });
      if (err.status === 401) openAuthModal('login');
    }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="rounded-[22px] bg-[linear-gradient(180deg,#FFFDF5,#FBF4DF)] p-5 ring-1 ring-inset ring-honey-200 sm:p-6">
      <h3 className="!m-0 font-serif !text-[20px] !font-bold !text-leaf-900">Write a review</h3>
      <p className="m-0 mt-1 text-[14px] text-stone-500">You can review an item once your order for it is delivered. A new review replaces your earlier one.</p>
      <div className="mt-4 flex items-center gap-1" role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-label={`${n} out of 5`} aria-checked={n === rating} onClick={() => setRating(n)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent transition hover:scale-110 hover:bg-white">
            <Icon name="star" className={`h-7 w-7 ${n <= rating ? 'fill-honey-400 text-honey-500' : 'text-stone-300'}`} strokeWidth={1.5} />
          </button>
        ))}
      </div>
      <label htmlFor="pr-comment" className="mt-3 block text-[14.5px] font-bold text-leaf-900">Your experience (optional)</label>
      <textarea id="pr-comment" rows={3} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How was the item, the packing and the delivery?"
        className="mt-1.5 w-full resize-none rounded-2xl border border-cream-line bg-white p-3.5 text-[15px] text-stone-800 outline-none transition focus:border-leaf-400 focus:ring-4 focus:ring-leaf-100 focus-visible:!outline-none" />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={busy} icon="star">{busy ? 'Saving…' : 'Submit review'}</Button>
        {msg && <p role="status" className={`m-0 text-[14px] font-semibold ${msg.ok ? 'text-leaf-700' : 'text-rose-700'}`}>{msg.text}</p>}
      </div>
    </form>
  );
}

function Reviews({ product, onChanged }) {
  const [list, setList] = useState(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => { setFailed(false); fetchReviews(product.id).then(setList).catch(() => { setFailed(true); setList([]); }); }, [product.id]);
  useEffect(load, [load]);
  const total = reviewCount(product);
  const breakdown = product.rating_breakdown || {};
  return (
    <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="space-y-5">
        {total > 0 ? (
          <div className="rounded-[22px] bg-cream/60 p-5 ring-1 ring-inset ring-cream-line">
            <div className="flex items-end gap-3"><span className="font-serif text-[48px] font-bold leading-none text-leaf-900">{Number(product.rating).toFixed(1)}</span><span className="pb-1.5 text-[14px] text-stone-500">out of 5</span></div>
            <Stars value={product.rating} className="mt-2 h-5 w-5" />
            <p className="m-0 mt-1 text-[14px] text-stone-500">{total} {total === 1 ? 'review' : 'reviews'}</p>
            <ul className="m-0 mt-4 list-none space-y-1.5 p-0">
              {[5, 4, 3, 2, 1].map((n) => {
                const c = breakdown[String(n)] || 0;
                return (
                  <li key={n} className="flex items-center gap-2.5 text-[13.5px] text-stone-600">
                    <span className="w-7">{n} ★</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-white ring-1 ring-inset ring-cream-line"><span className="block h-full rounded-full bg-honey-400" style={{ width: `${(c / total) * 100}%` }} /></span>
                    <span className="w-6 text-right">{c}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div className="rounded-[22px] bg-cream/60 p-6 text-center ring-1 ring-inset ring-cream-line">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-honey-100 text-honey-700"><Icon name="star" className="h-6 w-6" strokeWidth={1.8} /></span>
            <p className="m-0 mt-3 font-serif text-[19px] font-bold text-leaf-900">No reviews yet</p>
            <p className="m-0 mt-1 text-[14px] text-stone-500">Bought this item? Be the first to share how it was.</p>
          </div>
        )}
      </div>
      <div className="space-y-4">
        {failed && <p role="alert" className="m-0 text-[14px] text-rose-700">We could not load the reviews. <button type="button" onClick={load} className="cursor-pointer border-0 bg-transparent p-0 font-bold underline">Try again</button></p>}
        {list && list.length > 0 && (
          <ul className="m-0 list-none space-y-3 p-0">
            {list.map((r) => (
              <li key={r.id} className="rounded-[20px] border border-cream-line bg-white p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-leaf-100 font-serif text-[17px] font-bold text-leaf-800">{(r.reviewer_name || 'B').charAt(0)}</span>
                  <div className="min-w-0 flex-1"><b className="block text-[15px] text-leaf-900" translate="no">{r.reviewer_name || 'Buyer'}</b><span className="text-[13px] text-stone-400">{day(r.created_at)}</span></div>
                  <span role="img" aria-label={`${r.rating} out of 5`}><Stars value={r.rating} /></span>
                </div>
                {r.comment && <p className="m-0 mt-2.5 text-[15px] leading-relaxed text-stone-700" translate="no">{r.comment}</p>}
              </li>
            ))}
          </ul>
        )}
        <ReviewForm productId={product.id} onSaved={() => { load(); onChanged(); }} />
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const lang = useLang();
  const cart = useCart();
  const [product, setProduct] = useState(null);
  const [missing, setMissing] = useState(false);
  const [related, setRelated] = useState([]);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('about');
  const [chosen, setChosen] = useState({});

  const load = useCallback(() => {
    let alive = true;
    fetchProduct(id, lang).then((p) => { if (!alive) return; if (p) { setProduct(p); setMissing(false); } else setMissing(true); }).catch(() => { if (alive) setMissing(true); });
    return () => { alive = false; };
  }, [id, lang]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setPhotoIndex(0); setQuantity(1); setActiveTab('about'); setProduct(null); setMissing(false);
  }, [id]);
  useEffect(() => {
    const stop = load();
    fetchRelated(id, lang).then(setRelated).catch(() => setRelated([]));
    return stop;
  }, [id, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (product && product.title) document.title = `${product.title} – Astro Mall | Astro Jyotish`; }, [product]);

  // Start each option (weight, metal, size) on its no-extra-charge choice, so the shopper only changes what they want.
  useEffect(() => {
    if (!product || !product.options || !product.options.length) { setChosen({}); return; }
    setChosen(Object.fromEntries(product.options.map((g) => [g.key, (g.values.find((v) => !v.price_delta) || g.values[0]).value])));
  }, [product && product.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (missing) {
    return (
      <div className="ui-v2 flex min-h-[60vh] items-center justify-center bg-cream px-4 py-16 text-center">
        <div className="max-w-md">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-honey-100 text-honey-700"><Icon name="bag" className="h-7 w-7" strokeWidth={1.8} /></span>
          <h1 className="!m-0 !mt-5 font-serif !text-[26px] !font-bold !text-leaf-900">Product not available</h1>
          <p className="m-0 mt-2 text-[16px] text-stone-600">This item may have been removed or is no longer listed.</p>
          <Button to="/astro-mall" icon="chevronLeft" className="mt-6">Back to Astro Mall</Button>
        </div>
      </div>
    );
  }
  if (!product) {
    return (
      <div className={`ui-v2 ${container} grid gap-8 bg-cream py-10 lg:grid-cols-2`} role="status" aria-label="Loading product">
        <div className="aspect-square animate-pulse rounded-[28px] bg-white" />
        <div className="space-y-4">{[60, 40, 120, 80, 56].map((h, i) => <div key={i} className="animate-pulse rounded-2xl bg-white" style={{ height: h }} />)}</div>
      </div>
    );
  }

  const delta = (product.options || []).reduce((sum, g) => {
    const v = g.values.find((x) => x.value === chosen[g.key]);
    return sum + (v ? v.price_delta || 0 : 0);
  }, 0);
  const unit = product.price + delta;
  // The list price moves with the chosen options too, so the "save" figure is always honest.
  const listPrice = product.original_price > product.price ? product.original_price + delta : 0;
  const save = listPrice > unit ? Math.round(((listPrice - unit) / listPrice) * 100) : 0;
  const addNow = () => { cart.add(product, quantity, chosen, unit); openCart(); };
  const buyNow = () => { cart.add(product, quantity, chosen, unit); navigate('/astro-mall/checkout'); };
  const photos = product.images && product.images.length ? product.images : [product.image];
  const total = reviewCount(product);
  const lowStock = product.in_stock && product.stock > 0 && product.stock <= 3;
  const showVedic = product.has_meta;

  const TABS = [
    ['about', 'About this item', 'text'],
    ...(showVedic ? [['wear', 'How to use', 'sun']] : []),
    ['policy', 'Certificate & returns', 'shield'],
    ['reviews', `Reviews${total ? ` (${total})` : ''}`, 'star'],
  ];

  return (
    <div className="ui-v2 w-full overflow-x-clip bg-cream pb-28 lg:pb-16">
      {/* soft header wash behind the product */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[420px] bg-[linear-gradient(180deg,#F8F1DE_0%,rgba(253,249,238,0)_100%)]" aria-hidden="true" />

      <div className={`${container} relative pt-6 sm:pt-8`}>
        <Link to="/astro-mall" className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-1.5 text-[14px] font-semibold text-leaf-800 ring-1 ring-inset ring-cream-line transition hover:bg-white hover:ring-leaf-300">
          <Icon name="chevronLeft" className="h-4 w-4" strokeWidth={2.2} />Astro Mall
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12">
          {/* ---------- gallery ---------- */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="group relative aspect-square overflow-hidden rounded-[28px] bg-white shadow-[0_30px_60px_-38px_rgba(24,62,17,0.7)] ring-1 ring-cream-line">
              <img
                key={photos[photoIndex]}
                src={photos[photoIndex]}
                alt={`${product.title}${photos.length > 1 ? ` – photo ${photoIndex + 1} of ${photos.length}` : ''}`}
                className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110 motion-safe:animate-[fadeIn_0.4s_ease-out]"
              />
              <div className="pointer-events-none absolute left-4 top-4 flex flex-col items-start gap-2">
                {product.is_energized && <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf-700/90 px-3 py-1.5 text-[13px] font-bold text-white shadow backdrop-blur"><Icon name="flame" className="h-3.5 w-3.5 text-honey-200" strokeWidth={2} />Vedic energized</span>}
                {product.lab_certified && <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[13px] font-bold text-leaf-800 shadow"><Icon name="shield" className="h-3.5 w-3.5 text-leaf-600" strokeWidth={2} />Lab certified</span>}
              </div>
              {save > 0 && <span className="absolute right-4 top-4 rounded-full bg-honey-300 px-3 py-1.5 text-[13.5px] font-bold text-leaf-900 shadow">{save}% off</span>}
            </div>
            {photos.length > 1 && (
              <div className="mt-3 flex gap-2.5">
                {photos.map((p, idx) => (
                  <button key={p} type="button" aria-label={`Show photo ${idx + 1}`} aria-pressed={photoIndex === idx} onClick={() => setPhotoIndex(idx)}
                    className={`h-20 w-20 cursor-pointer overflow-hidden rounded-2xl border-0 p-0 ring-2 transition ${photoIndex === idx ? 'ring-leaf-500' : 'opacity-70 ring-transparent hover:opacity-100'}`}>
                    <img src={p} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ---------- buy box ---------- */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-honey-100 px-3 py-1 text-[13px] font-bold uppercase tracking-[0.08em] text-honey-700">{product.category}</span>
              {!product.in_stock ? <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-[13px] font-bold text-rose-700 ring-1 ring-inset ring-rose-200">Out of stock</span>
                : lowStock ? <span className="inline-flex items-center gap-1.5 rounded-full bg-honey-50 px-3 py-1 text-[13px] font-bold text-honey-700 ring-1 ring-inset ring-honey-200"><Icon name="alert" className="h-3.5 w-3.5" strokeWidth={2.2} />Only {product.stock} left</span>
                : <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf-50 px-3 py-1 text-[13px] font-bold text-leaf-700 ring-1 ring-inset ring-leaf-200"><Icon name="check" className="h-3.5 w-3.5" strokeWidth={2.6} />In stock</span>}
            </div>

            <h1 className="!m-0 !mt-3 font-serif !text-[30px] !font-bold !leading-[1.15] !text-leaf-900 sm:!text-[38px]" translate="no">{product.title}</h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14.5px]">
              {total > 0 ? (
                <button type="button" onClick={() => { setActiveTab('reviews'); document.getElementById('pp-info')?.scrollIntoView({ behavior: 'smooth' }); }} className="flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-stone-600 hover:text-leaf-800">
                  <Stars value={product.rating} /><b className="text-leaf-900">{Number(product.rating).toFixed(1)}</b>({total} {total === 1 ? 'review' : 'reviews'})
                </button>
              ) : <span className="text-stone-500">No reviews yet</span>}
              {product.seller && (
                <span className="flex items-center gap-1.5 text-stone-600" translate="no">
                  <Icon name="user" className="h-4 w-4 text-leaf-600" strokeWidth={2} />Sold by <b className="text-leaf-900">{product.seller}</b>
                  {product.seller_verified && <Icon name="badge" className="h-4 w-4 text-leaf-600" strokeWidth={2} aria-label="Verified seller" />}
                </span>
              )}
            </div>

            {/* price */}
            <div className="mt-5 rounded-[22px] bg-[linear-gradient(135deg,#FFFDF5,#FBF2D8)] p-5 ring-1 ring-inset ring-honey-200">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span key={unit} className="font-serif text-[40px] font-bold leading-none text-leaf-900 motion-safe:animate-[popIn_0.3s_ease-out]">{money(unit)}</span>
                {listPrice > unit && <span className="text-[17px] text-stone-400 line-through">{money(listPrice)}</span>}
                {save > 0 && <span className="rounded-full bg-leaf-600 px-2.5 py-1 text-[13.5px] font-bold text-white">Save {money(listPrice - unit)}</span>}
              </div>
              <p className="m-0 mt-2 text-[14px] text-stone-600">Inclusive of all taxes · price for the options chosen below</p>
            </div>

            {/* options as pills */}
            {(product.options || []).map((g) => (
              <fieldset key={g.key} className="m-0 mt-5 border-0 p-0">
                <legend className="mb-2 p-0 text-[15px] font-bold text-leaf-900">{g.label}: <span className="font-semibold text-stone-500">{(g.values.find((v) => v.value === chosen[g.key]) || {}).label}</span></legend>
                <div className="flex flex-wrap gap-2">
                  {g.values.map((v) => {
                    const on = chosen[g.key] === v.value;
                    return (
                      <button key={v.value} type="button" aria-pressed={on} onClick={() => setChosen({ ...chosen, [g.key]: v.value })}
                        className={`flex cursor-pointer flex-col items-start rounded-2xl border-0 px-4 py-2.5 text-left ring-2 ring-inset transition ${on ? 'bg-leaf-50 ring-leaf-500' : 'bg-white ring-cream-line hover:-translate-y-0.5 hover:ring-honey-300'}`}>
                        <span className={`text-[15px] font-bold ${on ? 'text-leaf-800' : 'text-stone-700'}`}>{v.label}</span>
                        <span className={`text-[12.5px] font-semibold ${v.price_delta > 0 ? 'text-honey-700' : v.price_delta < 0 ? 'text-leaf-700' : 'text-stone-400'}`}>
                          {v.price_delta ? `${v.price_delta > 0 ? '+' : '−'}${money(Math.abs(v.price_delta))}` : 'Included'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}

            {/* quantity + actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex h-[54px] items-center rounded-full bg-white px-1.5 ring-1 ring-inset ring-cream-line" role="group" aria-label="Quantity">
                <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity(Math.max(1, quantity - 1))} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-[20px] font-bold text-leaf-800 hover:bg-cream disabled:cursor-not-allowed disabled:opacity-35">−</button>
                <span className="w-9 text-center text-[17px] font-bold text-leaf-900" aria-live="polite">{quantity}</span>
                <button type="button" aria-label="Increase quantity" disabled={quantity >= MAX_QTY} onClick={() => setQuantity(Math.min(MAX_QTY, quantity + 1))} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-leaf-800 hover:bg-cream disabled:cursor-not-allowed disabled:opacity-35"><Icon name="plus" className="h-4 w-4" strokeWidth={2.6} /></button>
              </div>
              <Button size="lg" icon="bag" disabled={!product.in_stock} onClick={addNow} className="flex-1 disabled:pointer-events-none disabled:opacity-50">Add to cart · {money(unit * quantity)}</Button>
            </div>
            <Button size="lg" variant="gold" arrow disabled={!product.in_stock} onClick={buyNow} className="mt-3 w-full disabled:pointer-events-none disabled:opacity-50">Buy now</Button>

            {/* honest quick facts */}
            <ul className="m-0 mt-6 grid list-none grid-cols-1 gap-2.5 p-0 sm:grid-cols-3">
              {[
                product.is_energized && ['flame', 'Energized', 'with Vedic mantras'],
                product.return_days && ['shield', `${product.return_days}-day returns`, 'see policy below'],
                ['lock', 'Secure checkout', 'wallet or cash on delivery'],
              ].filter(Boolean).map(([icon, t, s]) => (
                <li key={t} className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-inset ring-cream-line">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] text-honey-700 ring-1 ring-honey-200"><Icon name={icon} className="h-[18px] w-[18px]" strokeWidth={1.9} /></span>
                  <span><b className="block text-[14px] text-leaf-900">{t}</b><span className="text-[12.5px] text-stone-500">{s}</span></span>
                </li>
              ))}
            </ul>

            {showVedic && (
              <div className="mt-6 grid grid-cols-2 gap-3">
                {[['planet', 'Ruling planet', product.ruling_planet], ['lotus', 'Deity', product.deity]].map(([icon, k, v]) => (
                  <div key={k} className="rounded-2xl bg-white p-4 ring-1 ring-inset ring-cream-line">
                    <p className="m-0 flex items-center gap-1.5 text-[12.5px] font-bold uppercase tracking-[0.06em] text-stone-500"><Icon name={icon} className="h-3.5 w-3.5 text-honey-600" strokeWidth={2} />{k}</p>
                    <p className="m-0 mt-1 text-[15px] font-bold text-leaf-900">{v}</p>
                  </div>
                ))}
                <div className="col-span-2 rounded-2xl bg-white p-4 ring-1 ring-inset ring-cream-line">
                  <p className="m-0 flex items-center gap-1.5 text-[12.5px] font-bold uppercase tracking-[0.06em] text-stone-500"><Icon name="heart" className="h-3.5 w-3.5 text-honey-600" strokeWidth={2} />Helps with</p>
                  <p className="m-0 mt-1 text-[15px] font-semibold text-stone-700">{product.suitable_for}</p>
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-4 rounded-[22px] bg-[radial-gradient(120%_140%_at_0%_0%,#3E7A1E_0%,#1F4A12_60%,#173A0E_100%)] p-5 text-white">
              <div>
                <p className="m-0 text-[16px] font-bold text-white">Not sure this suits your chart?</p>
                <p className="m-0 mt-0.5 text-[14px] text-white/75">Ask a verified astrologer before you buy or wear it.</p>
              </div>
              <Link to="/astrologers" className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-honey-300 px-5 text-[14.5px] font-bold text-leaf-900 transition hover:bg-white">
                <Icon name="chat" className="h-4 w-4" strokeWidth={2} />Ask now
              </Link>
            </div>
          </div>
        </div>

        {/* ---------- details ---------- */}
        <section id="pp-info" className={`${card} mt-12 scroll-mt-24 p-5 sm:p-8`}>
          <div className="-mx-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div role="tablist" aria-label="Product information" className="flex w-max gap-1 rounded-full bg-cream p-1.5 ring-1 ring-inset ring-cream-line">
              {TABS.map(([tab, label, icon]) => (
                <button key={tab} type="button" role="tab" id={`pp-tab-${tab}`} aria-selected={activeTab === tab} aria-controls={`pp-panel-${tab}`} onClick={() => setActiveTab(tab)}
                  className={`flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border-0 px-4 py-2.5 text-[15px] font-semibold transition sm:px-5 ${activeTab === tab ? 'bg-[linear-gradient(180deg,#6DB032,#4C8008)] text-white shadow-[0_10px_22px_-12px_rgba(76,128,8,0.9)]' : 'bg-transparent text-stone-600 hover:bg-white hover:text-leaf-800'}`}>
                  <Icon name={icon} className="h-[18px] w-[18px]" strokeWidth={1.9} />{label}
                </button>
              ))}
            </div>
          </div>

          <div key={activeTab} role="tabpanel" id={`pp-panel-${activeTab}`} aria-labelledby={`pp-tab-${activeTab}`} className="mt-7 motion-safe:animate-[popIn_0.35s_ease-out]">
            {activeTab === 'about' && (
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                <div>
                  <h2 className="!m-0 font-serif !text-[24px] !font-bold !text-leaf-900">About this item</h2>
                  <p className="m-0 mt-3 text-[16.5px] leading-[1.8] text-stone-700" translate="no">{product.description || 'Details for this item will be added soon.'}</p>
                  {product.energized_details && (
                    <div className="mt-5 flex gap-3.5 rounded-[20px] bg-leaf-50/70 p-4 ring-1 ring-inset ring-leaf-100">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-leaf-600 text-white"><Icon name="flame" className="h-5 w-5" strokeWidth={1.9} /></span>
                      <div><b className="block text-[15px] text-leaf-900">How it is energized</b><p className="m-0 mt-0.5 text-[15px] leading-relaxed text-stone-700" translate="no">{product.energized_details}</p></div>
                    </div>
                  )}
                </div>
                <dl className="m-0 grid content-start gap-3">
                  {[['gem', 'Material', product.material], ['globe', 'Origin', product.origin], ['user', 'Seller', product.seller], ['grid', 'Category', product.category]].filter(([, , v]) => v).map(([icon, k, v]) => (
                    <div key={k} className="flex items-start gap-3 rounded-2xl bg-cream/60 p-4 ring-1 ring-inset ring-cream-line">
                      <Icon name={icon} className="mt-0.5 h-5 w-5 shrink-0 text-honey-600" strokeWidth={1.9} />
                      <div><dt className="text-[12.5px] font-bold uppercase tracking-[0.06em] text-stone-500">{k}</dt><dd className="m-0 mt-0.5 text-[15.5px] font-semibold text-leaf-900" translate="no">{v}</dd></div>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {activeTab === 'wear' && showVedic && (
              <div className="grid gap-5 md:grid-cols-3">
                {[['calendar', 'Best day', product.auspicious_day], ['sun', 'Sit facing', 'East or North, after a bath, on a clean asana'], ['planet', 'For', product.ruling_planet]].map(([icon, k, v], i) => (
                  <div key={k} className="rounded-[20px] bg-[linear-gradient(180deg,#FFFFFF,#FBF7EA)] p-5 ring-1 ring-inset ring-cream-line">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-leaf-600 font-serif text-[16px] font-bold text-white">{i + 1}</span>
                    <p className="m-0 mt-3 flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.06em] text-stone-500"><Icon name={icon} className="h-4 w-4 text-honey-600" strokeWidth={2} />{k}</p>
                    <p className="m-0 mt-1 text-[16px] font-semibold text-leaf-900">{v}</p>
                  </div>
                ))}
                <div className="relative isolate overflow-hidden rounded-[22px] bg-[radial-gradient(120%_140%_at_0%_0%,#3E7A1E_0%,#1F4A12_60%,#173A0E_100%)] p-6 text-center text-white md:col-span-3">
                  <ZodiacChakra className="pointer-events-none absolute -right-16 -top-16 -z-10 h-56 w-56 text-honey-300/20 motion-safe:animate-[spin_120s_linear_infinite]" />
                  <p className="m-0 text-[13px] font-bold uppercase tracking-[0.12em] text-honey-200">Chant 108 times while holding it</p>
                  <p className="m-0 mt-2 font-serif text-[26px] text-white" translate="no">{product.beej_mantra}</p>
                </div>
              </div>
            )}

            {activeTab === 'policy' && (
              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-[22px] bg-cream/60 p-5 ring-1 ring-inset ring-cream-line">
                  <h3 className="!m-0 flex items-center gap-2 font-serif !text-[20px] !font-bold !text-leaf-900"><Icon name="shield" className="h-5 w-5 text-honey-600" strokeWidth={1.9} />Lab certificate</h3>
                  {product.lab_certified ? (
                    <>
                      <p className="m-0 mt-2 text-[15px] leading-relaxed text-stone-700">This item ships with a lab certificate{product.certificate && product.certificate.lab ? ` from ${product.certificate.lab}` : ''}.</p>
                      {product.certificate_url && <Button href={product.certificate_url} target="_blank" rel="noopener noreferrer" variant="outline" size="sm" icon="eye" className="mt-4">View certificate</Button>}
                    </>
                  ) : <p className="m-0 mt-2 text-[15px] leading-relaxed text-stone-700">A lab certificate is not listed for this item.</p>}
                </div>
                <div className="rounded-[22px] bg-cream/60 p-5 ring-1 ring-inset ring-cream-line">
                  <h3 className="!m-0 flex items-center gap-2 font-serif !text-[20px] !font-bold !text-leaf-900"><Icon name="gift" className="h-5 w-5 text-honey-600" strokeWidth={1.9} />Returns{product.return_days ? ` · ${product.return_days} days` : ''}</h3>
                  <p className="m-0 mt-2 text-[15px] leading-relaxed text-stone-700">{product.return_text || 'Return terms for this item are shown at checkout.'}</p>
                  {product.gemstone_notice && <p className="m-0 mt-3 flex items-start gap-2 rounded-xl bg-honey-50 p-3 text-[14px] text-honey-700 ring-1 ring-inset ring-honey-200"><Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />Please consult your astrologer before wearing a gemstone.</p>}
                </div>
              </div>
            )}

            {activeTab === 'reviews' && <Reviews product={product} onChanged={load} />}
          </div>
        </section>

        {/* ---------- related ---------- */}
        {related.length > 0 && (
          <section aria-label="Related products" className="mt-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="!m-0 font-serif !text-[26px] !font-bold !text-leaf-900 sm:!text-[30px]">You may also like</h2>
              <Link to="/astro-mall" className="inline-flex items-center gap-1.5 text-[15px] font-bold text-leaf-700 hover:text-leaf-900">View all items<Icon name="arrow" className="h-4 w-4" strokeWidth={2.2} /></Link>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
              {related.slice(0, 4).map((r) => (
                <Link key={r.id} to={`/mall/product/${r.id}`} className="group flex flex-col overflow-hidden rounded-[22px] border border-cream-line bg-white shadow-[0_16px_36px_-30px_rgba(24,62,17,0.55)] transition duration-500 hover:-translate-y-1.5 hover:border-honey-300 hover:shadow-[0_30px_50px_-28px_rgba(185,139,39,0.6)]">
                  <div className="relative aspect-square overflow-hidden bg-cream">
                    <img src={r.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    {r.original_price > r.price && <span className="absolute left-2.5 top-2.5 rounded-full bg-honey-300 px-2 py-0.5 text-[12.5px] font-bold text-leaf-900">{Math.round(((r.original_price - r.price) / r.original_price) * 100)}% off</span>}
                  </div>
                  <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                    <span className="text-[12.5px] font-bold uppercase tracking-[0.06em] text-honey-700">{r.category}</span>
                    <p className="m-0 mt-1 line-clamp-2 font-serif text-[16px] font-bold leading-snug text-leaf-900" translate="no">{r.title}</p>
                    <div className="mt-auto flex items-baseline gap-2 pt-2">
                      <span className="text-[17px] font-bold text-leaf-900">{money(r.price)}</span>
                      {r.original_price > r.price && <span className="text-[13px] text-stone-400 line-through">{money(r.original_price)}</span>}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* phones: price and add-to-cart stay in reach */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-cream-line bg-white/95 px-4 py-3 shadow-[0_-12px_30px_-20px_rgba(24,62,17,0.5)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-[640px] items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block truncate text-[13px] text-stone-500">{product.title}</span>
            <b className="font-serif text-[21px] text-leaf-900">{money(unit * quantity)}</b>
          </div>
          <Button icon="bag" disabled={!product.in_stock} onClick={addNow} className="shrink-0 disabled:pointer-events-none disabled:opacity-50">Add to cart</Button>
        </div>
      </div>
    </div>
  );
}
