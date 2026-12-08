import React from 'react';
import { Shield, Lock, DollarSign, Smartphone, Database, CheckCircle2, Zap } from 'lucide-react';

export const SetupGuide: React.FC = () => {
  return (
    <div className="space-y-6 rubber-band-scroll pb-12">
      {/* Banner */}
      <div className="bg-[var(--panel-solid)] text-[var(--text-0)] card-shell [--card-gap:20px] p-5 border border-[var(--panel-border)] shadow-md">
        <div className="flex items-center space-x-2 text-[var(--accent)] text-xs font-semibold uppercase tracking-wider mb-1">
          <Shield className="w-4 h-4" />
          <span>Phase 2 — Supabase Free-Tier & Plant Reliability Architecture</span>
        </div>
        <h2 className="text-xl font-bold tracking-tight text-[var(--text-0)]">Zero-Cost Safety Net & Phone Reliability</h2>
        <p className="text-xs text-[var(--text-1)] mt-1 leading-relaxed">
          Configured with client persistence and Supabase Free Tier allowances to guarantee 100% free operation with zero billing risk inside heavy plant facilities.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Guardrail 1: Spending Cap & Zero Cost */}
        <div className="bg-[var(--panel-solid)] border border-[var(--panel-border)] card-shell [--card-gap:16px] p-4 shadow-sm space-y-3">
          <div className="flex items-center space-x-2 text-emerald-600 font-bold text-sm">
            <div className="p-2 bg-emerald-50 card-inner border border-emerald-200">
              <DollarSign className="w-5 h-5" />
            </div>
            <h3>Step 8: Hard Spending Cap & Free Tier</h3>
          </div>

          <p className="text-xs text-[var(--text-1)] leading-relaxed">
            Your application runs entirely within Supabase&apos;s generous free plan allowances:
          </p>

          <ul className="space-y-2 text-xs">
            <li className="flex items-start space-x-2 p-2 bg-[var(--bg-1)] card-inner border border-[var(--panel-border)]">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-[var(--text-0)]">500 MB Free PostgreSQL Database</strong>
                <p className="text-[11px] text-[var(--text-2)]">Stores tens of thousands of maintenance records, 5-Why root cause trees, and spare part logs.</p>
              </div>
            </li>

            <li className="flex items-start space-x-2 p-2 bg-[var(--bg-1)] card-inner border border-[var(--panel-border)]">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-[var(--text-0)]">Unlimited API Requests & Operations</strong>
                <p className="text-[11px] text-[var(--text-2)]">Writing field reports and querying report history costs $0.00 without pay-per-read fees.</p>
              </div>
            </li>

            <li className="flex items-start space-x-2 p-2 bg-[var(--bg-1)] card-inner border border-[var(--panel-border)]">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-[var(--text-0)]">No Credit Card Required ($0 Risk)</strong>
                <p className="text-[11px] text-[var(--text-2)]">Free project tier never incurs unexpected charges or credit card debits.</p>
              </div>
            </li>
          </ul>
        </div>

        {/* Guardrail 2: Plant Offline Reliability */}
        <div className="bg-[var(--panel-solid)] border border-[var(--panel-border)] card-shell [--card-gap:16px] p-4 shadow-sm space-y-3">
          <div className="flex items-center space-x-2 text-sky-600 font-bold text-sm">
            <div className="p-2 bg-sky-50 card-inner border border-sky-200">
              <Smartphone className="w-5 h-5" />
            </div>
            <h3>Plant Floor Offline Reliability</h3>
          </div>

          <p className="text-xs text-[var(--text-1)] leading-relaxed">
            Subtle concrete structures and metal tanks block cell signals. The app is engineered for zero-latency offline work:
          </p>

          <ul className="space-y-2 text-xs">
            <li className="flex items-start space-x-2 p-2 bg-[var(--bg-1)] card-inner border border-[var(--panel-border)]">
              <Zap className="w-4 h-4 text-sky-500 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-[var(--text-0)]">Local Draft Cache</strong>
                <p className="text-[11px] text-[var(--text-2)]">Active reports, photos, and edits save instantly to local storage without losing progress if signal drops.</p>
              </div>
            </li>

            <li className="flex items-start space-x-2 p-2 bg-[var(--bg-1)] card-inner border border-[var(--panel-border)]">
              <Database className="w-4 h-4 text-sky-500 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-[var(--text-0)]">Graceful Local Fallback</strong>
                <p className="text-[11px] text-[var(--text-2)]">Even without database environment credentials, all features and report saving work seamlessly offline.</p>
              </div>
            </li>

            <li className="flex items-start space-x-2 p-2 bg-[var(--bg-1)] card-inner border border-[var(--panel-border)]">
              <Lock className="w-4 h-4 text-sky-500 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-[var(--text-0)]">Direct Plant Floor Access</strong>
                <p className="text-[11px] text-[var(--text-2)]">No complex login barriers or multi-user access bottlenecks required for your personal use.</p>
              </div>
            </li>
          </ul>
        </div>
      </div>

      {/* Guardrail 3: Local-Only Photo Storage & Deletion Warning */}
      <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 card-shell [--card-gap:16px] p-4 shadow-sm space-y-3">
        <div className="flex items-center space-x-2 text-amber-800 dark:text-amber-300 font-bold text-sm">
          <div className="p-2 bg-amber-100 dark:bg-amber-900/50 card-inner border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300">
            <Shield className="w-5 h-5" />
          </div>
          <h3>Local-Only Photo Storage & Device Data Notice</h3>
        </div>

        <p className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed font-medium">
          Photos are stored locally on this device only (in browser IndexedDB storage) and are never uploaded to any remote server or cloud bucket.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-[var(--panel-solid)] card-inner border border-amber-200 dark:border-amber-800/40 space-y-1">
            <strong className="text-[var(--text-0)] flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Session & Export Inclusion</span>
            </strong>
            <p className="text-[11px] text-[var(--text-1)]">
              Attached inspection photos persist across page refreshes and are embedded directly into generated Word, PDF, and Excel export files.
            </p>
          </div>

          <div className="p-3 bg-[var(--panel-solid)] card-inner border border-rose-200 dark:border-rose-800/40 space-y-1">
            <strong className="text-rose-700 dark:text-rose-400 flex items-center space-x-1.5">
              <Lock className="w-4 h-4 text-rose-500" />
              <span>Permanent Deletion Warning</span>
            </strong>
            <p className="text-[11px] text-[var(--text-1)]">
              All stored photos will be <strong className="text-rose-700 dark:text-rose-300">permanently deleted</strong> if you clear browser site data/cookies, uninstall the PWA, or wipe website storage on this device.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
