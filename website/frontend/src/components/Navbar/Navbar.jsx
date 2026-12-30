import React, { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Icon from '../ui/Icon.jsx';
import ZodiacChakra from '../ui/ZodiacChakra.jsx';
import NavDropdown from './NavDropdown.jsx';
import LanguageSwitcher from './LanguageSwitcher.jsx';
import PromoBar from './PromoBar.jsx';
import MobileDrawer from './MobileDrawer.jsx';
import CartDrawer, { CartButton } from '../CartDrawer/CartDrawer.jsx';
import { WalletButton, AccountButton, useWalletSync } from './HeaderAccount.jsx';
import { MAIN_LINKS, MANDIR_LINKS, AFTER_MANDIR_LINKS, MALL_LINKS, TOOL_GROUPS } from './navConfig.js';

function TopLink({ to, label, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `group relative flex h-10 items-center whitespace-nowrap text-[15px] transition-colors ${
          isActive ? 'font-semibold text-leaf-700' : 'font-medium text-stone-700 hover:text-leaf-700'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {label}
          <span
            className={`absolute inset-x-0 -bottom-[3px] h-0.5 origin-left rounded-full bg-leaf-600 transition-transform duration-300 ${
              isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100 group-hover:bg-leaf-300'
            }`}
          />
        </>
      )}
    </NavLink>
  );
}

function MenuItem({ to, label, description, icon, onSelect }) {
  return (
    <Link to={to} onClick={onSelect} className="group/item flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-leaf-50">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-leaf-100 bg-leaf-50 text-leaf-700 transition duration-200 group-hover/item:border-leaf-600 group-hover/item:bg-leaf-600 group-hover/item:text-white">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <span className="min-w-0 pt-0.5">
        <span className="block text-[15px] font-semibold text-stone-800 group-hover/item:text-leaf-800">{label}</span>
        <span className="mt-0.5 block text-[13.5px] leading-snug text-stone-500">{description}</span>
      </span>
    </Link>
  );
}

// Compact row for the Vedic Tools menu: icon tile, name, one-line hint.
function ToolItem({ to, label, description, icon, onSelect }) {
  return (
    <Link to={to} onClick={onSelect} className="group/item flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-cream">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[linear-gradient(160deg,#FFF9E6,#FBEFC9)] text-honey-700 ring-1 ring-honey-200 transition duration-200 group-hover/item:bg-[linear-gradient(180deg,#6DB032,#4C8008)] group-hover/item:text-white group-hover/item:ring-leaf-600">
        <Icon name={icon} className="h-[18px] w-[18px]" strokeWidth={1.8} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[14.5px] font-semibold text-stone-800 group-hover/item:text-leaf-800">{label}</span>
        <span className="block truncate text-[12.5px] text-stone-500">{description}</span>
      </span>
    </Link>
  );
}

export default function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  useWalletSync();

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  useEffect(closeDrawer, [pathname, closeDrawer]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const inMandir = pathname.startsWith('/mandir-seva') || pathname.startsWith('/chadhava') || pathname.startsWith('/puja') || pathname.startsWith('/temple');
  const inTools = ['/calculators', '/rashiphal', '/panchang'].some((p) => pathname.startsWith(p));
  const inMall = ['/astro-mall', '/mall', '/my-orders'].some((p) => pathname.startsWith(p));

  return (
    <>
      <PromoBar />

      {/* site-navbar / #site-navbar are hooks: lib/perf.js skips lazy-loading the logo inside, and receipt pages hide the header. */}
      <header
        id="site-navbar"
        className={`site-navbar ui-v2 sticky top-0 z-50 w-full border-b bg-white/[0.97] transition-[box-shadow,border-color] duration-300 ${
          scrolled ? 'border-cream-line shadow-[0_8px_24px_-16px_rgba(24,62,17,0.35)]' : 'border-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:h-[76px] lg:px-8 xl:gap-5">
          {/* The brand logo exactly as supplied (designs/logo-astro-jyotish-reference.png), cut out on a transparent background. */}
          <Link to="/" className="shrink-0 transition-opacity hover:opacity-90" aria-label="Astro Jyotish home">
            <img
              src="/assets/brand/logo-lockup-h60.webp"
              srcSet="/assets/brand/logo-lockup-h60.webp 1x, /assets/brand/logo-lockup-h120.webp 2x, /assets/brand/logo-lockup-h180.webp 3x"
              width="198"
              height="60"
              alt="Astro Jyotish – Guidance Beyond Boundaries"
              translate="no"
              className="h-12 w-auto max-w-none lg:h-14 xl:h-[60px]"
            />
          </Link>

          <nav aria-label="Main" className="hidden flex-1 items-center justify-center gap-[18px] xl:flex 2xl:gap-7">
            {MAIN_LINKS.map((l) => <TopLink key={l.to} {...l} />)}

            <NavDropdown label="Mandir Seva" active={inMandir}>
              {(close) => (
                <div className="w-[19rem] p-2">
                  {MANDIR_LINKS.map((l) => <MenuItem key={l.to} {...l} onSelect={close} />)}
                </div>
              )}
            </NavDropdown>

            {AFTER_MANDIR_LINKS.map((l) => <TopLink key={l.to} {...l} />)}

            <NavDropdown label="Astro Mall" active={inMall}>
              {(close) => (
                <div className="w-[19rem] p-2">
                  {MALL_LINKS.map((l) => <MenuItem key={l.to} {...l} onSelect={close} />)}
                </div>
              )}
            </NavDropdown>

            <NavDropdown label="Vedic Tools" active={inTools} align="right">
              {(close) => (
                <div className="grid w-[50rem] grid-cols-[15rem_minmax(0,1fr)] overflow-hidden rounded-2xl">
                  {/* feature panel */}
                  <div className="relative isolate flex flex-col overflow-hidden bg-[radial-gradient(120%_120%_at_0%_0%,#2F6B1A,#123009)] p-5 text-white">
                    <ZodiacChakra className="pointer-events-none absolute -bottom-16 -right-16 -z-10 h-56 w-56 text-honey-300/20 motion-safe:animate-[spin_120s_linear_infinite]" />
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-honey-200 ring-1 ring-white/20"><Icon name="kundli" className="h-6 w-6" strokeWidth={1.7} /></span>
                    <p className="m-0 mt-4 text-[12px] font-bold uppercase tracking-[0.14em] text-honey-200">Free Vedic tools</p>
                    <p className="m-0 mt-1.5 font-serif text-[21px] font-bold leading-snug text-white">Answers from your own chart</p>
                    <p className="m-0 mt-2 text-[13.5px] leading-relaxed text-white/70">Kundli, matching, doshas, numerology and today’s panchang, all in one place.</p>
                    <Link
                      to="/calculators"
                      onClick={close}
                      className="group mt-auto inline-flex items-center justify-between gap-2 rounded-full bg-honey-300 py-2 pl-4 pr-2 text-[14px] font-bold text-leaf-900 transition hover:bg-white"
                    >
                      View all tools
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-leaf-900 text-white transition-transform group-hover:translate-x-0.5"><Icon name="arrow" className="h-3.5 w-3.5" strokeWidth={2.4} /></span>
                    </Link>
                  </div>
                  {/* tool groups */}
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1 p-3">
                    {TOOL_GROUPS.map((g) => (
                      <div key={g.title} className="min-w-0">
                        <p className="m-0 flex items-center gap-2 px-2.5 pb-1 pt-2.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-honey-600 [&:lang(hi)]:tracking-normal">
                          <span className="h-px w-4 bg-honey-300" />{g.title}
                        </p>
                        {g.tools.map((t) => <ToolItem key={t.to} {...t} onSelect={close} />)}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </NavDropdown>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-2.5 xl:ml-0">
            <LanguageSwitcher className="hidden md:flex" />
            {/* basket: only shown while the Astro Mall cart has items */}
            <CartButton />
            <WalletButton compact />
            {/* On phones the account (Log In) lives at the top of the menu drawer. */}
            <div className="hidden sm:block"><AccountButton /></div>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-cream-line bg-white text-leaf-900 transition hover:border-leaf-200 hover:bg-leaf-50 xl:hidden"
            >
              <Icon name="menu" className="h-5 w-5" strokeWidth={2} />
            </button>
          </div>
        </div>
      </header>

      <MobileDrawer open={drawerOpen} onClose={closeDrawer} />
      <CartDrawer />
    </>
  );
}
