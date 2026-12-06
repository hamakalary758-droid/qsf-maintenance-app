import React from 'react';
import { AlertTriangle, Database, Fuel, Package, ArrowRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface HomeProps {
  onSelectQsf: () => void;
  onSelectQsk: () => void;
  onSelectDiesel: () => void;
  onSelectMaterial: () => void;
}

export const Home: React.FC<HomeProps> = ({ onSelectQsf, onSelectQsk, onSelectDiesel, onSelectMaterial }) => {
  const { t } = useLanguage();
  return (
    <main className="flex-1 w-full max-w-lg mx-auto px-4 py-6 sm:py-10 flex flex-col justify-start">
      <p className="text-xs font-medium text-[var(--text-2)] mb-3 px-1">
        Choose an app
      </p>

      <div className="flex flex-col gap-3.5 w-full">
        {/* Tile 1: Shutdown reporter */}
        <button
          type="button"
          onClick={onSelectQsf}
          className="group w-full card-shell [--card-gap:16px] sm:[--card-gap:20px] p-4 sm:p-5 border text-left rtl:text-right flex items-center gap-4 transition-all active:scale-[0.99] cursor-pointer shadow-sm bg-amber-50/90 hover:bg-amber-100/80 border-amber-200 dark:bg-amber-950/35 dark:hover:bg-amber-950/55 dark:border-amber-700/50"
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 card-inner bg-white shadow-sm border border-amber-200/80 dark:border-amber-400/20 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6 sm:w-7 sm:h-7 text-amber-500" />
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-amber-50 leading-snug">
              Shutdown reporter
            </h2>
            <p className="text-xs text-amber-900/75 dark:text-amber-200/75 mt-0.5 leading-relaxed">
              New report, history, dashboard
            </p>
          </div>

          <ArrowRight className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
        </button>

        {/* Tile 2: Master data explorer */}
        <button
          type="button"
          onClick={onSelectQsk}
          className="group w-full card-shell [--card-gap:16px] sm:[--card-gap:20px] p-4 sm:p-5 border text-left rtl:text-right flex items-center gap-4 transition-all active:scale-[0.99] cursor-pointer shadow-sm bg-blue-50/90 hover:bg-blue-100/80 border-blue-200 dark:bg-blue-950/35 dark:hover:bg-blue-950/55 dark:border-blue-700/50"
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 card-inner bg-white shadow-sm border border-blue-200/80 dark:border-blue-400/20 flex items-center justify-center shrink-0">
            <Database className="w-6 h-6 sm:w-7 sm:h-7 text-blue-600" />
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-blue-50 leading-snug">
              Master data explorer
            </h2>
            <p className="text-xs text-blue-900/75 dark:text-blue-200/75 mt-0.5 leading-relaxed">
              Plant, location, equipment, material
            </p>
          </div>

          <ArrowRight className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
        </button>

        {/* Tile 3: Fuel report */}
        <button
          type="button"
          onClick={onSelectDiesel}
          className="group w-full card-shell [--card-gap:16px] sm:[--card-gap:20px] p-4 sm:p-5 border text-left rtl:text-right flex items-center gap-4 transition-all active:scale-[0.99] cursor-pointer shadow-sm bg-emerald-50/90 hover:bg-emerald-100/80 border-emerald-200 dark:bg-emerald-950/35 dark:hover:bg-emerald-950/55 dark:border-emerald-700/50"
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 card-inner bg-white shadow-sm border border-emerald-200/80 dark:border-emerald-400/20 flex items-center justify-center shrink-0">
            <Fuel className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-600" />
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-emerald-50 leading-snug">
              Fuel report
            </h2>
            <p className="text-xs text-emerald-900/75 dark:text-emerald-200/75 mt-0.5 leading-relaxed">
              Monthly diesel and HFO report
            </p>
          </div>

          <ArrowRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
        </button>

        {/* Tile 4: Material renaming */}
        <button
          type="button"
          onClick={onSelectMaterial}
          className="group w-full card-shell [--card-gap:16px] sm:[--card-gap:20px] p-4 sm:p-5 border text-left rtl:text-right flex items-center gap-4 transition-all active:scale-[0.99] cursor-pointer shadow-sm bg-teal-50/90 hover:bg-teal-100/80 border-teal-200 dark:bg-teal-950/35 dark:hover:bg-teal-950/55 dark:border-teal-700/50"
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 card-inner bg-white shadow-sm border border-teal-200/80 dark:border-teal-400/20 flex items-center justify-center shrink-0">
            <Package className="w-6 h-6 sm:w-7 sm:h-7 text-teal-600" />
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-teal-50 leading-snug">
              {t('home.materialRenamingTitle')}
            </h2>
            <p className="text-xs text-teal-900/75 dark:text-teal-200/75 mt-0.5 leading-relaxed">
              {t('home.materialRenamingSubtitle')}
            </p>
          </div>

          <ArrowRight className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
        </button>
      </div>
    </main>
  );
};
