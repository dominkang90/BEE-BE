import React, { useState, useMemo } from 'react';
import { Apiary, Colony, HarvestRecord, InspectionRecord, ReverseCalendarTask } from '../types/beekeeping';
import { ApiaryMapView } from './ApiaryMapView';
import { ColonyHealthStatusDonutCard } from './ColonyHealthStatusDonutCard';
import { HarvestAnalyticsChart } from './HarvestAnalyticsChart';
import { HarvestForecastChart } from './HarvestForecastChart';
import { HoneyQualityGradeCard } from './HoneyQualityGradeCard';
import { WeatherTrendChart } from './WeatherTrendChart';
import { IoTSensorView } from './IoTSensorView';
import { 
  SunMedium, 
  Layers, 
  CalendarDays, 
  Award,
  X,
  History,
  ArrowRight,
  Video,
  QrCode,
  Scan,
  Compass,
  Sparkles,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardViewProps {
  apiary: Apiary;
  colonies: Colony[];
  inspections: InspectionRecord[];
  harvests: HarvestRecord[];
  tasks: ReverseCalendarTask[];
  onToggleTaskComplete?: (taskId: string) => void;
  onOpenInspectionModal: (colonyNumber?: number) => void;
  onNavigateTab: (tab: string) => void;
  onOpenLiveCam?: (colonyNumber?: number) => void;
  onOpenQRScanner?: () => void;
  onOpenSmartLens?: () => void;
  onOpenNectarMap?: () => void;
}

type DashboardSegment = 'MAP' | 'SENSORS' | 'HEALTH' | 'HARVEST' | 'CALENDAR';

export const DashboardView: React.FC<DashboardViewProps> = ({
  apiary,
  colonies,
  inspections,
  harvests,
  tasks,
  onToggleTaskComplete,
  onOpenInspectionModal,
  onNavigateTab,
  onOpenLiveCam,
  onOpenQRScanner,
  onOpenSmartLens,
  onOpenNectarMap,
}) => {
  const [activeSegment, setActiveSegment] = useState<DashboardSegment>('MAP');
  const [harvestSubTab, setHarvestSubTab] = useState<'QUALITY' | 'TREND' | 'FORECAST'>('QUALITY');
  const [showWeatherModal, setShowWeatherModal] = useState(false);
  const [selectedColonyForPopup, setSelectedColonyForPopup] = useState<Colony | null>(null);

  // Weather evaluation
  const currentTemp = apiary?.weather?.temperature ?? 22;
  const currentCondition = apiary?.weather?.condition ?? '맑음';

  // Bloom calculation
  const bloomDate = new Date(apiary?.estimatedBloomDate || '2026-05-10');
  const today = new Date();
  const diffTime = bloomDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  // Colony stats
  const superCount = colonies.filter((c) => c.boxType.includes('계상')).length;
  const alertCount = colonies.filter(
    (c) => c.healthStatus === '분봉열발생' || c.healthStatus === '여왕망실' || c.queenStatus === '망실의심'
  ).length;

  // Next inspection task
  const pendingTasks = tasks.filter((t) => !t.isCompleted);
  const nextTask = pendingTasks.length > 0 ? pendingTasks[0] : null;

  // Inspections for selected popup colony
  const popupColonyInspections = useMemo(() => {
    if (!selectedColonyForPopup) return [];
    return inspections
      .filter((i) => i.colonyNumber === selectedColonyForPopup.colonyNumber)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [inspections, selectedColonyForPopup]);

  const segmentTabs = [
    { id: 'MAP' as const, label: '봉장 맵' },
    { id: 'SENSORS' as const, label: 'IoT 센서' },
    { id: 'HEALTH' as const, label: '봉군 세력' },
    { id: 'HARVEST' as const, label: '채밀 분석' },
    { id: 'CALENDAR' as const, label: 'D-40 육성' },
  ];

  return (
    <div className="space-y-4">
      {/* Top Banner: Apiary Condition & Quick Actions */}
      <div className="bg-white/90 backdrop-blur-md rounded-3xl p-4 sm:p-5 border border-[#EFE9DD] shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-[#8C5824] bg-[#FAF1E3] px-2.5 py-0.5 rounded-full border border-[#F0DCB8]">
                {apiary?.name || '진주 1봉장'}
              </span>
              <h1 className="text-base sm:text-lg font-black text-stone-900">
                스마트 양봉 종합 상황판
              </h1>
            </div>
            <p className="text-xs text-stone-500 font-medium">
              {apiary?.location || '경남 진주시'} · 주밀원: {apiary?.primaryNectarSource || '아까시나무'}
            </p>
          </div>

          {/* Quick Google & IoT Tools Launcher Bar */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => onOpenQRScanner?.()}
              className="px-2.5 py-1.5 rounded-xl bg-[#FAF1E3] hover:bg-[#F3E6D0] text-[#8C5824] border border-[#F0DCB8] text-xs font-bold flex items-center gap-1 transition cursor-pointer"
              title="벌통 QR 코드 스캐너"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>QR 스캔</span>
            </button>

            <button
              onClick={() => onOpenLiveCam?.(1)}
              className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-stone-50 text-stone-800 border border-[#EFE9DD] text-xs font-bold flex items-center gap-1 transition cursor-pointer"
              title="실시간 벌통 카메라"
            >
              <Video className="w-3.5 h-3.5 text-red-500 animate-pulse" />
              <span>라이브 캠</span>
            </button>

            <button
              onClick={() => onOpenSmartLens?.()}
              className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-stone-50 text-stone-800 border border-[#EFE9DD] text-xs font-bold flex items-center gap-1 transition cursor-pointer"
              title="스마트 비 렌즈 (AI 소비 진단)"
            >
              <Scan className="w-3.5 h-3.5 text-[#8C5824]" />
              <span>AI 렌즈</span>
            </button>

            <button
              onClick={() => onOpenNectarMap?.()}
              className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-stone-50 text-stone-800 border border-[#EFE9DD] text-xs font-bold flex items-center gap-1 transition cursor-pointer"
              title="2~3km 비행 반경 및 밀원지도"
            >
              <Compass className="w-3.5 h-3.5 text-emerald-700" />
              <span>밀원지도</span>
            </button>
          </div>
        </div>

        {/* 4 Stat Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          <div 
            onClick={() => setShowWeatherModal(true)}
            className="p-3 bg-[#FAF8F5] hover:bg-white rounded-2xl border border-[#EFE9DD] transition cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between text-[11px] text-stone-500 font-medium">
              <span>외기 기상</span>
              <SunMedium className="w-3.5 h-3.5 text-[#8C5824]" />
            </div>
            <div className="font-black text-sm text-stone-900">{currentTemp}℃ · {currentCondition}</div>
            <span className="text-[10px] text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded font-bold border border-emerald-200 inline-block">
              내검 적합
            </span>
          </div>

          <div 
            onClick={() => onNavigateTab('reverse-calendar')}
            className="p-3 bg-[#FAF8F5] hover:bg-white rounded-2xl border border-[#EFE9DD] transition cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between text-[11px] text-stone-500 font-medium">
              <span>개화 D-Day</span>
              <CalendarDays className="w-3.5 h-3.5 text-[#8C5824]" />
            </div>
            <div className="font-black text-sm text-stone-900">
              {diffDays > 0 ? `D-${diffDays}` : '개화기'}
            </div>
            <span className="text-[10px] text-stone-400 font-medium block">
              {apiary?.estimatedBloomDate || '5/10 개화'}
            </span>
          </div>

          <div 
            onClick={() => onNavigateTab('colonies')}
            className="p-3 bg-[#FAF8F5] hover:bg-white rounded-2xl border border-[#EFE9DD] transition cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between text-[11px] text-stone-500 font-medium">
              <span>관리 봉군</span>
              <Layers className="w-3.5 h-3.5 text-[#8C5824]" />
            </div>
            <div className="font-black text-sm text-stone-900">{colonies.length}통 (계상 {superCount})</div>
            <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold border inline-block ${
              alertCount > 0 ? 'bg-[#FAF1E3] text-[#8C5824] border-[#F0DCB8]' : 'bg-emerald-50 text-emerald-800 border-emerald-200'
            }`}>
              {alertCount > 0 ? `주의 ${alertCount}통` : '전군 양호'}
            </span>
          </div>

          <div 
            onClick={() => onNavigateTab('sheets-db')}
            className="p-3 bg-[#FAF8F5] hover:bg-white rounded-2xl border border-[#EFE9DD] transition cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between text-[11px] text-stone-500 font-medium">
              <span>다음 권장 작업</span>
              <History className="w-3.5 h-3.5 text-[#8C5824]" />
            </div>
            <div className="font-bold text-xs text-stone-900 truncate">
              {nextTask?.title || '정기 내검'}
            </div>
            <span className="text-[10px] text-stone-400 font-medium block truncate">
              {nextTask?.targetDate || '오늘 권장'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Section with Fluid Segment Switcher */}
      <div className="bg-white/90 backdrop-blur-md rounded-3xl p-4 sm:p-5 border border-[#EFE9DD] shadow-sm space-y-4">
        {/* Segment Tabs with Sliding Spring Pill */}
        <div className="flex items-center gap-1 p-1 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD] overflow-x-auto scrollbar-none">
          {segmentTabs.map((tab) => {
            const isActive = activeSegment === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSegment(tab.id)}
                className={`relative flex-1 min-w-[72px] py-2 rounded-xl text-xs font-bold transition cursor-pointer select-none text-center ${
                  isActive ? 'text-[#8C5824]' : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="dashboardMainSegmentPill"
                    className="absolute inset-0 bg-white border border-[#EFE9DD] rounded-xl shadow-2xs z-0"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-1">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Segment Views with Smooth Motion */}
        <AnimatePresence mode="wait">
          {activeSegment === 'MAP' && (
            <motion.div
              key="seg-map"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <ApiaryMapView
                apiary={apiary}
                colonies={colonies}
                inspections={inspections}
                onSelectColony={(col) => setSelectedColonyForPopup(col)}
                onOpenInspectionModal={onOpenInspectionModal}
                onNavigateTab={onNavigateTab}
              />
            </motion.div>
          )}

          {activeSegment === 'SENSORS' && (
            <motion.div
              key="seg-sensors"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <IoTSensorView
                colonies={colonies}
                apiary={apiary}
                onOpenInspectionModal={onOpenInspectionModal}
                onNavigateTab={onNavigateTab}
              />
            </motion.div>
          )}

          {activeSegment === 'HEALTH' && (
            <motion.div
              key="seg-health"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <ColonyHealthStatusDonutCard 
                colonies={colonies} 
                onOpenInspectionModal={onOpenInspectionModal}
                onNavigateTab={onNavigateTab}
              />
            </motion.div>
          )}

          {activeSegment === 'HARVEST' && (
            <motion.div
              key="seg-harvest"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-1.5 p-1 bg-[#FAF8F5] rounded-xl border border-[#EFE9DD] w-fit">
                {(['QUALITY', 'TREND', 'FORECAST'] as const).map((st) => {
                  const isActive = harvestSubTab === st;
                  return (
                    <button
                      key={st}
                      onClick={() => setHarvestSubTab(st)}
                      className={`relative px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer select-none ${
                        isActive ? 'text-[#8C5824]' : 'text-stone-400 hover:text-stone-700'
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="harvestSubTabPill"
                          className="absolute inset-0 bg-white border border-[#EFE9DD] rounded-lg shadow-2xs z-0"
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        />
                      )}
                      <span className="relative z-1">
                        {st === 'QUALITY' ? '벌꿀 등급제' : st === 'TREND' ? '수확 추이' : '개화 채밀 예측'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {harvestSubTab === 'QUALITY' && <HoneyQualityGradeCard harvests={harvests} />}
              {harvestSubTab === 'TREND' && <HarvestAnalyticsChart harvests={harvests} />}
              {harvestSubTab === 'FORECAST' && (
                <HarvestForecastChart
                  harvests={harvests}
                  colonies={colonies}
                  estimatedBloomDate={apiary?.estimatedBloomDate}
                />
              )}
            </motion.div>
          )}

          {activeSegment === 'CALENDAR' && (
            <motion.div
              key="seg-calendar"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="space-y-3"
            >
              <div className="flex items-center justify-between border-b border-[#EFE9DD] pb-2">
                <span className="text-xs font-bold text-stone-700">D-40 육성 핵심 일정</span>
                <button
                  onClick={() => onNavigateTab('reverse-calendar')}
                  className="text-xs font-bold text-[#8C5824] flex items-center gap-1"
                >
                  <span>전체 보기</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-2">
                {tasks.slice(0, 4).map((task) => (
                  <div
                    key={task.id}
                    className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#EFE9DD] flex items-center justify-between text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-black px-1.5 py-0.2 rounded bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]">
                          {task.daysBeforeBloom < 0 ? `D+${Math.abs(task.daysBeforeBloom)}` : `D-${task.daysBeforeBloom}`}
                        </span>
                        <strong className="text-stone-900">{task.title}</strong>
                      </div>
                      <p className="text-[11px] text-stone-500 font-medium">{task.targetDate} · {task.description}</p>
                    </div>

                    <button
                      onClick={() => onToggleTaskComplete?.(task.id)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        task.isCompleted
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      {task.isCompleted ? '완료됨' : '완료하기'}
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Colony Detail Popup Modal (With Live Cam & QR Integration) */}
      <AnimatePresence>
        {selectedColonyForPopup && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white/95 backdrop-blur-md rounded-3xl max-w-md w-full p-5 space-y-4 shadow-2xl border border-[#EFE9DD]"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-2xl bg-[#FAF1E3] border border-[#F0DCB8] text-[#8C5824] flex items-center justify-center font-black">
                    {selectedColonyForPopup.colonyNumber}
                  </div>
                  <div>
                    <h3 className="font-black text-stone-900 text-base">
                      {selectedColonyForPopup.colonyNumber}번 벌통 상세 정보
                    </h3>
                    <p className="text-[11px] text-stone-500 font-medium">
                      {selectedColonyForPopup.boxType} · {selectedColonyForPopup.species}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedColonyForPopup(null)}
                  className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 4 Core Frames Stat Grid */}
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="p-2.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD]">
                  <span className="text-[10px] text-stone-400 block font-medium">총 소비</span>
                  <strong className="font-extrabold text-stone-900">{selectedColonyForPopup.frameCount}매</strong>
                </div>
                <div className="p-2.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD]">
                  <span className="text-[10px] text-stone-400 block font-medium">착봉</span>
                  <strong className="font-extrabold text-stone-900">{selectedColonyForPopup.beeFrames}매</strong>
                </div>
                <div className="p-2.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD]">
                  <span className="text-[10px] text-stone-400 block font-medium">봉개판</span>
                  <strong className="font-extrabold text-stone-900">{selectedColonyForPopup.broodFrames}장</strong>
                </div>
                <div className="p-2.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD]">
                  <span className="text-[10px] text-stone-400 block font-medium">저밀판</span>
                  <strong className="font-extrabold text-stone-900">{selectedColonyForPopup.honeyFrames}장</strong>
                </div>
              </div>

              {/* Quick Actions: Live Cam & Inspection */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    const num = selectedColonyForPopup.colonyNumber;
                    setSelectedColonyForPopup(null);
                    onOpenLiveCam?.(num);
                  }}
                  className="py-2 px-3 rounded-xl bg-[#FAF1E3] hover:bg-[#F3E6D0] text-[#8C5824] border border-[#F0DCB8] text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Video className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                  <span>실시간 모니터링</span>
                </button>

                <button
                  onClick={() => {
                    const num = selectedColonyForPopup.colonyNumber;
                    setSelectedColonyForPopup(null);
                    onOpenInspectionModal(num);
                  }}
                  className="py-2 px-3 rounded-xl bg-[#8C5824] hover:bg-[#72451A] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <span>3탭 장갑 내검</span>
                </button>
              </div>

              {/* Status Summary Pill */}
              <div className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD] text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-stone-400 font-medium">여왕벌 상태</span>
                  <strong className="text-stone-800">{selectedColonyForPopup.queenStatus}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400 font-medium">왕대 형성</span>
                  <strong className="text-stone-800">{selectedColonyForPopup.queenCellType} ({selectedColonyForPopup.queenCellCount}개)</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400 font-medium">화분 저장</span>
                  <strong className="text-stone-800">{selectedColonyForPopup.pollenFrames}장</strong>
                </div>
              </div>

              {/* Recent Inspection Record if available */}
              {popupColonyInspections.length > 0 && (
                <div className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD] text-xs space-y-1">
                  <div className="flex items-center justify-between text-stone-500 font-bold">
                    <span>최근 내검 ({popupColonyInspections[0].date})</span>
                    <span>{popupColonyInspections[0].temperature}℃ {popupColonyInspections[0].weather}</span>
                  </div>
                  <p className="text-stone-600 font-medium text-[11px] leading-relaxed">
                    {popupColonyInspections[0].notes || '정기 내검 완료'}
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Weather Forecast Modal */}
      <AnimatePresence>
        {showWeatherModal && (
          <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white/95 backdrop-blur-md rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-xl border border-[#EFE9DD]"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="font-black text-stone-900 text-base">봉장 내검 기상</h3>
                <button
                  onClick={() => setShowWeatherModal(false)}
                  className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <WeatherTrendChart apiary={apiary} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
