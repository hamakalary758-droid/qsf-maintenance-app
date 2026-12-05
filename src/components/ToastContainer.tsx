import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastItem } from '../utils/toastBus';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-[calc(14px+48px+14px+env(safe-area-inset-bottom))] inset-x-4 sm:inset-x-auto sm:right-6 sm:bottom-6 z-[9999] flex flex-col items-start sm:items-end gap-2.5 sm:max-w-md pointer-events-none"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isSuccess = toast.type === 'success';

        let containerStyle = 'bg-[var(--panel-solid)]/95 ring-[var(--panel-border)] text-[var(--text-0)] shadow-xl';
        let icon = <Info className="w-[1em] h-[1em] text-[var(--accent)] shrink-0" />;

        if (isError) {
          containerStyle = 'bg-rose-50 dark:bg-rose-950/90 ring-rose-200 dark:ring-rose-800/80 text-rose-950 dark:text-rose-100 shadow-xl shadow-rose-950/10';
          icon = <AlertCircle className="w-[1em] h-[1em] text-rose-600 dark:text-rose-400 shrink-0" />;
        } else if (isSuccess) {
          containerStyle = 'bg-emerald-50 dark:bg-emerald-950/90 ring-emerald-200 dark:ring-emerald-800/80 text-emerald-950 dark:text-emerald-100 shadow-xl shadow-emerald-950/10';
          icon = <CheckCircle2 className="w-[1em] h-[1em] text-emerald-600 dark:text-emerald-400 shrink-0" />;
        }

        return (
          <div
            key={toast.id}
            role={isError ? 'alert' : 'status'}
            className={`pointer-events-auto w-fit max-w-full flex items-start text-[16px] leading-[1.5] py-[0.75em] ps-[0.875em] pe-[1.125em] rounded-2xl ring-1 ring-inset backdrop-blur-md transition-all duration-300 animate-fadeIn ${containerStyle}`}
          >
            <div className="flex items-start min-w-0 flex-1 gap-[0.875em]">
              <span className="h-[1.5em] flex items-center shrink-0">{icon}</span>
              <div className="min-w-0 flex-1 font-semibold leading-[1.5]">
                {toast.message}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="relative h-[1.5em] w-[1.5em] flex items-center justify-center ms-[0.5em] text-[var(--text-2)] hover:text-[var(--text-1)] rounded-lg transition-colors cursor-pointer shrink-0 after:content-[''] after:absolute after:-inset-2.5"
              title="Dismiss notification"
            >
              <X className="w-[1em] h-[1em]" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
