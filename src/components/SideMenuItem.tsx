import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronRight } from 'lucide-react';

export const SIDE_MENU_WIDTH = 172;
export const SIDE_MENU_GAP = 20;
export const SIDE_MENU_CLOSE_DELAY_MS = 50;

export interface SideMenuOption {
  id: string;
  label: string;
  active?: boolean;
  onSelect: () => void;
}

interface SideMenuItemProps {
  label: string;
  currentValueLabel?: string;
  options: SideMenuOption[];
  width?: number;
  gap?: number;
  closeDelayMs?: number;
  menuAriaLabel?: string;
}

interface Point {
  x: number;
  y: number;
}

function sign(p1: Point, p2: Point, p3: Point): number {
  return (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
}

function isPointInTriangle(pt: Point, v1: Point, v2: Point, v3: Point): boolean {
  const d1 = sign(pt, v1, v2);
  const d2 = sign(pt, v2, v3);
  const d3 = sign(pt, v3, v1);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

function isPointInRect(x: number, y: number, r: DOMRect): boolean {
  return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
}

export const SideMenuItem: React.FC<SideMenuItemProps> = ({
  label,
  currentValueLabel,
  options,
  width = SIDE_MENU_WIDTH,
  gap = SIDE_MENU_GAP,
  closeDelayMs = SIDE_MENU_CLOSE_DELAY_MS,
  menuAriaLabel
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isNarrow, setIsNarrow] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 639px)').matches : false
  );
  const [position, setPosition] = useState<{
    top: number;
    left: number;
    openSide: 'left' | 'right';
    isRtl: boolean;
  }>({
    top: 0,
    left: 0,
    openSide: 'right',
    isRtl: false
  });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const anchorRef = useRef<Point | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const focusOnOpenRef = useRef<boolean>(false);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeMenu = useCallback(
    (returnFocusToTrigger = false) => {
      clearCloseTimer();
      setIsOpen(false);
      anchorRef.current = null;
      if (returnFocusToTrigger) {
        requestAnimationFrame(() => triggerRef.current?.focus());
      }
    },
    [clearCloseTimer]
  );

  // Track narrow screens (< 640px) where side menu renders inline below item
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 639px)');
    const onChange = () => setIsNarrow(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Compute desktop side menu coordinates aligned to trigger top & main menu edge
  const updatePosition = useCallback(() => {
    const trigEl = triggerRef.current;
    if (!trigEl || isNarrow) return;

    const trigRect = trigEl.getBoundingClientRect();
    const mainMenuEl = trigEl.closest('[data-settings-dropdown]') || trigEl;
    const mainRect = mainMenuEl.getBoundingClientRect();
    const isRtl = getComputedStyle(trigEl).direction === 'rtl';

    const menuHeight = menuRef.current?.offsetHeight || options.length * 36 + 14;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let openSide: 'left' | 'right';
    let left: number;

    if (isRtl) {
      const fitsLeft = mainRect.left - gap - width >= 8;
      if (fitsLeft) {
        openSide = 'left';
        left = mainRect.left - gap - width;
      } else {
        openSide = 'right';
        left = mainRect.right + gap;
      }
    } else {
      const fitsRight = mainRect.right + gap + width <= vw - 8;
      if (fitsRight) {
        openSide = 'right';
        left = mainRect.right + gap;
      } else {
        openSide = 'left';
        left = mainRect.left - gap - width;
      }
    }

    left = Math.max(8, Math.min(left, vw - width - 8));
    const top = Math.max(8, Math.min(trigRect.top, vh - menuHeight - 8));

    setPosition({ top, left, openSide, isRtl });
  }, [gap, isNarrow, options.length, width]);

  useLayoutEffect(() => {
    if (isOpen && !isNarrow) {
      updatePosition();
    }
  }, [isOpen, isNarrow, updatePosition]);

  // Reposition on window resize/scroll while open
  useEffect(() => {
    if (!isOpen || isNarrow) return;
    const onUpdate = () => updatePosition();
    window.addEventListener('resize', onUpdate);
    window.addEventListener('scroll', onUpdate, true);
    return () => {
      window.removeEventListener('resize', onUpdate);
      window.removeEventListener('scroll', onUpdate, true);
    };
  }, [isOpen, isNarrow, updatePosition]);

  // Move focus to first (or active) option when opened via keyboard
  useEffect(() => {
    if (isOpen && focusOnOpenRef.current) {
      focusOnOpenRef.current = false;
      requestAnimationFrame(() => {
        const activeIdx = options.findIndex((o) => o.active);
        const targetIdx = activeIdx >= 0 ? activeIdx : 0;
        optionRefs.current[targetIdx]?.focus();
      });
    }
  }, [isOpen, options]);

  // Escape closes only this submenu first (before outer Settings dropdown)
  useEffect(() => {
    if (!isOpen) return;
    const onDocKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeMenu(true);
      }
    };
    document.addEventListener('keydown', onDocKeyDown, true);
    return () => document.removeEventListener('keydown', onDocKeyDown, true);
  }, [closeMenu, isOpen]);

  // Safe triangle mouse tracking on desktop (>= 640px)
  useEffect(() => {
    if (!isOpen || isNarrow) return;

    const scheduleClose = () => {
      if (closeTimerRef.current === null) {
        closeTimerRef.current = window.setTimeout(() => {
          closeTimerRef.current = null;
          setIsOpen(false);
          anchorRef.current = null;
        }, closeDelayMs);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const trigEl = triggerRef.current;
      const sideEl = menuRef.current;
      if (!trigEl || !sideEl) return;

      const x = e.clientX;
      const y = e.clientY;
      const trigRect = trigEl.getBoundingClientRect();
      const sideRect = sideEl.getBoundingClientRect();

      const inTrigger = isPointInRect(x, y, trigRect);
      const inSide = isPointInRect(x, y, sideRect);

      if (inTrigger || inSide) {
        clearCloseTimer();
        anchorRef.current = { x, y };
        return;
      }

      // Build safe triangle: tip at current pointer anchor, other two points at the two near corners of side menu
      const nearX = position.openSide === 'left' ? sideRect.right : sideRect.left;
      const nearTop: Point = { x: nearX, y: sideRect.top - 2 };
      const nearBottom: Point = { x: nearX, y: sideRect.bottom + 2 };

      const inSafeTriangle = anchorRef.current
        ? isPointInTriangle({ x, y }, anchorRef.current, nearTop, nearBottom)
        : false;

      if (inSafeTriangle) {
        clearCloseTimer();
        anchorRef.current = { x, y };
        return;
      }

      scheduleClose();
    };

    const handleDocMouseLeave = () => {
      scheduleClose();
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.documentElement.addEventListener('mouseleave', handleDocMouseLeave);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.documentElement.removeEventListener('mouseleave', handleDocMouseLeave);
    };
  }, [clearCloseTimer, closeDelayMs, isNarrow, isOpen, position.openSide]);

  // Clean up close timer on unmount
  useEffect(() => clearCloseTimer, [clearCloseTimer]);

  const handleTriggerMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isNarrow) return;
    clearCloseTimer();
    anchorRef.current = { x: e.clientX, y: e.clientY };
    setIsOpen(true);
  };

  const handleTriggerClick = () => {
    clearCloseTimer();
    setIsOpen((prev) => !prev);
  };

  const focusTargetOption = () => {
    const activeIdx = options.findIndex((o) => o.active);
    const targetIdx = activeIdx >= 0 ? activeIdx : 0;
    optionRefs.current[targetIdx]?.focus();
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const openDirectionKey = isNarrow
      ? 'ArrowDown'
      : position.openSide === 'left'
      ? 'ArrowLeft'
      : 'ArrowRight';

    if (e.key === openDirectionKey || e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      clearCloseTimer();
      if (isOpen) {
        if (e.key === 'Enter' || e.key === ' ') {
          closeMenu(true);
        } else {
          focusTargetOption();
        }
      } else {
        focusOnOpenRef.current = true;
        setIsOpen(true);
      }
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      e.stopPropagation();
      closeMenu(true);
    }
  };

  const handleOptionKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const closeDirectionKey = position.openSide === 'left' ? 'ArrowRight' : 'ArrowLeft';

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = (index + 1) % options.length;
      optionRefs.current[next]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = (index - 1 + options.length) % options.length;
      optionRefs.current[prev]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      optionRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      optionRefs.current[options.length - 1]?.focus();
    } else if (!isNarrow && e.key === closeDirectionKey) {
      e.preventDefault();
      closeMenu(true);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeMenu(true);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      options[index]?.onSelect();
      closeMenu(true);
    }
  };

  const renderOptionsList = (
    <div className="space-y-0.5">
      {options.map((opt, idx) => (
        <button
          key={opt.id}
          ref={(el) => {
            optionRefs.current[idx] = el;
          }}
          type="button"
          role="menuitemradio"
          aria-checked={!!opt.active}
          onClick={() => {
            opt.onSelect();
            if (!isNarrow) {
              closeMenu(false);
            }
          }}
          onKeyDown={(e) => handleOptionKeyDown(e, idx)}
          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
            opt.active
              ? 'bg-[var(--accent)] text-[var(--on-accent)] shadow-xs'
              : 'text-[var(--text-1)] hover:bg-[var(--bg-2)] hover:text-[var(--text-0)]'
          }`}
        >
          <span>{opt.label}</span>
          {opt.active && <Check className="w-3.5 h-3.5 shrink-0" />}
        </button>
      ))}
    </div>
  );

  return (
    <div className="pt-1.5 border-t border-[var(--panel-border)]/60">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onMouseEnter={handleTriggerMouseEnter}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
        className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg transition-colors text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] tap-44 ${
          isOpen
            ? 'bg-[var(--bg-2)] text-[var(--text-0)]'
            : 'hover:bg-[var(--bg-2)] text-[var(--text-0)]'
        }`}
      >
        <span className="text-xs font-semibold text-[var(--text-0)]">{label}</span>
        <span className="flex items-center gap-1.5 shrink-0">
          {currentValueLabel && (
            <span className="px-1.5 py-0.5 rounded bg-[var(--bg-2)] border border-[var(--panel-border)] text-[10px] font-bold text-[var(--text-1)]">
              {currentValueLabel}
            </span>
          )}
          <ChevronRight
            className={`w-3.5 h-3.5 text-[var(--text-2)] transition-transform duration-150 ${
              isNarrow ? (isOpen ? 'rotate-90' : '') : 'rtl:rotate-180'
            }`}
          />
        </span>
      </button>

      {/* Mobile / Narrow (< 640px): inline list directly below trigger inside main menu */}
      {isOpen && isNarrow && (
        <div
          role="menu"
          aria-label={menuAriaLabel || label}
          data-side-menu="true"
          className="mt-1 ps-2 border-s-2 border-[var(--accent)]/40"
        >
          {renderOptionsList}
        </div>
      )}

      {/* Desktop (>= 640px): floating side menu portal aligned next to main menu */}
      {isOpen &&
        !isNarrow &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={menuAriaLabel || label}
            data-side-menu="true"
            dir={position.isRtl ? 'rtl' : 'ltr'}
            style={{
              top: `${position.top}px`,
              left: `${position.left}px`,
              width: `${width}px`
            }}
            className="fixed z-[70] bg-[var(--panel-solid)] border border-[var(--panel-border)] rounded-xl shadow-xl p-1.5 text-[var(--text-0)]"
          >
            {renderOptionsList}
          </div>,
          document.body
        )}
    </div>
  );
};
