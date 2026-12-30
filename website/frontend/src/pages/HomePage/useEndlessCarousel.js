import { useEffect } from 'react';

// Endless, self-scrolling card row. The caller renders its `count` cards three times inside `track`; the view is
// kept on the middle set. Whenever a scroll (autoplay, arrows or a swipe) settles outside it, the position jumps
// by one set length to the same cards in the middle, so the row never visibly ends or rewinds.
// Autoplay moves one card every `interval` ms and holds still while the pointer is over `box` (cards and arrows),
// a finger is on it or a card has keyboard focus, and not at all with reduced motion.
// Returns scrollByCards(dir) for the arrow buttons.
export default function useEndlessCarousel(track, box, count, { interval = 3500, centerOnPhone = false } = {}) {
  const step = () => {
    const el = track.current;
    return el && el.children[1] ? el.children[1].offsetLeft - el.children[0].offsetLeft : 300;
  };
  const setWidth = () => {
    const el = track.current;
    return el && count && el.children[count] ? el.children[count].offsetLeft - el.children[0].offsetLeft : 0;
  };

  useEffect(() => {
    const el = track.current;
    if (!el || !count) return undefined;
    const jump = (left) => {
      el.style.scrollBehavior = 'auto';
      el.style.scrollSnapType = 'none';
      el.scrollLeft = left;
      requestAnimationFrame(() => { el.style.scrollBehavior = ''; el.style.scrollSnapType = ''; });
    };
    // Start on the middle set; on phones (one wide card) optionally centre that first card in the view.
    const start = () => {
      const w = setWidth();
      if (!w) return;
      jump(w);
      const card = el.children[count];
      if (centerOnPhone && card.offsetWidth > el.clientWidth * 0.6) {
        const c = card.getBoundingClientRect();
        const t = el.getBoundingClientRect();
        jump(el.scrollLeft + (c.left + c.width / 2) - (t.left + t.width / 2));
      }
    };
    start();
    window.addEventListener('resize', start);
    let settle;
    const onScroll = () => {
      clearTimeout(settle);
      settle = setTimeout(() => {
        const w = setWidth();
        if (!w) return;
        if (el.scrollLeft >= 2 * w - 2) jump(el.scrollLeft - w);
        else if (el.scrollLeft < w - step() / 2) jump(el.scrollLeft + w);
      }, 140);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => { clearTimeout(settle); el.removeEventListener('scroll', onScroll); window.removeEventListener('resize', start); };
  }, [count]);

  useEffect(() => {
    const el = track.current;
    const area = box.current;
    if (!el || !area || !count || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let paused = false;
    let resumeTimer;
    const pause = () => { paused = true; clearTimeout(resumeTimer); };
    const resume = (delay = 0) => { clearTimeout(resumeTimer); resumeTimer = setTimeout(() => { paused = false; }, delay); };
    const onLeave = () => resume();
    const onTouchEnd = () => resume(4000);
    const onFocusOut = () => resume();
    area.addEventListener('pointerenter', pause);
    area.addEventListener('pointerleave', onLeave);
    area.addEventListener('touchstart', pause, { passive: true });
    area.addEventListener('touchend', onTouchEnd);
    area.addEventListener('focusin', pause);
    area.addEventListener('focusout', onFocusOut);
    const timer = setInterval(() => {
      if (paused || document.hidden) return;
      el.scrollBy({ left: step(), behavior: 'smooth' });
    }, interval);
    return () => {
      clearInterval(timer);
      clearTimeout(resumeTimer);
      area.removeEventListener('pointerenter', pause);
      area.removeEventListener('pointerleave', onLeave);
      area.removeEventListener('touchstart', pause);
      area.removeEventListener('touchend', onTouchEnd);
      area.removeEventListener('focusin', pause);
      area.removeEventListener('focusout', onFocusOut);
    };
  }, [count]);

  return (dir) => track.current?.scrollBy({ left: dir * step(), behavior: 'smooth' });
}
