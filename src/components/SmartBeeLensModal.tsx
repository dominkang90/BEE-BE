import React, { useState, useRef } from 'react';
import { 
  Scan, 
  Sparkles, 
  X, 
  Upload, 
  Camera, 
  ShieldCheck, 
  AlertTriangle, 
  Crown, 
  Bug, 
  Layers, 
  CheckCircle2, 
  Search,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SmartBeeLensModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyDiagnosis?: (diagnosisNotes: string) => void;
}

export const SmartBeeLensModal: React.FC<SmartBeeLensModalProps> = ({
  isOpen,
  onClose,
  onApplyDiagnosis,
}) => {
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<{
    queenDetected: boolean;
    queenLocation: string;
    broodDensity: number;
    broodPattern: string;
    miteCount: number;
    miteRate: number;
    queenCellFound: boolean;
    queenCellType: string;
    healthScore: number;
    summary: string;
  } | null>(null);

  const [selectedSample, setSelectedSample] = useState<number>(1);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleStartAnalysis = (sampleId: number = 1) => {
    setAnalyzing(true);
    setAnalysisResult(null);
    setSelectedSample(sampleId);

    setTimeout(() => {
      setAnalyzing(false);
      if (sampleId === 1) {
        // High quality brood frame with Queen
        setAnalysisResult({
          queenDetected: true,
          queenLocation: '중앙 하단 4시 방향',
          broodDensity: 94,
          broodPattern: '최우수 (빈방 없이 균일한 산란)',
          miteCount: 1,
          miteRate: 0.3,
          queenCellFound: false,
          queenCellType: '없음',
          healthScore: 96,
          summary: '건강강군 소비입니다. 활발히 산란 중인 산란 신여왕이 확인되었으며 봉판 밀도가 94%로 매우 우수합니다. 응애 기생률 0.3%로 안전 범위입니다.',
        });
      } else if (sampleId === 2) {
        // Swarm cell risk
        setAnalysisResult({
          queenDetected: true,
          queenLocation: '상단 11시 방향 (활동 둔화)',
          broodDensity: 65,
          broodPattern: '산란 압박/공간 부족',
          miteCount: 2,
          miteRate: 0.6,
          queenCellFound: true,
          queenCellType: '분봉왕대 (소비 하단 4개 형성)',
          healthScore: 72,
          summary: '⚠️ 분봉열 발생 소비입니다. 소비 하단부에 다수의 분봉왕대가 감지되었습니다. 여왕벌의 산란이 정체되어 즉시 인공 분봉 또는 계상 증소가 필요합니다.',
        });
      } else {
        // Varroa mite infestation warning
        setAnalysisResult({
          queenDetected: false,
          queenLocation: '미확인 (알/유충 정상 존재)',
          broodDensity: 78,
          broodPattern: '봉개판 일소 현상 관찰',
          miteCount: 8,
          miteRate: 2.8,
          queenCellFound: false,
          queenCellType: '없음',
          healthScore: 68,
          summary: '🩺 바로아 응애 기생률(2.8%) 경고 수치입니다. 유충 봉개 표면에 응애 기생 흔적이 감지되었습니다. 친환경 개미산 또는 훈연 방제를 권장합니다.',
        });
      }
    }, 1200);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-white/95 backdrop-blur-md rounded-3xl max-w-xl w-full p-4 sm:p-5 shadow-2xl border border-[#EFE9DD] space-y-4 max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EFE9DD] pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-[#FAF1E3] to-[#F0DCB8] border border-[#F0DCB8] text-[#8C5824] flex items-center justify-center font-bold">
              <Scan className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm sm:text-base font-black text-stone-900">
                  Google Lens 스타일 스마트 비 렌즈 (Bee Lens AI)
                </h2>
                <span className="text-[10px] bg-[#FAF1E3] text-[#8C5824] px-1.5 py-0.2 rounded font-bold border border-[#F0DCB8]">
                  AI Vision
                </span>
              </div>
              <p className="text-[11px] text-stone-500 font-medium">
                소비 사진을 분석하여 여왕벌, 봉판 산란율, 바로아 응애 및 왕대를 1초 만에 감지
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

        {/* Sample selection & file upload */}
        <div className="space-y-1.5">
          <span className="text-xs font-bold text-stone-600 block px-1">
            소비 사진 선택 및 촬영
          </span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 1, label: '샘플 1: 건강 산란 소비', tag: '신여왕+봉판우수' },
              { id: 2, label: '샘플 2: 분봉열 소비', tag: '분봉왕대 형성' },
              { id: 3, label: '샘플 3: 응애 의심 소비', tag: '응애 기생 주의' },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => handleStartAnalysis(s.id)}
                className={`p-2.5 rounded-2xl border text-left text-xs transition cursor-pointer ${
                  selectedSample === s.id && analysisResult
                    ? 'bg-[#FAF1E3] border-[#F0DCB8] text-[#8C5824]'
                    : 'bg-[#FAF8F5] border-[#EFE9DD] hover:bg-white text-stone-700'
                }`}
              >
                <div className="font-extrabold">{s.label}</div>
                <div className="text-[10px] text-stone-400 font-medium">{s.tag}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Viewport / Lens Scanning Area */}
        <div className="relative w-full aspect-16/10 rounded-2xl bg-stone-950 overflow-hidden border border-stone-800 flex items-center justify-center">
          {/* Simulated Comb Texture Background */}
          <div className="absolute inset-0 bg-[#2b1e15] opacity-90 flex flex-col items-center justify-center p-4">
            <div className="w-full h-full border border-amber-800/40 rounded-xl bg-amber-950/40 flex items-center justify-center relative overflow-hidden">
              {/* Hexagon Pattern */}
              <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#FAF1E3_2px,transparent_2px)] [background-size:12px_12px]" />

              {/* Scanning visual ray */}
              {analyzing && (
                <motion.div
                  animate={{ y: [-100, 100, -100] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#8C5824] to-transparent shadow-[0_0_12px_#8C5824]"
                />
              )}

              {/* Bounding box annotations on result */}
              {analysisResult && !analyzing && (
                <>
                  {/* Queen Bee Bounding Box */}
                  {analysisResult.queenDetected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute bottom-6 right-16 p-2 border-2 border-amber-400 bg-amber-400/20 rounded-xl flex items-center gap-1.5 text-amber-200 text-xs font-black shadow-lg"
                    >
                      <Crown className="w-4 h-4 text-amber-300" />
                      <span>여왕벌 감지 (99.2%)</span>
                    </motion.div>
                  )}

                  {/* Queen Cell Box if any */}
                  {analysisResult.queenCellFound && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute bottom-3 left-10 p-1.5 border-2 border-orange-500 bg-orange-500/20 rounded-lg flex items-center gap-1 text-orange-200 text-[11px] font-bold"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-orange-400" />
                      <span>분봉왕대 4개 포인터</span>
                    </motion.div>
                  )}

                  {/* Brood density tag */}
                  <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-xs px-2.5 py-1 rounded-xl border border-white/10 text-white text-xs font-mono">
                    산란 봉판 밀도: {analysisResult.broodDensity}%
                  </div>
                </>
              )}

              {!analysisResult && !analyzing && (
                <div className="text-center space-y-2 text-stone-300">
                  <Scan className="w-8 h-8 text-[#8C5824] mx-auto animate-pulse" />
                  <p className="text-xs">상단 샘플을 선택하거나 사진을 업로드하여 AI 분석을 시작하세요</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* AI Analysis Diagnostic Results Card */}
        {analyzing && (
          <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD] text-center space-y-2">
            <RefreshCw className="w-5 h-5 text-[#8C5824] animate-spin mx-auto" />
            <span className="font-black text-xs text-stone-900 block">
              Google Vision 신경망이 소비 위 개체를 분석 중입니다...
            </span>
            <p className="text-[10px] text-stone-500 font-medium">여왕벌 탐지 · 산란 패턴 측정 · 바로아 응애 감염 진단 중</p>
          </div>
        )}

        {analysisResult && !analyzing && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-[#FAF8F5] rounded-2xl border border-[#EFE9DD] space-y-3"
          >
            <div className="flex items-center justify-between border-b border-[#EFE9DD] pb-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-[#FAF1E3] text-[#8C5824] flex items-center justify-center font-black text-xs">
                  AI
                </div>
                <span className="font-black text-xs text-stone-900">비 렌즈 종합 진단 보고서</span>
              </div>
              <span className="text-xs font-black text-[#8C5824]">
                건강 지수 {analysisResult.healthScore}점
              </span>
            </div>

            {/* 4 Metric Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-xs text-center">
              <div className="p-2 bg-white rounded-xl border border-[#EFE9DD]">
                <span className="text-[10px] text-stone-400 block font-medium">여왕벌 유무</span>
                <strong className="font-extrabold text-stone-900">
                  {analysisResult.queenDetected ? '👑 발견 완료' : '미발견'}
                </strong>
              </div>

              <div className="p-2 bg-white rounded-xl border border-[#EFE9DD]">
                <span className="text-[10px] text-stone-400 block font-medium">산란 밀집도</span>
                <strong className="font-extrabold text-stone-900">{analysisResult.broodDensity}%</strong>
              </div>

              <div className="p-2 bg-white rounded-xl border border-[#EFE9DD]">
                <span className="text-[10px] text-stone-400 block font-medium">왕대 감지</span>
                <strong className="font-extrabold text-stone-900">
                  {analysisResult.queenCellFound ? '⚠️ 왕대발견' : '정상(없음)'}
                </strong>
              </div>

              <div className="p-2 bg-white rounded-xl border border-[#EFE9DD]">
                <span className="text-[10px] text-stone-400 block font-medium">응애 기생률</span>
                <strong className={`font-extrabold ${analysisResult.miteRate > 2.0 ? 'text-red-700' : 'text-stone-900'}`}>
                  {analysisResult.miteRate}%
                </strong>
              </div>
            </div>

            <p className="text-[11px] text-stone-600 bg-white p-2.5 rounded-xl border border-[#EFE9DD] leading-relaxed font-medium">
              {analysisResult.summary}
            </p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
