import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Icon from '../ui/Icon.jsx';
import Button from '../ui/Button.jsx';

// Sign in / register form shared by the /login page and the sign-in dialog. The sign-in calls are the same as
// before; onSuccess runs after a successful login or registration (the page navigates, the dialog closes itself).
const enter = 'motion-safe:animate-[heroIn_0.55s_cubic-bezier(0.22,1,0.36,1)_both]';

// Browser autofill (saved Google name / email) paints its own pale-blue fill; keep our cream fill and green ring.
const autofillFix = '[&:-webkit-autofill]:[-webkit-text-fill-color:#1F3A12] [&:-webkit-autofill]:[caret-color:#1F3A12] [&:-webkit-autofill]:[transition:background-color_99999s_ease-out] [&:-webkit-autofill]:[-webkit-box-shadow:0_0_0_1000px_#FFFEF9_inset] [&:-webkit-autofill:focus]:[-webkit-box-shadow:0_0_0_1000px_#FFFFFF_inset,0_0_0_4px_rgba(134,181,69,0.16)] [&:autofill]:[box-shadow:0_0_0_1000px_#FFFEF9_inset]';

// Input with a leading icon and a label that floats up once the field has focus or a value.
function Field({ id, icon, label, type = 'text', value, onChange, hint, trailing, delay = 0, ...rest }) {
  return (
    <div className={enter} style={{ animationDelay: `${delay}ms` }}>
      <div className="group/field relative">
        <Icon name={icon} className="pointer-events-none absolute left-4 top-1/2 h-[19px] w-[19px] -translate-y-1/2 text-stone-400 transition-colors group-focus-within/field:text-leaf-600" strokeWidth={1.8} />
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder=" "
          className={`peer block h-[58px] w-full rounded-2xl border border-cream-line bg-cream-card pl-12 ${trailing ? 'pr-12' : 'pr-4'} pb-2 pt-6 text-[15.5px] text-leaf-900 outline-none transition duration-300 placeholder:text-transparent focus-visible:!outline-none hover:border-leaf-200 focus:border-leaf-500 focus:bg-white focus:shadow-[0_0_0_4px_rgba(134,181,69,0.16),0_10px_24px_-18px_rgba(24,62,17,0.5)] ${autofillFix}`}
          {...rest}
        />
        <label
          htmlFor={id}
          className="pointer-events-none absolute left-12 top-[10px] origin-left text-[12.5px] font-semibold text-stone-500 transition-all duration-200 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-[15px] peer-placeholder-shown:font-medium peer-focus:top-[10px] peer-focus:translate-y-0 peer-focus:text-[12.5px] peer-focus:font-semibold peer-focus:text-leaf-700"
        >
          {label}
        </label>
        {trailing}
      </div>
      {hint && <p className="m-0 mt-1.5 pl-1 text-[12.5px] leading-snug text-stone-500">{hint}</p>}
    </div>
  );
}

function EyeToggle({ shown, onToggle, c }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? c.hide : c.show}
      className="absolute right-2 top-[9px] flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent text-stone-400 transition-colors hover:!translate-y-0 hover:bg-leaf-50 hover:text-leaf-700 active:bg-leaf-100"
    >
      <Icon name={shown ? 'eyeOff' : 'eye'} className="h-[19px] w-[19px]" strokeWidth={1.8} />
    </button>
  );
}

// 0-4 from length and character variety; shown as a four-step meter under the new password.
const strengthOf = (pw) => {
  if (pw.length < 6) return 0;
  let s = 1;
  if (pw.length >= 10) s += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s += 1;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s += 1;
  return Math.min(s, 4);
};
const STRENGTH_COLORS = ['bg-rose-400', 'bg-orange-400', 'bg-honey-400', 'bg-leaf-500', 'bg-leaf-700'];

export default function AuthForm({ mode, onModeChange, onSuccess, c, idPrefix = 'auth', titleId, titleAs = 'h1' }) {
  const { login, register } = useAuth();
  const isLogin = mode === 'login';

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [errorKey, setErrorKey] = useState(0);

  const fail = (msg) => { setErrorMessage(msg); setErrorKey((k) => k + 1); };
  const switchTo = (next) => {
    if (next === mode) return;
    setErrorMessage('');
    setShowPassword(false);
    onModeChange(next);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!loginEmail.trim() || !loginPassword) return fail(c.errBoth);
    setIsLoading(true);
    try {
      await login({ email: loginEmail, password: loginPassword });
      onSuccess?.();
    } catch (err) {
      fail(err.message || c.errLogin);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!regName.trim()) return fail(c.errName);
    if (!regEmail.trim()) return fail(c.errEmail);
    if (regPassword.length < 6) return fail(c.errPassword);
    setIsLoading(true);
    try {
      await register({ email: regEmail, password: regPassword, full_name: regName, phone: '' });
      onSuccess?.();
    } catch (err) {
      fail(err.message || c.errRegister);
    } finally {
      setIsLoading(false);
    }
  };

  const strength = strengthOf(regPassword);
  const Title = titleAs;
  const eye = <EyeToggle shown={showPassword} onToggle={() => setShowPassword((v) => !v)} c={c} />;

  return (
    <div>
      {/* sign in / register switch with a sliding pill */}
      <div role="tablist" className="relative grid grid-cols-2 rounded-full bg-cream p-1.5 ring-1 ring-inset ring-cream-line">
        <span
          aria-hidden="true"
          className={`absolute bottom-1.5 left-1.5 top-1.5 w-[calc(50%-6px)] rounded-full bg-[linear-gradient(180deg,#6DB032,#4C8008)] shadow-[0_8px_18px_-8px_rgba(76,128,8,0.8)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isLogin ? '' : 'translate-x-full'}`}
        />
        {[['login', c.signIn], ['register', c.register]].map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            onClick={() => switchTo(key)}
            className={`relative z-10 h-11 rounded-full text-[15px] font-semibold transition-colors duration-300 ${mode === key ? 'text-white' : 'text-stone-600 hover:text-leaf-800'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Both forms sit in the same grid cell so the box is always as tall as the larger one: switching between
          sign in and register never makes the card jump. Only the chosen one is visible. */}
      <div className="mt-7 grid">
        {['login', 'register'].map((m) => {
          const login = m === 'login';
          const active = m === mode;
          return (
            <div key={active ? `${m}-on` : m} aria-hidden={!active || undefined} className={`[grid-area:1/1] ${active ? '' : 'pointer-events-none invisible'}`}>
            <div className={enter}>
              <Title id={active ? titleId : undefined} className="m-0 font-serif text-[28px] font-bold leading-tight text-leaf-900 sm:text-[32px]">
                {login ? c.loginTitle : c.registerTitle}
              </Title>
              <p className="m-0 mt-2 text-[15px] leading-relaxed text-stone-600">{login ? c.loginSub : c.registerSub}</p>
            </div>

            {active && errorMessage && (
              <div key={errorKey} role="alert" className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[14px] font-medium text-rose-700 motion-safe:animate-[shake_0.45s_ease-in-out]">
                <Icon name="alert" className="mt-px h-[18px] w-[18px]" strokeWidth={2} />
                <span>{errorMessage}</span>
              </div>
            )}

            {login ? (
              <form onSubmit={handleLoginSubmit} noValidate className="mt-6 space-y-4">
                <Field id={`${idPrefix}-email`} icon="mail" label={c.email} type="email" autoComplete="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} delay={60} />
                <Field id={`${idPrefix}-password`} icon="lock" label={c.password} type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} trailing={eye} delay={120} />
                <div className={`flex justify-end ${enter}`} style={{ animationDelay: '160ms' }}>
                  <button
                    type="button"
                    onClick={() => alert(c.forgotSent)}
                    className="rounded-md text-[14px] font-semibold text-honey-700 underline-offset-4 transition hover:text-leaf-700 hover:underline"
                  >
                    {c.forgot}
                  </button>
                </div>
                <div className={enter} style={{ animationDelay: '200ms' }}>
                  <Button type="submit" size="lg" disabled={isLoading} arrow={!isLoading} className="w-full disabled:pointer-events-none disabled:opacity-70">
                    {isLoading ? <Spinner label={c.signingIn} /> : c.loginBtn}
                  </Button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} noValidate className="mt-6 space-y-4">
                <Field id={`${idPrefix}-name`} icon="user" label={c.fullName} autoComplete="name" value={regName} onChange={(e) => setRegName(e.target.value)} delay={60} />
                <Field id={`${idPrefix}-remail`} icon="mail" label={c.email} type="email" autoComplete="email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} delay={110} />
                <div>
                  <Field id={`${idPrefix}-rpassword`} icon="lock" label={c.passwordMin} type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} trailing={eye} delay={160} />
                  {/* space is kept even when empty so the form does not grow while typing */}
                  <div aria-hidden={!regPassword || undefined} className={`mt-2.5 flex items-center gap-3 px-1 transition-opacity duration-300 ${regPassword ? 'opacity-100' : 'opacity-0'}`}>
                    <div className="grid flex-1 grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((n) => (
                        <span key={n} className={`h-1.5 rounded-full transition-colors duration-300 ${strength >= n ? STRENGTH_COLORS[strength] : 'bg-cream-line'}`} />
                      ))}
                    </div>
                    <span className="w-20 text-right text-[12.5px] font-semibold text-stone-600">{c.strength[strength]}</span>
                  </div>
                </div>
                <div className={`pt-1 ${enter}`} style={{ animationDelay: '220ms' }}>
                  <Button type="submit" size="lg" disabled={isLoading} arrow={!isLoading} className="w-full disabled:pointer-events-none disabled:opacity-70">
                    {isLoading ? <Spinner label={c.creating} /> : c.registerBtn}
                  </Button>
                </div>
              </form>
            )}

            <p className={`m-0 mt-6 text-center text-[15px] text-stone-600 ${enter}`} style={{ animationDelay: '260ms' }}>
              {login ? c.noAccount : c.haveAccount}{' '}
              <button type="button" onClick={() => switchTo(login ? 'register' : 'login')} className="font-bold text-leaf-700 underline-offset-4 transition hover:text-leaf-900 hover:underline">
                {login ? c.createFree : c.signIn}
              </button>
            </p>

            <p className="m-0 mt-6 flex items-center justify-center gap-2 border-t border-dashed border-cream-line pt-5 text-center text-[13px] text-stone-500">
              <Icon name="shield" className="h-4 w-4 text-leaf-600" strokeWidth={1.8} />
              <span>
                {c.privacy}{' '}
                <Link to="/trust-center" className="font-semibold text-leaf-700 underline-offset-4 hover:underline">{c.trustLink}</Link>
              </span>
            </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Spinner({ label }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="inline-block h-[18px] w-[18px] animate-spin rounded-full border-2 border-white/90 border-t-transparent" />
      {label}
    </span>
  );
}
