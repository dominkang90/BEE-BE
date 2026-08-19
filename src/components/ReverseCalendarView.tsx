import React, { useState } from 'react';
import { QueenRearingBatch, ReverseCalendarTask } from '../types/beekeeping';
import { 
  Plus, 
  Calendar as CalendarIcon, 
  Check, 
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ReverseCalendarViewProps {
  tasks: ReverseCalendarTask[];
  queenBatches: QueenRearingBatch[];
  estimatedBloomDate: string;
  onToggleTask: (taskId: string) => void;
  onAddQueenBatch: (batch: QueenRearingBatch) => void;
  onSyncGoogleCalendar: () => void;
  hasGoogleToken: boolean;
}

export const ReverseCalendarView: React.FC<ReverseCalendarViewProps> = ({
  tasks,
  queenBatches,
  estimatedBloomDate,
  onToggleTask,
  onAddQueenBatch,
  onSyncGoogleCalendar,
  hasGoogleToken,
}) => {
  const [activeTab, setActiveTab] = useState<'CALENDAR' | 'QUEEN'>('CALENDAR');
  const [showAddBatchModal, setShowAddBatchModal] = useState(false);

  // New Queen Batch Form state
  const [batchName, setBatchName] = useState('2026 춘계 1차 인공왕 양성');
  const [sourceColony, setSourceColony] = useState(1);
  const [builderColony, setBuilderColony] = useState(3);
  const [nucCount, setNucCount] = useState(10);
  const [graftDate, setGraftDate] = useState(new Date().toISOString().split('T')[0]);

  // Bloom difference
  const bloom = new Date(estimatedBloomDate || '2026-05-10');
  const today = new Date();
  const diffDays = Math.ceil((bloom.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  const completedCount = tasks.filter((t) => t.isCompleted).length;
  const progressPct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const handleCreateBatch = () => {
    const newBatch: QueenRearingBatch = {
      id: `batch-${Date.now()}`,
      batchName,
      sourceQueenColony: sourceColony,
      cellBuilderColony: builderColony,
      matingNucCount: nucCount,
      startDate: graftDate,
      currentDay: 1,
      targetAcaciaBloomSync: estimatedBloomDate,
      status: '진행중',
      steps: [
        { day: 0, title: '유충 이충 (Grafting)', description: '부화 1일령 어린 유충을 왕완에 이충', isCompleted: true, weatherCritical: true, actionDate: graftDate },
        { day: 3, title: '인공왕대 수란율 검사', description: '육성군의 로열젤리 급여 및 왕대 완성율 확인', isCompleted: false, weatherCritical: false, actionDate: graftDate },
        { day: 10, title: '왕대 보호기(롤러캡) 장착', description: '처녀여왕벌 출방 직전 왕대 분리 보호', isCompleted: false, weatherCritical: true, actionDate: graftDate },
        { day: 11, title: '교미상(Mating Nuc) 편성 및 왕대 유입', description: '교미상에 봉개왕대 1개씩 유입', isCompleted: false, weatherCritical: true, actionDate: graftDate },
        { day: 16, title: '처녀왕 출방 및 교미 비행 개시', description: '따뜻하고 바람 없는 날(20℃ 이상) 교미 비행', isCompleted: false, weatherCritical: true, actionDate: graftDate },
        { day: 21, title: '신여왕 산란 개시 확인', description: '소비 중앙 규칙적인 일벌알 산란 확인', isCompleted: false, weatherCritical: false, actionDate: graftDate },
      ],
    };
    onAddQueenBatch(newBatch);
    setShowAddBatchModal(false);
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto pb-16">
      {/* 1. Header */}
      <div className="border-b border-[#EFE9DD] pb-3 pt-1 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-stone-900 tracking-tight">
            D-40 역산 & 여왕 육성
          </h1>
          <p className="text-xs text-stone-500 font-medium mt-0.5">
            아까시 개화 D-{diffDays}일 · 작업 달성률 {progressPct}%
          </p>
        </div>
        {activeTab === 'QUEEN' && (
          <button
            onClick={() => setShowAddBatchModal(true)}
            className="bg-[#EADBCA] hover:bg-[#DECDB8] text-stone-900 px-3.5 py-1.5 rounded-2xl text-xs font-extrabold transition cursor-pointer active:scale-95 shadow-2xs flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>배치 등록</span>
          </button>
        )}
      </div>

      {/* 2. Notice Callout */}
      <div className="bg-[#FAF1E3]/90 backdrop-blur-xs border border-[#F0DCB8]/70 rounded-2xl p-3.5 flex items-start gap-2.5 shadow-2xs">
        <div className="w-5 h-5 rounded-full bg-[#8C5824] text-white flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-black">
          !
        </div>
        <p className="text-xs text-[#8C5824] leading-relaxed font-medium">
          농진청 015호 표준에 따라 아까시 개화 40일 전부터 채밀 일벌 양성 주기를 역산해 작업 순서를 제공해요.
        </p>
      </div>

      {/* 3. Segmented Tab Filter */}
      <div className="flex items-center gap-1 p-1 bg-white/80 backdrop-blur-md rounded-2xl border border-[#EFE9DD] shadow-2xs">
        <button
          onClick={() => setActiveTab('CALENDAR')}
          className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'CALENDAR'
              ? 'bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]/80'
              : 'text-stone-400 hover:text-stone-700'
          }`}
        >
          D-40 채밀역산 작업표
        </button>
        <button
          onClick={() => setActiveTab('QUEEN')}
          className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'QUEEN'
              ? 'bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]/80'
              : 'text-stone-400 hover:text-stone-700'
          }`}
        >
          인공 여왕벌 16일 육성 ({queenBatches.length})
        </button>
      </div>

      {/* 4. Main Content Canvas */}
      <AnimatePresence mode="wait">
        {activeTab === 'CALENDAR' ? (
          <motion.div
            key="cal-tab"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-2.5"
          >
            {tasks.map((task) => (
              <div
                key={task.id}
                className="bg-white/90 backdrop-blur-md rounded-3xl p-4 border border-[#EFE9DD] shadow-2xs flex items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-sm text-stone-900">
                      {task.dDayOffset >= 0 ? `D+${task.dDayOffset}` : `D${task.dDayOffset}`}
                    </span>
                    <span className="font-extrabold text-xs text-stone-800">
                      {task.title}
                    </span>
                    <span className="text-[10px] text-stone-400 font-medium">
                      {task.targetDate}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 font-medium leading-relaxed">
                    {task.description}
                  </p>
                </div>
                <button
                  onClick={() => onToggleTask(task.id)}
                  className={`w-8 h-8 rounded-2xl flex items-center justify-center shrink-0 transition cursor-pointer ${
                    task.isCompleted
                      ? 'bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]'
                      : 'bg-[#FAF8F5] border border-[#EFE9DD] text-stone-400 hover:bg-white'
                  }`}
                >
                  <Check className={`w-4 h-4 ${task.isCompleted ? 'stroke-[2.5]' : 'stroke-1'}`} />
                </button>
              </div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="queen-tab"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-3"
          >
            {queenBatches.map((batch) => (
              <div
                key={batch.id}
                className="bg-white/90 backdrop-blur-md rounded-3xl p-5 border border-[#EFE9DD] shadow-2xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-sm text-stone-900">
                    {batch.batchName}
                  </h3>
                  <span className="text-[11px] text-[#8C5824] bg-[#FAF1E3] px-2 py-0.5 rounded-full font-bold">
                    {batch.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  {batch.steps.map((step, idx) => (
                    <div
                      key={`step-${idx}`}
                      className="p-2.5 bg-[#FAF8F5] rounded-xl flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-stone-400">{step.day}일차</span>
                        <span className="font-medium text-stone-800">{step.title}</span>
                      </div>
                      <span className="text-[10px] text-stone-400 font-medium">{step.actionDate}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Queen Batch Modal */}
      <AnimatePresence>
        {showAddBatchModal && (
          <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white/95 backdrop-blur-md rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-xl border border-[#EFE9DD]"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="font-black text-stone-900 text-base">인공 여왕벌 양성 등록</h3>
                <button
                  onClick={() => setShowAddBatchModal(false)}
                  className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">배치명</label>
                  <input
                    type="text"
                    value={batchName}
                    onChange={(e) => setBatchName(e.target.value)}
                    className="w-full bg-[#FAF8F5] p-2.5 rounded-xl border border-[#EFE9DD] font-bold text-stone-900"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-stone-600 font-bold mb-1">원종 모군 번호</label>
                    <input
                      type="number"
                      value={sourceColony}
                      onChange={(e) => setSourceColony(Number(e.target.value))}
                      className="w-full bg-[#FAF8F5] p-2.5 rounded-xl border border-[#EFE9DD] font-bold text-stone-900"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-bold mb-1">육성군 번호</label>
                    <input
                      type="number"
                      value={builderColony}
                      onChange={(e) => setBuilderColony(Number(e.target.value))}
                      className="w-full bg-[#FAF8F5] p-2.5 rounded-xl border border-[#EFE9DD] font-bold text-stone-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-stone-600 font-bold mb-1">이충 시작 일자</label>
                  <input
                    type="date"
                    value={graftDate}
                    onChange={(e) => setGraftDate(e.target.value)}
                    className="w-full bg-[#FAF8F5] p-2.5 rounded-xl border border-[#EFE9DD] font-bold text-stone-900"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-stone-100">
                <button
                  onClick={() => setShowAddBatchModal(false)}
                  className="px-4 py-2 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition cursor-pointer"
                >
                  취소
                </button>
                <button
                  onClick={handleCreateBatch}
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
