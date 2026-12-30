import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../ui/Icon.jsx';

const DISMISS_KEY = 'astro_promo_dismissed';

const isDismissed = () => { try { return sessionStorage.getItem(DISMISS_KEY) === '1'; } catch (e) { return false; } };

// Thin offer strip above the header. Dismissing it hides it for the rest of the browser session.
// The top-promo-bar class is a hook: other styles hide it during a live consultation.
export default function PromoBar() {
  const [dismissed, setDismissed] = useState(isDismissed);
  const { pathname } = useLocation();
  if (dismissed) return null;

  const onAstrologers = pathname.startsWith('/astrologers');
  const dismiss = () => {
    setDismissed(true);
    try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch (e) { /* storage blocked */ }
  };

  return (
    <div className="top-promo-bar ui-v2 relative w-full overflow-hidden bg-gradient-to-r from-leaf-800 via-leaf-700 to-leaf-800 text-white">
      <div className="mx-auto flex h-9 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-honey-200 px-2 py-0.5 text-[11.5px] font-bold uppercase tracking-[0.08em] [&:lang(hi)]:tracking-normal text-leaf-900">
          <Icon name="sparkle" className="h-3 w-3" strokeWidth={2.2} />
          {onAstrologers ? 'New' : 'Offer'}
        </span>
        <p className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-white/95">
          {onAstrologers ? (
            'Consult verified astrologers 24x7 · Chat, call, remedies and Kundli'
          ) : (
            <>First Consultation Free - Code: <strong translate="no" className="font-bold tracking-wide text-honey-200">FIRSTFREE</strong></>
          )}
        </p>
        {!onAstrologers && (
          <Link
            to="/astrologers"
            className="group hidden shrink-0 items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[13px] font-semibold text-white ring-1 ring-inset ring-white/25 transition hover:bg-white hover:text-leaf-800 min-[420px]:flex"
          >
            Claim now
            <Icon name="arrow" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={2.2} />
          </Link>
        )}
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss offer"
          className="-mr-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white"
        >
          <Icon name="close" className="h-4 w-4" strokeWidth={2.2} />
        </button>
      </div>
    </div>
  );
}
