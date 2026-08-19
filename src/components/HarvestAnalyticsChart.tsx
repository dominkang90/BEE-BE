import React, { useState, useMemo } from 'react';
import { HarvestRecord } from '../types/beekeeping';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Bar, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  TrendingUp, 
  PieChart as PieIcon, 
  BarChart3, 
  Award,
  Layers,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HarvestAnalyticsChartProps {
  harvests: HarvestRecord[];
  onOpenAddHarvestModal?: () => void;
}

const HONEY_COLORS: Record<string, string> = {
  '아까시꿀': '#f59e0b',
  '밤꿀': '#8C5824',
  '잡화꿀': '#d97706',
  '화분(비폴렌)': '#10b981',
  '프로폴리스': '#6366f1',
  '로열젤리': '#ec4899',
  '기타': '#78716c',
};

export const HarvestAnalyticsChart: React.FC<HarvestAnalyticsChartProps> = ({ 
  harvests,
  onOpenAddHarvestModal 
}) => {
  const [chartMode, setChartMode] = useState<'monthly' | 'breakdown' | 'efficiency'>('monthly');

  // 1. Process Monthly Aggregated Data
  const monthlyData = useMemo(() => {
    const monthMap: Record<string, {
      monthKey: string;
      label: string;
      totalKg: number;
      bottles: number;
      coloniesCount: number;
      avgPerColony: number;
      '아까시꿀': number;
      '밤꿀': number;
      '잡화꿀': number;
      '화분(비폴렌)': number;
      '프로폴리스': number;
      '로열젤리': number;
    }> = {};

    harvests.forEach((h) => {
      const dateObj = new Date(h.date);
      const monthNum = isNaN(dateObj.getTime()) ? 5 : dateObj.getMonth() + 1;
      const monthKey = `${monthNum}월`;

      if (!monthMap[monthKey]) {
        monthMap[monthKey] = {
          monthKey,
          label: `${monthNum}월`,
          totalKg: 0,
          bottles: 0,
          coloniesCount: 0,
          avgPerColony: 0,
          '아까시꿀': 0,
          '밤꿀': 0,
          '잡화꿀': 0,
          '화분(비폴렌)': 0,
          '프로폴리스': 0,
          '로열젤리': 0,
        };
      }

      monthMap[monthKey].totalKg += h.quantityKg;
      monthMap[monthKey].bottles += h.bottlesCount || Math.round(h.quantityKg / 2.4);
      monthMap[monthKey].coloniesCount = Math.max(monthMap[monthKey].coloniesCount, h.participatingColonies || 1);

      if (h.honeyType in monthMap[monthKey]) {
        (monthMap[monthKey] as any)[h.honeyType] += h.quantityKg;
      }
    });

    const order = ['4월', '5월', '6월', '7월', '8월', '9월'];
    const result = Object.values(monthMap).sort((a, b) => {
      return order.indexOf(a.monthKey) - order.indexOf(b.monthKey);
    });

    result.forEach((item) => {
      item.avgPerColony = Number((item.totalKg / Math.max(1, item.coloniesCount)).toFixed(1));
    });

    return result.length > 0 ? result : [
      { monthKey: '5월', label: '5월(아까시)', totalKg: 480, bottles: 200, coloniesCount: 10, avgPerColony: 48, '아까시꿀': 480, '밤꿀': 0, '잡화꿀': 0, '화분(비폴렌)': 0, '프로폴리스': 0, '로열젤리': 0 },
      { monthKey: '6월', label: '6월(밤꿀)', totalKg: 210, bottles: 88, coloniesCount: 8, avgPerColony: 26.3, '아까시꿀': 0, '밤꿀': 210, '잡화꿀': 0, '화분(비폴렌)': 0, '프로폴리스': 0, '로열젤리': 0 },
      { monthKey: '7월', label: '7월(잡화)', totalKg: 120, bottles: 50, coloniesCount: 6, avgPerColony: 20, '아까시꿀': 0, '밤꿀': 0, '잡화꿀': 120, '화분(비폴렌)': 0, '프로폴리스': 0, '로열젤리': 0 },
    ];
  }, [harvests]);

  // 2. Honey Type Breakdown
  const typeBreakdown = useMemo(() => {
    const map: Record<string, { name: string; totalKg: number; count: number }> = {};
    harvests.forEach((h) => {
      const type = h.honeyType || '아까시꿀';
      if (!map[type]) {
        map[type] = { name: type, totalKg: 0, count: 0 };
      }
      map[type].totalKg += h.quantityKg;
      map[type].count += 1;
    });

    const totalAllKg = Math.max(1, harvests.reduce((s, h) => s + h.quantityKg, 0));

    return Object.values(map)
      .map((item) => ({
        name: item.name,
        value: item.totalKg,
        pct: Math.round((item.totalKg / totalAllKg) * 100),
        color: HONEY_COLORS[item.name] || '#78716c',
      }))
      .sort((a, b) => b.value - a.value);
  }, [harvests]);

  const totalKg = harvests.reduce((sum, h) => sum + h.quantityKg, 0);

  const modeTabs = [
    { id: 'monthly' as const, label: '월별 채밀량', icon: TrendingUp },
    { id: 'breakdown' as const, label: '밀원별 비중', icon: PieIcon },
    { id: 'efficiency' as const, label: '통당 생산성', icon: BarChart3 },
  ];

  return (
    <motion.div layout className="space-y-3.5">
      {/* Chart Header + Fluid Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EFE9DD] pb-2.5">
        <div>
          <h2 className="text-sm font-black text-stone-900">채밀 통계 & 수확 분석</h2>
          <p className="text-[11px] text-stone-500 font-medium">
            시즌 누적 채밀량 {totalKg.toFixed(1)}kg
          </p>
        </div>

        {/* Filter Pills with Spring Layout Indicator */}
        <div className="flex items-center gap-1 p-1 bg-[#FAF8F5] rounded-xl border border-[#EFE9DD] self-start sm:self-auto">
          {modeTabs.map((tab) => {
            const isActive = chartMode === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setChartMode(tab.id)}
                className={`relative px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer select-none flex items-center gap-1 ${
                  isActive ? 'text-[#8C5824]' : 'text-stone-400 hover:text-stone-700'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="harvestChartTabPill"
                    className="absolute inset-0 bg-[#FAF1E3] border border-[#F0DCB8] rounded-lg shadow-2xs z-0"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon className="w-3 h-3 relative z-1" />
                <span className="relative z-1">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Animated Chart Canvas */}
      <AnimatePresence mode="wait">
        {chartMode === 'monthly' && (
          <motion.div
            key="chart-monthly"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EAE1" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#78716c' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#78716c' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white/95 backdrop-blur-md border border-[#EFE9DD] rounded-xl p-2.5 shadow-lg text-xs space-y-1">
                            <span className="font-extrabold text-stone-900 block">{label}</span>
                            <div className="text-amber-800 font-bold">채밀량: {payload[0]?.value} kg</div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="totalKg" fill="#EADBCA" radius={[6, 6, 0, 0]} barSize={28} />
                  <Line type="monotone" dataKey="totalKg" stroke="#8C5824" strokeWidth={2.5} dot={{ r: 4, fill: '#8C5824' }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {chartMode === 'breakdown' && (
          <motion.div
            key="chart-breakdown"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
          >
            <div className="sm:col-span-5 h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={typeBreakdown} cx="50%" cy="50%" innerRadius={38} outerRadius={60} paddingAngle={4} dataKey="value">
                    {typeBreakdown.map((entry) => (
                      <Cell key={`type-${entry.name}`} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <motion.div layout className="sm:col-span-7 space-y-1.5">
              {typeBreakdown.map((item) => (
                <div
                  key={item.name}
                  className="p-2 bg-[#FAF8F5] rounded-xl border border-[#EFE9DD] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="font-extrabold text-stone-900">{item.name}</span>
                  </div>
                  <div className="space-x-1">
                    <strong className="text-stone-800">{item.value}kg</strong>
                    <span className="text-stone-400">({item.pct}%)</span>
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        )}

        {chartMode === 'efficiency' && (
          <motion.div
            key="chart-efficiency"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EAE1" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#78716c' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#78716c' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="avgPerColony" fill="#FAF1E3" stroke="#F0DCB8" radius={[6, 6, 0, 0]} barSize={28} />
                  <Line type="monotone" dataKey="avgPerColony" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: '#10b981' }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
