import React, { useState, useEffect, useRef } from 'react';
import { Colony } from '../types/beekeeping';
import { 
  QrCode, 
  Camera, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Video, 
  Upload, 
  Sliders, 
  Eye, 
  HeartPulse, 
  Printer,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  colonies: Colony[];
  onSelectColony: (colony: Colony) => void;
  onOpenLiveCam: (colonyNumber: number) => void;
  onOpenInspectionModal: (colonyNumber: number) => void;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  onClose,
  colonies,
  onSelectColony,
  onOpenLiveCam,
  onOpenInspectionModal,
}) => {
  const [activeTab, setActiveTab] = useState<'scan' | 'generate'>('scan');
  const [scannedColony, setScannedColony] = useState<Colony | null>(null);
  const [isScanning, setIsScanning] = useState(true);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [selectedGenerateColony, setSelectedGenerateColony] = useState<Colony | null>(colonies[0] || null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Start webcam if supported
  useEffect(() => {
    if (!isOpen || activeTab !== 'scan') {
      stopCamera();
      return;
    }

    let isMounted = true;

    async function startCamera() {
      try {
        setCameraError(null);
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' }
          });
          if (isMounted && videoRef.current) {
            videoRef.current.srcObject = stream;
            streamRef.current = stream;
          }
        } else {
          setCameraError('이 브라우저에서는 카메라 스트림을 지원하지 않습니다.');
        }
      } catch (err: any) {
        console.warn('Camera access denied or unavailable:', err);
        setCameraError('카메라 접근 권한이 없거나 다른 앱에서 사용 중입니다. 아래 빠른 벌통 선택을 통해 테스트할 수 있습니다.');
      }
    }

    startCamera();

    return () => {
      isMounted = false;
      stopCamera();
    };
  }, [isOpen, activeTab]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  // Simulate scanning a colony QR
  const handleSimulateScan = (col: Colony) => {
    setIsScanning(false);
    setScannedColony(col);
  };

  const handleResetScan = () => {
    setScannedColony(null);
    setIsScanning(true);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-white/95 backdrop-blur-md rounded-3xl max-w-lg w-full p-4 sm:p-5 shadow-2xl border border-[#EFE9DD] space-y-4 max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EFE9DD] pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-2xl bg-[#FAF1E3] border border-[#F0DCB8] text-[#8C5824] flex items-center justify-center">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-stone-900">벌통 QR 코드 리더</h2>
              <p className="text-[11px] text-stone-500 font-medium">벌통에 부착된 QR 코드를 스캔하여 즉시 상태 확인</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher with Spring Indicator */}
        <div className="flex items-center gap-1 p-1 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD]">
          <button
            onClick={() => setActiveTab('scan')}
            className={`relative flex-1 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer select-none ${
              activeTab === 'scan' ? 'text-[#8C5824]' : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            {activeTab === 'scan' && (
              <motion.div
                layoutId="qrModalTabPill"
                className="absolute inset-0 bg-white border border-[#EFE9DD] rounded-xl shadow-2xs z-0"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              />
            )}
            <span className="relative z-1">QR 코드 스캔</span>
          </button>
          <button
            onClick={() => setActiveTab('generate')}
            className={`relative flex-1 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer select-none ${
              activeTab === 'generate' ? 'text-[#8C5824]' : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            {activeTab === 'generate' && (
              <motion.div
                layoutId="qrModalTabPill"
                className="absolute inset-0 bg-white border border-[#EFE9DD] rounded-xl shadow-2xs z-0"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              />
            )}
            <span className="relative z-1">벌통별 QR 라벨 출력</span>
          </button>
        </div>

        {/* Tab 1: SCANNER VIEW */}
        {activeTab === 'scan' && (
          <div className="space-y-3">
            {!scannedColony ? (
              <>
                {/* Camera Viewfinder Box */}
                <div className="relative w-full aspect-4/3 rounded-2xl bg-stone-950 overflow-hidden flex items-center justify-center border border-stone-800">
                  {/* Real video if available */}
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="absolute inset-0 w-full h-full object-cover"
                  />

                  {/* QR Target Frame Overlay */}
                  <div className="relative z-10 w-48 h-48 sm:w-56 sm:h-56 border-2 border-[#8C5824] rounded-2xl flex flex-col items-center justify-between p-2 pointer-events-none shadow-[0_0_20px_rgba(140,88,36,0.4)]">
                    {/* Laser Scan line animation */}
                    <motion.div
                      animate={{ y: [0, 180, 0] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                      className="w-full h-0.5 bg-gradient-to-r from-transparent via-[#8C5824] to-transparent shadow-[0_0_8px_#8C5824]"
                    />
                    
                    {/* Corner Reticles */}
                    <div className="w-full flex justify-between">
                      <div className="w-3 h-3 border-t-2 border-l-2 border-[#FAF1E3]" />
                      <div className="w-3 h-3 border-t-2 border-r-2 border-[#FAF1E3]" />
                    </div>
                    <span className="text-[10px] bg-black/60 backdrop-blur-xs text-[#FAF1E3] font-bold px-2 py-0.5 rounded-full border border-white/10">
                      벌통 QR 코드를 프레임 안에 맞춰주세요
                    </span>
                    <div className="w-full flex justify-between">
                      <div className="w-3 h-3 border-b-2 border-l-2 border-[#FAF1E3]" />
                      <div className="w-3 h-3 border-b-2 border-r-2 border-[#FAF1E3]" />
                    </div>
                  </div>

                  {cameraError && (
                    <div className="absolute inset-0 bg-stone-900/80 p-4 flex flex-col items-center justify-center text-center text-xs text-stone-300 z-20 space-y-2">
                      <Camera className="w-6 h-6 text-[#8C5824]" />
                      <p className="max-w-xs">{cameraError}</p>
                    </div>
                  )}
                </div>

                {/* Quick Simulation Selector for Testing / Field Shortcut */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-stone-500 block px-1">
                    ⚡ 빠른 벌통 QR 스캔 시뮬레이터 (현장 태그 테스트)
                  </span>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                    {colonies.map((col) => (
                      <button
                        key={col.id}
                        onClick={() => handleSimulateScan(col)}
                        className="p-2 bg-[#FAF8F5] hover:bg-[#FAF1E3] hover:border-[#F0DCB8] text-stone-800 rounded-xl border border-[#EFE9DD] text-center text-xs font-black transition cursor-pointer"
                      >
                        {col.colonyNumber}번통
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              /* Scanned Colony Result Screen */
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#EFE9DD] space-y-3"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#EFE9DD]">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-center font-black">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-black text-sm text-stone-900 block">
                        {scannedColony.colonyNumber}번 벌통 QR 인식 완료!
                      </span>
                      <span className="text-[10px] text-stone-500 font-medium">
                        {scannedColony.boxType} · {scannedColony.species}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleResetScan}
                    className="p-1.5 rounded-lg bg-stone-200/80 hover:bg-stone-300 text-stone-600 transition"
                    title="다시 스캔"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Status Grid */}
                <div className="grid grid-cols-4 gap-1.5 text-center text-xs">
                  <div className="p-2 bg-white rounded-xl border border-[#EFE9DD]">
                    <span className="text-[10px] text-stone-400 block font-medium">건강상태</span>
                    <strong className="font-extrabold text-stone-900">{scannedColony.healthStatus}</strong>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-[#EFE9DD]">
                    <span className="text-[10px] text-stone-400 block font-medium">착봉 매수</span>
                    <strong className="font-extrabold text-stone-900">{scannedColony.beeFrames}매</strong>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-[#EFE9DD]">
                    <span className="text-[10px] text-stone-400 block font-medium">봉개판</span>
                    <strong className="font-extrabold text-stone-900">{scannedColony.broodFrames}장</strong>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-[#EFE9DD]">
                    <span className="text-[10px] text-stone-400 block font-medium">여왕벌</span>
                    <strong className="font-extrabold text-stone-900">{scannedColony.queenStatus}</strong>
                  </div>
                </div>

                {/* Actions: Live Cam & Inspection */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => {
                      onClose();
                      onOpenLiveCam(scannedColony.colonyNumber);
                    }}
                    className="py-2.5 px-3 rounded-xl bg-[#FAF1E3] hover:bg-[#F3E6D0] text-[#8C5824] border border-[#F0DCB8] text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Video className="w-4 h-4" />
                    <span>실시간 카메라 보기</span>
                  </button>

                  <button
                    onClick={() => {
                      onClose();
                      onOpenInspectionModal(scannedColony.colonyNumber);
                    }}
                    className="py-2.5 px-3 rounded-xl bg-[#8C5824] hover:bg-[#72451A] text-white text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Sliders className="w-4 h-4" />
                    <span>바로 내검 기록</span>
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* Tab 2: QR GENERATE / PRINT LABELS */}
        {activeTab === 'generate' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {colonies.map((col) => (
                <button
                  key={col.id}
                  onClick={() => setSelectedGenerateColony(col)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold shrink-0 transition cursor-pointer ${
                    selectedGenerateColony?.id === col.id
                      ? 'bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]'
                      : 'bg-[#FAF8F5] text-stone-500 border border-[#EFE9DD]'
                  }`}
                >
                  {col.colonyNumber}번 벌통
                </button>
              ))}
            </div>

            {selectedGenerateColony && (
              <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD] flex flex-col items-center text-center space-y-3">
                {/* Visual SVG QR representation */}
                <div className="w-36 h-36 bg-white p-3 rounded-2xl border border-[#EFE9DD] shadow-sm flex flex-col items-center justify-center">
                  <div className="w-28 h-28 bg-stone-900 rounded-lg p-2 flex items-center justify-center text-white text-center text-[9px] font-mono leading-tight">
                    [ 스마트 양봉 QR ]
                    <br />
                    통번호: #{selectedGenerateColony.colonyNumber}
                    <br />
                    ID: {selectedGenerateColony.id.slice(0, 8)}
                  </div>
                </div>

                <div className="space-y-0.5">
                  <h4 className="font-black text-sm text-stone-900">
                    {selectedGenerateColony.colonyNumber}번 벌통 관리 라벨
                  </h4>
                  <p className="text-[11px] text-stone-500 font-medium">
                    {selectedGenerateColony.boxType} · {selectedGenerateColony.species}
                  </p>
                </div>

                <button
                  onClick={() => {
                    window.print();
                  }}
                  className="w-full py-2 bg-white hover:bg-stone-100 text-stone-800 rounded-xl border border-[#EFE9DD] text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-stone-600" />
                  <span>라벨 스티커 인쇄하기</span>
                </button>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};
