import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Icon from '../ui/Icon.jsx';

// Closes a popover on an outside click or Escape.
export function useDismiss(ref, open, onClose) {
  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [ref, open, onClose]);
}

export const panelClasses = (open) =>
  `absolute top-full z-50 pt-3 transition duration-200 ease-out motion-reduce:transition-none ${
    open ? 'visible translate-y-0 opacity-100' : 'pointer-events-none invisible -translate-y-1 opacity-0'
  }`;

export const panelSurface = 'rounded-2xl border border-cream-line bg-cream-card shadow-[0_18px_40px_-12px_rgba(24,62,17,0.22)] ring-1 ring-black/[0.02]';

// A header menu that opens on hover with a mouse and on click/tap or keyboard otherwise.
export default function NavDropdown({ label, active, align = 'left', children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const closeTimer = useRef(null);
  const location = useLocation();
  const close = () => setOpen(false);

  useDismiss(ref, open, close);
  useEffect(close, [location.pathname]);
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const onEnter = (e) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const onLeave = (e) => {
    if (e.pointerType !== 'mouse') return;
    closeTimer.current = setTimeout(close, 140);
  };
  // With a mouse the menu is already open from hovering, so a click must not toggle it shut again.
  const lastPointer = useRef('');
  const onTriggerClick = () => {
    if (lastPointer.current === 'mouse') setOpen(true);
    else setOpen((v) => !v);
    lastPointer.current = '';
  };

  return (
    <div ref={ref} className="relative" onPointerEnter={onEnter} onPointerLeave={onLeave}>
      <button
        type="button"
        onPointerDown={(e) => { lastPointer.current = e.pointerType; }}
        onClick={onTriggerClick}
        aria-expanded={open}
        aria-haspopup="true"
        className={`group relative flex h-10 items-center gap-1 whitespace-nowrap text-[15px] font-medium transition-colors ${
          active || open ? 'text-leaf-700' : 'text-stone-700 hover:text-leaf-700'
        }`}
      >
        <span>{label}</span>
        <Icon name="chevron" className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} strokeWidth={2.2} />
        <span
          className={`absolute inset-x-0 -bottom-[3px] h-0.5 origin-left rounded-full bg-leaf-600 transition-transform duration-300 ${
            active ? 'scale-x-100' : 'scale-x-0'
          }`}
        />
      </button>
      <div className={`${panelClasses(open)} ${align === 'right' ? 'right-0' : '-left-4'}`}>
        <div className={panelSurface}>{typeof children === 'function' ? children(close) : children}</div>
      </div>
    </div>
  );
}
