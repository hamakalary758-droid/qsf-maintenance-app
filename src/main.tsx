import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { initSyncService } from './offline/syncQueue';
import { LanguageProvider } from './contexts/LanguageContext';
import { ToastProvider } from './contexts/ToastContext';

// Initialize offline-first background sync service
initSyncService();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </LanguageProvider>
  </StrictMode>,
);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Silently ignore — non-critical
    });
  });
} else if (import.meta.env.DEV && typeof window !== 'undefined') {
  const hadController = Boolean('serviceWorker' in navigator && navigator.serviceWorker.controller);
  const swCleanup = 'serviceWorker' in navigator
    ? navigator.serviceWorker.getRegistrations().then((regs) => Promise.all(regs.map((r) => r.unregister()))).catch(() => [])
    : Promise.resolve([]);
  const cacheCleanup = 'caches' in window
    ? caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))).catch(() => [])
    : Promise.resolve([]);
  if (hadController) {
    Promise.all([swCleanup, cacheCleanup]).then(() => {
      try {
        if (!sessionStorage.getItem('qsf_sw_cleared')) {
          sessionStorage.setItem('qsf_sw_cleared', '1');
          window.location.reload();
        }
      } catch {
        // Ignore sessionStorage errors
      }
    });
  }
}


