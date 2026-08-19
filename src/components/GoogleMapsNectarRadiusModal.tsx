import React, { useState } from 'react';
import { Apiary } from '../types/beekeeping';
import { 
  MapPin, 
  Compass, 
  X, 
  TreePine, 
  Flower2, 
  AlertTriangle, 
  Sparkles, 
  Navigation, 
  Radio, 
  Layers, 
  Sun,
  ShieldAlert,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GoogleMapsNectarRadiusModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiary?: Apiary;
}

interface NectarSourcePoint {
  id: string;
  name: string;
  type: string;
  distanceKm: number;
  direction: string;
  bloomDate: string;
  status: '만개(Peak)' | '개화직전' | '낙화' | '유밀기';
  yieldRating: '최상' | '우수' | '보통';
  color: string;
}

export const GoogleMapsNectarRadiusModal: React.FC<GoogleMapsNectarRadiusModalProps> = ({
  isOpen,
  onClose,
  apiary,
}) => {
  const [selectedRadius, setSelectedRadius] = useState<2 | 3>(2);
  const [mapStyle, setMapStyle] = useState<'terrain' | 'satellite'>('terrain');
  const [selectedPoint, setSelectedPoint] = useState<NectarSourcePoint | null>(null);

  const nectarPoints: NectarSourcePoint[] = [
    {
      id: 'p1',
      name: '북서 능선 아까시 군락지 (15ha)',
      type: '아까시나무',
      distanceKm: 1.2,
      direction: '북서(NW)',
      bloomDate: '5월 10일 ~ 5월 22일',
      status: '개화직전',
      yieldRating: '최상',
      color: '#f59e0b',
    },
    {
      id: 'p2',
      name: '동남 야산 참나무·밤나무 단지 (22ha)',
      type: '밤나무',
      distanceKm: 2.1,
      direction: '동남(SE)',
      bloomDate: '6월 12일 ~ 6월 30일',
      status: '유밀기',
      yieldRating: '우수',
      color: '#8C5824',
    },
    {
      id: 'p3',
      name: '남서 계곡 때죽나무·피나무 숲',
      type: '때죽나무',
      distanceKm: 1.8,
      direction: '남서(SW)',
      bloomDate: '5월 28일 ~ 6월 10일',
      status: '개화직전',
      yieldRating: '우수',
      color: '#10b981',
    },
    {
      id: 'p4',
      name: '동북 수변 유채·야생화 꽃밭',
      type: '유채꽃 / 봄화분',
      distanceKm: 0.8,
      direction: '동북(NE)',
      bloomDate: '4월 25일 ~ 5월 15일',
      status: '만개(Peak)',
      yieldRating: '최상',
      color: '#ec4899',
    },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-white/95 backdrop-blur-md rounded-3xl max-w-2xl w-full p-4 sm:p-5 shadow-2xl border border-[#EFE9DD] space-y-3.5 max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EFE9DD] pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-2xl bg-[#FAF1E3] border border-[#F0DCB8] text-[#8C5824] flex items-center justify-center font-bold">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm sm:text-base font-black text-stone-900">
                  Google Maps 기반 봉장 밀원 반경 레이더
                </h2>
                <span className="text-[10px] bg-[#FAF1E3] text-[#8C5824] px-1.5 py-0.2 rounded font-bold border border-[#F0DCB8]">
                  2~3km 경제 비행권
                </span>
              </div>
              <p className="text-[11px] text-stone-500 font-medium">
                봉장({apiary?.location || '경남 진주'}) 중심 꿀벌 비행 반경 내 밀원수 분포 및 방제 위험 구역
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Map Radius & Layer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-1 bg-[#FAF8F5] rounded-xl border border-[#EFE9DD] text-xs">
            <button
              onClick={() => setSelectedRadius(2)}
              className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer ${
                selectedRadius === 2 ? 'bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]' : 'text-stone-500'
              }`}
            >
              2km 경제 비행 반경
            </button>
            <button
              onClick={() => setSelectedRadius(3)}
              className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer ${
                selectedRadius === 3 ? 'bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]' : 'text-stone-500'
              }`}
            >
              3km 최대 활동 반경
            </button>
          </div>

          <div className="flex items-center gap-1 text-xs">
            <span className="text-[11px] text-stone-500 font-medium">지도 모드:</span>
            <button
              onClick={() => setMapStyle('terrain')}
              className={`px-2 py-1 rounded-lg font-bold border text-[11px] transition cursor-pointer ${
                mapStyle === 'terrain' ? 'bg-white border-[#8C5824] text-[#8C5824]' : 'bg-[#FAF8F5] border-[#EFE9DD] text-stone-600'
              }`}
            >
              지형도(Terrain)
            </button>
            <button
              onClick={() => setMapStyle('satellite')}
              className={`px-2 py-1 rounded-lg font-bold border text-[11px] transition cursor-pointer ${
                mapStyle === 'satellite' ? 'bg-white border-[#8C5824] text-[#8C5824]' : 'bg-[#FAF8F5] border-[#EFE9DD] text-stone-600'
              }`}
            >
              위성(Satellite)
            </button>
          </div>
        </div>

        {/* Google Maps Visual Interactive Radar Canvas */}
        <div className="relative w-full aspect-16/10 rounded-2xl bg-stone-900 overflow-hidden border border-stone-800 shadow-inner flex items-center justify-center select-none">
          {/* Topographic Background Simulation */}
          <div className={`absolute inset-0 transition-opacity duration-300 ${
            mapStyle === 'terrain' 
              ? 'bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] bg-[#1a231d]' 
              : 'bg-[#121914]'
          }`}>
            {/* Terrain Contours Visual */}
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,transparent_0%,#334155_100%)]" />
          </div>

          {/* 3km Outer Range Circle */}
          <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full border border-dashed border-stone-600/40 pointer-events-none flex items-start justify-center pt-2">
            <span className="text-[9px] text-stone-500 font-mono">3.0 km 최대 비행 한계선</span>
          </div>

          {/* 2km Optimal Economic Range Circle */}
          <div className="absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full border-2 border-[#8C5824]/50 bg-[#8C5824]/5 pointer-events-none flex items-start justify-center pt-2 shadow-[0_0_20px_rgba(140,88,36,0.15)]">
            <span className="text-[10px] text-[#FAF1E3] font-mono font-bold bg-black/60 px-1.5 py-0.2 rounded">
              2.0 km 최적 채밀권 (RDA 015)
            </span>
          </div>

          {/* Center Apiary Pin */}
          <div className="relative z-20 flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-[#FAF1E3] border-2 border-[#8C5824] shadow-lg flex items-center justify-center animate-pulse">
              <span className="text-xs">🐝</span>
            </div>
            <span className="text-[10px] font-black text-white bg-black/70 px-2 py-0.5 rounded-full mt-1 border border-white/20">
              내 봉장 위치
            </span>
          </div>

          {/* Surrounding Nectar Source Marker Points */}
          {nectarPoints.map((point) => {
            let posClass = 'top-8 left-12';
            if (point.id === 'p2') posClass = 'bottom-10 right-14';
            if (point.id === 'p3') posClass = 'bottom-12 left-16';
            if (point.id === 'p4') posClass = 'top-10 right-16';

            return (
              <motion.button
                key={point.id}
                whileHover={{ scale: 1.15 }}
                onClick={() => setSelectedPoint(point)}
                className={`absolute ${posClass} z-20 flex flex-col items-center cursor-pointer`}
              >
                <div 
                  className="w-7 h-7 rounded-full shadow-lg flex items-center justify-center text-white border-2 border-white"
                  style={{ backgroundColor: point.color }}
                >
                  <TreePine className="w-3.5 h-3.5" />
                </div>
                <span className="text-[9px] font-black text-white bg-black/80 backdrop-blur-xs px-1.5 py-0.2 rounded-md mt-0.5 border border-white/10 whitespace-nowrap">
                  {point.type} ({point.distanceKm}km)
                </span>
              </motion.button>
            );
          })}

          {/* Pesticide Alert Hazard Zone Marker */}
          <div className="absolute top-20 right-6 z-20 flex flex-col items-center pointer-events-none">
            <div className="w-6 h-6 rounded-full bg-red-600/90 border border-white flex items-center justify-center text-white animate-bounce">
              <ShieldAlert className="w-3.5 h-3.5" />
            </div>
            <span className="text-[8px] font-bold text-red-200 bg-red-950/80 px-1 py-0.2 rounded border border-red-500/40">
              과수원 방제 주의
            </span>
          </div>
        </div>

        {/* Selected Nectar Point Detail Card */}
        {selectedPoint ? (
          <div className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD] text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-black text-stone-900 text-sm">
                <TreePine className="w-4 h-4 text-[#8C5824]" />
                <span>{selectedPoint.name}</span>
              </div>
              <span className="text-[10px] bg-[#FAF1E3] text-[#8C5824] px-2 py-0.5 rounded-full font-bold border border-[#F0DCB8]">
                {selectedPoint.status}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] text-stone-600">
              <div>거리: <strong>{selectedPoint.distanceKm}km ({selectedPoint.direction})</strong></div>
              <div>개화기: <strong>{selectedPoint.bloomDate}</strong></div>
              <div>밀원 가치: <strong className="text-emerald-700">{selectedPoint.yieldRating}</strong></div>
            </div>
          </div>
        ) : (
          <div className="p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD] text-xs space-y-1">
            <span className="font-bold text-stone-700 block">💡 농진청 015 기술 지침 요약</span>
            <p className="text-[11px] text-stone-500 font-medium">
              꿀벌은 봉장 반경 2km 이내에서 유밀 시 당액 소모가 가장 적어 최대 채밀량을 낼 수 있습니다.
              위 마커를 클릭하여 주변 4대 밀원지 개화기와 거리를 확인하세요.
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
};
