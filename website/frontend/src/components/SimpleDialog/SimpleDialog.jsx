import React, { useEffect, useRef } from 'react';
import Icon from '../ui/Icon.jsx';

// An accessible modal: role=dialog, Escape and backdrop click close it, Tab stays inside, focus returns afterwards.
export default function SimpleDialog({ label, onClose, children, wide = false }) {
  const box = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const before = document.activeElement;
    const onKey = (e) => {
      if (e.key === 'Escape') { closeRef.current(); return; }
      if (e.key !== 'Tab' || !box.current) return;
      const items = box.current.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])');
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    const close = box.current && box.current.querySelector('[data-close]');
    if (close) close.focus();
    return () => { document.removeEventListener('keydown', onKey); if (before && before.focus) before.focus(); };
  }, []);
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-leaf-900/55 backdrop-blur-[3px] motion-safe:animate-[fadeIn_0.2s_ease-out] sm:items-center sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} role="dialog" aria-modal="true" aria-label={label}
        className={`ui-v2 relative w-full ${wide ? 'sm:max-w-[620px]' : 'sm:max-w-[460px]'} max-h-[92vh] overflow-y-auto rounded-t-[28px] border border-cream-line bg-white p-5 pt-6 shadow-[0_40px_90px_-30px_rgba(24,62,17,0.6)] [scrollbar-width:thin] motion-safe:animate-[sheetUp_0.35s_cubic-bezier(0.22,1,0.36,1)] sm:rounded-[28px] sm:p-7 sm:motion-safe:animate-[popIn_0.3s_cubic-bezier(0.22,1,0.36,1)]`}>
        <span className="mx-auto -mt-2 mb-3 block h-1.5 w-12 rounded-full bg-cream-line sm:hidden" aria-hidden="true" />
        <button type="button" data-close onClick={onClose} aria-label="Close"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-cream text-leaf-800 ring-1 ring-inset ring-cream-line transition hover:rotate-90 hover:bg-leaf-600 hover:text-white hover:ring-leaf-600">
          <Icon name="close" className="h-[18px] w-[18px]" strokeWidth={2.2} />
        </button>
        {children}
      </div>
    </div>
  );
}
