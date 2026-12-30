import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../ui/Icon.jsx';
import Button from '../ui/Button.jsx';
import ZodiacChakra from '../ui/ZodiacChakra.jsx';
import { useCart, MAX_QTY } from '../../pages/AstroMallPage/cartStore.js';

// The Astro Mall cart as a side drawer, available on every page. Open it from anywhere with openCart().
// CartButton is the basket in the header: it only appears once the cart has something in it.

const OPEN_EVENT = 'astro:open-cart';
export const openCart = () => window.dispatchEvent(new Event(OPEN_EVENT));
const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export function CartButton() {
  const { count } = useCart();
  const [bump, setBump] = useState(false);
  const last = useRef(count);
  useEffect(() => {
    if (count > last.current) { setBump(true); const t = setTimeout(() => setBump(false), 650); last.current = count; return () => clearTimeout(t); }
    last.current = count;
    return undefined;
  }, [count]);
  if (!count) return null;
  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`}
      title="Your cart"
      className={`relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-leaf-200 bg-white text-leaf-800 shadow-[0_6px_16px_-10px_rgba(24,62,17,0.6)] transition hover:-translate-y-0.5 hover:border-leaf-400 hover:bg-leaf-50 motion-safe:animate-[popIn_0.35s_ease-out] ${bump ? 'motion-safe:animate-[shake_0.5s_ease-in-out]' : ''}`}
    >
      <Icon name="bag" className="h-[19px] w-[19px]" strokeWidth={2} />
      <span key={count} className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-leaf-600 px-1 text-[11.5px] font-bold leading-none text-white ring-2 ring-white motion-safe:animate-[popIn_0.3s_ease-out]">
        {count > 99 ? '99+' : count}
      </span>
    </button>
  );
}

export default function CartDrawer() {
  const cart = useCart();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const before = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    box.current?.querySelector('[data-close]')?.focus();
    return () => { document.body.style.overflow = prevOverflow; document.removeEventListener('keydown', onKey); if (before && before.focus) before.focus(); };
  }, [open]);

  if (!open) return null;
  const go = (to) => { setOpen(false); navigate(to); };
  const optionText = (o = {}) => Object.values(o).filter(Boolean).join(' · ');

  return (
    <div className="ui-v2 fixed inset-0 z-[1200] flex justify-end bg-leaf-900/50 backdrop-blur-[2px] motion-safe:animate-[fadeIn_0.25s_ease-out]" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div ref={box} role="dialog" aria-modal="true" aria-label="Your cart" className="flex h-full w-full max-w-md flex-col bg-cream shadow-[0_0_80px_-20px_rgba(0,0,0,0.5)] motion-safe:animate-[heroIn_0.4s_cubic-bezier(0.22,1,0.36,1)_both]">
        <div className="relative overflow-hidden bg-[radial-gradient(120%_140%_at_10%_0%,#2F6B1A,#123009)] px-6 py-5 text-white">
          <ZodiacChakra className="pointer-events-none absolute -right-12 -top-14 h-40 w-40 text-honey-300/20" />
          <div className="relative flex items-center justify-between gap-3">
            <h2 className="!m-0 flex items-center gap-2.5 font-serif !text-[22px] !font-bold !text-white">
              <Icon name="bag" className="h-6 w-6 text-honey-200" strokeWidth={1.8} />Your cart
              <span className="rounded-full bg-honey-300 px-2 py-0.5 font-sans text-[13px] font-bold text-leaf-900">{cart.count}</span>
            </h2>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close cart" data-close
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-white/15 text-white ring-1 ring-white/25 transition duration-300 hover:rotate-90 hover:bg-white hover:text-leaf-900">
              <Icon name="close" className="h-[18px] w-[18px]" strokeWidth={2} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {cart.items.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-honey-100 text-honey-700 ring-8 ring-honey-50"><Icon name="bag" className="h-7 w-7" strokeWidth={1.7} /></span>
              <p className="m-0 mt-5 text-[16px] font-semibold text-leaf-900">Your cart is empty</p>
              <p className="m-0 mt-1 text-[14px] text-stone-500">Add sacred items to get started.</p>
              <Button size="md" className="mt-5" onClick={() => go('/astro-mall')}>Browse products</Button>
              <button type="button" onClick={() => go('/my-orders')} className="mt-3 inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent py-1.5 text-[14.5px] font-semibold text-leaf-700 hover:text-leaf-900">
                <Icon name="gift" className="h-4 w-4" strokeWidth={2} />Track my orders
              </button>
            </div>
          ) : (
            <ul className="m-0 list-none space-y-3 p-0">
              {cart.items.map((item) => (
                <li key={item.key} className="flex gap-3 rounded-2xl border border-cream-line bg-white p-3 shadow-[0_10px_24px_-22px_rgba(24,62,17,0.6)]">
                  <Link to={`/mall/product/${item.product_id}`} onClick={() => setOpen(false)} className="shrink-0">
                    <img src={item.image} alt="" className="h-20 w-20 rounded-xl object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start gap-2">
                      <Link to={`/mall/product/${item.product_id}`} onClick={() => setOpen(false)} className="line-clamp-2 min-w-0 flex-1 text-[15px] font-bold leading-snug text-leaf-900 hover:text-leaf-600">{item.title}</Link>
                      <button type="button" onClick={() => cart.remove(item.key)} aria-label={`Remove ${item.title}`}
                        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-stone-400 transition hover:bg-rose-50 hover:text-rose-600">
                        <Icon name="close" className="h-4 w-4" strokeWidth={2} />
                      </button>
                    </div>
                    {optionText(item.options) && <p className="m-0 mt-0.5 text-[13px] capitalize text-stone-500">{optionText(item.options)}</p>}
                    <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                      <div className="flex items-center rounded-full bg-cream ring-1 ring-inset ring-cream-line" role="group" aria-label={`Quantity of ${item.title}`}>
                        <button type="button" aria-label="Fewer" disabled={item.quantity <= 1} onClick={() => cart.setQuantity(item.key, item.quantity - 1)} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-[18px] font-bold text-leaf-800 hover:bg-white disabled:cursor-not-allowed disabled:opacity-35">−</button>
                        <span className="w-6 text-center text-[14.5px] font-bold text-leaf-900">{item.quantity}</span>
                        <button type="button" aria-label="More" disabled={item.quantity >= MAX_QTY} onClick={() => cart.setQuantity(item.key, item.quantity + 1)} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-leaf-800 hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"><Icon name="plus" className="h-3.5 w-3.5" strokeWidth={2.6} /></button>
                      </div>
                      <span className="text-[16px] font-bold text-leaf-900">{money(item.unit_price * item.quantity)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="border-t border-cream-line bg-white p-5">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[15px] font-semibold text-stone-600">Subtotal</span>
              <span className="font-serif text-[26px] font-bold text-leaf-900">{money(cart.subtotal)}</span>
            </div>
            <p className="m-0 mb-4 text-[13px] text-stone-500">Final price, delivery and offers are confirmed at checkout.</p>
            <Button size="lg" arrow className="w-full" onClick={() => go('/astro-mall/checkout')}>Proceed to checkout</Button>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => go('/astro-mall')} className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 bg-cream text-[14.5px] font-semibold text-leaf-800 ring-1 ring-inset ring-cream-line transition hover:bg-leaf-50 hover:ring-leaf-200">
                <Icon name="bag" className="h-4 w-4" strokeWidth={2} />Continue shopping
              </button>
              <button type="button" onClick={() => go('/my-orders')} className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 bg-cream text-[14.5px] font-semibold text-leaf-800 ring-1 ring-inset ring-cream-line transition hover:bg-leaf-50 hover:ring-leaf-200">
                <Icon name="gift" className="h-4 w-4" strokeWidth={2} />Track my orders
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
