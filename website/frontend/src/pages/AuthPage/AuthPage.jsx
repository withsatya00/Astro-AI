import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLang } from '../BhaktiPage/lang.js';
import AuthForm from '../../components/Auth/AuthForm.jsx';
import AuthShowcase from '../../components/Auth/AuthShowcase.jsx';
import { AUTH_COPY } from '../../components/Auth/authCopy.js';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';

const pop = 'motion-safe:animate-[popIn_0.7s_cubic-bezier(0.22,1,0.36,1)_both]';

// Page backdrop: ivory with a faint gold chakra on each side.
function Backdrop({ children }) {
  return (
    <div className="ui-v2 relative isolate w-full overflow-hidden bg-cream px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
      <ZodiacChakra className="pointer-events-none absolute -left-48 top-10 -z-10 h-[520px] w-[520px] text-honey-400/[0.12] motion-safe:animate-[spin_180s_linear_infinite]" />
      <ZodiacChakra className="pointer-events-none absolute -bottom-56 -right-48 -z-10 h-[560px] w-[560px] text-leaf-500/[0.1] motion-safe:animate-[spin_200s_linear_infinite_reverse]" />
      {children}
    </div>
  );
}

export default function AuthPage({ initialMode = 'login' }) {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const lang = useLang();
  const c = AUTH_COPY[lang] || AUTH_COPY.en;

  const [tab, setTab] = useState(
    location.pathname.includes('register') || location.pathname.includes('signup') || initialMode === 'register'
      ? 'register'
      : 'login'
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const onSuccess = () => navigate(location.state?.from || '/profile', { replace: true });

  if (currentUser) {
    const displayName = currentUser.full_name || currentUser.email?.split('@')[0] || c.devotee;
    return (
      <Backdrop>
        <div lang={lang} className={`relative mx-auto max-w-md overflow-hidden rounded-[28px] border border-cream-line bg-white text-center shadow-[0_30px_70px_-40px_rgba(24,62,17,0.6)] ${pop}`}>
          <div className="relative h-28 overflow-hidden bg-[radial-gradient(120%_120%_at_20%_0%,#2F6B1A,#123009)]">
            <ZodiacChakra className="absolute -right-16 -top-20 h-64 w-64 text-honey-300/25 motion-safe:animate-[spin_120s_linear_infinite]" />
          </div>
          <div className="relative z-[1] -mt-12 px-6 pb-8 sm:px-8">
            <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-honey-200 to-honey-400 font-serif text-[38px] font-bold text-leaf-900 shadow-[0_14px_30px_-12px_rgba(185,139,39,0.8)] ring-4 ring-white">
              {displayName.charAt(0).toUpperCase()}
            </span>
            <h1 className="m-0 mt-4 font-serif text-[28px] font-bold text-leaf-900">{c.hello(displayName)}</h1>
            {currentUser.email && <p className="m-0 mt-1 text-[14px] text-stone-500">{currentUser.email}</p>}
            <p className="m-0 mt-3 text-[15px] text-stone-600">{c.signedInSub}</p>
            <div className="mt-7 space-y-3">
              <Button to="/profile" size="lg" icon="user" className="w-full">{c.viewProfile}</Button>
              <Button to="/astrologers" variant="gold" size="lg" icon="chat" className="w-full">{c.consult}</Button>
              <button
                type="button"
                onClick={logout}
                className="mx-auto flex h-11 items-center gap-2 rounded-full px-5 text-[15px] font-semibold text-rose-600 transition hover:bg-rose-50"
              >
                <Icon name="logout" className="h-[18px] w-[18px]" strokeWidth={1.9} />
                {c.signOut}
              </button>
            </div>
          </div>
        </div>
      </Backdrop>
    );
  }

  return (
    <Backdrop>
      <div lang={lang} className={`mx-auto grid max-w-[1180px] overflow-hidden rounded-[28px] border border-cream-line bg-white shadow-[0_40px_90px_-50px_rgba(24,62,17,0.65)] sm:rounded-[32px] lg:min-h-[680px] lg:grid-cols-[1.05fr_1fr] ${pop}`}>
        <AuthShowcase c={c} mode={tab} className="hidden lg:flex" />

        <div className="flex flex-col">
          {/* phones and tablets: a slim brand band in place of the side panel */}
          <div className="relative overflow-hidden bg-[radial-gradient(120%_140%_at_10%_0%,#2F6B1A,#123009)] px-6 pb-6 pt-5 text-white lg:hidden">
            <ZodiacChakra className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 text-honey-300/20 motion-safe:animate-[spin_120s_linear_infinite]" />
            <img src="/assets/brand/logo-lockup-h60.webp" srcSet="/assets/brand/logo-lockup-h60.webp 1x, /assets/brand/logo-lockup-h120.webp 2x" alt="Astro Jyotish" className="relative h-11 w-auto rounded-xl bg-cream/95 px-2.5 py-1.5" />
            <p className="relative m-0 mt-4 font-serif text-[15px] text-honey-200" lang="sa">{c.shloka}</p>
            <p className="relative m-0 mt-1 text-[13px] text-white/70">
              <Icon name="gift" className="-mt-0.5 mr-1.5 inline h-4 w-4 text-honey-300" strokeWidth={1.9} />
              {c.offerLead}
            </p>
          </div>

          <div className="flex flex-1 items-center px-5 py-8 sm:px-10 sm:py-10 lg:px-14 xl:px-16">
            <div className="mx-auto w-full max-w-[440px]">
              <AuthForm mode={tab} onModeChange={setTab} onSuccess={onSuccess} c={c} idPrefix="page" />
            </div>
          </div>
        </div>
      </div>
    </Backdrop>
  );
}
