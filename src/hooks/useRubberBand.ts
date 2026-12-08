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
    let backupTimer: number | null = null;

    const clearTransformStyles = () => {
      if (backupTimer !== null) {
        clearTimeout(backupTimer);
        backupTimer = null;
      }
      el.style.transform = '';
      el.style.transition = '';
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;

      const target = e.target as HTMLElement | null;
      if (target) {
        let curr: HTMLElement | null = target;
        while (curr && curr !== el) {
          const style = window.getComputedStyle(curr);
          const overflowY = style.overflowY;
          if (overflowY === 'auto' || overflowY === 'scroll') {
            return;
          }
          if (
            (curr.classList.contains('fixed') && curr.classList.contains('inset-0')) ||
            style.position === 'fixed' ||
            curr.classList.contains('popup-dim-bg') ||
            curr.classList.contains('popup-box')
          ) {
            return;
          }
          curr = curr.parentElement;
        }
      }

      startY = e.touches[0].clientY;
      isAtTop = window.scrollY <= 0;
      isAtBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      clearTransformStyles();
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
          clearTransformStyles();
        }
      }
    };

    const handleTouchEnd = () => {
      if (currentTranslation !== 0) {
        currentTranslation = 0;
        el.style.transition = 'transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)';
        el.style.transform = 'translateY(0px)';

        const onTransitionEnd = (ev: TransitionEvent) => {
          if (ev.propertyName === 'transform') {
            el.removeEventListener('transitionend', onTransitionEnd as EventListener);
            clearTransformStyles();
          }
        };
        el.addEventListener('transitionend', onTransitionEnd as EventListener);

        // 500 ms timeout as backup
        backupTimer = window.setTimeout(() => {
          el.removeEventListener('transitionend', onTransitionEnd as EventListener);
          clearTransformStyles();
        }, 500);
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
      clearTransformStyles();
    };
  }, [ref, enabled]);
}
