import React, { useState, useMemo } from 'react';
import { HarvestRecord } from '../types/beekeeping';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { 
  Award, 
  Droplets, 
  Sliders,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HoneyQualityGradeCardProps {
  harvests: HarvestRecord[];
  onOpenAddHarvestModal?: () => void;
}

const QUALITY_COLORS: Record<string, string> = {
  '1+등급(프리미엄)': '#8C5824',
  '1등급(우수)': '#10b981',
  '2등급(보통)': '#0284c7',
  '검사전': '#94a3b8',
};

export const HoneyQualityGradeCard: React.FC<HoneyQualityGradeCardProps> = ({
  harvests,
  onOpenAddHarvestModal,
}) => {
  const [selectedGrade, setSelectedGrade] = useState<string | null>(null);

  // Filter honey harvests that have Brix data or standard honey types
  const honeyHarvests = useMemo(() => {
    return harvests.filter((h) => h.honeyType !== '프로폴리스' && h.honeyType !== '로열젤리');
  }, [harvests]);

  // Aggregate quality grade distribution
  const gradeDistribution = useMemo(() => {
    const counts: Record<string, { name: string; totalKg: number; count: number }> = {
      '1+등급(프리미엄)': { name: '1+등급 (프리미엄 80°Bx+)', totalKg: 0, count: 0 },
      '1등급(우수)': { name: '1등급 (우수 완숙 78°Bx+)', totalKg: 0, count: 0 },
      '2등급(보통)': { name: '2등급 (보통 76°Bx+)', totalKg: 0, count: 0 },
    };

    honeyHarvests.forEach((h) => {
      const brix = h.brix ?? 80.0;
      let grade = h.qualityGrade || (brix >= 80.0 ? '1+등급(프리미엄)' : brix >= 78.0 ? '1등급(우수)' : '2등급(보통)');
      if (!counts[grade]) {
        counts[grade] = { name: grade, totalKg: 0, count: 0 };
      }
      counts[grade].totalKg += h.quantityKg;
      counts[grade].count += 1;
    });

    const totalKg = Math.max(1, honeyHarvests.reduce((sum, h) => sum + h.quantityKg, 0));

    return Object.entries(counts).map(([key, val]) => ({
      key,
      name: val.name,
      totalKg: val.totalKg,
      count: val.count,
      pct: Number(((val.totalKg / totalKg) * 100).toFixed(1)),
      fill: QUALITY_COLORS[key] || '#8C5824',
    }));
  }, [honeyHarvests]);

  const filteredHarvests = useMemo(() => {
    if (!selectedGrade) return honeyHarvests;
    return honeyHarvests.filter((h) => {
      const brix = h.brix ?? 80.0;
      const grade = h.qualityGrade || (brix >= 80.0 ? '1+등급(프리미엄)' : brix >= 78.0 ? '1등급(우수)' : '2등급(보통)');
      return grade === selectedGrade;
    });
  }, [honeyHarvests, selectedGrade]);

  const avgBrix = useMemo(() => {
    if (honeyHarvests.length === 0) return 80.5;
    const sum = honeyHarvests.reduce((s, h) => s + (h.brix || 80), 0);
    return Number((sum / honeyHarvests.length).toFixed(1));
  }, [honeyHarvests]);

  return (
    <motion.div layout className="space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#EFE9DD] pb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-[#FAF1E3] border border-[#F0DCB8] text-[#8C5824] flex items-center justify-center">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-black text-stone-900">축산물 품질평가원 벌꿀 등급제</h2>
            <p className="text-[11px] text-stone-500 font-medium">
              평균 당도 {avgBrix}°Bx (수분 18.5% 이하)
            </p>
          </div>
        </div>
        {selectedGrade && (
          <button
            onClick={() => setSelectedGrade(null)}
            className="text-[11px] font-bold text-[#8C5824] bg-[#FAF1E3] px-2.5 py-1 rounded-xl border border-[#F0DCB8] transition cursor-pointer"
          >
            전체 보기
          </button>
        )}
      </div>

      {/* Grade Cards with Layout Animation */}
      <motion.div layout className="grid grid-cols-3 gap-2">
        {gradeDistribution.map((item) => {
          const isSelected = selectedGrade === item.key;
          return (
            <motion.button
              key={item.key}
              layout
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              onClick={() => setSelectedGrade((prev) => (prev === item.key ? null : item.key))}
              className={`p-3 rounded-2xl border text-left transition cursor-pointer select-none ${
                isSelected
                  ? 'bg-white/95 border-[#8C5824] ring-2 ring-[#8C5824]/20 shadow-xs'
                  : 'bg-[#FAF8F5]/80 hover:bg-white/90 border-[#EFE9DD]'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-stone-400 font-medium">{item.pct}%</span>
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.fill }} />
              </div>
              <div className="text-xs font-black text-stone-900">{item.key.split('(')[0]}</div>
              <div className="text-[11px] font-extrabold text-stone-700">{item.totalKg.toFixed(1)}kg</div>
            </motion.button>
          );
        })}
      </motion.div>

      {/* Filtered Harvest Items List */}
      <motion.div layout className="space-y-1.5 pt-1 border-t border-stone-100">
        <div className="flex items-center justify-between text-xs font-bold text-stone-600 px-1">
          <span>{selectedGrade ? `${selectedGrade} 채밀 기록` : '최근 채밀 품질 목록'}</span>
          <span className="text-[10px] text-stone-400 font-medium">{filteredHarvests.length}건</span>
        </div>

        <motion.div layout className="space-y-1.5 max-h-48 overflow-y-auto scrollbar-none">
          <AnimatePresence mode="popLayout">
            {filteredHarvests.map((h) => (
              <motion.div
                key={h.id}
                layout
                initial={{ opacity: 0, y: 6, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                className="p-2.5 bg-[#FAF8F5]/90 hover:bg-white/95 rounded-xl border border-[#EFE9DD] flex items-center justify-between text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-stone-900">{h.honeyType}</span>
                    <span className="text-[10px] text-stone-400 font-medium">{h.date}</span>
                  </div>
                  <span className="text-[10px] text-stone-500 font-medium">
                    당도 {h.brix || 80.5}°Bx · 탄소동위원소비 {h.carbonIsotopeRatio || -24.5}‰
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-black text-stone-900 block">{h.quantityKg}kg</span>
                  <span className="text-[10px] text-[#8C5824] bg-[#FAF1E3] px-1.5 py-0.2 rounded-md font-bold inline-block">
                    {h.qualityGrade || '1+등급'}
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};
