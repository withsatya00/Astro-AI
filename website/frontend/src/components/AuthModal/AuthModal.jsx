import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLang } from '../../pages/BhaktiPage/lang.js';
import AuthForm from '../Auth/AuthForm.jsx';
import AuthShowcase from '../Auth/AuthShowcase.jsx';
import { AUTH_COPY } from '../Auth/authCopy.js';
import Icon from '../ui/Icon.jsx';

// Sign-in dialog opened from the header and anywhere a signed-out action needs an account. Desktop: brand panel
// beside the form; tablets: the form alone; phones: a sheet that slides up from the bottom.
export default function AuthModal() {
  const { isAuthModalOpen, authModalMode, closeAuthModal } = useAuth();
  const lang = useLang();
  const c = AUTH_COPY[lang] || AUTH_COPY.en;
  const [tab, setTab] = useState(authModalMode || 'login');

  // Keep the tab in sync with the mode the dialog was opened in.
  useEffect(() => {
    if (authModalMode) setTab(authModalMode);
  }, [authModalMode, isAuthModalOpen]);

  // Escape closes; the page behind does not scroll while the dialog is open.
  useEffect(() => {
    if (!isAuthModalOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') closeAuthModal(); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  return (
    <div
      style={{ zIndex: 9999 }}
      className="ui-v2 fixed inset-0 flex items-end justify-center bg-leaf-900/55 motion-safe:animate-[fadeIn_0.25s_ease-out] sm:items-center sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      lang={lang}
    >
      <div className="relative flex max-h-[94vh] w-full overflow-hidden rounded-t-[28px] bg-white shadow-[0_40px_100px_-30px_rgba(0,0,0,0.55)] motion-safe:animate-[sheetUp_0.45s_cubic-bezier(0.22,1,0.36,1)_both] sm:max-w-[500px] sm:rounded-[28px] sm:motion-safe:animate-[popIn_0.45s_cubic-bezier(0.22,1,0.36,1)_both] lg:max-w-[980px]">
        <AuthShowcase c={c} mode={tab} compact className="hidden w-[46%] shrink-0 lg:flex" />

        <div className="relative min-w-0 flex-1 overflow-y-auto overscroll-contain">
          {/* drag handle look on phones */}
          <span aria-hidden="true" className="mx-auto mt-3 block h-1.5 w-12 rounded-full bg-cream-line sm:hidden" />
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label={c.close}
            className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-cream text-stone-600 ring-1 ring-cream-line transition duration-300 hover:rotate-90 hover:bg-leaf-700 hover:text-white hover:ring-leaf-700"
          >
            <Icon name="close" className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>

          <div className="px-5 pb-7 pt-6 sm:px-9 sm:pb-9 sm:pt-[72px]">
            <img
              src="/assets/brand/logo-lockup-h60.webp"
              srcSet="/assets/brand/logo-lockup-h60.webp 1x, /assets/brand/logo-lockup-h120.webp 2x"
              alt="Astro Jyotish"
              className="mb-6 h-11 w-auto lg:hidden"
            />
            <AuthForm mode={tab} onModeChange={setTab} c={c} idPrefix="modal" titleId="auth-modal-title" titleAs="h2" />
          </div>
        </div>
      </div>
    </div>
  );
}
