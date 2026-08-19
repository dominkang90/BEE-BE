import React, { useState, useEffect } from 'react';
import { Colony } from '../types/beekeeping';
import { 
  Video, 
  Camera, 
  X, 
  Sparkles, 
  ShieldCheck, 
  AlertTriangle, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Eye, 
  Moon, 
  Sun, 
  Activity, 
  Sliders, 
  ChevronDown,
  Circle,
  Layers,
  Radio
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LiveHiveCamModalProps {
  isOpen: boolean;
  onClose: () => void;
  colonies: Colony[];
  initialColonyNumber?: number;
  onOpenInspectionModal?: (colonyNumber: number) => void;
}

export const LiveHiveCamModal: React.FC<LiveHiveCamModalProps> = ({
  isOpen,
  onClose,
  colonies,
  initialColonyNumber = 1,
  onOpenInspectionModal,
}) => {
  const [selectedColonyNumber, setSelectedColonyNumber] = useState<number>(initialColonyNumber);
  const [cameraAngle, setCameraAngle] = useState<'entrance' | 'internal'>('entrance');
  const [isNightVision, setIsNightVision] = useState<boolean>(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState<boolean>(false);
  const [showAiOverlay, setShowAiOverlay] = useState<boolean>(true);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [capturedSnaps, setCapturedSnaps] = useState<string[]>([]);

  // Update selected colony when initial changes
  useEffect(() => {
    if (initialColonyNumber) {
      setSelectedColonyNumber(initialColonyNumber);
    }
  }, [initialColonyNumber]);

  const currentColony = colonies.find((c) => c.colonyNumber === selectedColonyNumber) || colonies[0];

  // Dynamic simulated activity telemetry
  const isSwarmRisk = currentColony?.healthStatus === '분봉열발생';
  const flightFrequency = isSwarmRisk ? 78 : 34; // bees / min
  const pollenTraffic = isSwarmRisk ? '저조 (산란정체)' : '42% (화분반입 왕성)';
  const frequencyHz = isSwarmRisk ? 430 : 255; // 255Hz normal, 430Hz piping/swarm agitation

  const handleCaptureSnapshot = () => {
    setIsCapturing(true);
    setTimeout(() => {
      setIsCapturing(false);
      const timeStr = new Date().toLocaleTimeString();
      setCapturedSnaps((prev) => [`${selectedColonyNumber}번통 스냅샷 (${timeStr})`, ...prev]);
    }, 400);
  };

  if (!isOpen || !currentColony) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-white/95 backdrop-blur-md rounded-3xl max-w-2xl w-full p-4 sm:p-5 shadow-2xl border border-[#EFE9DD] space-y-3.5 max-h-[90vh] overflow-y-auto"
      >
        {/* Header with Colony Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EFE9DD] pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-2xl bg-[#FAF1E3] border border-[#F0DCB8] text-[#8C5824] flex items-center justify-center">
              <Video className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-black text-stone-900">
                  {currentColony.colonyNumber}번 벌통 실시간 라이브 캠
                </h2>
                <span className="flex items-center gap-1 text-[10px] bg-red-50 text-red-600 font-extrabold px-2 py-0.5 rounded-full border border-red-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                  LIVE
                </span>
              </div>
              <p className="text-[11px] text-stone-500 font-medium">
                {currentColony.boxType} · {currentColony.species} · 상태: {currentColony.healthStatus}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            {/* Quick Colony Switcher */}
            <select
              value={selectedColonyNumber}
              onChange={(e) => setSelectedColonyNumber(Number(e.target.value))}
              className="bg-[#FAF8F5] border border-[#EFE9DD] text-stone-800 text-xs font-bold py-1.5 px-2.5 rounded-xl cursor-pointer"
            >
              {colonies.map((c) => (
                <option key={c.id} value={c.colonyNumber}>
                  #{c.colonyNumber}번 벌통 ({c.boxType.split('(')[0]})
                </option>
              ))}
            </select>

            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Video Canvas Stream Box */}
        <div className="relative w-full aspect-16/10 rounded-2xl bg-stone-950 overflow-hidden border border-stone-800 shadow-inner flex flex-col justify-between p-3 select-none">
          {/* Simulated Camera Feed Canvas Graphic */}
          <div className={`absolute inset-0 transition-colors duration-500 ${
            isNightVision ? 'bg-[#0f1d14]' : cameraAngle === 'entrance' ? 'bg-[#1e1a17]' : 'bg-[#291f16]'
          }`}>
            {/* Visual simulation elements */}
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#FAF1E3_1px,transparent_1px)] [background-size:16px_16px]" />
            
            {/* Bee activity animation particles */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              {cameraAngle === 'entrance' ? (
                /* Entrance View */
                <div className="relative w-full h-full flex flex-col items-center justify-center">
                  {/* Landing Board Graphic */}
                  <div className="w-3/4 h-8 bg-stone-800/80 rounded-t-lg border-t-2 border-stone-600 flex items-center justify-center relative mt-20">
                    <span className="text-[10px] text-stone-500 font-mono">소문 출입구 (Landing Board)</span>
                    
                    {/* Bee cluster icons */}
                    <div className="absolute -top-3 left-8 flex gap-1 animate-bounce">
                      <span className="text-xs">🐝</span>
                      <span className="text-[10px]">🐝</span>
                    </div>
                    <div className="absolute -top-4 right-12 flex gap-1 animate-pulse">
                      <span className="text-xs">🐝</span>
                      <span className="text-xs">🐝</span>
                    </div>
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 flex gap-1">
                      <span className="text-xs">🐝</span>
                      <span className="text-xs">🐝</span>
                      <span className="text-xs">🐝</span>
                    </div>
                  </div>
                </div>
              ) : (
                /* Internal Frame View */
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="w-5/6 h-3/4 border border-amber-900/40 rounded-xl bg-amber-950/30 flex items-center justify-center p-4">
                    <div className="grid grid-cols-6 gap-2 w-full h-full opacity-60">
                      {[...Array(6)].map((_, idx) => (
                        <div key={idx} className="bg-amber-800/40 rounded-md border border-amber-700/50 flex flex-col items-center justify-center text-[10px] text-amber-200">
                          <span>소비 #{idx + 1}</span>
                          <span className="text-xs">🐝</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Top Camera Stream HUD Overlay */}
          <div className="relative z-10 flex items-center justify-between text-white text-[11px] font-mono">
            <div className="flex items-center gap-2 bg-black/60 backdrop-blur-xs px-2.5 py-1 rounded-xl border border-white/10">
              <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" />
              <span>CH{cameraAngle === 'entrance' ? '1: 소문비행캠' : '2: 소비상단캠'}</span>
              <span className="text-stone-400">| 1080p 30FPS</span>
            </div>

            <div className="flex items-center gap-2 bg-black/60 backdrop-blur-xs px-2.5 py-1 rounded-xl border border-white/10">
              <Activity className="w-3.5 h-3.5 text-[#FAF1E3]" />
              <span>음향: {frequencyHz} Hz ({isSwarmRisk ? '⚠️ 분봉열 진동음' : '정상 육아음'})</span>
            </div>
          </div>

          {/* AI Bounding Boxes HUD if enabled */}
          {showAiOverlay && (
            <div className="relative z-10 space-y-2 pointer-events-none">
              <div className="flex items-center justify-between">
                {/* AI Detection Pill */}
                <div className="bg-black/70 backdrop-blur-xs border border-emerald-500/60 text-emerald-400 p-2 rounded-xl text-xs space-y-0.5">
                  <div className="flex items-center gap-1 font-bold">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>AI 안전 상태: 말벌/침입자 미감지 (Safe)</span>
                  </div>
                  <div className="text-[10px] text-stone-300">
                    출입 활성도: {flightFrequency}마리/분 · {pollenTraffic}
                  </div>
                </div>

                {/* Night vision badge */}
                {isNightVision && (
                  <div className="bg-emerald-950/80 border border-emerald-500/80 text-emerald-300 text-[10px] font-mono px-2 py-1 rounded-lg">
                    IR NIGHT VISION ACTIVE
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Bottom Stream Controls Bar */}
          <div className="relative z-10 flex items-center justify-between text-white pt-2 border-t border-white/10">
            {/* Angle Switch */}
            <div className="flex items-center gap-1 bg-black/60 backdrop-blur-xs p-1 rounded-xl border border-white/10 text-xs">
              <button
                onClick={() => setCameraAngle('entrance')}
                className={`px-2 py-1 rounded-lg font-bold transition cursor-pointer ${
                  cameraAngle === 'entrance' ? 'bg-[#FAF1E3] text-[#8C5824]' : 'text-stone-300 hover:text-white'
                }`}
              >
                소문 출입구
              </button>
              <button
                onClick={() => setCameraAngle('internal')}
                className={`px-2 py-1 rounded-lg font-bold transition cursor-pointer ${
                  cameraAngle === 'internal' ? 'bg-[#FAF1E3] text-[#8C5824]' : 'text-stone-300 hover:text-white'
                }`}
              >
                벌통 내부
              </button>
            </div>

            {/* Functional toggles */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setShowAiOverlay((prev) => !prev)}
                className={`p-1.5 rounded-lg border text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                  showAiOverlay
                    ? 'bg-emerald-600/80 border-emerald-500 text-white'
                    : 'bg-black/60 border-white/20 text-stone-400'
                }`}
                title="AI 탐지 오버레이 토글"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">AI 분석</span>
              </button>

              <button
                onClick={() => setIsNightVision((prev) => !prev)}
                className={`p-1.5 rounded-lg border text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                  isNightVision
                    ? 'bg-emerald-700 border-emerald-400 text-white'
                    : 'bg-black/60 border-white/20 text-stone-300'
                }`}
                title="적외선 나이트 비전 토글"
              >
                {isNightVision ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">야간IR</span>
              </button>

              <button
                onClick={() => setIsAudioEnabled((prev) => !prev)}
                className={`p-1.5 rounded-lg border text-xs font-bold transition cursor-pointer ${
                  isAudioEnabled
                    ? 'bg-[#FAF1E3] border-[#F0DCB8] text-[#8C5824]'
                    : 'bg-black/60 border-white/20 text-stone-300'
                }`}
                title="벌통 소문 음향 모니터링"
              >
                {isAudioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>

              <button
                onClick={handleCaptureSnapshot}
                disabled={isCapturing}
                className="p-1.5 rounded-lg bg-white/90 hover:bg-white text-stone-900 text-xs font-bold transition cursor-pointer flex items-center gap-1"
                title="실시간 캡처"
              >
                <Camera className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">스냅샷</span>
              </button>
            </div>
          </div>
        </div>

        {/* Telemetry Summary & Quick Inspection Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD] text-xs">
          <div className="space-y-0.5">
            <span className="font-bold text-stone-700 block">
              💡 실시간 비행 활성도 종합 판정
            </span>
            <p className="text-[11px] text-stone-500 font-medium">
              {isSwarmRisk
                ? '분봉열 또는 이상 진동 주파수(430Hz)가 감지되어 즉시 내검이 권장됩니다.'
                : '소문 출입이 활발하며 화분 반입과 정상 육아 음향 주파수(255Hz)를 유지하고 있습니다.'}
            </p>
          </div>

          <button
            onClick={() => {
              onClose();
              onOpenInspectionModal?.(currentColony.colonyNumber);
            }}
            className="px-3.5 py-2 rounded-xl bg-[#8C5824] hover:bg-[#72451A] text-white font-black text-xs shrink-0 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>이 벌통 바로 내검하기</span>
          </button>
        </div>

        {/* Captured snapshots history */}
        {capturedSnaps.length > 0 && (
          <div className="space-y-1.5 text-xs">
            <span className="font-bold text-stone-500 block px-1">📸 최근 캡처된 스냅샷 ({capturedSnaps.length}장)</span>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {capturedSnaps.map((snap, idx) => (
                <div key={idx} className="px-2.5 py-1.5 bg-white rounded-xl border border-[#EFE9DD] font-medium text-stone-700 shrink-0 text-[11px]">
                  {snap}
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
