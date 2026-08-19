import React, { useState, useMemo } from 'react';
import { Colony, Apiary } from '../types/beekeeping';
import { 
  AlertCircle, 
  RefreshCw, 
  X,
  Sliders
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface IoTSensorViewProps {
  colonies: Colony[];
  apiary: Apiary;
  onOpenInspectionModal: (colonyNumber: number) => void;
  onNavigateTab: (tab: string) => void;
}

interface HiveSensorData {
  colonyNumber: number;
  currentTemp: number;
  currentHumidity: number;
  tempBars: number[];
  humidityBars: number[];
  batteryLevel: number;
  status: 'OPTIMAL' | 'WARNING_HIGH' | 'WARNING_LOW' | 'HUMIDITY_HIGH';
  statusLabel: string;
}

export const IoTSensorView: React.FC<IoTSensorViewProps> = ({
  colonies,
  apiary,
  onOpenInspectionModal,
  onNavigateTab,
}) => {
  const [selectedHiveSensor, setSelectedHiveSensor] = useState<HiveSensorData | null>(null);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  const sensorDataList: HiveSensorData[] = useMemo(() => {
    return colonies.map((col) => {
      let baseTemp = 34.8 + ((col.colonyNumber * 17) % 15) / 10 - 0.4;
      let baseHumidity = 58 + ((col.colonyNumber * 23) % 12);

      if (col.healthStatus === '분봉열발생') {
        baseTemp = 36.2;
      } else if (col.healthStatus === '여왕망실' || col.beeFrames <= 3) {
        baseTemp = 33.2;
      }

      // 8 bar simulation for temperature and 8 bar for humidity
      const tempBars = Array.from({ length: 8 }, (_, i) => {
        const factor = Math.sin((i + col.colonyNumber * 1.5) * 0.9) * 0.4 + 0.55;
        return Math.max(0.18, Math.min(1.0, factor));
      });

      const humidityBars = Array.from({ length: 8 }, (_, i) => {
        const factor = Math.cos((i + col.colonyNumber * 1.2) * 0.8) * 0.35 + 0.6;
        return Math.max(0.2, Math.min(1.0, factor));
      });

      let status: HiveSensorData['status'] = 'OPTIMAL';
      let statusLabel = '육아 최적 온습도 유지 중';

      if (baseTemp > 36.0) {
        status = 'WARNING_HIGH';
        statusLabel = '내부 과열 (분봉열/환기 점검)';
      } else if (baseTemp < 33.5) {
        status = 'WARNING_LOW';
        statusLabel = '보온 필요 (착봉 밀도 저하)';
      } else if (baseHumidity > 70) {
        status = 'HUMIDITY_HIGH';
        statusLabel = '고습도 주의 (결로 위험)';
      }

      return {
        colonyNumber: col.colonyNumber,
        currentTemp: Number(baseTemp.toFixed(1)),
        currentHumidity: Math.round(baseHumidity),
        tempBars,
        humidityBars,
        batteryLevel: 92 - (col.colonyNumber % 15),
        status,
        statusLabel,
      };
    });
  }, [colonies, refreshKey]);

  return (
    <div className="space-y-4 max-w-2xl mx-auto pb-12">
      {/* 1. Header (Exact match to design system in image.png) */}
      <div className="border-b border-[#EFE9DD] pb-3 pt-1">
        <h1 className="text-xl font-black text-stone-900 tracking-tight">
          IoT 센서
        </h1>
        <p className="text-xs text-stone-500 font-medium mt-0.5">
          벌통 내부 온습도 모니터링
        </p>
      </div>

      {/* 2. Notice Box (Translucent blush callout) */}
      <div className="bg-[#FAF1E3]/90 backdrop-blur-xs border border-[#F0DCB8]/70 rounded-2xl p-3.5 flex items-start gap-2.5 shadow-2xs">
        <div className="w-5 h-5 rounded-full bg-[#8C5824] text-white flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-black">
          !
        </div>
        <p className="text-xs text-[#8C5824] leading-relaxed font-medium">
          실제 하드웨어 센서가 아직 없어 시뮬레이션 데이터를 보여줘요. 방수·방진 센서 도입은 로드맵 항목이에요.
        </p>
      </div>

      {/* 3. Sensor Cards List (Exact match to design system in image.png) */}
      <div className="space-y-3.5">
        {sensorDataList.map((sensor) => {
          return (
            <motion.div
              key={`sensor-${sensor.colonyNumber}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setSelectedHiveSensor(sensor)}
              className="bg-white/90 backdrop-blur-md rounded-3xl p-5 border border-[#EFE9DD] shadow-2xs hover:border-[#E0D3C1] hover:shadow-xs transition cursor-pointer select-none"
            >
              {/* Card Top: 1번 통 / 35.6°C · 습도 62% */}
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-stone-900">
                  {sensor.colonyNumber}번 통
                </h3>
                <span className="text-xs font-semibold text-stone-700">
                  {sensor.currentTemp}°C · 습도 {sensor.currentHumidity}%
                </span>
              </div>

              {/* Sublabels: 온도 / 습도 */}
              <div className="grid grid-cols-2 gap-4 mt-2 mb-1.5 text-xs text-stone-400 font-medium">
                <div>온도</div>
                <div>습도</div>
              </div>

              {/* Dual Bar Visualizers: Soft blush champagne rounded bars */}
              <div className="grid grid-cols-2 gap-4 items-end h-16 pt-1">
                {/* Temp Bars */}
                <div className="flex items-end gap-1.5 h-full">
                  {sensor.tempBars.map((val, idx) => (
                    <div
                      key={`tbar-${idx}`}
                      className="flex-1 bg-[#EADBCA] hover:bg-[#DBCABA] rounded-xs transition-all duration-300"
                      style={{ height: `${Math.round(val * 100)}%` }}
                    />
                  ))}
                </div>

                {/* Humidity Bars */}
                <div className="flex items-end gap-1.5 h-full">
                  {sensor.humidityBars.map((val, idx) => (
                    <div
                      key={`hbar-${idx}`}
                      className="flex-1 bg-[#EADBCA] hover:bg-[#DBCABA] rounded-xs transition-all duration-300"
                      style={{ height: `${Math.round(val * 100)}%` }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Sensor Detail Modal Popup */}
      <AnimatePresence>
        {selectedHiveSensor && (
          <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white/95 backdrop-blur-md rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-xl border border-[#EFE9DD]"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="font-black text-stone-900 text-base">
                  {selectedHiveSensor.colonyNumber}번 통 상세 센서
                </h3>
                <button
                  onClick={() => setSelectedHiveSensor(null)}
                  className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD]">
                  <span className="text-[10px] text-stone-400 block font-medium">육아온도</span>
                  <span className="font-extrabold text-base text-stone-900">
                    {selectedHiveSensor.currentTemp}°C
                  </span>
                </div>
                <div className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD]">
                  <span className="text-[10px] text-stone-400 block font-medium">내부습도</span>
                  <span className="font-extrabold text-base text-stone-900">
                    {selectedHiveSensor.currentHumidity}%
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[#FAF1E3]/90 border border-[#F0DCB8]/70 text-xs text-[#8C5824] font-medium leading-relaxed">
                {selectedHiveSensor.statusLabel}
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-stone-100">
                <button
                  onClick={() => setSelectedHiveSensor(null)}
                  className="px-4 py-2 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition cursor-pointer"
                >
                  닫기
                </button>
                <button
                  onClick={() => {
                    const num = selectedHiveSensor.colonyNumber;
                    setSelectedHiveSensor(null);
                    onOpenInspectionModal(num);
                  }}
                  className="px-4 py-2 rounded-2xl bg-[#EADBCA] hover:bg-[#DECDB8] text-stone-900 text-xs font-extrabold transition cursor-pointer"
                >
                  내검 기록하기
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
