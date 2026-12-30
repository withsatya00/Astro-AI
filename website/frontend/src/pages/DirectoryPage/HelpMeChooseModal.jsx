import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/ui/Icon.jsx';
import Button from '../../components/ui/Button.jsx';
import ZodiacChakra from '../../components/ui/ZodiacChakra.jsx';
import { CONCERNS, DIR_COPY } from './directoryCopy.js';
import { LANGUAGE_HI } from '../HomePage/homeCopy.js';

const LANGS = ['Hindi', 'English', 'Sanskrit', 'Gujarati', 'Marathi', 'Bengali', 'Tamil'];
const pop = 'motion-safe:animate-[heroIn_0.5s_cubic-bezier(0.22,1,0.36,1)_both]';

export default function HelpMeChooseModal({ isOpen, onClose, astrologers = [], c = DIR_COPY.en, lang = 'en' }) {
  const [concern, setConcern] = useState('Career');
  const [preferredLang, setPreferredLang] = useState('Hindi');
  const [recommended, setRecommended] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFindMatch = (e) => {
    e.preventDefault();
    // Astrologers who cover the concern (or general Vedic astrology) and speak the chosen language.
    const matches = astrologers.filter((a) => {
      const specs = (a.specialties || []).map((s) => s.toLowerCase()).join(' ');
      const langs = (a.languages || []).map((l) => l.toLowerCase()).join(' ');
      const matchConcern = specs.includes(concern.toLowerCase()) || specs.includes('vedic');
      const matchLang = langs.includes(preferredLang.toLowerCase());
      return matchConcern && matchLang;
    });
    setRecommended(matches.length > 0 ? matches.slice(0, 2) : astrologers.slice(0, 2));
  };

  return (
    <div
      className="ui-v2 fixed inset-0 z-[1200] flex items-end justify-center bg-leaf-900/55 motion-safe:animate-[fadeIn_0.25s_ease-out] sm:items-center sm:p-6"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-choose-title"
      lang={lang}
    >
      <div className="relative max-h-[92vh] w-full overflow-y-auto overscroll-contain rounded-t-[28px] bg-white shadow-[0_40px_100px_-30px_rgba(0,0,0,0.55)] motion-safe:animate-[sheetUp_0.45s_cubic-bezier(0.22,1,0.36,1)_both] sm:max-w-lg sm:rounded-[28px]">
        {/* header band */}
        <div className="relative overflow-hidden bg-[radial-gradient(120%_140%_at_10%_0%,#2F6B1A,#123009)] px-6 pb-6 pt-6 text-white sm:px-8">
          <ZodiacChakra className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 text-honey-300/20 motion-safe:animate-[spin_120s_linear_infinite]" />
          <button
            type="button"
            onClick={onClose}
            aria-label={c.close}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20 transition duration-300 hover:rotate-90 hover:bg-white hover:text-leaf-900"
          >
            <Icon name="close" className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>
          <p className="relative m-0 inline-flex items-center gap-1.5 rounded-full bg-honey-300/20 px-3 py-1 text-[12.5px] font-bold uppercase tracking-[0.08em] text-honey-200 ring-1 ring-honey-300/30 [&:lang(hi)]:tracking-normal">
            <Icon name="sparkle" className="h-3.5 w-3.5" strokeWidth={2} />
            {c.helpKicker}
          </p>
          <h2 id="help-choose-title" className="relative m-0 mt-3 pr-10 font-serif text-[24px] font-bold leading-tight text-white sm:text-[27px]">{c.helpTitle}</h2>
          <p className="relative m-0 mt-2 text-[14.5px] leading-relaxed text-white/75">{c.helpSub}</p>
        </div>

        <div className="px-6 pb-7 pt-6 sm:px-8">
          {!recommended ? (
            <form onSubmit={handleFindMatch} className={`space-y-6 ${pop}`}>
              <fieldset className="m-0 border-0 p-0">
                <legend className="mb-3 p-0 text-[14.5px] font-bold text-leaf-900">{c.helpConcern}</legend>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {CONCERNS.map(([value, icon, hi]) => {
                    const on = concern === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setConcern(value)}
                        className={`flex items-center gap-2.5 rounded-2xl px-3 py-3 text-left text-[14.5px] font-semibold transition duration-300 ${on ? 'bg-leaf-600 text-white shadow-[0_10px_22px_-12px_rgba(76,128,8,0.9)]' : 'bg-cream text-leaf-800 ring-1 ring-inset ring-cream-line hover:-translate-y-0.5 hover:ring-honey-300'}`}
                      >
                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${on ? 'bg-white/20' : 'bg-honey-100 text-honey-700'}`}>
                          <Icon name={icon} className="h-4 w-4" strokeWidth={1.8} />
                        </span>
                        {lang === 'hi' ? hi : value}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="m-0 border-0 p-0">
                <legend className="mb-3 p-0 text-[14.5px] font-bold text-leaf-900">{c.helpLanguage}</legend>
                <div className="flex flex-wrap gap-2">
                  {LANGS.map((l) => {
                    const on = preferredLang === l;
                    return (
                      <button
                        key={l}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setPreferredLang(l)}
                        className={`rounded-full px-4 py-2 text-[14px] font-medium transition ${on ? 'bg-leaf-600 text-white' : 'bg-cream text-stone-700 ring-1 ring-inset ring-cream-line hover:ring-leaf-300'}`}
                      >
                        {lang === 'hi' ? LANGUAGE_HI[l] || l : l}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <Button type="submit" size="lg" icon="sparkle" arrow className="w-full">{c.helpFind}</Button>
            </form>
          ) : (
            <div className={pop}>
              <h3 className="m-0 text-[13px] font-bold uppercase tracking-[0.08em] text-honey-700 [&:lang(hi)]:tracking-normal">{c.helpResults}</h3>
              <ul className="m-0 mt-4 list-none space-y-3 p-0">
                {recommended.map((ast, i) => {
                  const name = lang === 'hi' ? ast.name_hi || ast.name : ast.name;
                  const title = lang === 'hi' ? ast.title_hi || ast.title : ast.title;
                  return (
                    <li key={ast.id} className={`flex items-center gap-3 rounded-2xl border border-honey-200 bg-gradient-to-r from-honey-50 to-white p-3.5 ${pop}`} style={{ animationDelay: `${i * 90}ms` }}>
                      <img
                        src={`/assets/portraits/individual/${ast.slug || ast.id}.webp`}
                        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = ast.avatar || '/assets/portraits/default-avatar.svg'; }}
                        alt={name}
                        className="h-14 w-14 shrink-0 rounded-full object-cover outline outline-2 outline-offset-2 outline-honey-300"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="m-0 truncate text-[15.5px] font-bold text-leaf-900">{name}</p>
                        <p className="m-0 truncate text-[13px] text-stone-500">{title || (ast.specialties || []).join(', ')}</p>
                        <p className="m-0 mt-0.5 text-[13px] font-semibold text-honey-700">
                          {Number(ast.review_count) > 0 ? `★ ${Number(ast.rating).toFixed(1)} · ` : ''}₹{Math.round(ast.price_per_minute || 20)}{c.perMin}
                        </p>
                      </div>
                      <Button size="sm" arrow onClick={() => { onClose(); navigate(`/astrologers/${ast.slug || ast.id}`); }}>{c.consult}</Button>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                onClick={() => setRecommended(null)}
                className="mx-auto mt-5 flex items-center gap-1.5 rounded-full px-4 py-2 text-[14px] font-semibold text-leaf-700 transition hover:bg-leaf-50"
              >
                <Icon name="chevronLeft" className="h-4 w-4" strokeWidth={2.2} />
                {c.changeCriteria}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
