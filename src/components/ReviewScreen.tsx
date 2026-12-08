import React from 'react';
import { MaintenanceReport } from '../types';
import { ValidationError } from '../utils/validation';
import { FileCheck, Edit2, AlertTriangle, CheckCircle2, DollarSign, Camera, FileText, FileSpreadsheet, FileBox, Info, ListChecks, GitBranch, FileSignature, AlertCircle, ArrowRight } from 'lucide-react';
import { exportReportToExcel, exportReportToPDF, exportReportToWord, getReportIdentifier } from '../utils/exports';
import { Button } from './Button';

interface ReviewScreenProps {
  reportData: Partial<MaintenanceReport>;
  validationErrors?: ValidationError[];
  onEditSection: (stepIndex: number) => void;
  onFinalize: () => void;
}

export const ReviewScreen: React.FC<ReviewScreenProps> = ({ reportData, validationErrors = [], onEditSection, onFinalize }) => {
  const r = reportData;
  const fiveW = r.fiveWOneH || { what: '', when: '', where: '', who: '', which: '', how: '' };
  const fiveWhy = r.fiveWhy || { why1: '', why2: '', why3: '', why4: '', why5: '' };
  const actions = r.correctiveActions || [];
  const parts = r.spareParts || [];
  const photos = r.photos || [];

  const totalPartCost = parts.reduce((acc, p) => acc + (p.quantity || 0) * (p.unitCost || 0), 0);
  const hasErrors = validationErrors.length > 0;

  const sectionStepNames: Record<number, string> = {
    0: 'Basic Info',
    1: '5W+1H Breakdown',
    2: '5-Why Analysis',
    3: 'Actions & Parts',
    4: 'Photos & Markup'
  };

  return (
    <div className="space-y-6 rubber-band-scroll pb-12">
      
      {/* Banner */}
      <div className="bg-[var(--panel-solid)] text-[var(--text-0)] card-shell [--card-gap:20px] p-5 border border-[var(--panel-border)] shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-amber-500/20 text-amber-400 card-inner">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">Step 17: Pre-Commit Audit</span>
              <h2 className="text-lg font-bold text-[var(--text-0)]">Review Report Before Finalizing</h2>
            </div>
          </div>
          <Button
            icon={<CheckCircle2 />}
            onClick={onFinalize}
            className="card-inner bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg transition-transform active:scale-95"
          >
            Finalize & Save Report
          </Button>
        </div>
        <p className="text-xs text-[var(--text-1)]">
          Verify all maintenance facts, 5W+1H responses, root cause logic, spare parts, and photos below. Click any section&apos;s edit button to adjust inputs.
        </p>
      </div>

      {/* Validation Errors Notice (Top) */}
      {hasErrors && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-300 dark:border-rose-800 rounded-xl p-4 space-y-2.5">
          <div className="flex items-center space-x-2 text-rose-800 dark:text-rose-200">
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
            <h3 className="font-bold text-xs uppercase tracking-wider">
              {validationErrors.length === 1 ? '1 Required Field Missing' : `${validationErrors.length} Required Fields Missing`}
            </h3>
          </div>
          <p className="text-xs text-rose-700 dark:text-rose-300">
            Please resolve the following items before finalizing this maintenance report:
          </p>
          <div className="space-y-1.5 pt-1">
            {validationErrors.map((err, idx) => (
              <div
                key={`val-err-top-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 bg-[var(--panel-solid)] border border-rose-200 dark:border-rose-800/80 rounded-lg p-2.5 text-xs text-[var(--text-0)] shadow-2xs"
              >
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                  <span className="font-medium">{err.message}</span>
                </div>
                <Button
                  icon={<ArrowRight className="rtl:rotate-180" />}
                  onClick={() => onEditSection(err.stepIndex)}
                  className="bg-rose-100 hover:bg-rose-200 dark:bg-rose-900/50 dark:hover:bg-rose-900 text-rose-800 dark:text-rose-200 font-bold rounded-md transition-colors shrink-0 cursor-pointer"
                >
                  {`Fix in ${sectionStepNames[err.stepIndex] || `Step ${err.stepIndex + 1}`}`}
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div
        id="review-report-printable"
        style={{
          viewTransitionName: r.id ? `report-card-${r.id}` : undefined
        }}
        className="bg-[var(--panel-solid)] border border-[var(--panel-border)] card-shell [--card-gap:20px] space-y-6 shadow-sm overflow-hidden"
      >
        
        {/* Header Block with Colored Band */}
        <div className="p-5 bg-[var(--accent)] text-[var(--on-accent)] flex flex-wrap justify-between items-start gap-4">
          <div>
            <span className="inline-block px-3 py-1 bg-[var(--on-accent)]/15 text-[var(--on-accent)] text-xs font-bold rounded-full border border-[var(--on-accent)]/20 shadow-xs">
              {r.reportNumber || 'Pending Assignment'}
            </span>
            <h1 className="text-xl font-extrabold text-[var(--on-accent)] mt-2">
              {r.equipmentName || 'Equipment Maintenance Report'}
            </h1>
            <p className="text-xs text-[var(--on-accent)]/80 mt-0.5">{r.shutdownName || 'Shutdown Event'}</p>
          </div>

          <div className="text-right text-xs space-y-1 bg-[var(--on-accent)]/10 dark:bg-black/25 p-2.5 card-inner border border-[var(--on-accent)]/15 backdrop-blur-xs">
            <div><span className="text-[var(--on-accent)]/70">Date:</span> <strong className="text-[var(--on-accent)] ml-1">{r.date || 'N/A'}</strong></div>
            <div><span className="text-[var(--on-accent)]/70">Technician:</span> <strong className="text-[var(--on-accent)] ml-1">{r.technicianName || 'N/A'} ({r.technicianId || 'N/A'})</strong></div>
            <div><span className="text-[var(--on-accent)]/70">Type:</span> <strong className="text-[var(--on-accent)] ml-1 font-bold">{r.failureType || 'Mechanical'}</strong></div>
          </div>
        </div>

        {/* Section 1: General Info */}
        <div className="space-y-2 px-5">
          <div className="flex items-center justify-between bg-[var(--accent-dim)] p-2.5 card-inner border border-[var(--accent)]/20">
            <div className="flex items-center space-x-1.5">
              <Info className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <h3 className="font-bold text-xs text-[var(--text-0)]">1. Basic Equipment & Location Info</h3>
            </div>
            <button
              onClick={() => onEditSection(0)}
              className="text-[var(--accent)] font-bold text-xs hover:underline flex items-center space-x-1 print-hide"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit Section</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-[var(--panel)] p-3 card-inner border border-[var(--panel-border)]">
            <div><span className="text-[var(--text-2)] block text-[10px]">Equipment Code</span><strong className="text-[var(--text-0)] font-mono">{r.equipmentCode || 'N/A'}</strong></div>
            <div><span className="text-[var(--text-2)] block text-[10px]">Plant Area</span><strong className="text-[var(--text-0)]">{r.location || 'N/A'}</strong></div>
            <div><span className="text-[var(--text-2)] block text-[10px]">Failure Classification</span><strong className="text-[var(--text-0)]">{r.failureType || 'N/A'}</strong></div>
          </div>
        </div>

        {/* Section 2: 5W+1H */}
        <div className="space-y-2 px-5">
          <div className="flex items-center justify-between bg-[var(--accent-dim)] p-2.5 card-inner border border-[var(--accent)]/20">
            <div className="flex items-center space-x-1.5">
              <ListChecks className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <h3 className="font-bold text-xs text-[var(--text-0)]">2. 5W + 1H Methodical Breakdown</h3>
            </div>
            <button
              onClick={() => onEditSection(1)}
              className="text-[var(--accent)] font-bold text-xs hover:underline flex items-center space-x-1 print-hide"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit Section</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 bg-[var(--bg-1)] card-inner border border-[var(--panel-border)]">
              <span className="font-bold text-[var(--accent)] text-[10px] uppercase block">WHAT</span>
              <p className="text-[var(--text-0)] mt-0.5">{fiveW.what || 'Not recorded'}</p>
            </div>
            <div className="p-2.5 bg-[var(--bg-1)] card-inner border border-[var(--panel-border)]">
              <span className="font-bold text-[var(--accent)] text-[10px] uppercase block">WHEN</span>
              <p className="text-[var(--text-0)] mt-0.5">{fiveW.when || 'Not recorded'}</p>
            </div>
            <div className="p-2.5 bg-[var(--bg-1)] card-inner border border-[var(--panel-border)]">
              <span className="font-bold text-[var(--accent)] text-[10px] uppercase block">WHERE</span>
              <p className="text-[var(--text-0)] mt-0.5">{fiveW.where || 'Not recorded'}</p>
            </div>
            <div className="p-2.5 bg-[var(--bg-1)] card-inner border border-[var(--panel-border)]">
              <span className="font-bold text-[var(--accent)] text-[10px] uppercase block">WHO</span>
              <p className="text-[var(--text-0)] mt-0.5">{fiveW.who || 'Not recorded'}</p>
            </div>
            <div className="p-2.5 bg-[var(--bg-1)] card-inner border border-[var(--panel-border)]">
              <span className="font-bold text-[var(--accent)] text-[10px] uppercase block">WHICH</span>
              <p className="text-[var(--text-0)] mt-0.5">{fiveW.which || 'Not recorded'}</p>
            </div>
            <div className="p-2.5 bg-[var(--bg-1)] card-inner border border-[var(--panel-border)]">
              <span className="font-bold text-[var(--accent)] text-[10px] uppercase block">HOW</span>
              <p className="text-[var(--text-0)] mt-0.5">{fiveW.how || 'Not recorded'}</p>
            </div>
          </div>
        </div>

        {/* Section 3: 5-Why Timeline */}
        <div className="space-y-2 px-5">
          <div className="flex items-center justify-between bg-[var(--accent-dim)] p-2.5 card-inner border border-[var(--accent)]/20">
            <div className="flex items-center space-x-1.5">
              <GitBranch className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <h3 className="font-bold text-xs text-[var(--text-0)]">3. 5-Why Root Cause Flow</h3>
            </div>
            <button
              onClick={() => onEditSection(2)}
              className="text-[var(--accent)] font-bold text-xs hover:underline flex items-center space-x-1 print-hide"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit Section</span>
            </button>
          </div>

          <div className="relative pl-6 space-y-3 pt-1 pb-1">
            {/* Connecting vertical timeline line */}
            <div className="absolute left-[9px] top-3 bottom-4 w-0.5 bg-[var(--panel-border-strong)]" />

            {/* Why 1 */}
            <div className="relative">
              <div className="absolute -left-[19px] top-1.5 w-2.5 h-2.5 rounded-full bg-[var(--accent)] ring-4 ring-[var(--panel-solid)]" />
              <div className="text-xs text-[var(--text-0)] py-1">
                <span className="font-bold text-[var(--accent)] mr-2">Why #1:</span>
                <span>{fiveWhy.why1 || 'N/A'}</span>
              </div>
            </div>

            {/* Why 2 */}
            <div className="relative">
              <div className="absolute -left-[19px] top-1.5 w-2.5 h-2.5 rounded-full bg-[var(--accent)] ring-4 ring-[var(--panel-solid)]" />
              <div className="text-xs text-[var(--text-0)] py-1">
                <span className="font-bold text-[var(--accent)] mr-2">Why #2:</span>
                <span>{fiveWhy.why2 || 'N/A'}</span>
              </div>
            </div>

            {/* Why 3 */}
            <div className="relative">
              <div className="absolute -left-[19px] top-1.5 w-2.5 h-2.5 rounded-full bg-[var(--accent)] ring-4 ring-[var(--panel-solid)]" />
              <div className="text-xs text-[var(--text-0)] py-1">
                <span className="font-bold text-[var(--accent)] mr-2">Why #3:</span>
                <span>{fiveWhy.why3 || 'N/A'}</span>
              </div>
            </div>

            {/* Why 4 */}
            <div className="relative">
              <div className="absolute -left-[19px] top-1.5 w-2.5 h-2.5 rounded-full bg-[var(--accent)] ring-4 ring-[var(--panel-solid)]" />
              <div className="text-xs text-[var(--text-0)] py-1">
                <span className="font-bold text-[var(--accent)] mr-2">Why #4:</span>
                <span>{fiveWhy.why4 || 'N/A'}</span>
              </div>
            </div>

            {/* Why 5 - Terminal Root Cause Node */}
            <div className="relative">
              <div className="absolute -left-[20px] top-3.5 w-3 h-3 rounded-full bg-rose-500 ring-4 ring-white dark:ring-slate-900" />
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 card-inner border border-rose-300 dark:border-rose-800 font-medium text-rose-900 dark:text-rose-200 text-xs">
                <span className="font-extrabold text-rose-700 dark:text-rose-400 mr-2 uppercase block sm:inline">Why #5 (Root Cause):</span>
                <span>{fiveWhy.why5 || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: Actions & Parts */}
        <div className="space-y-2 px-5">
          <div className="flex items-center justify-between bg-[var(--accent-dim)] p-2.5 card-inner border border-[var(--accent)]/20">
            <div className="flex items-center space-x-1.5">
              <DollarSign className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <h3 className="font-bold text-xs text-[var(--text-0)]">4. Actions & Spare Parts</h3>
            </div>
            <button
              onClick={() => onEditSection(3)}
              className="text-[var(--accent)] font-bold text-xs hover:underline flex items-center space-x-1 print-hide"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit Section</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {/* Actions Table */}
            <div className="border border-[var(--panel-border)] card-inner p-3 bg-[var(--panel)]">
              <span className="font-bold text-[var(--text-0)] block mb-2">Corrective Action Items</span>
              {actions.length === 0 ? (
                <p className="text-[var(--text-2)] italic">No actions logged</p>
              ) : (
                <ul className="space-y-1.5">
                  {actions.map((a, idx) => (
                    <li key={a.id || idx} className="p-2 bg-[var(--panel-solid)] card-inner border border-[var(--panel-border)] flex justify-between items-center text-[11px]">
                      <div>
                        <p className="font-medium text-[var(--text-0)]">{a.action}</p>
                        <span className="text-[10px] text-[var(--text-2)]">Assigned: {a.assignee}</span>
                      </div>
                      <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded">
                        {a.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Spare Parts Table */}
            <div className="border border-[var(--panel-border)] card-inner p-3 bg-[var(--panel)]">
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-[var(--text-0)]">Spare Parts Inventory</span>
                <span className="font-mono font-bold text-emerald-600">${totalPartCost.toFixed(2)}</span>
              </div>
              {parts.length === 0 ? (
                <p className="text-[var(--text-2)] italic">No parts logged</p>
              ) : (
                <ul className="space-y-1.5">
                  {parts.map((p, idx) => (
                    <li key={p.id || idx} className="p-2 bg-[var(--panel-solid)] card-inner border border-[var(--panel-border)] flex justify-between items-center text-[11px]">
                      <div>
                        <p className="font-medium text-[var(--text-0)]">{p.partName}</p>
                        <span className="text-[10px] font-mono text-[var(--text-2)]">{p.partNumber} ({p.quantity}x)</span>
                      </div>
                      <span className="font-mono font-bold text-[var(--text-0)]">${(p.quantity * p.unitCost).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Section 5: Photos */}
        {photos.length > 0 && (
          <div className="space-y-2 px-5">
            <div className="flex items-center justify-between bg-[var(--accent-dim)] p-2.5 card-inner border border-[var(--accent)]/20">
              <div className="flex items-center space-x-1.5">
                <Camera className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <h3 className="font-bold text-xs text-[var(--text-0)]">5. Attached Inspection Photos & Annotations ({photos.length})</h3>
              </div>
              <button
                onClick={() => onEditSection(4)}
                className="text-[var(--accent)] font-bold text-xs hover:underline flex items-center space-x-1 print-hide"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit Section</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {photos.map((ph, idx) => (
                <div key={ph.id || idx} className="reveal-mask border border-slate-200 dark:border-slate-700 card-inner overflow-hidden bg-slate-900 shadow-sm">
                  <div className="bg-slate-950 p-1 flex justify-center items-center">
                    <img
                      src={ph.url}
                      alt={ph.caption || `Photo #${idx + 1}`}
                      crossOrigin="anonymous"
                      referrerPolicy="no-referrer"
                      className="w-full max-h-56 object-contain rounded"
                    />
                  </div>
                  <div className="p-2.5 bg-[var(--panel-solid)] text-xs text-[var(--text-1)] border-t border-[var(--panel-border)]">
                    <p className="font-bold text-[var(--text-0)]">{ph.caption || `Inspection Photo #${idx + 1}`}</p>
                    <span className="text-[10px] text-[var(--text-2)] font-mono block mt-0.5">{ph.timestamp || 'Recorded'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 6: Sign-off & Approval */}
        <div className="space-y-2 px-5 pb-5">
          <div className="flex items-center justify-between bg-[var(--accent-dim)] p-2.5 card-inner border border-[var(--accent)]/20">
            <div className="flex items-center space-x-1.5">
              <FileSignature className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <h3 className="font-bold text-xs text-[var(--text-0)]">6. Sign-off & Approval</h3>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 bg-[var(--panel)] card-inner border border-[var(--panel-border)]">
            <div>
              <div className="border-b border-[var(--panel-border-strong)] h-10 mb-1" />
              <p className="text-xs text-[var(--text-2)]">Maintenance Technician</p>
              <p className="text-xs font-semibold text-[var(--text-0)]">{r.technicianName || 'Technician'}</p>
            </div>
            <div>
              <div className="border-b border-[var(--panel-border-strong)] h-10 mb-1" />
              <p className="text-xs text-[var(--text-2)]">Plant Reliability Engineer</p>
              <p className="text-xs font-semibold text-[var(--text-0)]">Signature & Date</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Validation Errors Notice if any */}
      {hasErrors && (
        <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-xl p-3.5 flex items-center justify-between text-xs text-rose-800 dark:text-rose-200">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span><strong>{validationErrors.length} required field(s)</strong> must be resolved before finalizing. Click &apos;Fix in Section&apos; above.</span>
          </div>
        </div>
      )}

      {/* Export Bar & Finalize Action */}
      <div className="bg-[var(--panel-solid)] p-4 card-shell [--card-gap:16px] border border-[var(--panel-border)] flex flex-wrap items-center justify-between gap-3 text-[var(--text-0)]">
        <div>
          <span className="text-xs text-[var(--accent)] font-bold uppercase block">Ready to Commit</span>
          <p className="text-xs text-[var(--text-1)]">Save to history or export instantly to Excel, PDF, or Word</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            icon={<FileSpreadsheet />}
            onClick={() => { void exportReportToExcel(r as MaintenanceReport); }}
            className="card-inner bg-emerald-700 hover:bg-emerald-600 text-white font-bold cursor-pointer"
          >
            Excel
          </Button>

          <Button
            icon={<FileText />}
            onClick={() => exportReportToPDF('review-report-printable', getReportIdentifier(r as MaintenanceReport))}
            className="card-inner bg-rose-700 hover:bg-rose-600 text-white font-bold cursor-pointer"
          >
            PDF
          </Button>

          <Button
            icon={<FileBox />}
            onClick={() => { void exportReportToWord(r as MaintenanceReport); }}
            className="card-inner bg-blue-700 hover:bg-blue-600 text-white font-bold cursor-pointer"
          >
            Word
          </Button>

          <Button
            onClick={onFinalize}
            className="card-inner bg-[var(--bright)] hover:bg-[var(--bright-hover)] text-[var(--on-bright)] font-extrabold shadow-md transition-all active:scale-95 cursor-pointer"
          >
            Finalize Report &rarr;
          </Button>
        </div>
      </div>
    </div>
  );
};
