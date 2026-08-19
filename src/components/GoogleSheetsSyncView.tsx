import React, { useState } from 'react';
import { 
  Colony, 
  HarvestRecord, 
  InspectionRecord, 
  QueenRearingBatch, 
  TreatmentRecord 
} from '../types/beekeeping';
import { 
  FileSpreadsheet, 
  RefreshCw, 
  ExternalLink, 
  Plus, 
  X,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GoogleSheetsSyncViewProps {
  colonies: Colony[];
  inspections: InspectionRecord[];
  harvests: HarvestRecord[];
  treatments: TreatmentRecord[];
  queenBatches: QueenRearingBatch[];
  linkedSheetId: string | null;
  linkedSheetUrl: string | null;
  hasGoogleToken: boolean;
  onLinkSheet: (sheetId: string, url: string) => void;
  onSyncAll: () => Promise<void>;
  onAddHarvest: (harvest: HarvestRecord) => void;
  onLoginGoogle: () => void;
}

type SheetTabId = 'colonies' | 'inspections' | 'harvests' | 'treatments' | 'queens';

export const GoogleSheetsSyncView: React.FC<GoogleSheetsSyncViewProps> = ({
  colonies,
  inspections,
  harvests,
  treatments,
  queenBatches,
  linkedSheetId,
  linkedSheetUrl,
  hasGoogleToken,
  onLinkSheet,
  onSyncAll,
  onAddHarvest,
  onLoginGoogle,
}) => {
  const [activeTab, setActiveTab] = useState<SheetTabId>('colonies');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Harvest creation modal
  const [showHarvestModal, setShowHarvestModal] = useState(false);
  const [harvestType, setHarvestType] = useState<HarvestRecord['honeyType']>('아까시꿀');
  const [harvestQty, setHarvestQty] = useState(48);
  const [harvestColonies, setHarvestColonies] = useState(4);
  const [harvestBrix, setHarvestBrix] = useState(81.2);
  const [harvestColor, setHarvestColor] = useState<HarvestRecord['colorName']>('수백색(Water White)');
  const [harvestNotes, setHarvestNotes] = useState('1+등급 최고급 아까시 생꿀 채밀');

  const handleManualSync = async () => {
    if (!hasGoogleToken) {
      onLoginGoogle();
      return;
    }
    setIsSyncing(true);
    setSyncStatus(null);
    try {
      await onSyncAll();
      setSyncStatus({ type: 'success', text: '5대 양봉 표준 대장이 구글 시트에 실시간 동기화되었습니다.' });
    } catch (e: any) {
      setSyncStatus({ type: 'error', text: `동기화 실패: ${e.message || '오류 발생'}` });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCreateHarvestRecord = () => {
    const newHarv: HarvestRecord = {
      id: `harvest-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      honeyType: harvestType,
      quantityKg: harvestQty,
      bottlesCount: Math.round(harvestQty / 2.4),
      participatingColonies: harvestColonies,
      averageYieldPerColony: Number((harvestQty / (harvestColonies || 1)).toFixed(1)),
      brix: harvestBrix,
      colorName: harvestColor,
      qualityGrade: harvestBrix >= 80 ? '1+등급(프리미엄)' : '1등급(우수)',
      notes: harvestNotes || '농진청 015 표준 규격 채밀',
    };
    onAddHarvest(newHarv);
    setShowHarvestModal(false);
  };

  const sheetTabs = [
    { id: 'colonies' as const, label: `봉군 (${colonies.length})` },
    { id: 'inspections' as const, label: `내검 (${inspections.length})` },
    { id: 'harvests' as const, label: `채밀 (${harvests.length})` },
    { id: 'treatments' as const, label: `방제 (${treatments.length})` },
    { id: 'queens' as const, label: `육성 (${queenBatches.length})` },
  ];

  return (
    <div className="space-y-4 max-w-2xl mx-auto pb-16">
      {/* 1. Header */}
      <div className="border-b border-[#EFE9DD] pb-3 pt-1 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-stone-900 tracking-tight">
            구글 시트 연동 DB
          </h1>
          <p className="text-xs text-stone-500 font-medium mt-0.5">
            농진청 015호 표준 5대 통합 스프레드시트
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {activeTab === 'harvests' && (
            <button
              onClick={() => setShowHarvestModal(true)}
              className="bg-[#EADBCA] hover:bg-[#DECDB8] text-stone-900 px-3 py-1.5 rounded-2xl text-xs font-extrabold transition cursor-pointer active:scale-95 shadow-2xs flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>채밀 등록</span>
            </button>
          )}
          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="bg-[#FAF1E3] hover:bg-[#F3E6D0] text-[#8C5824] border border-[#F0DCB8] px-3 py-1.5 rounded-2xl text-xs font-extrabold transition cursor-pointer active:scale-95 shadow-2xs flex items-center gap-1"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? '동기화 중' : '시트 동기화'}</span>
          </button>
        </div>
      </div>

      {/* 2. Notice Box */}
      <div className="bg-[#FAF1E3]/90 backdrop-blur-xs border border-[#F0DCB8]/70 rounded-2xl p-3.5 flex items-start gap-2.5 shadow-2xs">
        <div className="w-5 h-5 rounded-full bg-[#8C5824] text-white flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-black">
          !
        </div>
        <div className="text-xs text-[#8C5824] leading-relaxed font-medium space-y-1">
          <p>현장에서 기록한 모든 데이터는 표준 구글 시트 탭에 자동 정렬되어 영구 보관돼요.</p>
          {linkedSheetUrl && (
            <a
              href={linkedSheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold underline flex items-center gap-1 mt-0.5"
            >
              연동된 구글 시트 열기 <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>

      {syncStatus && (
        <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#EFE9DD] text-xs text-stone-800 font-medium">
          {syncStatus.text}
        </div>
      )}

      {/* 3. Sheet Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto p-1 bg-white/80 backdrop-blur-md rounded-2xl border border-[#EFE9DD] shadow-2xs scrollbar-none">
        {sheetTabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer select-none text-center ${
                isActive
                  ? 'bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]/80'
                  : 'text-stone-400 hover:text-stone-700'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 4. Sheet Content Canvas */}
      <div className="bg-white/90 backdrop-blur-md rounded-3xl p-4 sm:p-5 border border-[#EFE9DD] shadow-2xs">
        <AnimatePresence mode="wait">
          {activeTab === 'colonies' && (
            <motion.div
              key="tab-colonies"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-2 text-xs"
            >
              {colonies.map((col) => (
                <div key={col.id} className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD] flex items-center justify-between">
                  <div>
                    <span className="font-extrabold text-stone-900">{col.colonyNumber}번 통</span>
                    <span className="text-stone-500 ml-2">{col.boxType} · 착봉 {col.beeFrames}매</span>
                  </div>
                  <span className="text-[11px] bg-[#FAF1E3] text-[#8C5824] px-2 py-0.5 rounded-md font-bold">
                    {col.healthStatus}
                  </span>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'inspections' && (
            <motion.div
              key="tab-inspections"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-2 text-xs"
            >
              {inspections.map((rec) => (
                <div key={rec.id} className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD] space-y-1">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-stone-900">{rec.colonyNumber}번 통 내검 ({rec.date})</span>
                    <span className="text-stone-500">{rec.temperature}℃ {rec.weather}</span>
                  </div>
                  <div className="text-stone-600">
                    착봉 {rec.beeFrames}매 · 육아 {rec.broodFrames}장 · 여왕 {rec.queenStatus}
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'harvests' && (
            <motion.div
              key="tab-harvests"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-2 text-xs"
            >
              {harvests.map((h) => (
                <div key={h.id} className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD] flex items-center justify-between">
                  <div>
                    <span className="font-extrabold text-stone-900">{h.honeyType}</span>
                    <span className="text-stone-500 ml-2">{h.quantityKg}kg ({h.date})</span>
                  </div>
                  <span className="text-[11px] bg-[#FAF1E3] text-[#8C5824] px-2 py-0.5 rounded-md font-bold">
                    {h.brix}°Bx ({h.qualityGrade})
                  </span>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'treatments' && (
            <motion.div
              key="tab-treatments"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-2 text-xs"
            >
              {treatments.map((tr) => (
                <div key={tr.id} className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD] space-y-1">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-stone-900">{tr.type} ({tr.date})</span>
                    <span className="text-stone-500">{tr.chemicalCategory}</span>
                  </div>
                  <p className="text-stone-600">{tr.details}</p>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'queens' && (
            <motion.div
              key="tab-queens"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-2 text-xs"
            >
              {queenBatches.map((qb) => (
                <div key={qb.id} className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD] flex items-center justify-between">
                  <div>
                    <span className="font-extrabold text-stone-900">{qb.batchName}</span>
                    <span className="text-stone-500 ml-2">모군 {qb.sourceQueenColony}번</span>
                  </div>
                  <span className="text-[11px] bg-[#FAF1E3] text-[#8C5824] px-2 py-0.5 rounded-md font-bold">
                    {qb.status}
                  </span>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Harvest Modal */}
      <AnimatePresence>
        {showHarvestModal && (
          <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white/95 backdrop-blur-md rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-xl border border-[#EFE9DD]"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="font-black text-stone-900 text-base">채밀 및 품질 등록</h3>
                <button
                  onClick={() => setShowHarvestModal(false)}
                  className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">밀원 종류</label>
                  <select
                    value={harvestType}
                    onChange={(e) => setHarvestType(e.target.value as any)}
                    className="w-full bg-[#FAF8F5] p-2.5 rounded-xl border border-[#EFE9DD] font-bold text-stone-900"
                  >
                    <option value="아까시꿀">아까시꿀</option>
                    <option value="밤꿀">밤꿀</option>
                    <option value="잡화꿀">잡화꿀 (야생화)</option>
                    <option value="화분(비폴렌)">화분 (비폴렌)</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-stone-600 font-bold mb-1">총 채밀량 (kg)</label>
                    <input
                      type="number"
                      value={harvestQty}
                      onChange={(e) => setHarvestQty(Number(e.target.value))}
                      className="w-full bg-[#FAF8F5] p-2.5 rounded-xl border border-[#EFE9DD] font-bold text-stone-900"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-bold mb-1">당도 (°Brix)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={harvestBrix}
                      onChange={(e) => setHarvestBrix(Number(e.target.value))}
                      className="w-full bg-[#FAF8F5] p-2.5 rounded-xl border border-[#EFE9DD] font-bold text-stone-900"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-stone-100">
                <button
                  onClick={() => setShowHarvestModal(false)}
                  className="px-4 py-2 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition cursor-pointer"
                >
                  취소
                </button>
                <button
                  onClick={handleCreateHarvestRecord}
                  className="px-4 py-2 rounded-2xl bg-[#EADBCA] hover:bg-[#DECDB8] text-stone-900 text-xs font-extrabold transition cursor-pointer"
                >
                  등록하기
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
