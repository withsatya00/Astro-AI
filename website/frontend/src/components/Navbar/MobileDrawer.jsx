import React, { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Icon from '../ui/Icon.jsx';
import LanguageSwitcher from './LanguageSwitcher.jsx';
import { displayName, useWalletBalance } from './HeaderAccount.jsx';
import { MAIN_LINKS, MANDIR_LINKS, AFTER_MANDIR_LINKS, MALL_LINKS, TOOL_GROUPS, WHATSAPP_URL } from './navConfig.js';

const DRAWER_TOOLS = [TOOL_GROUPS[0].tools, TOOL_GROUPS[1].tools.slice(0, 2)].flat();

function DrawerLink({ to, label, icon, end, onNavigate }) {
  // NavLink ignores the query string, so /mandir-seva and /mandir-seva?tab=mine would both light up; compare it here.
  const { search } = useLocation();
  const wantSearch = to.includes('?') ? to.slice(to.indexOf('?')) : '';
  const queryOk = (isActive) => isActive && (wantSearch ? search === wantSearch : !(end && search.includes('tab=')));
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive: navActive }) => { const isActive = queryOk(navActive); return (
        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[16px] font-medium transition-colors ${
          isActive ? 'bg-leaf-50 text-leaf-800' : 'text-stone-700 hover:bg-cream active:bg-cream'
        }`); }
      }
    >
      {({ isActive: navActive }) => { const isActive = queryOk(navActive); return (
        <>
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${isActive ? 'bg-leaf-600 text-white' : 'bg-leaf-50 text-leaf-700'}`}>
            <Icon name={icon} className="h-[18px] w-[18px]" />
          </span>
          <span className="flex-1">{label}</span>
          {isActive && <span className="h-1.5 w-1.5 rounded-full bg-leaf-600" />}
        </>
      ); }}
    </NavLink>
  );
}

function SectionTitle({ children }) {
  return <p className="px-3 pb-1 pt-5 text-[12px] font-semibold uppercase tracking-[0.14em] [&:lang(hi)]:tracking-normal text-stone-400">{children}</p>;
}

export default function MobileDrawer({ open, onClose }) {
  const { currentUser, openAuthModal, openUserAccountModal } = useAuth();
  const balance = useWalletBalance();
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, onClose]);

  const account = () => {
    onClose();
    if (currentUser) openUserAccountModal(); else openAuthModal('login');
  };

  return (
    <div className={`ui-v2 fixed inset-0 z-[1100] xl:hidden ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-leaf-900/40 backdrop-blur-[2px] transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`absolute inset-y-0 right-0 flex w-[min(22rem,88vw)] flex-col bg-cream-card shadow-[-24px_0_48px_-24px_rgba(24,62,17,0.35)] transition-[transform,visibility] duration-300 ease-out motion-reduce:transition-none ${
          open ? 'visible translate-x-0' : 'invisible translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-cream-line px-5 py-4">
          <Link to="/" onClick={onClose} aria-label="Astro Jyotish home">
            <img
              src="/assets/brand/logo-lockup-h60.webp"
              srcSet="/assets/brand/logo-lockup-h60.webp 1x, /assets/brand/logo-lockup-h120.webp 2x, /assets/brand/logo-lockup-h180.webp 3x"
              width="198"
              height="60"
              alt="Astro Jyotish – Guidance Beyond Boundaries"
              translate="no"
              className="h-11 w-auto max-w-none"
            />
          </Link>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex h-10 w-10 items-center justify-center rounded-full text-stone-500 transition hover:bg-cream hover:text-stone-800"
          >
            <Icon name="close" className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-3 pb-6 pt-4">
          {/* Account (the wallet already sits in the header bar) */}
          <button
            type="button"
            onClick={account}
            className="mx-2 flex w-[calc(100%-1rem)] items-center gap-3 rounded-2xl border border-cream-line bg-white px-4 py-3.5 text-left transition hover:border-leaf-200 hover:bg-leaf-50"
          >
            <span translate="no" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-leaf-500 to-leaf-700 text-[16px] font-bold uppercase text-white">
              {currentUser ? displayName(currentUser).charAt(0) : <Icon name="user" className="h-5 w-5" strokeWidth={2} />}
            </span>
            <span className="min-w-0 flex-1">
              {currentUser ? (
                <>
                  <span translate="no" className="block truncate text-[16px] font-semibold text-stone-800">{displayName(currentUser)}</span>
                  <span className="block text-[13.5px] text-stone-500">View my account</span>
                </>
              ) : (
                <>
                  <span className="block text-[16px] font-semibold text-stone-800">Log In</span>
                  <span className="block text-[13.5px] text-stone-500">or create a free account</span>
                </>
              )}
            </span>
            <Icon name="arrow" className="h-4 w-4 text-stone-400" strokeWidth={2} />
          </button>

          {/* Wallet (phones only; on wider screens it is already in the header bar) */}
          <Link
            to="/wallet"
            onClick={onClose}
            className="mx-2 mt-3 flex items-center gap-3 rounded-2xl border border-honey-200 bg-gradient-to-r from-honey-50 to-white px-3 py-2.5 transition hover:border-honey-300 sm:hidden"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-honey-300 to-honey-500 text-white">
              <Icon name="wallet" className="h-[18px] w-[18px]" strokeWidth={2} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] leading-tight text-stone-500">Wallet balance</span>
              <span translate="no" className="block text-[16px] font-bold tabular-nums leading-tight text-honey-700">{balance}</span>
            </span>
            <span className="rounded-full bg-leaf-600 px-3 py-1.5 text-[13.5px] font-semibold text-white">Recharge</span>
          </Link>

          {/* Language */}
          <LanguageSwitcher variant="row" className="mx-2 mt-3" />

          <nav aria-label="Main">
            <SectionTitle>Explore</SectionTitle>
            {MAIN_LINKS.map((l) => <DrawerLink key={l.to} {...l} onNavigate={onClose} />)}
            {AFTER_MANDIR_LINKS.map((l) => <DrawerLink key={l.to} {...l} onNavigate={onClose} />)}

            <SectionTitle>Mandir Seva</SectionTitle>
            {MANDIR_LINKS.map((l) => <DrawerLink key={l.to} {...l} onNavigate={onClose} />)}

            <SectionTitle>Astro Mall</SectionTitle>
            {MALL_LINKS.map((l) => <DrawerLink key={l.to} {...l} onNavigate={onClose} />)}

            <SectionTitle>Vedic Tools</SectionTitle>
            {DRAWER_TOOLS.map((t) => <DrawerLink key={t.to} {...t} onNavigate={onClose} />)}
            <Link
              to="/calculators"
              onClick={onClose}
              className="mx-1 mt-1 flex items-center justify-between rounded-xl px-3 py-2.5 text-[15px] font-semibold text-leaf-700 transition hover:bg-leaf-50"
            >
              View all free tools
              <Icon name="arrow" className="h-4 w-4" strokeWidth={2} />
            </Link>
          </nav>
        </div>

        <div className="border-t border-cream-line px-5 py-4">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-full border border-[#25D366]/40 bg-[#25D366]/[0.07] py-2.5 text-[15px] font-semibold text-[#128C7E] transition hover:bg-[#25D366]/15"
          >
            <Icon name="whatsapp" className="h-[18px] w-[18px]" />
            Need help? Chat on WhatsApp
          </a>
        </div>
      </aside>
    </div>
  );
}
