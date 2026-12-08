import { useEffect, RefObject } from 'react';

export function useRubberBand(ref: RefObject<HTMLElement | null>, enabled: boolean = true) {
  useEffect(() => {
    if (!enabled) return;
    const el = ref.current;
    if (!el) return;

    // Skip on iOS (Safari stretches natively)
    const isIOS = /iP(hone|ad|od)/i.test(navigator.userAgent) || 
                  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isIOS) return;

    // Skip if prefers-reduced-motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let startY = 0;
    let isAtTop = false;
    let isAtBottom = false;
    let currentTranslation = 0;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      startY = e.touches[0].clientY;
      isAtTop = window.scrollY <= 0;
      isAtBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      el.style.transition = 'none';
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const currentY = e.touches[0].clientY;
      const deltaY = currentY - startY;

      if (isAtTop && deltaY > 0) {
        currentTranslation = Math.min(60, deltaY * 0.4);
        el.style.transform = `translateY(${currentTranslation}px)`;
        if (e.cancelable) e.preventDefault();
      } else if (isAtBottom && deltaY < 0) {
        currentTranslation = Math.max(-60, deltaY * 0.4);
        el.style.transform = `translateY(${currentTranslation}px)`;
        if (e.cancelable) e.preventDefault();
      } else {
        if (currentTranslation !== 0) {
          currentTranslation = 0;
          el.style.transform = 'translateY(0px)';
        }
      }
    };

    const handleTouchEnd = () => {
      if (currentTranslation !== 0) {
        currentTranslation = 0;
        el.style.transition = 'transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)';
        el.style.transform = 'translateY(0px)';
      }
    };

    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd, { passive: true });
    el.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
      el.removeEventListener('touchcancel', handleTouchEnd);
      el.style.transform = '';
      el.style.transition = '';
    };
  }, [ref, enabled]);
}
