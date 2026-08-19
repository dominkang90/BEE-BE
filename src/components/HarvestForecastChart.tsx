import React, { useState, useMemo } from 'react';
import { Colony, HarvestRecord } from '../types/beekeeping';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Bar, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from 'recharts';
import { 
  Sparkles, 
  TrendingUp, 
  Sliders,
  Flower2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HarvestForecastChartProps {
  harvests?: HarvestRecord[];
  colonies?: Colony[];
  totalColonies?: number;
  superColoniesCount?: number;
  estimatedBloomDate?: string;
  bloomDate?: string;
}

type ScenarioType = 'conservative' | 'standard' | 'optimized';

export const HarvestForecastChart: React.FC<HarvestForecastChartProps> = ({
  harvests = [],
  colonies = [],
  totalColonies = 8,
  superColoniesCount = 6,
  estimatedBloomDate,
  bloomDate,
}) => {
  const [scenario, setScenario] = useState<ScenarioType>('standard');
  const activeColoniesCount = colonies.length > 0 ? colonies.length : totalColonies;
  const targetBloomDate = estimatedBloomDate || bloomDate || '2026-05-10';

  const multiplier = scenario === 'conservative' ? 0.85 : scenario === 'optimized' ? 1.25 : 1.0;

  const forecastData = useMemo(() => {
    return [
      { name: '5월(아까시)', past: 420, expected: Math.round(480 * multiplier), bloom: '5/10 개화' },
      { name: '6월(밤꿀)', past: 180, expected: Math.round(210 * multiplier), bloom: '6/12 개화' },
      { name: '7월(잡화꿀)', past: 95, expected: Math.round(110 * multiplier), bloom: '7/05 유밀' },
      { name: '8월(화분)', past: 35, expected: Math.round(45 * multiplier), bloom: '비폴렌' },
    ];
  }, [multiplier]);

  const totalForecastKg = forecastData.reduce((s, d) => s + d.expected, 0);

  const scenarioTabs = [
    { id: 'conservative' as const, label: '보수적 (비/저온)', rate: '-15%' },
    { id: 'standard' as const, label: '표준 (평년 기상)', rate: '기준' },
    { id: 'optimized' as const, label: '최적 (밀원 만개)', rate: '+25%' },
  ];

  return (
    <motion.div layout className="space-y-3.5">
      {/* Header & Scenario Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EFE9DD] pb-2.5">
        <div>
          <div className="flex items-center gap-1.5">
            <h2 className="text-sm font-black text-stone-900">2026 개화기 채밀 예측</h2>
            <span className="text-[10px] bg-[#FAF1E3] text-[#8C5824] px-2 py-0.5 rounded-full font-bold border border-[#F0DCB8]">
              {targetBloomDate} 개화
            </span>
          </div>
          <p className="text-[11px] text-stone-500 font-medium">
            예상 총 수확량: {totalForecastKg}kg ({activeColoniesCount}봉군 기준)
          </p>
        </div>

        {/* Scenario Switcher Pills with Spring Indicator */}
        <div className="flex items-center gap-1 p-1 bg-[#FAF8F5] rounded-xl border border-[#EFE9DD]">
          {scenarioTabs.map((tab) => {
            const isActive = scenario === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setScenario(tab.id)}
                className={`relative px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer select-none ${
                  isActive ? 'text-[#8C5824]' : 'text-stone-400 hover:text-stone-700'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="scenarioTabPill"
                    className="absolute inset-0 bg-[#FAF1E3] border border-[#F0DCB8] rounded-lg shadow-2xs z-0"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-1">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chart Visualizer */}
      <motion.div layout className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={forecastData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F0EAE1" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#78716c' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#78716c' }} axisLine={false} tickLine={false} />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-white/95 backdrop-blur-md border border-[#EFE9DD] rounded-xl p-2.5 shadow-lg text-xs space-y-1">
                      <span className="font-extrabold text-stone-900 block">{label}</span>
                      <div className="text-stone-500 font-medium">전년 실적: {payload[0]?.value}kg</div>
                      <div className="text-[#8C5824] font-bold">2026 예측: {payload[1]?.value}kg</div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="past" fill="#EFE9DD" radius={[6, 6, 0, 0]} barSize={22} name="전년 실적" />
            <Bar dataKey="expected" fill="#EADBCA" radius={[6, 6, 0, 0]} barSize={22} name="2026 예측" />
            <Line type="monotone" dataKey="expected" stroke="#8C5824" strokeWidth={2.5} dot={{ r: 4, fill: '#8C5824' }} />
          </ComposedChart>
        </ResponsiveContainer>
      </motion.div>

      {/* 4-Stat Breakdown Grid */}
      <motion.div layout className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        {forecastData.map((item) => (
          <motion.div
            key={item.name}
            layout
            className="p-2.5 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD] space-y-0.5"
          >
            <div className="flex items-center justify-between text-[10px] text-stone-400 font-medium">
              <span>{item.name.split('(')[0]}</span>
              <span className="text-[#8C5824] font-bold">{item.bloom}</span>
            </div>
            <div className="font-black text-stone-900 text-sm">{item.expected}kg</div>
            <span className="text-[10px] text-stone-400 block font-medium">전년 {item.past}kg 대비</span>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};
