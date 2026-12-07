import React from 'react';
import { LucideIcon } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export interface BottomBarTab<T extends string = string> {
  id: T;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

interface BottomBarProps<T extends string = string> {
  tabs: BottomBarTab<T>[];
  activeId: T | string;
  onSelect: (id: T) => void;
  highlightClassName?: string;
  ariaLabel?: string;
}

export function BottomBar<T extends string>({
  tabs,
  activeId,
  onSelect,
  highlightClassName = 'bg-[var(--accent)]',
  ariaLabel = 'Bottom navigation'
}: BottomBarProps<T>) {
  const { dir } = useLanguage();
  const activeIndex = tabs.findIndex((tab) => tab.id === activeId);

  return (
    <nav
      aria-label={ariaLabel}
      className="sm:hidden fixed left-1/2 -translate-x-1/2 bottom-[calc(14px+env(safe-area-inset-bottom))] h-[48px] w-fit rounded-full bg-slate-900 shadow-[0_8px_24px_rgba(15,23,42,0.35)] ring-1 ring-white/10 p-[6px] z-40"
    >
      <div className="relative flex items-center gap-[17px] h-[36px] w-fit">
        {/* Sliding active highlight circle */}
        <div
          aria-hidden="true"
          className={`absolute top-0 start-0 w-[36px] h-[36px] rounded-full ${highlightClassName} shadow-sm transition-transform duration-300 ease-out motion-reduce:transition-none pointer-events-none ${
            activeIndex === -1 ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            transform: `translateX(${
              activeIndex >= 0
                ? (dir === 'rtl' ? -activeIndex : activeIndex) * 53
                : 0
            }px)`
          }}
        />

        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeId === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-label={tab.label}
              onClick={() => onSelect(tab.id)}
              className={`relative z-10 w-[36px] h-[36px] shrink-0 rounded-full flex items-center justify-center transition-colors duration-300 motion-reduce:transition-none cursor-pointer ${
                isActive ? 'text-[var(--on-accent)]' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <Icon className="w-4 h-4 shrink-0" />
                {tab.badge !== undefined && (
                  <span
                    className={`absolute -top-1.5 -right-3 rtl:-right-auto rtl:-left-3 min-w-[16px] h-[16px] px-1 rounded-full text-[9px] font-bold leading-none flex items-center justify-center transition-colors duration-300 motion-reduce:transition-none ${
                      isActive
                        ? 'bg-[var(--on-accent)] text-[var(--accent)]'
                        : 'bg-slate-700 text-slate-100'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
