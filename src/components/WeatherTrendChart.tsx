import React from 'react';
import { Apiary, ApiaryWeather, DailyWeatherRecord } from '../types/beekeeping';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  ReferenceLine
} from 'recharts';
import { 
  Thermometer, 
  Info,
  SunMedium
} from 'lucide-react';
import { motion } from 'motion/react';

interface WeatherTrendChartProps {
  apiary?: Apiary;
  weather?: ApiaryWeather;
}

const DEFAULT_FALLBACK_7DAYS: DailyWeatherRecord[] = [
  { date: '2026-08-13', dayLabel: '8/13', temperature: 24.2, tempMin: 18.5, tempMax: 27.8, condition: '맑음', windSpeed: 1.8, suitability: 'OPTIMAL' },
  { date: '2026-08-14', dayLabel: '8/14', temperature: 25.1, tempMin: 19.2, tempMax: 29.0, condition: '맑음', windSpeed: 2.3, suitability: 'OPTIMAL' },
  { date: '2026-08-15', dayLabel: '8/15', temperature: 23.8, tempMin: 18.0, tempMax: 26.5, condition: '구름조금', windSpeed: 3.1, suitability: 'OPTIMAL' },
  { date: '2026-08-16', dayLabel: '8/16', temperature: 21.5, tempMin: 17.1, tempMax: 24.2, condition: '흐림', windSpeed: 2.8, suitability: 'ACCEPTABLE' },
  { date: '2026-08-17', dayLabel: '8/17', temperature: 19.8, tempMin: 15.6, tempMax: 22.4, condition: '비/강풍', windSpeed: 4.6, suitability: 'POOR' },
  { date: '2026-08-18', dayLabel: '8/18', temperature: 22.0, tempMin: 16.8, tempMax: 25.3, condition: '맑음', windSpeed: 2.1, suitability: 'OPTIMAL' },
  { date: '2026-08-19', dayLabel: '8/19(오늘)', temperature: 24.0, tempMin: 18.2, tempMax: 28.1, condition: '맑음', windSpeed: 1.9, suitability: 'OPTIMAL' },
];

export const WeatherTrendChart: React.FC<WeatherTrendChartProps> = ({ apiary, weather }) => {
  const targetWeather = weather || apiary?.weather;
  const data: DailyWeatherRecord[] = (targetWeather?.recent7Days && targetWeather.recent7Days.length > 0)
    ? targetWeather.recent7Days
    : DEFAULT_FALLBACK_7DAYS;

  // Calculate summary metrics
  const temps = data.map((d) => d.temperature);
  const avgTemp = (temps.reduce((sum, t) => sum + t, 0) / Math.max(1, temps.length)).toFixed(1);
  const maxTemp = Math.max(...temps).toFixed(1);
  const minTemp = Math.min(...temps).toFixed(1);
  const optimalDays = data.filter((d) => d.suitability === 'OPTIMAL').length;

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item: DailyWeatherRecord = payload[0].payload;
      return (
        <div className="bg-white/95 backdrop-blur-md border border-[#EFE9DD] rounded-xl p-2.5 shadow-lg text-xs space-y-1 min-w-[150px]">
          <div className="flex items-center justify-between border-b border-stone-100 pb-1">
            <span className="font-extrabold text-stone-900">{item.dayLabel}</span>
            <span className="text-[10px] bg-[#FAF1E3] text-[#8C5824] px-1.5 py-0.2 rounded font-bold border border-[#F0DCB8]">
              {item.suitability === 'OPTIMAL' ? '내검 최적' : '주의'}
            </span>
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <span className="text-stone-400 font-medium">평균 기온:</span>
            <span className="font-black text-stone-900">{item.temperature} ℃</span>
          </div>

          <div className="flex items-center justify-between text-[11px] text-stone-500 font-medium">
            <span>날씨 / 풍속:</span>
            <span>{item.condition} ({item.windSpeed}m/s)</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div layout className="space-y-3.5">
      {/* Header with Title & Quick Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#EFE9DD]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-[#FAF1E3] border border-[#F0DCB8] text-[#8C5824] flex items-center justify-center font-bold">
            <SunMedium className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black text-stone-900">
              최근 7일간 봉장 기온 추이
            </h3>
            <p className="text-[11px] text-stone-500 font-medium">
              RDA 권장 내검 대역: 16℃ ~ 30℃
            </p>
          </div>
        </div>

        {/* 7-Day Quick Stats */}
        <div className="flex items-center gap-1.5 text-xs self-start sm:self-auto">
          <div className="bg-[#FAF8F5] px-2.5 py-1 rounded-xl border border-[#EFE9DD]">
            <span className="text-[10px] text-stone-400 block font-medium">7일 평균</span>
            <span className="font-extrabold text-stone-900">{avgTemp}℃</span>
          </div>
          <div className="bg-[#FAF8F5] px-2.5 py-1 rounded-xl border border-[#EFE9DD]">
            <span className="text-[10px] text-stone-400 block font-medium">최저/최고</span>
            <span className="font-bold text-stone-700">{minTemp}/{maxTemp}℃</span>
          </div>
          <div className="bg-[#FAF1E3] px-2.5 py-1 rounded-xl border border-[#F0DCB8]">
            <span className="text-[10px] text-[#8C5824] block font-medium">최적일수</span>
            <span className="font-black text-[#8C5824]">{optimalDays}/7일</span>
          </div>
        </div>
      </div>

      {/* Line Chart Area */}
      <motion.div layout className="h-44 w-full pt-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F0EAE1" vertical={false} />
            <ReferenceLine y={30} stroke="#f59e0b" strokeDasharray="3 3" strokeWidth={1} />
            <ReferenceLine y={16} stroke="#10b981" strokeDasharray="3 3" strokeWidth={1} />
            <XAxis dataKey="dayLabel" tick={{ fontSize: 11, fill: '#78716c' }} axisLine={false} tickLine={false} />
            <YAxis domain={[10, 35]} tick={{ fontSize: 10, fill: '#78716c' }} axisLine={false} tickLine={false} unit="℃" width={32} />
            <Tooltip content={<CustomTooltip />} />
            <Line 
              type="monotone" 
              dataKey="temperature" 
              name="기온" 
              stroke="#8C5824" 
              strokeWidth={2.5} 
              dot={{ r: 3.5, fill: '#8C5824', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 5, fill: '#8C5824', strokeWidth: 2, stroke: '#fff' }} 
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Advisory Note */}
      <div className="flex items-center gap-1.5 text-[11px] text-stone-600 bg-[#FAF8F5] p-2.5 rounded-xl border border-[#EFE9DD]">
        <Info className="w-3.5 h-3.5 text-[#8C5824] shrink-0" />
        <span className="truncate">
          <strong className="text-stone-900">농진청 기술 지침:</strong> 외기온 16℃ 이상 시 육아 보온 안전 및 내검 최적
        </span>
      </div>
    </motion.div>
  );
};
