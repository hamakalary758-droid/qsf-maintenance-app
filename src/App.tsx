import React, { useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { MaintenanceReport, AppTab } from './types';
import {
  getReportsFromStorage,
  saveReportToStorage,
  archiveReportInStorage,
  unarchiveReportInStorage,
  deleteReportFromStorage,
  saveDraftToStorage,
  saveDraftPhotosToStorage,
  getDraftFromStorage,
  clearDraftFromStorage,
  clearDraftTextOnly,
  generateReportId
} from './utils/storage';
import { validateReportForFinalization, ValidationError } from './utils/validation';
import { useTheme } from './hooks/useTheme';
import { showToast } from './utils/toastBus';
import { reportsBus } from './utils/reportsBus';
import { Navbar } from './components/Navbar';
import { Button } from './components/Button';
import { Home } from './components/Home';
import { BottomBar } from './components/BottomBar';
import { PhaseTracker } from './components/PhaseTracker';
import { SetupGuide } from './components/SetupGuide';
import { ReportHistory } from './components/ReportHistory';
import { BasicInfoStep } from './components/ReportForm/BasicInfoStep';
import { FiveWOneHStep } from './components/ReportForm/FiveWOneHStep';
import { FiveWhyStep } from './components/ReportForm/FiveWhyStep';
import { ActionsAndPartsStep } from './components/ReportForm/ActionsAndPartsStep';
import { PhotoCaptureStep } from './components/ReportForm/PhotoCaptureStep';
import { ReviewScreen } from './components/ReviewScreen';
import { Dashboard } from './components/Dashboard';
import { useRubberBand } from './hooks/useRubberBand';
import { EquipmentTemplate } from './constants/equipmentTemplates';
import { useLanguage } from './contexts/LanguageContext';
import { ChevronLeft, ChevronRight, Check, CheckCircle2, AlertCircle, AlertTriangle, X, Loader2, Trash2, Home as HomeIcon, ClipboardCheck, Package, Plus, History, BarChart3, Sparkles } from 'lucide-react';

type QskRibbonTab = 'home' | 'templatechecker' | 'materialchecker';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<AppTab>('new-report');
  const [activeView, setActiveView] = useState<'home' | 'qsf' | 'qsk' | 'diesel' | 'material'>('home');
  const isHomeView = activeView === 'home';
  const isQskView = activeView === 'qsk';
  const isDieselView = activeView === 'diesel';
  const isMaterialView = activeView === 'material';
  const isFullHeightIframeView = isDieselView || isMaterialView;
  const [openedSections, setOpenedSections] = useState<{
    qsk: boolean;
    diesel: boolean;
    material: boolean;
  }>({
    qsk: false,
    diesel: false,
    material: false
  });
  const [activeQskTab, setActiveQskTab] = useState<QskRibbonTab>('home');
  const qskObserverRef = useRef<MutationObserver | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [reports, setReports] = useState<MaintenanceReport[]>([]);
  const [isLoadingReports, setIsLoadingReports] = useState<boolean>(false);
  const [showPulse, setShowPulse] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [draftWarning, setDraftWarning] = useState<string | null>(null);
  const [showDiscardModal, setShowDiscardModal] = useState<boolean>(false);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [geminiApiKey, setGeminiApiKey] = useState<string>('');
  const [transitioningReportId, setTransitioningReportId] = useState<string | null>(null);
  const isSavingRef = useRef<boolean>(false);
  const appRef = useRef<HTMLDivElement | null>(null);
  useRubberBand(appRef, !isFullHeightIframeView);

  // Current active form report draft
  const [reportData, setReportData] = useState<Partial<MaintenanceReport>>({
    id: generateReportId(),
    reportNumber: '',
    title: '',
    technicianName: '',
    technicianId: '',
    date: new Date().toISOString().split('T')[0],
    shutdownName: '',
    equipmentName: '',
    equipmentCode: '',
    location: '',
    failureType: 'Mechanical Failure',
    fiveWOneH: {
      what: '',
      when: '',
      where: '',
      who: '',
      which: '',
      how: ''
    },
    fiveWhy: {
      why1: '',
      why2: '',
      why3: '',
      why4: '',
      why5: ''
    },
    correctiveActions: [],
    spareParts: [],
    photos: [],
    status: 'Draft'
  });

  // Load stored reports on mount
  useEffect(() => {
    let isMounted = true;

    // Part 5: Request persistent storage to reduce browser eviction risks under storage pressure
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      navigator.storage.persist().then(() => {
        // Persisted storage granted
      }).catch(() => {
        // Silently ignore — non-critical
      });
    }

    const loadInitialReports = async () => {
      setIsLoadingReports(true);
      setErrorMsg(null);
      try {
        const loaded = await getReportsFromStorage();
        if (isMounted) {
          setReports(loaded);
        }
      } catch (err) {
        if (isMounted) {
          setErrorMsg("Couldn't load reports from storage. Operating in local mode.");
        }
      } finally {
        if (isMounted) {
          setIsLoadingReports(false);
        }
      }

      // Check for draft in storage (with photos rehydrated from IndexedDB)
      try {
        const draft = await getDraftFromStorage();
        if (draft && draft.equipmentName && isMounted) {
          setReportData(draft);
        }
      } catch (err) {
        showToast("Couldn't reload your unsaved draft. You can start a fresh report.", 'info');
      }
    };

    loadInitialReports();

    const handleBrowserOnline = () => {
      getReportsFromStorage().then((updated) => {
        if (isMounted) {
          setReports(updated);
        }
      }).catch(() => {});
    };
    window.addEventListener('online', handleBrowserOnline);

    const handleDraftStorageWarning = (e: Event) => {
      const customEvent = e as CustomEvent<{ message: string }>;
      if (customEvent.detail?.message && isMounted) {
        setDraftWarning(customEvent.detail.message);
      }
    };
    window.addEventListener('draft_storage_warning', handleDraftStorageWarning);

    const unsubscribeReportsBus = reportsBus.subscribe(() => {
      getReportsFromStorage().then((updated) => {
        if (isMounted) {
          setReports(updated);
        }
      }).catch(() => {});
    });

    return () => {
      isMounted = false;
      window.removeEventListener('online', handleBrowserOnline);
      window.removeEventListener('draft_storage_warning', handleDraftStorageWarning);
      unsubscribeReportsBus();
    };
  }, []);

  const sendInset = () => {
    let inset = 0;
    if (typeof window !== 'undefined' && window.visualViewport) {
      const vv = window.visualViewport;
      inset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    }
    const iframe = document.getElementById('qsk-content-iframe') as HTMLIFrameElement | null;
    iframe?.contentWindow?.postMessage(
      { source: 'qsf-settings', type: 'SET_VV_BOTTOM_INSET', inset },
      window.location.origin
    );
  };

  const themeRef = useRef(theme);
  themeRef.current = theme;

  const sendSettingsToIframe = (iframe: HTMLIFrameElement | null) => {
    if (!iframe?.contentWindow) return;
    try {
      const currentTheme = localStorage.getItem('qsk_theme_v2') || (themeRef.current === 'dark' ? 'dark' : 'light');
      const currentDensity = localStorage.getItem('qsk_density_v1');
      const currentLang = localStorage.getItem('qsk_lang_v2');
      iframe.contentWindow.postMessage(
        { source: 'qsf-settings', type: 'SET_THEME', theme: currentTheme },
        window.location.origin
      );
      if (currentDensity) {
        iframe.contentWindow.postMessage(
          { source: 'qsf-settings', type: 'SET_DENSITY', density: currentDensity },
          window.location.origin
        );
      }
      if (currentLang) {
        iframe.contentWindow.postMessage(
          { source: 'qsf-settings', type: 'SET_LOCALE', locale: currentLang },
          window.location.origin
        );
      }
    } catch {
      // Ignore inaccessible iframe window errors
    }
  };

  useEffect(() => {
    if (activeView === 'qsk' || activeView === 'diesel' || activeView === 'material') {
      setOpenedSections((prev) => (prev[activeView] ? prev : { ...prev, [activeView]: true }));
    }
  }, [activeView]);

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) {
        return; // Ignore messages from any other origin
      }
      if (e.data?.source === 'qsf-qsk' && e.data?.type === 'QSK_READY') {
        sendInset();
        const iframe = document.getElementById('qsk-content-iframe') as HTMLIFrameElement | null;
        sendSettingsToIframe(iframe);
      }
    };

    window.addEventListener('message', handleMessage);
    sendInset();

    if (typeof window !== 'undefined' && window.visualViewport) {
      const vv = window.visualViewport;
      vv.addEventListener('resize', sendInset);
      vv.addEventListener('scroll', sendInset);
      return () => {
        window.removeEventListener('message', handleMessage);
        vv.removeEventListener('resize', sendInset);
        vv.removeEventListener('scroll', sendInset);
      };
    }

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  useEffect(() => {
    return () => {
      qskObserverRef.current?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!isFullHeightIframeView) return;
    const prevHtmlOverscroll = document.documentElement.style.overscrollBehaviorY;
    const prevBodyOverscroll = document.body.style.overscrollBehaviorY;
    document.documentElement.style.overscrollBehaviorY = 'contain';
    document.body.style.overscrollBehaviorY = 'contain';
    return () => {
      document.documentElement.style.overscrollBehaviorY = prevHtmlOverscroll;
      document.body.style.overscrollBehaviorY = prevBodyOverscroll;
    };
  }, [isFullHeightIframeView]);

  const syncActiveQskTab = (doc: Document) => {
    try {
      const activeBtn = doc.querySelector('[data-ribbon-tab][aria-selected="true"]');
      const tabAttr = activeBtn?.getAttribute('data-ribbon-tab');
      if (tabAttr === 'home' || tabAttr === 'templatechecker' || tabAttr === 'materialchecker') {
        setActiveQskTab(tabAttr);
      }
    } catch {
      // Ignore errors reading iframe DOM
    }
  };

  const handleQskIframeLoad = (e: React.SyntheticEvent<HTMLIFrameElement>) => {
    try {
      const doc = e.currentTarget.contentDocument;
      if (!doc) return;

      if (doc.head) {
        const style = doc.createElement('style');
        style.textContent =
          '* { -webkit-tap-highlight-color: transparent !important; }\n' +
          'button:focus:not(:focus-visible) { outline: none; }\n' +
          '@media (max-width: 639px) {\n' +
          '  .ribbon-tabs, [data-ribbon-tab] { display: none !important; }\n' +
          '  #app { padding-bottom: calc(96px + env(safe-area-inset-bottom)) !important; }\n' +
          '}';
        doc.head.appendChild(style);
      }

      qskObserverRef.current?.disconnect();
      syncActiveQskTab(doc);

      const target = doc.querySelector('.ribbon-tabs') || doc.body;
      if (target) {
        const observer = new MutationObserver(() => {
          try {
            syncActiveQskTab(doc);
          } catch {
            // Ignore observer errors
          }
        });
        observer.observe(target, {
          attributes: true,
          attributeFilter: ['aria-selected'],
          subtree: true
        });
        qskObserverRef.current = observer;
      }
      sendSettingsToIframe(e.currentTarget);
      sendInset();
    } catch {
      // Ignore inaccessible iframe document errors
    }
  };

  const handleSelectQskTab = (tabId: QskRibbonTab) => {
    setActiveQskTab(tabId);
    try {
      const iframe = document.getElementById('qsk-content-iframe') as HTMLIFrameElement | null;
      const btn = iframe?.contentDocument?.querySelector(
        `button[data-ribbon-tab="${tabId}"]`
      ) as HTMLButtonElement | null;
      btn?.click();
    } catch {
      // Ignore inaccessible iframe document errors
    }
  };

  const handleIframeLoad = (e: React.SyntheticEvent<HTMLIFrameElement>) => {
    try {
      const iframe = e.currentTarget;
      const doc = iframe.contentDocument;
      if (doc?.head) {
        const style = doc.createElement('style');
        style.textContent =
          '* { -webkit-tap-highlight-color: transparent !important; }\n' +
          'button:focus:not(:focus-visible) { outline: none; }';
        doc.head.appendChild(style);
      }
      sendSettingsToIframe(iframe);
    } catch {
      // Ignore inaccessible iframe document errors
    }
  };

  const handleUpdateReportData = (updates: Partial<MaintenanceReport>) => {
    const updated = { ...reportData, ...updates };
    setReportData(updated);
    // When user modifies fields, clear existing validation errors if any were flagged
    if (validationErrors.length > 0) {
      setValidationErrors([]);
    }
    saveDraftToStorage(updated);
    if (updates.photos !== undefined && updated.id) {
      saveDraftPhotosToStorage(updated.id, updates.photos);
    }
  };

  const handleSelectTab = (tab: AppTab) => {
    if (tab === 'history' && reportData.id) {
      setTransitioningReportId(reportData.id);
    }
    const runTransition = () => {
      flushSync(() => {
        setActiveTab(tab);
        setActiveView('qsf');
      });
    };

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || typeof document.startViewTransition !== 'function') {
      runTransition();
      setTransitioningReportId(null);
    } else {
      const transition = document.startViewTransition(() => {
        runTransition();
      });
      transition.finished.finally(() => {
        setTransitioningReportId(null);
      });
    }
  };

  const handleFinalizeReport = async () => {
    if (isSavingRef.current) return;

    // 1. Strict validation gate — kill fallback chains
    const validationResult = validateReportForFinalization(reportData);
    if (!validationResult.valid) {
      setValidationErrors(validationResult.errors);
      setCurrentStepIndex(5); // Bring user to Review screen showing full audit errors
      setErrorMsg(`Please resolve the ${validationResult.errors.length} missing required field(s) before finalizing.`);
      return;
    }

    isSavingRef.current = true;
    setValidationErrors([]);
    setErrorMsg(null);

    const finalReport: MaintenanceReport = {
      id: reportData.id || generateReportId(),
      reportNumber: reportData.reportNumber || '',
      title: reportData.title?.trim()
        ? reportData.title.trim()
        : `${reportData.equipmentName!.trim()} Shutdown Report`,
      technicianName: reportData.technicianName!.trim(),
      technicianId: (reportData.technicianId || '').trim(),
      date: reportData.date!.trim(),
      shutdownName: (reportData.shutdownName || '').trim(),
      equipmentName: reportData.equipmentName!.trim(),
      equipmentCode: reportData.equipmentCode!.trim(),
      location: reportData.location!.trim(),
      failureType: reportData.failureType!,
      fiveWOneH: reportData.fiveWOneH || { what: '', when: '', where: '', who: '', which: '', how: '' },
      fiveWhy: reportData.fiveWhy || { why1: '', why2: '', why3: '', why4: '', why5: '' },
      correctiveActions: reportData.correctiveActions || [],
      spareParts: reportData.spareParts || [],
      photos: reportData.photos || [],
      status: 'Finalized',
      version: reportData.version || 1,
      createdAt: reportData.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    try {
      const updatedList = await saveReportToStorage(finalReport);
      setReports(updatedList);
      await clearDraftTextOnly();

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setShowPulse(true);

      const finishSaveAndNavigate = () => {
        setReportData({
          id: generateReportId(),
          reportNumber: '',
          title: '',
          technicianName: '',
          technicianId: '',
          date: new Date().toISOString().split('T')[0],
          shutdownName: '',
          equipmentName: '',
          equipmentCode: '',
          location: '',
          failureType: 'Mechanical Failure',
          fiveWOneH: { what: '', when: '', where: '', who: '', which: '', how: '' },
          fiveWhy: { why1: '', why2: '', why3: '', why4: '', why5: '' },
          correctiveActions: [],
          spareParts: [],
          photos: [],
          status: 'Draft'
        });
        setCurrentStepIndex(0);
        setShowPulse(false);
        isSavingRef.current = false;
        handleSelectTab('history');
      };

      if (prefersReducedMotion) {
        finishSaveAndNavigate();
      } else {
        setTimeout(() => {
          finishSaveAndNavigate();
        }, 600);
      }
    } catch (err) {
      isSavingRef.current = false;
      setShowPulse(false);
      setErrorMsg("Couldn't save report, check your connection. Your draft is safely saved locally.");
    }
  };

  const handleSelectReportToEdit = (report: MaintenanceReport) => {
    setTransitioningReportId(report.id);
    const runTransition = () => {
      flushSync(() => {
        setReportData(report);
        setValidationErrors([]);
        setCurrentStepIndex(5); // Go straight to Review Screen for full view
        setActiveTab('new-report');
      });
    };

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || typeof document.startViewTransition !== 'function') {
      runTransition();
      setTransitioningReportId(null);
    } else {
      const transition = document.startViewTransition(() => {
        runTransition();
      });
      transition.finished.finally(() => {
        setTransitioningReportId(null);
      });
    }
  };

  const handleNewReport = () => {
    setValidationErrors([]);
    setReportData({
      id: generateReportId(),
      reportNumber: '',
      title: '',
      technicianName: '',
      technicianId: '',
      date: new Date().toISOString().split('T')[0],
      shutdownName: '',
      equipmentName: '',
      equipmentCode: '',
      location: '',
      failureType: 'Mechanical Failure',
      fiveWOneH: { what: '', when: '', where: '', who: '', which: '', how: '' },
      fiveWhy: { why1: '', why2: '', why3: '', why4: '', why5: '' },
      correctiveActions: [],
      spareParts: [],
      photos: [],
      status: 'Draft',
      notes: ''
    });
    setCurrentStepIndex(0);
    setActiveTab('new-report');
  };

  const handleDiscardDraft = () => {
    setShowDiscardModal(true);
  };

  const handleConfirmDiscard = () => {
    clearDraftFromStorage(reportData.id);
    handleNewReport();
    setShowDiscardModal(false);
  };

  const handleDuplicateReport = (source: MaintenanceReport) => {
    setValidationErrors([]);
    const originLine = `[Duplicated from ${source.reportNumber || 'PENDING report'} — ${source.equipmentName} (${source.equipmentCode}) — on ${new Date().toISOString().split('T')[0]}]`;
    const carriedNotes = source.notes ? `${originLine}\n${source.notes}` : originLine;

    setReportData({
      id: generateReportId(),
      reportNumber: '',
      title: '',
      technicianName: '',
      technicianId: '',
      date: new Date().toISOString().split('T')[0],
      shutdownName: source.shutdownName,
      equipmentName: source.equipmentName,
      equipmentCode: source.equipmentCode,
      location: source.location,
      failureType: source.failureType,
      fiveWOneH: { what: '', when: '', where: '', who: '', which: '', how: '' },
      fiveWhy: { why1: '', why2: '', why3: '', why4: '', why5: '' },
      correctiveActions: [],
      spareParts: [],
      photos: [],
      status: 'Draft',
      notes: carriedNotes
    });
    setCurrentStepIndex(0);
    setActiveTab('new-report');
  };

  const handleNewReportFromTemplate = (template: EquipmentTemplate) => {
    setValidationErrors([]);
    setReportData({
      id: generateReportId(),
      reportNumber: '',
      title: '',
      technicianName: '',
      technicianId: '',
      date: new Date().toISOString().split('T')[0],
      shutdownName: template.shutdownName || '',
      equipmentName: template.equipmentName,
      equipmentCode: template.equipmentCode,
      location: template.location,
      failureType: template.failureType,
      fiveWOneH: { what: '', when: '', where: '', who: '', which: '', how: '' },
      fiveWhy: { why1: '', why2: '', why3: '', why4: '', why5: '' },
      correctiveActions: [],
      spareParts: [],
      photos: [],
      status: 'Draft',
      notes: ''
    });
    setCurrentStepIndex(0);
    setActiveTab('new-report');
  };

  const handleArchiveReport = async (id: string, reason?: string) => {
    setErrorMsg(null);
    try {
      const updated = await archiveReportInStorage(id, 'Current User', reason);
      setReports(updated);
    } catch (err) {
      setErrorMsg("Couldn't archive report. Please check your storage connection.");
    }
  };

  const handleUnarchiveReport = async (id: string) => {
    setErrorMsg(null);
    try {
      const updated = await unarchiveReportInStorage(id);
      setReports(updated);
    } catch (err) {
      setErrorMsg("Couldn't restore report. Please check your storage connection.");
    }
  };

  const formStepTitles = [
    'Basic Info',
    '5W + 1H',
    '5-Why Analysis',
    'Actions & Parts',
    'Photos & Markup',
    'Review & Finalize'
  ];

  // Quick Demo Auto-Fill for instant field testing
  const prefillSampleData = () => {
    setReportData({
      ...reportData,
      title: 'Centrifugal Pump P-102A Impeller Cavitation',
      technicianName: 'Marcus Vance',
      technicianId: 'TECH-4092',
      date: '2026-08-15',
      shutdownName: '2026 August Major Plant Shutdown',
      equipmentName: 'Slurry Centrifugal Pump P-102A',
      equipmentCode: 'EQ-PMP-102A',
      location: 'Area 3 - Heavy Processing Unit',
      failureType: 'Mechanical Failure',
      fiveWOneH: {
        what: 'Impeller vanes severely pitted from cavitation and shaft vibration reached 12.4 mm/s RMS.',
        when: 'During Day Shift startup at 10:30 AM during pre-shutdown flush.',
        where: 'Suction housing and main impeller shaft bearing assembly #2.',
        who: 'Marcus Vance (Sr. Mechanical Tech) & Plant Operator David K.',
        which: 'Unit running under 85% high-viscosity slurry load prior to system drain.',
        how: 'Detected by inline vibration sensor alarm followed by acoustic cavitation noise.'
      },
      fiveWhy: {
        why1: 'Why did the pump fail? Excessive vibration and reduced flow rate during slurry transfer.',
        why2: 'Why was vibration high? Impeller balance was lost and front bearing seal degraded.',
        why3: 'Why did impeller lose balance? Severe pitting erosion and chunk breakage on 2 vanes.',
        why4: 'Why was pitting severe? Operating below minimum continuous stable flow (MCSF) for 48 hours.',
        why5: 'Why operated below MCSF? Bypass recirculation control valve CV-102 stuck in 15% open position due to debris.'
      },
      correctiveActions: [
        {
          id: 'ca-1',
          action: 'Replace eroded impeller with high-chrome alloy replacement (Part #IMP-8802).',
          assignee: 'Marcus Vance',
          priority: 'Critical',
          status: 'Completed',
          targetDate: '2026-08-15'
        }
      ],
      spareParts: [
        {
          id: 'sp-1',
          partName: 'Slurry Impeller 280mm Chrome Alloy',
          partNumber: 'IMP-8802-CR',
          quantity: 1,
          unitCost: 1450,
          status: 'Replaced'
        }
      ],
      photos: [
        {
          id: 'ph-demo-1',
          url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
          caption: 'Severe vane erosion and cavitation pitting on Impeller P-102A',
          timestamp: '2026-08-15 10:45'
        }
      ]
    });
  };

  return (
    <div
      className={`${
        isFullHeightIframeView ? 'h-dvh overflow-hidden overscroll-contain' : 'min-h-screen'
      } bg-[var(--bg-0)] text-[var(--text-0)] flex flex-col font-sans`}
    >
      {/* Navbar Header */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => handleSelectTab(tab)}
        reportCount={reports.length}
        reports={reports}
        theme={theme}
        onToggleTheme={toggleTheme}
        onAutoFill={prefillSampleData}
        isQskView={isQskView}
        isDieselView={isDieselView}
        isMaterialView={isMaterialView}
        isHomeView={isHomeView}
        onBackToHome={() => setActiveView('home')}
        geminiApiKey={geminiApiKey}
        onGeminiApiKeyChange={setGeminiApiKey}
        onConflictResolved={async () => {
          try {
            const updated = await getReportsFromStorage();
            setReports(updated);
          } catch (err) {
            showToast("Conflict was resolved, but refreshing the report list failed. Try reloading the page.", 'error');
          }
        }}
      />

      {/* Scrolling Content Wrapper (Ref attached here) */}
      <div
        ref={appRef}
        className="flex-1 flex flex-col w-full"
        style={{ display: (isHomeView || activeView === 'qsf') ? undefined : 'none' }}
      >
        {/* Home Screen */}
        {isHomeView && (
          <Home
            onSelectQsf={() => setActiveView('qsf')}
            onSelectQsk={() => setActiveView('qsk')}
            onSelectDiesel={() => setActiveView('diesel')}
            onSelectMaterial={() => setActiveView('material')}
          />
        )}

        {/* Main Content Area — QSF (normal tabbed content) */}
        <div
          className="flex-1 w-full flex"
          style={{ display: activeView === 'qsf' ? undefined : 'none' }}
        >
          {activeTab === 'dashboard' && (
            <aside
              aria-label="Dashboard navigation"
              className="hidden sm:flex flex-col items-center w-[56px] shrink-0 py-4 gap-2 bg-[var(--panel-solid)] border-e border-[var(--panel-border)]"
            >
              {[
                { id: 'new-report' as const, label: t('nav.newFieldReport'), icon: Plus },
                { id: 'history' as const, label: t('history.title'), icon: History },
                { id: 'dashboard' as const, label: t('nav.dashboard'), icon: BarChart3 }
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={item.label}
                    title={item.label}
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[var(--bright)] text-[var(--on-bright)] hover:bg-[var(--bright-hover)] shadow-sm'
                        : 'text-[var(--text-2)] hover:bg-[var(--bg-2)] hover:text-[var(--text-0)]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              })}
            </aside>
          )}
          <main
            className={
              activeTab === 'dashboard'
                ? 'flex-1 min-w-0 max-w-5xl w-full mx-auto p-[16px] space-y-6'
                : 'flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 space-y-6 pb-[calc(96px+env(safe-area-inset-bottom))] sm:pb-6'
            }
          >
          
          {/* Error Banner */}
          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-2xl flex items-center justify-between shadow-sm">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                <span className="text-xs font-semibold">{errorMsg}</span>
              </div>
              <button
                onClick={() => setErrorMsg(null)}
                className="text-rose-500 hover:text-rose-700 p-1 rounded-lg cursor-pointer"
                title="Dismiss error"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Draft Storage Quota Warning Banner */}
          {draftWarning && (
            <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 px-4 py-3 rounded-2xl flex items-center justify-between shadow-sm">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="font-bold block">Local Storage Notice</strong>
                  <span>{draftWarning}</span>
                </div>
              </div>
              <button
                onClick={() => setDraftWarning(null)}
                className="text-amber-600 hover:text-amber-800 dark:text-amber-400 p-1 rounded-lg cursor-pointer shrink-0"
                title="Dismiss notice"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* TAB 1: NEW REPORT FORM WIZARD */}
          {activeTab === 'new-report' && (
            <>
              <div className="space-y-4 pb-16 sm:pb-0">
                
                {/* Form Wizard Step Bar */}
                <div className="bg-[var(--panel-solid)] border border-[var(--panel-border)] card-shell [--card-gap:12px] p-3 shadow-sm">
                  <div className="flex items-center justify-between mb-3 px-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-extrabold text-xs text-[var(--accent)] uppercase tracking-wider">
                        {formStepTitles[currentStepIndex]}
                      </span>
                      <span className="text-xs text-[var(--text-2)]">({currentStepIndex + 1} of {formStepTitles.length})</span>
                    </div>
                    <Button
                      icon={<Trash2 />}
                      onClick={handleDiscardDraft}
                      className="card-inner font-semibold text-rose-500 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                      title="Discard this draft and start fresh"
                    >
                      Discard
                    </Button>
                  </div>

                  {/* Progress Steps Pills */}
                  <div className="grid grid-cols-6 gap-1 bg-[var(--bg-2)] p-1 card-inner">
                    {formStepTitles.map((title, idx) => {
                      const isActive = currentStepIndex === idx;
                      const isDone = currentStepIndex > idx;
                      return (
                        <button
                          key={idx}
                          onClick={() => setCurrentStepIndex(idx)}
                          className={`py-1.5 px-1 text-[10px] font-bold rounded-lg text-center truncate transition-all ${
                            isActive
                              ? 'bg-[var(--bright)] text-[var(--on-bright)] hover:bg-[var(--bright-hover)] shadow-sm'
                              : isDone
                              ? 'bg-[var(--panel-border-strong)] text-[var(--text-1)] hover:bg-[var(--text-2)]'
                              : 'text-[var(--text-2)] hover:text-[var(--text-1)]'
                          }`}
                        >
                          <span className="hidden sm:inline">{title}</span>
                          <span className="sm:hidden">#{idx + 1}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Active Step Form Component */}
                <div className="bg-[var(--panel-solid)] border border-[var(--panel-border)] card-shell [--card-gap:16px] sm:[--card-gap:24px] p-4 sm:p-6 shadow-sm">
                  {currentStepIndex === 0 && (
                    <BasicInfoStep reportData={reportData} onChange={handleUpdateReportData} />
                  )}
                  {currentStepIndex === 1 && (
                    <FiveWOneHStep reportData={reportData} onChange={handleUpdateReportData} />
                  )}
                  {currentStepIndex === 2 && (
                    <FiveWhyStep reportData={reportData} onChange={handleUpdateReportData} geminiApiKey={geminiApiKey} />
                  )}
                  {currentStepIndex === 3 && (
                    <ActionsAndPartsStep reportData={reportData} onChange={handleUpdateReportData} />
                  )}
                  {currentStepIndex === 4 && (
                    <PhotoCaptureStep reportData={reportData} onChange={handleUpdateReportData} />
                  )}
                  {currentStepIndex === 5 && (
                    <ReviewScreen
                      reportData={reportData}
                      validationErrors={validationErrors}
                      onEditSection={(idx) => setCurrentStepIndex(idx)}
                      onFinalize={handleFinalizeReport}
                    />
                  )}
                </div>

                {/* Wizard Navigation Footer Buttons — Desktop (>= 640px) Strip */}
                <div className="hidden sm:flex items-center justify-between gap-2 bg-[var(--panel-solid)] border border-[var(--panel-border)] card-shell [--card-gap:14px] shadow-sm p-3.5">
                  <Button
                    icon={<ChevronLeft className="rtl:rotate-180" />}
                    onClick={() => setCurrentStepIndex((prev) => Math.max(0, prev - 1))}
                    disabled={currentStepIndex === 0}
                    className="card-inner bg-[var(--bg-2)] hover:bg-[var(--panel-border-strong)] text-[var(--text-1)] font-bold disabled:opacity-40 transition-colors"
                  >
                    Previous Step
                  </Button>

                  <div className="text-[11px] text-[var(--text-2)] font-medium hidden sm:block">
                    Auto-Saved to Local Storage Cache
                  </div>

                  {currentStepIndex < formStepTitles.length - 1 ? (
                    <Button
                      icon={<ChevronRight className="rtl:rotate-180" />}
                      onClick={() => setCurrentStepIndex((prev) => Math.min(formStepTitles.length - 1, prev + 1))}
                      className="card-inner bg-[var(--bright)] hover:bg-[var(--bright-hover)] text-[var(--on-bright)] font-bold shadow-md transition-all active:scale-95"
                    >
                      Next Step
                    </Button>
                  ) : (
                    <Button
                      icon={
                        <span className="icon-wrapper">
                          <CheckCircle2 className={`icon-item hidden sm:inline ${showPulse ? 'inactive' : 'active'}`} />
                          <Check className={`icon-item sm:hidden ${showPulse ? 'inactive' : 'active'}`} />
                          <Sparkles className={`icon-item ${showPulse ? 'active' : 'inactive'}`} />
                        </span>
                      }
                      onClick={handleFinalizeReport}
                      className={`card-inner bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md transition-all active:scale-95 save-pulse-btn ${showPulse ? 'pulsing' : ''}`}
                    >
                      Finalize & Save
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}

          {/* TAB 2: HISTORY */}
          {activeTab === 'history' && (
            <ReportHistory
              reports={reports}
              isLoading={isLoadingReports}
              onSelectReport={handleSelectReportToEdit}
              onArchiveReport={handleArchiveReport}
              onUnarchiveReport={handleUnarchiveReport}
              onNewReport={handleNewReport}
              onDuplicateReport={handleDuplicateReport}
              onNewReportFromTemplate={handleNewReportFromTemplate}
              transitioningReportId={transitioningReportId}
            />
          )}

          {/* TAB 3: DASHBOARD */}
          {activeTab === 'dashboard' && <Dashboard reports={reports} />}

          {/* TAB 4: PHASE 2 SAFETY NET */}
          {activeTab === 'setup-guide' && <SetupGuide />}

          {/* TAB 5: 23-STEP CHECKLIST */}
          {activeTab === 'phase-checklist' && (
            <PhaseTracker onSelectTab={(tab) => handleSelectTab(tab)} />
          )}
          </main>
        </div>
      </div>

      {/* Wizard Navigation Footer Buttons — Phone (< 640px) Round Side Buttons (Moved outside content wrapper) */}
      {activeView === 'qsf' && activeTab === 'new-report' && (
        <>
          <button
            type="button"
            aria-label="Previous step"
            onClick={() => setCurrentStepIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentStepIndex === 0}
            className="sm:hidden fixed !m-0 start-[16px] bottom-[calc(14px+env(safe-area-inset-bottom))] z-40 w-[48px] h-[48px] rounded-full bg-[#1e293b] ring-1 ring-white/10 shadow-[0_8px_24px_rgba(15,23,42,0.35)] text-[#cbd5e1] disabled:text-[#64748b] disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
          </button>

          {currentStepIndex < formStepTitles.length - 1 ? (
            <button
              type="button"
              aria-label="Next step"
              onClick={() => setCurrentStepIndex((prev) => Math.min(formStepTitles.length - 1, prev + 1))}
              className="sm:hidden fixed !m-0 end-[16px] bottom-[calc(14px+env(safe-area-inset-bottom))] z-40 w-[48px] h-[48px] rounded-full bg-[var(--bright)] hover:bg-[var(--bright-hover)] text-[var(--on-bright)] flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5 rtl:rotate-180" />
            </button>
          ) : (
            <button
              type="button"
              aria-label="Finalize and save"
              onClick={handleFinalizeReport}
              className={`sm:hidden fixed !m-0 end-[16px] bottom-[calc(14px+env(safe-area-inset-bottom))] z-40 w-[48px] h-[48px] rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-md transition-all active:scale-95 save-pulse-btn ${showPulse ? 'pulsing' : ''}`}
            >
              <span className="icon-wrapper">
                <Check className={`icon-item ${showPulse ? 'inactive' : 'active'}`} />
                <Sparkles className={`icon-item ${showPulse ? 'active' : 'inactive'}`} />
              </span>
            </button>
          )}
        </>
      )}

      {/* Main Content Area — QSK Master Data Explorer (lazy-loaded on first open, kept mounted so its session persists across toggles) */}
      <main
        className="flex-1 w-full flex flex-col"
        style={{ display: isQskView ? undefined : 'none' }}
      >
        {openedSections.qsk && (
          <iframe
            id="qsk-content-iframe"
            src="/qsk/QSK_Master_Data_Explorer.html"
            title="QSK Master Data Explorer"
            onLoad={handleQskIframeLoad}
            className="flex-1 w-full border-0"
            style={{ minHeight: 'calc(100dvh - 130px)' }}
          />
        )}
      </main>

      {/* Mobile Floating Bottom Tab Bar — Master Data Explorer (< 640px) */}
      {isQskView && (
        <BottomBar
          ariaLabel="Master data explorer navigation"
          tabs={[
            { id: 'home', label: 'Home', icon: HomeIcon },
            { id: 'templatechecker', label: 'Templates', icon: ClipboardCheck },
            { id: 'materialchecker', label: 'Materials', icon: Package }
          ]}
          activeId={activeQskTab}
          onSelect={handleSelectQskTab}
          highlightClassName="bg-blue-600"
        />
      )}

      {/* Main Content Area — Fuel report (lazy-loaded on first open, kept mounted so its state persists across toggles) */}
      <main
        className="flex-1 min-h-0 w-full flex flex-col"
        style={{ display: isDieselView ? undefined : 'none' }}
      >
        {openedSections.diesel && (
          <iframe
            id="diesel-content-iframe"
            src="/diesel/Diesel_Tank_Report_v5.html"
            title="Fuel report"
            onLoad={handleIframeLoad}
            className="h-full w-full border-0"
          />
        )}
      </main>

      {/* Main Content Area — Material renaming (lazy-loaded on first open, kept mounted so its state persists across toggles) */}
      <main
        className="flex-1 min-h-0 w-full flex flex-col"
        style={{ display: isMaterialView ? undefined : 'none' }}
      >
        {openedSections.material && (
          <iframe
            id="material-content-iframe"
            src="/material/index.html"
            title="Material renaming"
            onLoad={handleIframeLoad}
            className="h-full w-full border-0"
          />
        )}
      </main>

      {/* Discard Draft Confirmation Modal */}
      {showDiscardModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 popup-dim-bg overflow-y-auto [overscroll-behavior-y:contain]"
          onClick={() => setShowDiscardModal(false)}
        >
          <div
            className="bg-[var(--panel-solid)] border border-[var(--panel-border)] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 popup-box"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start space-x-3.5">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/50 flex items-center justify-center shrink-0 text-rose-600 dark:text-rose-400">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[var(--text-0)]">
                  Discard Report Draft?
                </h3>
                <p className="text-xs text-[var(--text-2)] leading-relaxed">
                  Are you sure you want to discard this draft and start a new report? All unsaved form inputs, photos, and analysis will be cleared. This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-[var(--panel-border)]">
              <Button
                onClick={() => setShowDiscardModal(false)}
                className="font-semibold text-[var(--text-1)] hover:bg-[var(--bg-2)] rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                icon={<Trash2 />}
                onClick={handleConfirmDiscard}
                className="font-bold text-white bg-rose-600 hover:bg-rose-700 active:bg-rose-800 rounded-xl shadow-sm hover:shadow transition-all cursor-pointer"
              >
                Yes, Discard Draft
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
