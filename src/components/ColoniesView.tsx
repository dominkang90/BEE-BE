import React, { useState, useMemo } from 'react';
import { Colony, InspectionRecord } from '../types/beekeeping';
import { ColonyInspectionTimeline } from './ColonyInspectionTimeline';
import { HiveVisualIconCard } from './HiveVisualIconCard';
import { 
  Plus, 
  Search, 
  LayoutGrid, 
  List, 
  X,
  Sliders,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ColoniesViewProps {
  colonies: Colony[];
  inspections: InspectionRecord[];
  onOpenInspectionModal: (colonyNumber: number) => void;
  onAddColony: (colony: Colony) => void;
  onUpdateColony: (colony: Colony) => void;
  onOpenLiveCam?: (colonyNumber: number) => void;
}

export const ColoniesView: React.FC<ColoniesViewProps> = ({
  colonies,
  inspections,
  onOpenInspectionModal,
  onAddColony,
  onUpdateColony,
  onOpenLiveCam,
}) => {
  const [viewMode, setViewMode] = useState<'GRID' | 'BAR'>('GRID');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [expandedColonyId, setExpandedColonyId] = useState<string | null>(null);
  const [selectedColonyForDetail, setSelectedColonyForDetail] = useState<Colony | null>(null);

  // New Colony state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newColonyNumber, setNewColonyNumber] = useState<number>(colonies.length + 1);
  const [newSpecies, setNewSpecies] = useState<'서양종(이탈리안)' | '서양종(카니올란)' | '토종벌(동양종)'>('서양종(이탈리안)');
  const [newBoxType, setNewBoxType] = useState<'단상(1층)' | '계상(2층)' | '3단계상'>('단상(1층)');
  const [newFrameCount, setNewFrameCount] = useState<number>(6);
  const [newBeeFrames, setNewBeeFrames] = useState<number>(5);

  const superCount = colonies.filter((c) => c.boxType.includes('계상')).length;
  const swarmCount = colonies.filter((c) => c.healthStatus === '분봉열발생').length;
  const queenlessCount = colonies.filter((c) => c.healthStatus === '여왕망실' || c.queenStatus === '망실의심').length;
  const healthyCount = colonies.filter((c) => c.healthStatus === '건강강군').length;

  const filteredColonies = useMemo(() => {
    return colonies.filter((c) => {
      const matchesSearch = c.colonyNumber.toString().includes(searchTerm) || c.notes?.includes(searchTerm);
      if (filterStatus === 'ALL') return matchesSearch;
      if (filterStatus === 'SUPER') return matchesSearch && c.boxType.includes('계상');
      if (filterStatus === 'SWARM') return matchesSearch && c.healthStatus === '분봉열발생';
      if (filterStatus === 'QUEENLESS') return matchesSearch && (c.healthStatus === '여왕망실' || c.queenStatus === '망실의심');
      if (filterStatus === 'STRONG') return matchesSearch && c.healthStatus === '건강강군';
      return matchesSearch;
    });
  }, [colonies, filterStatus, searchTerm]);

  const toggleExpandColony = (id: string) => {
    setExpandedColonyId((prev) => (prev === id ? null : id));
  };

  const handleCreateColony = () => {
    const newCol: Colony = {
      id: `colony-${newColonyNumber}`,
      colonyNumber: newColonyNumber,
      species: newSpecies,
      boxType: newBoxType,
      frameCount: newFrameCount,
      beeFrames: newBeeFrames,
      broodFrames: 3,
      honeyFrames: 2,
      pollenFrames: 1,
      queenStatus: '정상확인',
      queenCellCount: 0,
      queenCellType: '없음',
      healthStatus: '건강강군',
      notes: '신규 입식 봉군',
      updatedAt: new Date().toISOString().split('T')[0],
    };
    onAddColony(newCol);
    setShowAddModal(false);
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto pb-16">
      {/* 1. Header (Exact design system) */}
      <div className="border-b border-[#EFE9DD] pb-3 pt-1 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-stone-900 tracking-tight">
            봉군 대장 관리
          </h1>
          <p className="text-xs text-stone-500 font-medium mt-0.5">
            총 {colonies.length}통 · 계상 {superCount} · 정상 {healthyCount}
          </p>
        </div>
        <button
          onClick={() => {
            setNewColonyNumber(colonies.length + 1);
            setShowAddModal(true);
          }}
          className="bg-[#EADBCA] hover:bg-[#DECDB8] text-stone-900 px-3.5 py-1.5 rounded-2xl text-xs font-extrabold transition cursor-pointer active:scale-95 shadow-2xs flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>벌통 추가</span>
        </button>
      </div>

      {/* 2. Compact Filter & Search Bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="벌통 번호 검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-2 bg-white/90 backdrop-blur-md rounded-2xl border border-[#EFE9DD] text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#DECDB8]"
          />
        </div>

        {/* View Toggle (Grid / Bar) */}
        <div className="flex items-center p-1 bg-white/90 rounded-2xl border border-[#EFE9DD] shrink-0">
          <button
            onClick={() => setViewMode('GRID')}
            className={`p-1.5 rounded-xl transition cursor-pointer ${
              viewMode === 'GRID' ? 'bg-[#FAF1E3] text-[#8C5824]' : 'text-stone-400'
            }`}
            title="아이콘 그리드"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setViewMode('BAR')}
            className={`p-1.5 rounded-xl transition cursor-pointer ${
              viewMode === 'BAR' ? 'bg-[#FAF1E3] text-[#8C5824]' : 'text-stone-400'
            }`}
            title="1줄 바형 목록"
          >
            <List className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 3. Filter Chips (Blush Pill style) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'ALL', label: '전체' },
          { id: 'SUPER', label: `계상(${superCount})` },
          { id: 'SWARM', label: `분봉열(${swarmCount})` },
          { id: 'QUEENLESS', label: `무왕군(${queenlessCount})` },
          { id: 'STRONG', label: `강군(${healthyCount})` },
        ].map((chip) => (
          <button
            key={chip.id}
            onClick={() => setFilterStatus(chip.id)}
            className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              filterStatus === chip.id
                ? 'bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]'
                : 'bg-white/80 text-stone-500 border border-[#EFE9DD] hover:bg-white'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* 4. Main Colonies Canvas */}
      {viewMode === 'GRID' ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
          {filteredColonies.map((colony) => (
            <HiveVisualIconCard
              key={colony.id}
              colony={colony}
              onClick={() => setSelectedColonyForDetail(colony)}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredColonies.map((colony) => {
            const isExpanded = expandedColonyId === colony.id;
            return (
              <div
                key={colony.id}
                className="bg-white/90 backdrop-blur-md rounded-2xl border border-[#EFE9DD] shadow-2xs overflow-hidden"
              >
                {/* 1-Line Collapsed Bar */}
                <div
                  onClick={() => toggleExpandColony(colony.id)}
                  className="p-3 flex items-center justify-between cursor-pointer hover:bg-stone-50/50 transition"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-stone-900 text-sm">
                      {colony.colonyNumber}번 통
                    </span>
                    <span className="text-[11px] text-stone-500 font-medium">
                      {colony.boxType}
                    </span>
                    <span className="text-[10px] bg-[#FAF1E3] text-[#8C5824] px-2 py-0.5 rounded-full font-bold">
                      {colony.beeFrames}매 착봉
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-stone-600 font-medium">
                      {colony.healthStatus}
                    </span>
                    <ChevronDown className={`w-3.5 h-3.5 text-stone-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </div>
                </div>

                {/* Expanded Details */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-3.5 pb-3.5 pt-1 border-t border-stone-100 text-xs space-y-2"
                    >
                      <div className="grid grid-cols-4 gap-2 text-center text-stone-600">
                        <div className="p-2 bg-[#FAF8F5] rounded-xl">
                          <span className="text-[10px] text-stone-400 block">총 소비</span>
                          <strong className="text-stone-900">{colony.frameCount}매</strong>
                        </div>
                        <div className="p-2 bg-[#FAF8F5] rounded-xl">
                          <span className="text-[10px] text-stone-400 block">육아판</span>
                          <strong className="text-stone-900">{colony.broodFrames}장</strong>
                        </div>
                        <div className="p-2 bg-[#FAF8F5] rounded-xl">
                          <span className="text-[10px] text-stone-400 block">저밀판</span>
                          <strong className="text-stone-900">{colony.honeyFrames}장</strong>
                        </div>
                        <div className="p-2 bg-[#FAF8F5] rounded-xl">
                          <span className="text-[10px] text-stone-400 block">여왕 상태</span>
                          <strong className="text-stone-900">{colony.queenStatus}</strong>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          onClick={() => setSelectedColonyForDetail(colony)}
                          className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold transition cursor-pointer"
                        >
                          내검 이력
                        </button>
                        <button
                          onClick={() => onOpenInspectionModal(colony.colonyNumber)}
                          className="px-3 py-1.5 rounded-xl bg-[#EADBCA] hover:bg-[#DECDB8] text-stone-900 font-extrabold transition cursor-pointer"
                        >
                          내검 기록
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}

      {/* Colony Detail / History Modal */}
      <AnimatePresence>
        {selectedColonyForDetail && (
          <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white/95 backdrop-blur-md rounded-3xl max-w-md w-full p-5 space-y-4 shadow-xl border border-[#EFE9DD] max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div>
                  <h3 className="font-black text-stone-900 text-base">
                    {selectedColonyForDetail.colonyNumber}번 벌통 상세 대장
                  </h3>
                  <span className="text-xs text-stone-500">{selectedColonyForDetail.species} · {selectedColonyForDetail.boxType}</span>
                </div>
                <button
                  onClick={() => setSelectedColonyForDetail(null)}
                  className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Inspection Timeline */}
              <ColonyInspectionTimeline
                colonyNumber={selectedColonyForDetail.colonyNumber}
                inspections={inspections}
              />

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100">
                <button
                  onClick={() => {
                    const num = selectedColonyForDetail.colonyNumber;
                    setSelectedColonyForDetail(null);
                    onOpenLiveCam?.(num);
                  }}
                  className="px-3.5 py-2 rounded-2xl bg-[#FAF1E3] hover:bg-[#F3E6D0] text-[#8C5824] text-xs font-bold border border-[#F0DCB8] transition cursor-pointer flex items-center gap-1"
                >
                  <span>🎥 실시간 모니터링</span>
                </button>
                <button
                  onClick={() => {
                    const num = selectedColonyForDetail.colonyNumber;
                    setSelectedColonyForDetail(null);
                    onOpenInspectionModal(num);
                  }}
                  className="px-4 py-2 rounded-2xl bg-[#EADBCA] hover:bg-[#DECDB8] text-stone-900 text-xs font-extrabold transition cursor-pointer"
                >
                  3탭 장갑 내검
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Colony Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white/95 backdrop-blur-md rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-xl border border-[#EFE9DD]"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="font-black text-stone-900 text-base">신규 벌통 등록</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">벌통 번호</label>
                  <input
                    type="number"
                    value={newColonyNumber}
                    onChange={(e) => setNewColonyNumber(Number(e.target.value))}
                    className="w-full bg-[#FAF8F5] p-2.5 rounded-xl border border-[#EFE9DD] font-bold text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">품종</label>
                  <select
                    value={newSpecies}
                    onChange={(e) => setNewSpecies(e.target.value as any)}
                    className="w-full bg-[#FAF8F5] p-2.5 rounded-xl border border-[#EFE9DD] font-bold text-stone-900"
                  >
                    <option value="서양종(이탈리안)">서양종 (이탈리안 - 황색)</option>
                    <option value="서양종(카니올란)">서양종 (카니올란 - 흑색)</option>
                    <option value="토종벌(동양종)">토종벌 (동양종/재래봉)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">상태</label>
                  <select
                    value={newBoxType}
                    onChange={(e) => setNewBoxType(e.target.value as any)}
                    className="w-full bg-[#FAF8F5] p-2.5 rounded-xl border border-[#EFE9DD] font-bold text-stone-900"
                  >
                    <option value="단상(1층)">단상 (1층)</option>
                    <option value="계상(2층)">계상 (2층)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-stone-100">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition cursor-pointer"
                >
                  취소
                </button>
                <button
                  onClick={handleCreateColony}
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
