import React, { useEffect, useRef, useState } from 'react';
import Icon from '../ui/Icon.jsx';
import { useDismiss, panelSurface } from './NavDropdown.jsx';
import { LANGUAGES } from './navConfig.js';

const readLang = () => {
  const current = window.I18n?.currentLang || (() => { try { return localStorage.getItem('astro_preferred_lang'); } catch (e) { return null; } })();
  return LANGUAGES.some((l) => l.code === current) ? current : 'en';
};

// Current site language, kept in step with the translation engine (lib/i18n.js).
export function useSiteLanguage() {
  const [lang, setLang] = useState(readLang);
  useEffect(() => {
    const onChange = (e) => setLang(LANGUAGES.some((l) => l.code === e.detail?.language) ? e.detail.language : 'en');
    window.addEventListener('astro:languagechange', onChange);
    return () => window.removeEventListener('astro:languagechange', onChange);
  }, []);
  const change = (code) => {
    if (code === lang) return;
    setLang(code);
    window.I18n?.setLanguage?.(code, true);
  };
  return [lang, change];
}

// Language picker: a button that opens a list right below it.
// variant="pill" is the header button; variant="row" is the full-width row in the mobile drawer.
export default function LanguageSwitcher({ variant = 'pill', className = '' }) {
  const [lang, change] = useSiteLanguage();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const current = LANGUAGES.find((l) => l.code === lang);
  const row = variant === 'row';

  const close = (refocus = false) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };
  useDismiss(rootRef, open, () => close());

  const openList = () => {
    setActive(Math.max(0, LANGUAGES.findIndex((l) => l.code === lang)));
    setOpen(true);
  };
  useEffect(() => { if (open) listRef.current?.focus(); }, [open]);

  const choose = (code) => {
    change(code);
    close(true);
  };

  const onTriggerKey = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openList(); }
  };
  const onListKey = (e) => {
    const last = LANGUAGES.length - 1;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(last, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setActive(last); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(LANGUAGES[active].code); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
    else if (e.key === 'Tab') close();
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open ? close() : openList())}
        onKeyDown={onTriggerKey}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Change language"
        title="Change language"
        className={
          row
            ? `group flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition ${
                open ? 'border-leaf-300 bg-leaf-50' : 'border-cream-line bg-white hover:border-leaf-200 hover:bg-leaf-50'
              }`
            : `flex h-10 items-center gap-2 rounded-full border pl-3 pr-3 text-[14.5px] font-semibold transition ${
                open ? 'border-leaf-300 bg-leaf-50 text-leaf-800' : 'border-cream-line bg-white text-stone-700 hover:border-leaf-200 hover:bg-leaf-50'
              }`
        }
      >
        {row ? (
          <>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-leaf-50 text-leaf-700 transition group-hover:bg-white">
              <Icon name="globe" className="h-[18px] w-[18px]" />
            </span>
            <span className="flex-1 text-[16px] font-medium text-stone-700">Language</span>
            <span translate="no" className="rounded-full bg-leaf-600 px-3 py-1 text-[14px] font-semibold text-white">{current.name}</span>
          </>
        ) : (
          <>
            <Icon name="globe" className="h-[18px] w-[18px] text-leaf-700" />
            <span translate="no">{current.name}</span>
          </>
        )}
        <Icon
          name="chevron"
          className={`${row ? 'h-4 w-4' : 'h-3.5 w-3.5'} text-stone-400 transition-transform duration-200 ${open ? 'rotate-180 text-leaf-700' : ''}`}
          strokeWidth={2.4}
        />
      </button>

      <div
        className={`absolute top-full z-50 pt-2 transition duration-200 ease-out motion-reduce:transition-none ${row ? 'inset-x-0' : 'right-0'} ${
          open ? 'visible translate-y-0 opacity-100' : 'pointer-events-none invisible -translate-y-1 opacity-0'
        }`}
      >
        <ul
          ref={listRef}
          role="listbox"
          tabIndex={-1}
          aria-label="Language"
          aria-activedescendant={open ? `lang-opt-${variant}-${LANGUAGES[active].code}` : undefined}
          onKeyDown={onListKey}
          className={`${panelSurface} m-0 list-none p-1.5 outline-none ${row ? 'w-full' : 'w-52'}`}
        >
          {LANGUAGES.map((l, i) => {
            const selected = l.code === lang;
            return (
              <li
                key={l.code}
                id={`lang-opt-${variant}-${l.code}`}
                role="option"
                aria-selected={selected}
                onClick={() => choose(l.code)}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                  i === active ? 'bg-leaf-50' : ''
                } ${selected ? 'text-leaf-800' : 'text-stone-700'}`}
              >
                <span translate="no" className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[14px] font-bold ${
                  selected ? 'bg-leaf-600 text-white' : 'bg-cream text-stone-600'
                }`}>{l.short}</span>
                <span translate="no" className="flex-1 text-[15.5px] font-semibold">{l.name}</span>
                {selected && <Icon name="check" className="h-4 w-4 text-leaf-600" strokeWidth={2.4} />}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
