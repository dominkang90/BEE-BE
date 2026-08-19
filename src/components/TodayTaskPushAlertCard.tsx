import React, { useState, useMemo } from 'react';
import { ReverseCalendarTask } from '../types/beekeeping';
import { 
  BellRing, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Calendar, 
  ChevronRight, 
  Sparkles, 
  X, 
  BookOpen, 
  ArrowRight, 
  Flame, 
  ShieldAlert 
} from 'lucide-react';
import { motion } from 'motion/react';

interface TodayTaskPushAlertCardProps {
  tasks: ReverseCalendarTask[];
  onToggleTaskComplete?: (taskId: string) => void;
  onOpenInspectionModal: (colonyNumber?: number) => void;
  onNavigateTab: (tab: string) => void;
}

export const TodayTaskPushAlertCard: React.FC<TodayTaskPushAlertCardProps> = ({
  tasks,
  onToggleTaskComplete,
  onOpenInspectionModal,
  onNavigateTab,
}) => {
  const [isDismissed, setIsDismissed] = useState(false);
  const [completedAnimationId, setCompletedAnimationId] = useState<string | null>(null);

  // Get current date string: YYYY-MM-DD
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  // Filter tasks that are due today or overdue & uncompleted
  const todayTasks = useMemo(() => {
    // 1. Strict match: targetDate === today
    const exactToday = tasks.filter((t) => !t.isCompleted && t.targetDate === todayStr);
    if (exactToday.length > 0) return exactToday;

    // 2. Fallback: tasks due on or before today that remain uncompleted, prioritized by CRITICAL importance
    const overdueOrToday = tasks.filter((t) => !t.isCompleted && t.targetDate <= todayStr);
    if (overdueOrToday.length > 0) {
      return overdueOrToday.sort((a, b) => {
        if (a.importance === 'CRITICAL') return -1;
        if (b.importance === 'CRITICAL') return 1;
        return a.targetDate.localeCompare(b.targetDate);
      });
    }

    // 3. If in simulation/preview and all historical are done, pick the nearest upcoming uncompleted critical task
    const nearestCritical = tasks.filter((t) => !t.isCompleted);
    return nearestCritical.slice(0, 1);
  }, [tasks, todayStr]);

  const primaryTask = todayTasks[0];

  if (!primaryTask || isDismissed) {
    return null;
  }

  const handleComplete = (taskId: string) => {
    setCompletedAnimationId(taskId);
    setTimeout(() => {
      onToggleTaskComplete?.(taskId);
      setCompletedAnimationId(null);
    }, 400);
  };

  const isExactToday = primaryTask.targetDate === todayStr;
  const isOverdue = primaryTask.targetDate < todayStr;

  return (
    <motion.div 
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0 }}
      className="relative overflow-hidden rounded-3xl bg-white text-stone-900 p-4 sm:p-5 shadow-xs border border-[#F0DCB8] bg-gradient-to-br from-[#FFFDF9] via-white to-[#FAF4EB]"
    >
      {/* Push Header Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-stone-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-2xl bg-[#FAF1E3] border border-[#F0DCB8] text-amber-900 flex items-center justify-center font-black">
            <BellRing className="w-4 h-4 text-amber-800" />
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-extrabold text-amber-950">
                금일 권장 작업 알림
              </span>
              <span className="text-[10px] bg-[#FAEDE0] text-[#8C4A1D] border border-[#F2DAC6] font-bold px-2 py-0.5 rounded-full">
                {isExactToday ? 'D-Day 오늘 마감' : isOverdue ? '미완료 작업 권장' : '우선 작업'}
              </span>
            </div>
            <span className="text-[11px] text-stone-400 font-medium">
              목표일자: {primaryTask.targetDate}
            </span>
          </div>
        </div>

        {/* Dismiss Button */}
        <button
          onClick={() => setIsDismissed(true)}
          className="text-stone-400 hover:text-stone-700 p-1.5 rounded-xl hover:bg-stone-100 transition cursor-pointer"
          title="알림 닫기"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Push Main Content */}
      <div className="py-3 space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-stone-900 flex items-center gap-2">
            <span>{primaryTask.title}</span>
          </h3>
          <div className="flex items-center gap-1.5 self-start sm:self-auto shrink-0">
            <span className="text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-md">
              {primaryTask.category}
            </span>
            <span className="text-[10px] font-bold bg-stone-100 text-stone-700 px-2 py-0.5 rounded-md">
              {primaryTask.importance === 'CRITICAL' ? '필수 조치' : '높음'}
            </span>
          </div>
        </div>

        <p className="text-xs sm:text-[13px] text-stone-600 leading-relaxed break-keep font-medium">
          {primaryTask.description}
        </p>

        {/* RDA Grounding Guideline Citation */}
        <div className="flex items-center gap-2 bg-[#FAF7F2] border border-[#EFE9DD] rounded-2xl px-3 py-2 text-xs text-stone-700">
          <BookOpen className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          <span className="truncate text-[11px]">
            <strong>농진청 015 표준:</strong> {primaryTask.rdaReference}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-stone-100">
        <div className="text-[11px] text-stone-400 flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-stone-400" />
          <span>채밀군 육성 시기를 놓치면 주 밀원기 외역 일벌 수가 급감합니다.</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <button
            onClick={() => onNavigateTab('calendar')}
            className="flex-1 sm:flex-none text-xs font-semibold text-stone-700 hover:text-stone-900 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 transition cursor-pointer whitespace-nowrap"
          >
            역산표 보기
          </button>

          <button
            onClick={() => onOpenInspectionModal(1)}
            className="flex-1 sm:flex-none text-xs font-bold text-stone-900 bg-[#FAF1E3] hover:bg-[#F3E6D0] border border-[#F0DCB8] px-3 py-1.5 rounded-xl transition cursor-pointer shadow-2xs active:scale-95 whitespace-nowrap flex items-center justify-center gap-1"
          >
            <span>🧤 내검 입력</span>
          </button>

          <button
            onClick={() => handleComplete(primaryTask.id)}
            disabled={completedAnimationId === primaryTask.id}
            className={`flex-1 sm:flex-none text-xs font-bold px-3.5 py-1.5 rounded-xl transition cursor-pointer shadow-2xs active:scale-95 whitespace-nowrap flex items-center justify-center gap-1.5 ${
              completedAnimationId === primaryTask.id
                ? 'bg-emerald-600 text-white'
                : 'bg-amber-500 hover:bg-amber-400 text-stone-950'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{completedAnimationId === primaryTask.id ? '완료됨 ✓' : '작업 완료'}</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};
