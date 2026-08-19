import React, { useState, useEffect, useMemo } from 'react';
import { 
  Apiary, 
  Colony, 
  HarvestRecord, 
  InspectionRecord, 
  QueenRearingBatch, 
  ReverseCalendarTask, 
  TreatmentRecord 
} from './types/beekeeping';
import { 
  loadApiary, 
  saveApiary, 
  loadColonies, 
  saveColonies, 
  loadInspections, 
  saveInspections, 
  loadTreatments, 
  saveTreatments, 
  loadQueenBatches, 
  saveQueenBatches, 
  loadHarvests, 
  saveHarvests, 
  loadTasks, 
  saveTasks, 
  loadLinkedSpreadsheetId, 
  saveLinkedSpreadsheetId, 
  loadLinkedSpreadsheetUrl, 
  saveLinkedSpreadsheetUrl 
} from './services/storage';
import { generateReverseCalendar } from './services/rulesEngine';
import { signInWithGoogle, signOutUser, getAccessToken, onAuthStateChange } from './services/firebaseAuth';
import { syncAllToSpreadsheet } from './services/googleSheetsService';

import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { DashboardView } from './components/DashboardView';
import { ColoniesView } from './components/ColoniesView';
import { ReverseCalendarView } from './components/ReverseCalendarView';
import { RuleDiagnosticsView } from './components/RuleDiagnosticsView';
import { GoogleSheetsSyncView } from './components/GoogleSheetsSyncView';
import { AIAssistantView } from './components/AIAssistantView';
import { IoTSensorView } from './components/IoTSensorView';
import { GloveInspectionModal } from './components/GloveInspectionModal';
import { NotificationCenterModal } from './components/NotificationCenterModal';
import { QRScannerModal } from './components/QRScannerModal';
import { LiveHiveCamModal } from './components/LiveHiveCamModal';
import { SmartBeeLensModal } from './components/SmartBeeLensModal';
import { GoogleMapsNectarRadiusModal } from './components/GoogleMapsNectarRadiusModal';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { ToastNotification, ToastMessage } from './components/ToastNotification';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Application Data States
  const [apiary, setApiary] = useState<Apiary>(() => loadApiary());
  const [colonies, setColonies] = useState<Colony[]>(() => loadColonies());
  const [inspections, setInspections] = useState<InspectionRecord[]>(() => loadInspections());
  const [treatments, setTreatments] = useState<TreatmentRecord[]>(() => loadTreatments());
  const [queenBatches, setQueenBatches] = useState<QueenRearingBatch[]>(() => loadQueenBatches());
  const [harvests, setHarvests] = useState<HarvestRecord[]>(() => loadHarvests());
  const [tasks, setTasks] = useState<ReverseCalendarTask[]>(() => {
    const saved = loadTasks();
    if (saved && saved.length > 0) return saved;
    const cur = loadApiary();
    return generateReverseCalendar(cur?.estimatedBloomDate || '2026-05-10', cur?.region || 'southern');
  });

  // Google Integration state
  const [linkedSheetId, setLinkedSheetId] = useState<string | null>(loadLinkedSpreadsheetId);
  const [linkedSheetUrl, setLinkedSheetUrl] = useState<string | null>(loadLinkedSpreadsheetUrl);
  const [hasGoogleToken, setHasGoogleToken] = useState<boolean>(false);
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);

  // Glove Inspection Modal state
  const [isGloveModalOpen, setIsGloveModalOpen] = useState<boolean>(false);
  const [targetColonyNumber, setTargetColonyNumber] = useState<number>(1);

  // Notification Center Modal state
  const [isNotificationCenterOpen, setIsNotificationCenterOpen] = useState<boolean>(false);

  // QR Scanner Modal state
  const [isQRScannerOpen, setIsQRScannerOpen] = useState<boolean>(false);

  // Live Hive Cam Modal state
  const [isLiveCamOpen, setIsLiveCamOpen] = useState<boolean>(false);
  const [liveCamColonyNumber, setLiveCamColonyNumber] = useState<number>(1);

  // Smart Bee Lens Modal state
  const [isSmartLensOpen, setIsSmartLensOpen] = useState<boolean>(false);

  // Google Maps Nectar Radius Map state
  const [isNectarMapOpen, setIsNectarMapOpen] = useState<boolean>(false);

  // Jakub Krehel Command Palette state (⌘K)
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);

  // Toast notifications state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (message: string, subMessage?: string, type: 'success' | 'warning' | 'info' = 'success') => {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5);
    setToasts((prev) => [...prev, { id, message, subMessage, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Jakub Krehel Keyboard Navigation & Shortcuts Listener
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // Toggle Command Palette (⌘K / Ctrl+K)
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
        return;
      }

      // Close open modals on Escape
      if (e.key === 'Escape') {
        if (isCommandPaletteOpen) setIsCommandPaletteOpen(false);
        else if (isGloveModalOpen) setIsGloveModalOpen(false);
        else if (isQRScannerOpen) setIsQRScannerOpen(false);
        else if (isLiveCamOpen) setIsLiveCamOpen(false);
        else if (isSmartLensOpen) setIsSmartLensOpen(false);
        else if (isNectarMapOpen) setIsNectarMapOpen(false);
        else if (isNotificationCenterOpen) setIsNotificationCenterOpen(false);
        return;
      }

      // If active element is an input, textarea, or select, do not trigger single-key hotkeys
      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      // Any modal open? Don't trigger single key shortcuts
      if (
        isCommandPaletteOpen ||
        isGloveModalOpen ||
        isQRScannerOpen ||
        isLiveCamOpen ||
        isSmartLensOpen ||
        isNectarMapOpen ||
        isNotificationCenterOpen
      ) {
        return;
      }

      // Hotkey: N -> New Inspection
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        handleOpenGloveInspection(1);
      }
      // Hotkey: Q -> QR Scanner
      else if (e.key === 'q' || e.key === 'Q') {
        e.preventDefault();
        setIsQRScannerOpen(true);
      }
      // Hotkey: C -> Live Cam
      else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        setIsLiveCamOpen(true);
      }
      // Hotkey: L -> Smart Bee Lens
      else if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        setIsSmartLensOpen(true);
      }
      // Hotkey: M -> Nectar Map
      else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        setIsNectarMapOpen(true);
      }
      // Hotkey: 1-5 -> Tabs
      else if (e.key === '1') {
        setActiveTab('dashboard');
      } else if (e.key === '2') {
        setActiveTab('colonies');
      } else if (e.key === '3') {
        setActiveTab('reverse-calendar');
      } else if (e.key === '4') {
        setActiveTab('sensors');
      } else if (e.key === '5') {
        setActiveTab('sheets-db');
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [
    isCommandPaletteOpen,
    isGloveModalOpen,
    isQRScannerOpen,
    isLiveCamOpen,
    isSmartLensOpen,
    isNectarMapOpen,
    isNotificationCenterOpen,
  ]);

  // Calculate unread alerts count
  const unreadAlertCount = useMemo(() => {
    const emergencyColonies = colonies.filter(
      (c) => c.healthStatus === '분봉열발생' || c.healthStatus === '여왕망실' || c.queenStatus === '망실의심'
    ).length;

    const todayStr = new Date().toISOString().split('T')[0];
    const todayTasks = tasks.filter((t) => !t.isCompleted && (t.targetDate === todayStr || (t.targetDate < todayStr && t.importance === 'CRITICAL'))).length;

    return emergencyColonies + todayTasks;
  }, [colonies, tasks]);

  // Monitor Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChange((user) => {
      if (user) {
        setHasGoogleToken(true);
        setCurrentUserEmail(user.email);
      } else {
        setHasGoogleToken(false);
        setCurrentUserEmail(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    saveApiary(apiary);
  }, [apiary]);

  useEffect(() => {
    saveColonies(colonies);
  }, [colonies]);

  useEffect(() => {
    saveInspections(inspections);
  }, [inspections]);

  useEffect(() => {
    saveTreatments(treatments);
  }, [treatments]);

  useEffect(() => {
    saveQueenBatches(queenBatches);
  }, [queenBatches]);

  useEffect(() => {
    saveHarvests(harvests);
  }, [harvests]);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  // Data Update Handlers
  const handleSaveInspection = (inspection: InspectionRecord) => {
    setInspections((prev) => [inspection, ...prev]);

    // Automatically update colony status based on inspection
    setColonies((prev) =>
      prev.map((c) => {
        if (c.colonyNumber === inspection.colonyNumber) {
          const currentTotal = inspection.beeFrames;
          let calculatedBoxType: '단상(1층)' | '계상(2층)' | '3단계상' = c.boxType;
          if (currentTotal >= 9) {
            calculatedBoxType = '계상(2층)';
          }

          let calculatedHealth: '건강강군' | '보통군' | '약군' | '분봉열발생' | '여왕망실' | '질병의심' = '건강강군';
          if (inspection.queenStatus === '망실의심' || inspection.queenStatus === '무왕군확정') {
            calculatedHealth = '여왕망실';
          } else if (inspection.queenCellType === '분봉왕대(하단다수)') {
            calculatedHealth = '분봉열발생';
          } else if (inspection.beeFrames >= 7) {
            calculatedHealth = '건강강군';
          } else if (inspection.beeFrames >= 4) {
            calculatedHealth = '보통군';
          } else {
            calculatedHealth = '약군';
          }

          return {
            ...c,
            boxType: calculatedBoxType,
            frameCount: Math.max(c.frameCount, currentTotal + 1),
            beeFrames: inspection.beeFrames,
            broodFrames: inspection.broodFrames,
            honeyFrames: inspection.honeyFrames,
            pollenFrames: inspection.pollenFrames,
            queenStatus: inspection.queenStatus,
            queenCellCount: inspection.queenCellCount,
            queenCellType: inspection.queenCellType,
            healthStatus: calculatedHealth,
            updatedAt: new Date().toISOString(),
          };
        }
        return c;
      })
    );

    addToast(
      `${inspection.colonyNumber}번 벌통 내검 기록 저장 완료`,
      `착봉 ${inspection.beeFrames}매 · 상태: ${inspection.queenStatus}`,
      'success'
    );
  };

  const handleAddColony = (colony: Colony) => {
    setColonies((prev) => [...prev, colony]);
    addToast(`${colony.colonyNumber}번 벌통이 신규 등록되었습니다.`, undefined, 'success');
  };

  const handleUpdateColony = (updated: Colony) => {
    setColonies((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    addToast(`${updated.colonyNumber}번 벌통 정보가 수정되었습니다.`, undefined, 'info');
  };

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const nextState = !t.isCompleted;
          if (nextState) {
            addToast(`'${t.title}' 작업 완료 처리`, undefined, 'success');
          }
          return { ...t, isCompleted: nextState };
        }
        return t;
      })
    );
  };

  const handleAddQueenBatch = (batch: QueenRearingBatch) => {
    setQueenBatches((prev) => [...prev, batch]);
  };

  const handleAddHarvest = (harvest: HarvestRecord) => {
    setHarvests((prev) => [harvest, ...prev]);
  };

  // Google Handlers
  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Login error:', err);
    }
  };

  const handleGoogleLogout = async () => {
    try {
      await signOutUser();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleLinkSpreadsheet = (id: string, url: string) => {
    setLinkedSheetId(id);
    setLinkedSheetUrl(url);
    saveLinkedSpreadsheetId(id);
    saveLinkedSpreadsheetUrl(url);
  };

  const handleQuickSyncSheets = async () => {
    const token = await getAccessToken();
    if (!token || !linkedSheetId) {
      throw new Error('구글 로그인 및 스프레드시트 연동이 필요합니다.');
    }
    await syncAllToSpreadsheet(token, linkedSheetId, {
      colonies,
      inspections,
      treatments,
      queenBatches,
      harvests,
    });
  };

  // Open Glove Modal for specific colony
  const handleOpenGloveInspection = (colonyNum: number = 1) => {
    setTargetColonyNumber(colonyNum);
    setIsGloveModalOpen(true);
  };

  // Open Live Cam Modal for specific colony
  const handleOpenLiveCam = (colonyNum: number = 1) => {
    setLiveCamColonyNumber(colonyNum);
    setIsLiveCamOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F8F6F0] text-stone-900 flex flex-col font-sans selection:bg-amber-400 selection:text-stone-950">
      {/* Top Main Navigation with Notification Bell, QR, Cam & Vision icons */}
      <Navbar
        currentTab={activeTab}
        onSelectTab={setActiveTab}
        apiary={apiary}
        onChangeRegion={(reg) => {
          setApiary((prev) => ({ ...prev, region: reg }));
        }}
        user={null}
        hasGoogleToken={hasGoogleToken}
        onLogin={handleGoogleLogin}
        onLogout={handleGoogleLogout}
        isSyncing={false}
        onQuickSyncSheets={() => {}}
        linkedSheetId={linkedSheetId}
        unreadAlertCount={unreadAlertCount}
        onOpenNotificationCenter={() => setIsNotificationCenterOpen(true)}
        onOpenQRScanner={() => setIsQRScannerOpen(true)}
        onOpenLiveCam={() => handleOpenLiveCam(1)}
        onOpenSmartLens={() => setIsSmartLensOpen(true)}
        onOpenNectarMap={() => setIsNectarMapOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      />

      {/* Main App Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 lg:p-8 pb-24 md:pb-8">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard-view"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <DashboardView
                apiary={apiary}
                colonies={colonies}
                inspections={inspections}
                harvests={harvests}
                tasks={tasks}
                onToggleTaskComplete={handleToggleTask}
                onOpenInspectionModal={handleOpenGloveInspection}
                onNavigateTab={setActiveTab}
                onOpenLiveCam={handleOpenLiveCam}
                onOpenQRScanner={() => setIsQRScannerOpen(true)}
                onOpenSmartLens={() => setIsSmartLensOpen(true)}
                onOpenNectarMap={() => setIsNectarMapOpen(true)}
              />
            </motion.div>
          )}

          {activeTab === 'colonies' && (
            <motion.div
              key="colonies-view"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <ColoniesView
                colonies={colonies}
                inspections={inspections}
                onOpenInspectionModal={handleOpenGloveInspection}
                onAddColony={handleAddColony}
                onUpdateColony={handleUpdateColony}
                onOpenLiveCam={handleOpenLiveCam}
              />
            </motion.div>
          )}

          {(activeTab === 'calendar' || activeTab === 'reverse-calendar') && (
            <motion.div
              key="calendar-view"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <ReverseCalendarView
                tasks={tasks}
                queenBatches={queenBatches}
                estimatedBloomDate={apiary.estimatedBloomDate}
                onToggleTask={handleToggleTask}
                onAddQueenBatch={handleAddQueenBatch}
                onSyncGoogleCalendar={() => {}}
                hasGoogleToken={hasGoogleToken}
              />
            </motion.div>
          )}

          {activeTab === 'sensors' && (
            <motion.div
              key="sensors-view"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <IoTSensorView
                colonies={colonies}
                apiary={apiary}
                onOpenInspectionModal={handleOpenGloveInspection}
                onNavigateTab={setActiveTab}
              />
            </motion.div>
          )}

          {(activeTab === 'rules' || activeTab === 'rule-diagnostics') && (
            <motion.div
              key="rules-view"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <RuleDiagnosticsView
                colonies={colonies}
                onOpenInspectionModal={handleOpenGloveInspection}
              />
            </motion.div>
          )}

          {activeTab === 'ai-tools' && (
            <motion.div
              key="ai-assistant-view"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <AIAssistantView
                apiary={apiary}
                colonies={colonies}
                inspections={inspections}
                harvests={harvests}
                tasks={tasks}
                onOpenGloveModal={handleOpenGloveInspection}
              />
            </motion.div>
          )}

          {activeTab === 'sheets-db' && (
            <motion.div
              key="sheets-view"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <GoogleSheetsSyncView
                colonies={colonies}
                inspections={inspections}
                treatments={treatments}
                queenBatches={queenBatches}
                harvests={harvests}
                linkedSheetId={linkedSheetId}
                linkedSheetUrl={linkedSheetUrl}
                hasGoogleToken={hasGoogleToken}
                currentUserEmail={currentUserEmail}
                onLinkSheet={handleLinkSpreadsheet}
                onSyncAll={handleQuickSyncSheets}
                onAddHarvest={handleAddHarvest}
                onLoginGoogle={handleGoogleLogin}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Bar Navigation */}
      <MobileBottomNav
        currentTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenQuickInspection={() => handleOpenGloveInspection(1)}
      />

      {/* Integrated Notification Center Modal */}
      <NotificationCenterModal
        isOpen={isNotificationCenterOpen}
        onClose={() => setIsNotificationCenterOpen(false)}
        colonies={colonies}
        tasks={tasks}
        apiary={apiary}
        onOpenInspectionModal={handleOpenGloveInspection}
        onToggleTaskComplete={handleToggleTask}
        onNavigateTab={setActiveTab}
      />

      {/* Glove Inspection Overlay Modal */}
      <GloveInspectionModal
        isOpen={isGloveModalOpen}
        onClose={() => setIsGloveModalOpen(false)}
        colonies={colonies}
        initialColonyNumber={targetColonyNumber}
        onSaveInspection={handleSaveInspection}
        currentTemperature={apiary.weather?.temperature ?? 22}
        currentWeather={apiary.weather?.condition ?? '맑음'}
      />

      {/* QR Scanner & Generator Modal */}
      <QRScannerModal
        isOpen={isQRScannerOpen}
        onClose={() => setIsQRScannerOpen(false)}
        colonies={colonies}
        onSelectColony={(col) => handleOpenGloveInspection(col.colonyNumber)}
        onOpenLiveCam={handleOpenLiveCam}
        onOpenInspectionModal={handleOpenGloveInspection}
      />

      {/* Real-time Live Hive Cam Modal */}
      <LiveHiveCamModal
        isOpen={isLiveCamOpen}
        onClose={() => setIsLiveCamOpen(false)}
        colonies={colonies}
        initialColonyNumber={liveCamColonyNumber}
        onOpenInspectionModal={handleOpenGloveInspection}
      />

      {/* Google Lens Smart Bee Lens Modal */}
      <SmartBeeLensModal
        isOpen={isSmartLensOpen}
        onClose={() => setIsSmartLensOpen(false)}
      />

      {/* Google Maps 2~3km Nectar Radius Modal */}
      <GoogleMapsNectarRadiusModal
        isOpen={isNectarMapOpen}
        onClose={() => setIsNectarMapOpen(false)}
        apiary={apiary}
      />

      {/* Jakub Krehel Spotlight Command Palette Modal (⌘K) */}
      <CommandPaletteModal
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        colonies={colonies}
        tasks={tasks}
        onSelectTab={setActiveTab}
        onOpenInspectionModal={handleOpenGloveInspection}
        onOpenQRScanner={() => setIsQRScannerOpen(true)}
        onOpenLiveCam={handleOpenLiveCam}
        onOpenSmartLens={() => setIsSmartLensOpen(true)}
        onOpenNectarMap={() => setIsNectarMapOpen(true)}
        onOpenNotificationCenter={() => setIsNotificationCenterOpen(true)}
      />

      {/* Tactile Feedback Toast Notifications */}
      <ToastNotification
        toasts={toasts}
        onDismiss={removeToast}
      />
    </div>
  );
}
