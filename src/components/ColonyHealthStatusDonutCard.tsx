import React, { useState, useMemo } from 'react';
import { Colony } from '../types/beekeeping';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip 
} from 'recharts';
import { 
  PieChart as PieChartIcon, 
  CheckCircle2, 
  AlertTriangle, 
  RotateCcw,
  HeartPulse,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ColonyHealthStatusDonutCardProps {
  colonies: Colony[];
  onOpenInspectionModal?: (colonyNumber: number) => void;
  onNavigateTab?: (tab: string) => void;
}

const HEALTH_STATUS_CONFIG: Record<
  string, 
  { label: string; color: string; badgeClass: string }
> = {
  '건강강군': { 
    label: '건강강군', 
    color: '#10b981', 
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200', 
  },
  '보통군': { 
    label: '보통군', 
    color: '#0284c7', 
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200', 
  },
  '약군': { 
    label: '약군(세력미달)', 
    color: '#78716c', 
    badgeClass: 'bg-stone-100 text-stone-700 border-stone-200', 
  },
  '분봉열발생': { 
    label: '분봉열 발생', 
    color: '#f59e0b', 
    badgeClass: 'bg-[#FAF1E3] text-[#8C5824] border-[#F0DCB8]', 
  },
  '여왕망실': { 
    label: '여왕 망실', 
    color: '#9333ea', 
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200', 
  },
  '질병의심': { 
    label: '질병·응애의심', 
    color: '#ef4444', 
    badgeClass: 'bg-red-50 text-red-800 border-red-200', 
  },
};

export const ColonyHealthStatusDonutCard: React.FC<ColonyHealthStatusDonutCardProps> = ({
  colonies,
  onOpenInspectionModal,
  onNavigateTab,
}) => {
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);

  // Group colonies by healthStatus
  const statusSummary = useMemo(() => {
    const counts: Record<string, number> = {
      '건강강군': 0,
      '보통군': 0,
      '약군': 0,
      '분봉열발생': 0,
      '여왕망실': 0,
      '질병의심': 0,
    };

    colonies.forEach((colony) => {
      const status = colony.healthStatus || '보통군';
      if (counts[status] !== undefined) {
        counts[status] += 1;
      } else {
        counts['보통군'] += 1;
      }
    });

    const total = Math.max(1, colonies.length);

    return Object.entries(counts)
      .map(([statusKey, count]) => {
        const config = HEALTH_STATUS_CONFIG[statusKey] || HEALTH_STATUS_CONFIG['보통군'];
        const percentage = Math.round((count / total) * 100);
        return {
          name: config.label,
          statusKey,
          value: count,
          percentage,
          color: config.color,
          badgeClass: config.badgeClass,
        };
      })
      .filter((item) => item.value > 0);
  }, [colonies]);

  // Filter colonies based on active status chip
  const filteredColonies = useMemo(() => {
    if (!selectedStatus) return colonies;
    return colonies.filter((c) => (c.healthStatus || '보통군') === selectedStatus);
  }, [colonies, selectedStatus]);

  const totalHealthyCount = useMemo(() => {
    return colonies.filter((c) => c.healthStatus === '건강강군' || c.healthStatus === '보통군').length;
  }, [colonies]);

  const healthyPercentage = colonies.length > 0 ? Math.round((totalHealthyCount / colonies.length) * 100) : 0;

  return (
    <motion.div 
      layout
      className="space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#EFE9DD] pb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-[#FAF1E3] border border-[#F0DCB8] text-[#8C5824] flex items-center justify-center">
            <HeartPulse className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-black text-stone-900">
              봉군 건강 세력 분포
            </h2>
            <p className="text-[11px] text-stone-500 font-medium">
              전체 {colonies.length}통 중 양호 {healthyPercentage}%
            </p>
          </div>
        </div>

        {selectedStatus && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={() => setSelectedStatus(null)}
            className="flex items-center gap-1 text-[11px] font-bold text-[#8C5824] bg-[#FAF1E3] px-2.5 py-1 rounded-xl border border-[#F0DCB8] transition cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>전체 보기</span>
          </motion.button>
        )}
      </div>

      {/* Main Grid: Chart + Interactive Filter Chips */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Left 5 cols: Donut visualizer */}
        <div className="md:col-span-5 relative flex flex-col items-center justify-center min-h-[160px]">
          <div className="w-full h-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusSummary}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={65}
                  paddingAngle={3}
                  dataKey="value"
                  animationDuration={600}
                >
                  {statusSummary.map((entry) => (
                    <Cell
                      key={`cell-${entry.statusKey}`}
                      fill={entry.color}
                      opacity={selectedStatus === null || selectedStatus === entry.statusKey ? 1 : 0.35}
                      stroke="#ffffff"
                      strokeWidth={2}
                      className="cursor-pointer transition-opacity duration-200"
                      onClick={() => {
                        setSelectedStatus((prev) => (prev === entry.statusKey ? null : entry.statusKey));
                      }}
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white/95 backdrop-blur-md border border-[#EFE9DD] rounded-xl px-2.5 py-1.5 shadow-lg text-xs">
                          <span className="font-extrabold text-stone-900 block">{data.name}</span>
                          <span className="text-[11px] text-stone-600 font-medium">{data.value}통 ({data.percentage}%)</span>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Center text in donut */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
            <span className="text-[10px] text-stone-400 font-medium">관리 봉군</span>
            <span className="text-lg font-black text-stone-900">{colonies.length}통</span>
          </div>
        </div>

        {/* Right 7 cols: Fluid Interactive Filter Pills */}
        <motion.div 
          layout
          className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2"
        >
          {statusSummary.map((item) => {
            const isSelected = selectedStatus === item.statusKey;
            return (
              <motion.button
                key={item.statusKey}
                layout
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                onClick={() => setSelectedStatus((prev) => (prev === item.statusKey ? null : item.statusKey))}
                className={`p-2.5 rounded-2xl border text-left transition cursor-pointer select-none relative overflow-hidden ${
                  isSelected
                    ? 'bg-white/95 border-[#8C5824] ring-2 ring-[#8C5824]/20 shadow-xs'
                    : 'bg-[#FAF8F5]/80 hover:bg-white/90 border-[#EFE9DD]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-[10px] text-stone-400 font-bold">{item.percentage}%</span>
                </div>
                <div className="font-extrabold text-xs text-stone-900">{item.name}</div>
                <div className="text-[11px] text-stone-500 font-medium">{item.value}개 봉군</div>
              </motion.button>
            );
          })}
        </motion.div>
      </div>

      {/* Filtered Colony List with Fluid Layout Animation */}
      <motion.div layout className="space-y-2 pt-1 border-t border-stone-100">
        <div className="flex items-center justify-between text-xs font-bold text-stone-600 px-1">
          <span>
            {selectedStatus ? `${selectedStatus} 목록` : '전체 봉군 목록'} ({filteredColonies.length}통)
          </span>
          <span className="text-[10px] text-stone-400 font-medium">클릭 시 즉시 내검</span>
        </div>

        <motion.div 
          layout
          className="grid grid-cols-1 sm:grid-cols-2 gap-2"
        >
          <AnimatePresence mode="popLayout">
            {filteredColonies.map((col) => {
              const cfg = HEALTH_STATUS_CONFIG[col.healthStatus] || HEALTH_STATUS_CONFIG['보통군'];
              return (
                <motion.div
                  key={col.id}
                  layout
                  initial={{ opacity: 0, scale: 0.92, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, y: -6 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                  onClick={() => onOpenInspectionModal?.(col.colonyNumber)}
                  className="p-3 bg-[#FAF8F5]/90 hover:bg-white/95 backdrop-blur-md rounded-2xl border border-[#EFE9DD] hover:border-[#DECDB8] transition cursor-pointer flex items-center justify-between shadow-2xs group"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-xs text-stone-900">
                        {col.colonyNumber}번 벌통
                      </span>
                      <span className="text-[10px] text-stone-400 font-medium">
                        {col.boxType.split('(')[0]}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500 font-medium">
                      착봉 {col.beeFrames}매 · 봉개 {col.broodFrames}장 · 여왕 {col.queenStatus}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded-lg border font-bold ${cfg.badgeClass}`}>
                      {col.healthStatus}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-stone-300 group-hover:text-stone-700 transition" />
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};
