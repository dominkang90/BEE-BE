import React, { useState } from 'react';
import { Colony, ReverseCalendarTask, Apiary } from '../types/beekeeping';
import { 
  Bell, 
  X, 
  CheckCircle2, 
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface NotificationItem {
  id: string;
  type: 'SWARM' | 'QUEENLESS' | 'TASK' | 'SENSOR' | 'WEATHER';
  title: string;
  subtitle: string;
  description: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  timestamp: string;
  colonyNumber?: number;
  taskId?: string;
  actionLabel: string;
}

interface NotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  colonies: Colony[];
  tasks: ReverseCalendarTask[];
  apiary: Apiary;
  onOpenInspectionModal: (colonyNumber: number) => void;
  onToggleTaskComplete?: (taskId: string) => void;
  onNavigateTab: (tab: string) => void;
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  isOpen,
  onClose,
  colonies,
  tasks,
  apiary,
  onOpenInspectionModal,
  onToggleTaskComplete,
  onNavigateTab,
}) => {
  const [filterType, setFilterType] = useState<'ALL' | 'COLONIES' | 'TASKS'>('ALL');
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const todayStr = new Date().toISOString().split('T')[0];

  const notifications: NotificationItem[] = [];

  colonies.forEach((c) => {
    if (c.healthStatus === '분봉열발생') {
      notifications.push({
        id: `swarm-${c.id}`,
        type: 'SWARM',
        title: `${c.colonyNumber}번 벌통 분봉열 발생`,
        subtitle: `하단 왕대 ${c.queenCellCount || 5}개 발견`,
        description: '분봉열 해소를 위해 왕대 제거 및 인공 분봉 조치가 필요합니다.',
        severity: 'CRITICAL',
        timestamp: '긴급 점검',
        colonyNumber: c.colonyNumber,
        actionLabel: '내검 기록',
      });
    } else if (c.healthStatus === '여왕망실' || c.queenStatus === '망실의심') {
      notifications.push({
        id: `queenless-${c.id}`,
        type: 'QUEENLESS',
        title: `${c.colonyNumber}번 벌통 여왕벌 이상`,
        subtitle: '산란 중단 또는 변성왕대',
        description: '신여왕 유입 또는 우량 변성왕대 보존이 필요합니다.',
        severity: 'WARNING',
        timestamp: '주의',
        colonyNumber: c.colonyNumber,
        actionLabel: '내검 기록',
      });
    }
  });

  tasks.forEach((t) => {
    if (!t.isCompleted && (t.targetDate === todayStr || (t.targetDate < todayStr && t.importance === 'CRITICAL'))) {
      notifications.push({
        id: `task-${t.id}`,
        type: 'TASK',
        title: `D-40 작업: ${t.title}`,
        subtitle: `목표 일자: ${t.targetDate}`,
        description: t.description,
        severity: t.importance === 'CRITICAL' ? 'CRITICAL' : 'WARNING',
        timestamp: '오늘 예정',
        taskId: t.id,
        actionLabel: '완료 처리',
      });
    }
  });

  const activeNotifications = notifications.filter((n) => !dismissedIds.includes(n.id));

  const filtered = activeNotifications.filter((item) => {
    if (filterType === 'ALL') return true;
    if (filterType === 'COLONIES') return item.type === 'SWARM' || item.type === 'QUEENLESS';
    if (filterType === 'TASKS') return item.type === 'TASK';
    return true;
  });

  const handleDismiss = (id: string) => {
    setDismissedIds((prev) => [...prev, id]);
  };

  const handleAction = (item: NotificationItem) => {
    if (item.colonyNumber) {
      onClose();
      onOpenInspectionModal(item.colonyNumber);
    } else if (item.taskId) {
      onToggleTaskComplete?.(item.taskId);
    } else {
      onClose();
      onNavigateTab('dashboard');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="bg-white/95 backdrop-blur-md rounded-3xl max-w-md w-full shadow-xl border border-[#EFE9DD] overflow-hidden flex flex-col max-h-[85vh]"
      >
        {/* Header */}
        <div className="p-4 border-b border-stone-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-2xl bg-[#FAF1E3] border border-[#F0DCB8] text-[#8C5824] flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-black text-stone-900">통합 알림 센터</h2>
              <p className="text-[11px] text-stone-400 font-medium">
                미확인 알림 {activeNotifications.length}건
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Pills with Spring Indicator */}
        <div className="px-4 py-2 bg-[#FAF8F5] border-b border-[#EFE9DD] flex items-center gap-1.5 text-xs font-semibold">
          {[
            { id: 'ALL' as const, label: `전체 (${activeNotifications.length})` },
            { id: 'COLONIES' as const, label: `봉군 (${activeNotifications.filter((n) => n.type === 'SWARM' || n.type === 'QUEENLESS').length})` },
            { id: 'TASKS' as const, label: `작업 (${activeNotifications.filter((n) => n.type === 'TASK').length})` },
          ].map((item) => {
            const isActive = filterType === item.id;
            return (
              <motion.button
                key={item.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => setFilterType(item.id)}
                className={`relative px-3 py-1 rounded-xl transition-colors cursor-pointer select-none ${
                  isActive ? 'text-[#8C5824]' : 'text-stone-400 hover:text-stone-700'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="notifCenterFilterPill"
                    className="absolute inset-0 bg-[#FAF1E3] border border-[#F0DCB8] rounded-xl shadow-2xs z-0"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}
                <span className="relative z-1">{item.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="py-12 text-center space-y-1.5 text-stone-400">
              <CheckCircle2 className="w-6 h-6 mx-auto text-[#8C5824]" />
              <p className="text-xs font-bold text-stone-700">확인할 긴급 알림이 없습니다</p>
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#EFE9DD] space-y-2 text-xs"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-0.5">
                    <span className="font-extrabold text-stone-900 block">{item.title}</span>
                    <span className="text-[11px] text-stone-500 font-medium">{item.subtitle}</span>
                  </div>
                  <button
                    onClick={() => handleDismiss(item.id)}
                    className="text-stone-300 hover:text-stone-500"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-stone-600 font-medium leading-relaxed">{item.description}</p>
                <div className="flex justify-end pt-1">
                  <button
                    onClick={() => handleAction(item)}
                    className="px-3 py-1.5 rounded-xl bg-[#EADBCA] hover:bg-[#DECDB8] text-stone-900 font-extrabold text-xs transition cursor-pointer"
                  >
                    {item.actionLabel}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
};
