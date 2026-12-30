import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Icon from '../ui/Icon.jsx';
import ZodiacChakra from '../ui/ZodiacChakra.jsx';
import { WHATSAPP_URL } from '../Navbar/navConfig.js';

// Link columns. `info` entries open the site's info dialog (window.App.openInfoModal) when one is registered.
const SECTIONS = [
  {
    id: 'quick',
    title: 'Quick Links',
    links: [
      { to: '/', label: 'Home' },
      { to: '/astrologers', label: 'Astrologers' },
      { to: '/rashiphal', label: 'Rashiphal (Daily Horoscope)' },
      { to: '/panchang', label: 'Aaj Ka Panchang' },
      { to: '/calculators', label: 'Vedic Calculators' },
      { to: '/astro-mall', label: 'Astro Mall & Remedies' },
      { to: '/mandir-seva', label: 'Mandir Seva & Pujas' },
      { to: '/gau-sewa', label: 'Gau Sewa Support' },
    ],
  },
  {
    id: 'services',
    title: 'Our Services',
    links: [
      { to: '/calculators/kundali-milan', label: 'Kundli Milan & Matching' },
      { to: '/calculators/numerology', label: 'Vedic Numerology' },
      { to: '/astrologers', label: 'Career & Business Guidance' },
      { to: '/calculators/love-compatibility', label: 'Love & Marriage Compatibility' },
      { to: '/calculators/gemstone', label: 'Gemstone & Shanti Remedies' },
      { to: '/mandir-seva/temple/mahakaleshwar-ujjain', label: 'Mahakaleshwar Bhasma Aarti Puja' },
    ],
  },
  {
    id: 'support',
    title: 'Support & Legal',
    links: [
      { info: 'about', label: 'About Astro Jyotish' },
      { href: WHATSAPP_URL, label: 'Contact Support 24x7' },
      { to: '/trust-center', label: 'Trust & Safety Center' },
      { info: 'privacy', label: 'Privacy Policy & Confidentiality' },
      { info: 'terms', label: 'Terms of Service' },
      { info: 'refund', label: 'Cancellations & 100% Refund Policy' },
      { info: 'help', label: 'Help & FAQs' },
    ],
  },
];

const openInfo = (key) => {
  if (typeof window.App?.openInfoModal === 'function') window.App.openInfoModal(key);
  else if (typeof window.App?.showToast === 'function') window.App.showToast(`Information: ${key}`, 'info');
};

// Hover (desktop) and tap (mobile) turn the link the darkest theme green, slightly bolder and larger.
// Bolder comes from text-shadow and larger from scale, so neighbouring links never move. On a tap the
// change is instant (active:duration-0) so it shows before the page changes.
const HIGHLIGHT = 'text-leaf-900 [text-shadow:0_0_0.8px_currentColor]';
const linkBase =
  'inline-block origin-left py-1.5 text-left text-[15px] leading-snug transition-[color,text-shadow,transform] duration-200 ease-out [-webkit-tap-highlight-color:transparent] ' +
  'hover:!scale-[1.06] hover:text-leaf-900 hover:[text-shadow:0_0_0.8px_currentColor] ' +
  'active:!scale-[1.06] active:text-leaf-900 active:[text-shadow:0_0_0.8px_currentColor] active:duration-0 ' +
  'focus-visible:text-leaf-900';
const linkClass = `${linkBase} text-stone-600`;

function FooterLink({ link }) {
  // The link to the page you are on stays highlighted.
  if (link.to) {
    return (
      <NavLink to={link.to} end className={({ isActive }) => `${linkBase} ${isActive ? HIGHLIGHT : 'text-stone-600'}`}>
        {link.label}
      </NavLink>
    );
  }
  if (link.href) return <a href={link.href} target="_blank" rel="noopener noreferrer" className={linkClass}>{link.label}</a>;
  return <button type="button" onClick={() => openInfo(link.info)} className={linkClass}>{link.label}</button>;
}

// On phones each column is a collapsible section; from md up all columns are always open.
function FooterSection({ section, open, onToggle }) {
  return (
    <div className="border-b border-leaf-200/70 last:border-0 md:border-0">
      <h3 className="m-0">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex w-full items-center justify-between py-4 text-left md:pointer-events-none md:cursor-default md:pb-0 md:pt-0"
        >
          <span>
            <span className="block font-serif text-[18px] font-bold text-leaf-900">{section.title}</span>
            <span className="mt-2 hidden h-0.5 w-7 rounded-full bg-honey-500 md:block" aria-hidden="true" />
          </span>
          <span className={`flex h-8 w-8 items-center justify-center rounded-full bg-white/70 text-leaf-800 transition-transform duration-300 md:hidden ${open ? 'rotate-180' : ''}`}>
            <Icon name="chevron" className="h-4 w-4" strokeWidth={2.2} />
          </span>
        </button>
      </h3>
      <div className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out md:visible md:grid-rows-[1fr] ${open ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'}`}>
        <ul className="m-0 min-h-0 list-none overflow-hidden p-0 md:mt-4">
          {section.links.map((link) => (
            <li key={link.label} className="first:pt-0 last:pb-4 md:last:pb-0"><FooterLink link={link} /></li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function GlobalFooter() {
  const [openId, setOpenId] = useState(null);

  return (
    // #site-global-footer is a hook: receipt pages hide the footer by this id. The empty onTouchStart lets iOS Safari show :active on tap.
    <footer id="site-global-footer" onTouchStart={() => {}} className="ui-v2 relative isolate overflow-hidden bg-gradient-to-b from-[#F3F7E7] to-[#E9F0D4] text-stone-600">
      <div className="h-px bg-gradient-to-r from-transparent via-honey-400 to-transparent" aria-hidden="true" />
      {/* Watermarks: a slowly turning Kaal Chakra, a gold mandala in the opposite corner and a soft glow. */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-honey-200/40 blur-3xl" />
        <div className="absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-leaf-200/50 blur-3xl" />
        <ZodiacChakra className="absolute -bottom-40 -right-40 h-[30rem] w-[30rem] text-leaf-700/[0.16] motion-safe:animate-[spin_160s_linear_infinite] sm:-bottom-48 sm:-right-24 lg:-bottom-56 lg:right-[-4rem] lg:h-[40rem] lg:w-[40rem]" />
        <img
          src="/assets/brand/pattern-mandala.svg"
          alt=""
          loading="lazy"
          className="absolute -left-20 -top-20 h-64 w-64 opacity-50 lg:h-80 lg:w-80"
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 lg:px-8 lg:pt-14">
        <div className="grid gap-y-8 md:grid-cols-3 md:gap-x-8 lg:grid-cols-12 lg:gap-x-10">
          {/* Brand */}
          <div className="md:col-span-3 lg:col-span-4">
            <Link to="/" aria-label="Astro Jyotish home" className="inline-block transition-opacity hover:opacity-90">
              <img
                src="/assets/brand/logo-lockup-h60.webp"
                srcSet="/assets/brand/logo-lockup-h60.webp 1x, /assets/brand/logo-lockup-h120.webp 2x, /assets/brand/logo-lockup-h180.webp 3x"
                width="198"
                height="60"
                alt="Astro Jyotish – Guidance Beyond Boundaries"
                translate="no"
                loading="lazy"
                className="h-14 w-auto max-w-none lg:h-16"
              />
            </Link>
            <p className="mt-4 max-w-sm text-[15.5px] leading-relaxed text-stone-600">
              Authentic Vedic Astrology &amp; Kundli Platform. Guiding your life with wisdom, precision, and sacred tradition.
            </p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2.5 rounded-full border border-leaf-200 bg-white/80 py-2 pl-2 pr-4 text-[15px] font-semibold text-leaf-800 shadow-[0_4px_14px_-8px_rgba(24,62,17,0.35)] transition hover:-translate-y-px hover:border-leaf-300 hover:bg-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-leaf-600 text-white">
                <Icon name="whatsapp" className="h-4 w-4" />
              </span>
              Talk to us on WhatsApp
            </a>
          </div>

          {/* Link columns */}
          <nav aria-label="Footer" className="-mt-2 md:col-span-3 md:mt-0 md:grid md:grid-cols-3 md:gap-x-8 lg:col-span-8 lg:gap-x-10">
            {SECTIONS.map((s) => (
              <FooterSection
                key={s.id}
                section={s}
                open={openId === s.id}
                onToggle={() => setOpenId((v) => (v === s.id ? null : s.id))}
              />
            ))}
          </nav>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-leaf-200/80 pt-6 md:mt-12 text-center text-stone-500 sm:flex-row sm:text-left">
          <p className="m-0 text-[14px] leading-relaxed text-stone-500">© 2026 Astro Jyotish. All rights reserved.</p>
          <p className="m-0 flex items-center gap-1.5 text-[14px] leading-relaxed text-stone-500">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 max-w-none shrink-0 fill-[#D9534F]" aria-hidden="true"><path d="M12 21s-8-4.6-8-10.4A4.4 4.4 0 0 1 12 8.1a4.4 4.4 0 0 1 8 2.5C20 16.4 12 21 12 21z" /></svg>
            <span>Proudly made in India</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
